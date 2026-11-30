<?php
// Formularz kontaktowy plossyui.com (strona /kontakt/).
//   GET  kontakt.php → nowe działanie do zabezpieczenia: {"question": "3 + 4"}
//   POST kontakt.php → sprawdza dane i wysyła wiadomość mailem: {"ok": true} albo {"error": "kod"}
// Serwer zwraca same kody (expired, wrong, fast, limit, name, email, message, mail, method) —
// komunikat w języku strony pokazuje formularz (teksty w docs/src/i18n/, klucze contactMsg.*).
// Wynik działania zna tylko serwer (sesja). Każde pytanie można rozwiązać raz; boty odsiewa też
// ukryte pole „website", minimalny czas wypełnienia i limit wiadomości na godzinę — liczony
// zarówno w sesji, jak i od adresu IP (plik w katalogu tymczasowym), więc bot bez ciasteczek go nie ominie.
// Wymaga PHP 7.3+ i działającej funkcji mail() na hostingu.

const RECIPIENT = 'contact@plossyui.com';
// Nadawca musi być w domenie serwera — inaczej poczta trafi do spamu albo zostanie odrzucona.
const SENDER = 'formularz@plossyui.com';
const MIN_SECONDS = 3;
const MAX_PER_HOUR = 5;

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

session_name('plossy_kontakt');
session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
    'httponly' => true,
    'samesite' => 'Strict',
]);
session_start();

function reply($status, $data)
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function fail($status, $code)
{
    reply($status, ['error' => $code]);
}

function field($name)
{
    return isset($_POST[$name]) && is_string($_POST[$name]) ? trim($_POST[$name]) : '';
}

/** Czy adres należy do podanego zakresu CIDR (IPv4 i IPv6). */
function ip_in_range($ip, $cidr)
{
    list($subnet, $bits) = explode('/', $cidr);
    $ipBin = @inet_pton($ip);
    $subnetBin = @inet_pton($subnet);
    if ($ipBin === false || $subnetBin === false || strlen($ipBin) !== strlen($subnetBin)) {
        return false;
    }
    $bits = (int) $bits;
    $bytes = intdiv($bits, 8);
    if (substr($ipBin, 0, $bytes) !== substr($subnetBin, 0, $bytes)) {
        return false;
    }
    $rest = $bits % 8;
    if ($rest === 0) {
        return true;
    }
    $mask = chr((0xff << (8 - $rest)) & 0xff);
    return (($ipBin[$bytes] & $mask) === ($subnetBin[$bytes] & $mask));
}

/**
 * Adres klienta. Za Cloudflare REMOTE_ADDR to serwer Cloudflare — wtedy prawdziwy adres jest
 * w nagłówku CF-Connecting-IP. Ufamy mu tylko, gdy połączenie naprawdę przyszło z Cloudflare
 * (inaczej bot mógłby wpisać dowolny adres i ominąć limit). Zakresy: https://www.cloudflare.com/ips/
 */
function client_ip()
{
    $remote = isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : 'unknown';
    $forwarded = isset($_SERVER['HTTP_CF_CONNECTING_IP']) ? trim($_SERVER['HTTP_CF_CONNECTING_IP']) : '';
    if ($forwarded === '' || !filter_var($forwarded, FILTER_VALIDATE_IP)) {
        return $remote;
    }
    $cloudflare = [
        '173.245.48.0/20', '103.21.244.0/22', '103.22.200.0/22', '103.31.4.0/22', '141.101.64.0/18',
        '108.162.192.0/18', '190.93.240.0/20', '188.114.96.0/20', '197.234.240.0/22', '198.41.128.0/17',
        '162.158.0.0/15', '104.16.0.0/13', '104.24.0.0/14', '172.64.0.0/13', '131.0.72.0/22',
        '2400:cb00::/32', '2606:4700::/32', '2803:f800::/32', '2405:b500::/32', '2405:8100::/32',
        '2a06:98c0::/29', '2c0f:f248::/32',
    ];
    foreach ($cloudflare as $range) {
        if (ip_in_range($remote, $range)) {
            return $forwarded;
        }
    }
    return $remote;
}

function length($text)
{
    return function_exists('mb_strlen') ? mb_strlen($text, 'UTF-8') : strlen($text);
}

$method = isset($_SERVER['REQUEST_METHOD']) ? $_SERVER['REQUEST_METHOD'] : 'GET';

if ($method === 'GET') {
    $a = random_int(1, 9);
    $b = random_int(1, 9);
    $_SESSION['captcha'] = $a + $b;
    // Czas liczony od pierwszego pytania — nowe działanie po pomyłce go nie zeruje.
    if (!isset($_SESSION['started'])) {
        $_SESSION['started'] = time();
    }
    reply(200, ['question' => "$a + $b"]);
}

if ($method !== 'POST') {
    header('Allow: GET, POST');
    fail(405, 'method');
}

// Pułapka: pole niewidoczne dla ludzi. Bot dostaje „sukces", ale nic nie jest wysyłane.
if (field('website') !== '') {
    reply(200, ['ok' => true]);
}

$expected = isset($_SESSION['captcha']) ? $_SESSION['captcha'] : null;
$started = isset($_SESSION['started']) ? $_SESSION['started'] : time();
unset($_SESSION['captcha']); // jedno pytanie = jedna próba

if ($expected === null) {
    fail(400, 'expired');
}
$answer = field('captcha');
if (!preg_match('/^\d{1,3}$/', $answer) || (int) $answer !== $expected) {
    fail(422, 'wrong');
}
if (time() - $started < MIN_SECONDS) {
    fail(422, 'fast');
}

$sent = isset($_SESSION['sent']) && is_array($_SESSION['sent']) ? $_SESSION['sent'] : [];
$sent = array_values(array_filter($sent, function ($time) {
    return $time > time() - 3600;
}));
if (count($sent) >= MAX_PER_HOUR) {
    fail(429, 'limit');
}

// Limit od adresu IP — zapisany w pliku (skrót adresu, nie sam adres).
$ip = client_ip();
$ipFile = sys_get_temp_dir() . '/plossy_kontakt_' . hash('sha256', 'plossy|' . $ip);
// Co jakiś czas usuwamy pliki starsze niż godzina — limit i tak ich już nie liczy.
if (random_int(1, 50) === 1) {
    foreach (glob(sys_get_temp_dir() . '/plossy_kontakt_*') ?: [] as $old) {
        if (is_file($old) && filemtime($old) < time() - 3600) {
            @unlink($old);
        }
    }
}
$ipHandle = @fopen($ipFile, 'c+');
$ipSent = [];
if ($ipHandle) {
    flock($ipHandle, LOCK_EX);
    $ipSent = json_decode(stream_get_contents($ipHandle), true);
    $ipSent = is_array($ipSent) ? array_values(array_filter($ipSent, function ($time) {
        return is_int($time) && $time > time() - 3600;
    })) : [];
    if (count($ipSent) >= MAX_PER_HOUR) {
        flock($ipHandle, LOCK_UN);
        fclose($ipHandle);
        fail(429, 'limit');
    }
} else {
    // Bez pliku limit od adresu IP nie działa (zostaje limit w sesji) — niech będzie to widać w logu serwera.
    error_log('plossy kontakt: nie można otworzyć pliku limitu ' . $ipFile);
}

// Znaki nowej linii w nagłówkach pozwoliłyby dopisać własnych odbiorców — usuwamy je.
$name = preg_replace('/[\r\n\t]+/', ' ', field('name'));
$email = preg_replace('/[\r\n\t]+/', '', field('email'));
$message = str_replace("\r\n", "\n", field('message'));

if ($name === '' || length($name) > 100) {
    fail(422, 'name');
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || length($email) > 200) {
    fail(422, 'email');
}
if (length($message) < 10 || length($message) > 5000) {
    fail(422, 'message');
}

$subject = '=?UTF-8?B?' . base64_encode("Plossy — wiadomość od $name") . '?=';
$body = "Imię: $name\nE-mail: $email\n\n$message\n\n— \nWysłano z formularza https://plossyui.com/kontakt/\n";
$headers = implode("\r\n", [
    'From: Plossy <' . SENDER . '>',
    "Reply-To: $email",
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
]);

$delivered = mail(RECIPIENT, $subject, $body, $headers, '-f' . SENDER);

if ($ipHandle) {
    if ($delivered) {
        $ipSent[] = time();
        ftruncate($ipHandle, 0);
        rewind($ipHandle);
        fwrite($ipHandle, json_encode($ipSent));
    }
    flock($ipHandle, LOCK_UN);
    fclose($ipHandle);
}

if (!$delivered) {
    fail(500, 'mail');
}

$sent[] = time();
$_SESSION['sent'] = $sent;
reply(200, ['ok' => true]);
