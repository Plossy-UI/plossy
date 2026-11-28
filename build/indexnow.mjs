// IndexNow: po wgraniu dokumentacji (docs/dist) zgłasza strony nowe, zmienione i usunięte — obie wersje językowe.
// npm run indexnow             — sprawdza na żywej stronie, że zmiany są wgrane, i zgłasza je
// npm run indexnow -- --dry-run — tylko pokazuje, co zostałoby zgłoszone
// npm run indexnow -- --baseline — zapisuje bieżący stan bez zgłaszania
// Błąd IndexNow nie przerywa wdrożenia: skrypt zawsze kończy się kodem 0.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = 'https://plossyui.com';
const KEY = '08a39ae0ce534ed192d55eb2aa21e0c1';
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const BATCH = 10000;

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'docs', 'dist');
const stateFile = join(root, 'build', '.indexnow-state.json');
const dryRun = process.argv.includes('--dry-run');
const baseline = process.argv.includes('--baseline');

/** Odcisk treści strony: tytuł, opis i <main> — bez nazw plików z hashem i atrybutów Astro. */
function fingerprint(html) {
  const pick = (pattern) => html.match(pattern)?.[0] ?? '';
  const content = pick(/<main[\s\S]*<\/main>/) || pick(/<body[\s\S]*<\/body>/);
  const text = (pick(/<title>[\s\S]*?<\/title>/) + pick(/<meta name="description"[^>]*>/) + content)
    .replace(/\/_astro\/[^"')\s]+/g, '')
    .replace(/ data-astro-cid-[a-z0-9]+(="")?/g, '');
  return createHash('sha256').update(text).digest('hex').slice(0, 16);
}

function buildPages() {
  const pages = {};
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (name === 'index.html') {
        const url = SITE + path.slice(dist.length).replace(/index\.html$/, '');
        pages[url] = fingerprint(readFileSync(path, 'utf8'));
      }
    }
  };
  walk(dist);
  return pages;
}

async function live(url, attempts = 3) {
  try {
    const response = await fetch(url, { redirect: 'manual', headers: { 'User-Agent': 'plossy-indexnow' } });
    return { status: response.status, print: response.ok ? fingerprint(await response.text()) : null };
  } catch (error) {
    if (attempts > 1) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      return live(url, attempts - 1);
    }
    return { status: 0, error: error.message };
  }
}

async function mapLimit(items, limit, fn) {
  const results = [];
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const index = next++;
        results[index] = await fn(items[index]);
      }
    }),
  );
  return results;
}

const MESSAGES = {
  200: 'przyjęto',
  202: 'przyjęto — klucz czeka na weryfikację',
  400: 'błędne żądanie',
  403: 'klucz nieprawidłowy (plik klucza niedostępny lub inna treść)',
  422: 'adresy spoza domeny albo klucz niezgodny z protokołem',
  429: 'za dużo zgłoszeń — spróbuj później',
};

async function submit(urls) {
  for (let i = 0; i < urls.length; i += BATCH) {
    const urlList = urls.slice(i, i + BATCH);
    try {
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList }),
      });
      const note = MESSAGES[response.status] || (await response.text().catch(() => '')).slice(0, 200);
      console.log(`IndexNow: HTTP ${response.status} — ${note}`);
      if (response.status !== 200 && response.status !== 202) return false;
    } catch (error) {
      console.log(`IndexNow: brak połączenia — ${error.message}`);
      return false;
    }
  }
  return true;
}

async function main() {
  if (!existsSync(dist)) return console.log('IndexNow: brak docs/dist — najpierw npm run docs.');
  const current = buildPages();
  const previous = existsSync(stateFile) ? JSON.parse(readFileSync(stateFile, 'utf8')) : null;

  if (baseline) {
    writeFileSync(stateFile, JSON.stringify(current, null, 2));
    return console.log(`IndexNow: zapisano stan ${Object.keys(current).length} stron, bez zgłaszania.`);
  }

  const old = previous || {};
  const changed = Object.keys(current).filter((url) => old[url] !== current[url]);
  const removed = Object.keys(old).filter((url) => !(url in current));
  if (!previous) console.log('IndexNow: brak zapisanego stanu — pierwsze zgłoszenie obejmie wszystkie strony.');
  if (!changed.length && !removed.length) return console.log('IndexNow: bez zmian — nic do zgłoszenia.');

  // Zgłaszamy tylko to, co już jest na serwerze: zmienione strony mają tę samą treść co lokalnie, usunięte — już nie istnieją.
  const checks = await mapLimit([...changed, ...removed], 4, async (url) => ({ url, ...(await live(url)) }));
  const deployed = checks.filter(({ url, status, print }) =>
    url in current ? print === current[url] : status === 404 || status === 410 || (status >= 300 && status < 400),
  );
  const pending = checks.filter((check) => !deployed.includes(check));

  const label = (url) => (url in current ? (url in old ? 'zmieniona' : 'nowa') : 'usunięta');
  for (const { url } of deployed) console.log(`  ${label(url).padEnd(9)} ${url}`);
  if (pending.length) {
    console.log(`IndexNow: ${pending.length} adr. pominięto — na serwerze inna wersja lub brak odpowiedzi (zgłoszą się przy kolejnym uruchomieniu):`);
    for (const { url, status, error } of pending.slice(0, 10)) console.log(`  ${status ? `HTTP ${status}` : `błąd: ${error}`}  ${url}`);
  }
  if (!deployed.length) return console.log('IndexNow: nic gotowego do zgłoszenia — czy dokumentacja jest wgrana?');
  if (dryRun) return console.log(`IndexNow (--dry-run): zgłoszonych byłoby ${deployed.length} adr.`);

  const ok = await submit(deployed.map(({ url }) => url));
  if (!ok) return console.log('IndexNow: zgłoszenie nieudane — stan bez zmian, wdrożenie nie jest zagrożone.');

  const next = { ...old };
  for (const { url } of deployed) {
    if (url in current) next[url] = current[url];
    else delete next[url];
  }
  writeFileSync(stateFile, JSON.stringify(next, null, 2));
  console.log(`IndexNow: zgłoszono ${deployed.length} adr.`);
}

main()
  .catch((error) => console.log(`IndexNow: błąd — ${error.message}`))
  .finally(() => process.exit(0));
