---
title: Instalacja krok po kroku
description: Plossy od zera na Windowsie, macOS i Linuksie — dla osób, które nie znają jeszcze Node.js, npm ani Gita. Trzy sposoby, od najprostszego, z gotowymi plikami do skopiowania.
order: 1.5
---

Ta strona prowadzi za rękę. Nie musisz znać Node.js, npm ani Gita — wszystko, czego potrzebujesz, jest wyjaśnione po drodze. **Git nie jest potrzebny w żadnym z trzech sposobów.**

## Który sposób wybrać

| Sposób | Co trzeba zainstalować | Dla kogo |
| --- | --- | --- |
| [1. Link do plików (CDN)](#sposób-1-link-do-plików-cdn) | nic | Chcesz zacząć w 5 minut albo dopiero się uczysz. |
| [2. Pliki na własnym dysku](#sposób-2-pliki-na-własnym-dysku) | nic | Strona ma działać bez internetu albo wgrywasz ją na serwer przez FTP. |
| [3. npm](#sposób-3-npm) | Node.js | Budujesz projekt z Vite, Astro, Reactem lub Vue. |

Nie wiesz, co wybrać? Zacznij od sposobu 1. Do pozostałych można przejść później bez zmiany kodu HTML.

Do pisania kodu przyda się edytor. Jeśli żadnego nie masz, zainstaluj darmowy [Visual Studio Code](https://code.visualstudio.com/) — działa na wszystkich trzech systemach.

## Sposób 1: link do plików (CDN)

CDN to serwer, z którego przeglądarka pobiera gotowe pliki Plossy. Niczego nie instalujesz — wystarczą dwa wiersze w kodzie strony.

1. Utwórz na dysku folder, np. `moja-strona`.
2. Otwórz go w edytorze (w Visual Studio Code: **Plik → Otwórz folder**).
3. Utwórz w nim plik `index.html` i wklej poniższy kod:

```html
<!doctype html>
<html lang="pl">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Moja pierwsza strona z Plossy</title>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.7/dist/plossy.min.css" />
    <script src="https://cdn.jsdelivr.net/npm/plossy@0.7/dist/plossy.min.js" defer></script>
  </head>
  <body>
    <div class="pl-container">
      <h1>Działa!</h1>
      <button class="pl-button pl-button-primary" type="button" data-pl-modal-open="#okno">Otwórz okno</button>
    </div>

    <dialog class="pl-modal" id="okno" data-pl-modal>
      <div class="pl-modal-dialog">
        <div class="pl-modal-header">
          <h2 class="pl-modal-title">Plossy działa</h2>
          <button class="pl-close" type="button" aria-label="Zamknij" data-pl-modal-close></button>
        </div>
        <div class="pl-modal-body">
          <p>Style i skrypty wczytały się poprawnie.</p>
        </div>
        <div class="pl-modal-footer">
          <button class="pl-button pl-button-primary" type="button" data-pl-modal-close>Zamknij</button>
        </div>
      </div>
    </dialog>
  </body>
</html>
```

4. Zapisz plik i otwórz go w przeglądarce — kliknij go dwukrotnie w menedżerze plików.

Widzisz fioletowy przycisk, a po kliknięciu otwiera się okno? Plossy jest zainstalowane. Przycisk dowodzi, że działa CSS, a okno — że działa JavaScript.

Wiersz `<link>` wczytuje wygląd, a wiersz `<script>` — zachowanie komponentów. Liczba po `@` w adresie to wersja Plossy.

## Sposób 2: pliki na własnym dysku

To ten sam kod co wyżej, tylko pliki Plossy leżą obok twojej strony, a nie na cudzym serwerze.

1. Otwórz w przeglądarce oba adresy i zapisz każdy plik (<kbd>Ctrl</kbd>+<kbd>S</kbd>, na macOS <kbd>Cmd</kbd>+<kbd>S</kbd>) w folderze `moja-strona`:
   - `https://cdn.jsdelivr.net/npm/plossy@0.7/dist/plossy.min.css`
   - `https://cdn.jsdelivr.net/npm/plossy@0.7/dist/plossy.min.js`
2. Folder powinien teraz wyglądać tak:

```text
moja-strona/
├── index.html
├── plossy.min.css
└── plossy.min.js
```

3. W pliku `index.html` zamień dwa wiersze z adresami CDN na:

```html
<link rel="stylesheet" href="plossy.min.css" />
<script src="plossy.min.js" defer></script>
```

Strona działa teraz bez internetu. Na serwer wgrywasz cały folder, razem z oboma plikami Plossy.

## Sposób 3: npm

### Co to jest Node.js, npm i terminal

- **Node.js** to program, który uruchamia JavaScript poza przeglądarką. Korzystają z niego narzędzia do budowania stron.
- **npm** to program do pobierania gotowych bibliotek, takich jak Plossy. Instaluje się razem z Node.js — nie trzeba go pobierać osobno.
- **Terminal** to okno, w którym wpisujesz polecenia tekstem i zatwierdzasz je klawiszem <kbd>Enter</kbd>. Na Windowsie ten program nazywa się **cmd** (Wiersz polecenia), na macOS i Linuksie — **Terminal**. Gdy dalej piszemy „terminal”, na Windowsie chodzi o cmd.

### Krok 1: zainstaluj Node.js

**Windows**

1. Wejdź na [nodejs.org](https://nodejs.org/) i pobierz wersję oznaczoną **LTS**.
2. Uruchom pobrany instalator i klikaj **Next**, zostawiając ustawienia domyślne.
3. Otwórz cmd: kliknij **Start**, wpisz `cmd` i naciśnij <kbd>Enter</kbd>. Otworzy się czarne okno **Wiersz polecenia** — to jest twój terminal.

**macOS**

1. Wejdź na [nodejs.org](https://nodejs.org/) i pobierz wersję oznaczoną **LTS**.
2. Otwórz pobrany plik `.pkg` i przejdź przez instalator.
3. Otwórz terminal: naciśnij <kbd>Cmd</kbd>+<kbd>Spacja</kbd>, wpisz `Terminal` i naciśnij <kbd>Enter</kbd>.

**Linux**

1. Otwórz terminal (w Ubuntu: <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>T</kbd>).
2. Wejdź na [nodejs.org/en/download](https://nodejs.org/en/download), wybierz **Linux** i wykonaj po kolei podane tam polecenia. Wersja z repozytorium systemu (`apt install nodejs`) bywa za stara dla nowych narzędzi.

**Sprawdź, czy działa** — na każdym systemie wpisz w terminalu:

```bash
node -v
npm -v
```

Każde polecenie powinno wypisać numer wersji, np. `v22.12.0`. Jeśli zamiast tego widzisz błąd, zamknij terminal, otwórz go ponownie i spróbuj jeszcze raz.

### Krok 2: utwórz projekt

Plossy z npm potrzebuje narzędzia, które połączy pliki w gotową stronę. Tu używamy [Vite](https://vite.dev/) — jest szybkie i nie wymaga konfiguracji.

Przejdź w terminalu do folderu, w którym trzymasz projekty (polecenie `cd` zmienia folder), i utwórz projekt:

```bash
cd Documents
npm create vite@latest moja-strona -- --template vanilla
```

Kreator może zadać kilka pytań — odpowiedzi domyślne (klawisz <kbd>Enter</kbd>) są w porządku. Jeśli na końcu sam uruchomi stronę, zatrzymaj ją skrótem <kbd>Ctrl</kbd>+<kbd>C</kbd>.

### Krok 3: zainstaluj Plossy

```bash
cd moja-strona
npm install
npm install plossy
```

Pierwsze polecenie wchodzi do folderu projektu, drugie pobiera Vite, a trzecie — Plossy. Pobrane biblioteki trafiają do folderu `node_modules`. Niczego w nim nie zmieniaj.

### Krok 4: podłącz Plossy do strony

Otwórz folder `moja-strona` w edytorze. W pliku `src/main.js` usuń wszystko i wklej:

```js
import 'plossy/dist/plossy.min.css';
import Plossy from 'plossy';
```

W pliku `index.html` usuń wiersz `<div id="app"></div>` i w jego miejsce wklej przycisk oraz okno z [przykładu wyżej](#sposób-1-link-do-plików-cdn) — wszystko, co jest tam między `<body>` a `</body>`. Wiersz `<script type="module" …>` zostaw na swoim miejscu. Wierszy `<link>` i `<script>` z adresami CDN nie dodawaj: tutaj Plossy wczytuje plik `main.js`.

Na górze pliku zmień jeszcze `<html lang="en">` na `<html lang="pl">`. Plossy dobiera do tego atrybutu język swoich komunikatów, np. etykiety przycisków i błędy formularzy.

### Krok 5: uruchom stronę

```bash
npm run dev
```

Terminal wypisze adres, zwykle `http://localhost:5173`. Otwórz go w przeglądarce. Strona odświeża się sama po każdym zapisaniu pliku. Serwer zatrzymasz skrótem <kbd>Ctrl</kbd>+<kbd>C</kbd>.

Gotową stronę do wgrania na serwer tworzy polecenie `npm run build` — wynik trafia do folderu `dist`.

## Aktualizacja

- **CDN i pliki na dysku:** zmień numer wersji w adresie (np. `plossy@0.7` na nowszy) albo pobierz pliki jeszcze raz.
- **npm:** w folderze projektu wpisz `npm install plossy@latest`.

Co się zmieniło między wersjami, opisuje [lista zmian](https://github.com/plossy-ui/plossy/blob/main/CHANGELOG.md).

## Coś nie działa

| Objaw | Co sprawdzić |
| --- | --- |
| Strona wygląda jak zwykły HTML, bez stylów. | Czy wiersz `<link>` jest w sekcji `<head>` i czy adres albo nazwa pliku nie ma literówki. |
| Przycisk jest ładny, ale okno się nie otwiera. | Czy na stronie jest wiersz `<script>` i czy `id` okna zgadza się z wartością `data-pl-modal-open` (tu: `okno` i `#okno`). |
| Nie wiesz, co jest nie tak. | W przeglądarce, na otwartej stronie, naciśnij klawisz <kbd>F12</kbd> (na macOS <kbd>Cmd</kbd>+<kbd>Option</kbd>+<kbd>I</kbd>) albo kliknij stronę prawym przyciskiem myszy i wybierz **Zbadaj**. Otworzy się panel narzędzi — przejdź w nim do zakładki **Console** (Konsola). Błędy wczytywania plików są tam wypisane na czerwono. |
| `node` lub `npm`: „nie rozpoznano polecenia” albo „command not found”. | Zamknij terminal i otwórz go ponownie. Jeśli to nie pomaga, zainstaluj Node.js jeszcze raz. |
| Windows, PowerShell: „wykonywanie skryptów jest wyłączone w tym systemie”. | Użyj **Wiersza polecenia** (`cmd`) zamiast PowerShella. |
| `npm install` kończy się błędem `EACCES` (macOS, Linux). | Nie używaj `sudo`. Sprawdź, czy jesteś w folderze swojego projektu, a nie w folderze systemowym. |

## Co dalej

- [Wprowadzenie](/docs/start/wprowadzenie/) — mniejsze pliki CSS, pojedyncze komponenty i źródła SCSS.
- [Motywy i tokeny](/docs/start/motywy/) — ciemny motyw i własny kolor akcentu.
- [Style](/docs/start/style/) — dziesięć gotowych wyglądów do przełączenia jednym atrybutem.
- [JavaScript](/docs/start/javascript/) — jak sterować komponentami z własnego kodu.
