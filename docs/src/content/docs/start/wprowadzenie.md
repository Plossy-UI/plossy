---
title: Wprowadzenie
description: Plossy to kompletny zestaw do budowania stron — 96 gotowych komponentów, dziesięć stylów do wyboru jednym atrybutem, jasny i ciemny motyw, własny kolor marki. Bez żadnych zależności.
order: 1
---

## Czym jest Plossy

Plossy to kompletny zestaw do budowania stron i aplikacji: 96 gotowych komponentów — od przycisków i formularzy, przez okna, kalendarze i podpowiedzi, po slidery i przeciąganie elementów. Wszystko wygląda spójnie i ładnie od pierwszej chwili, a wygląd całej strony zmienisz jednym atrybutem.

- **Dziesięć stylów, ten sam kod** — dopisz `data-pl-style="flat"` (albo `elegant`, `glass`, `paper`…) i cała strona zmienia charakter: kroje pisma, kształty, cienie i animacje. Twój HTML zostaje bez zmian. Domyślny styl to **soft**.
- **Twój kolor marki w trzy sekundy** — kolor akcentu ustawisz trzema liczbami, a Plossy sam dobierze do niego odcienie przycisków, tła, ramek i obwódek — w jasnym i ciemnym motywie, z dobrym kontrastem (kolory liczone w nowoczesnej przestrzeni OKLCH).
- **Różny wygląd w różnych miejscach** — ciemny panel boczny, inny styl w jednej sekcji? Atrybuty stylu, motywu i akcentu działają na całej stronie albo na dowolnym jej fragmencie.
- **Zarządzany cykl życia: działa samo, także po doładowaniu treści** — komponenty uruchamiają się, gdy tylko pojawią się na stronie, także w treści doczytanej później (koszyk, filtry, kolejna strona produktów). Gdy znikną, Plossy sam po nich sprząta (nasłuchiwacze zdarzeń, liczniki czasu, trwające żądania), więc strona nie zwalnia z czasem i nie gubi pamięci.
- **Lekki i nowoczesny** — korzysta z tego, co nowe przeglądarki potrafią same (np. natywne okna `<dialog>`), zamiast dokładać ciężkie biblioteki. Zero zależności: jeden plik CSS i jeden JS — albo tylko te komponenty, których używasz.
- **Dla wszystkich** — obsługa klawiatury, czytników ekranu i ustawienia „ogranicz ruch”, teksty w języku strony, a także języki pisane od prawej, jak arabski. Wszystko sprawdzane automatycznymi testami.
- **Zgodność z Bootstrapem** — znane klasy, jak `d-flex`, `my-2` czy `col-md-6`, działają od razu.

## Instalacja

Pierwszy raz z Plossy? Skorzystaj z [instalacji krok po kroku](/docs/start/instalacja-krok-po-kroku/) dla Windowsa, macOS i Linuksa. Nie musisz wcześniej znać Node.js, npm ani Gita.

### NPM

```bash
npm install plossy
```

W projekcie z bundlerem (Vite, Astro, webpack…) zaimportuj gotowe pliki z paczki:

```js
import 'plossy/dist/plossy.min.css';
import Plossy from 'plossy';
```

Import JavaScriptu uruchamia automatyczną inicjalizację komponentów z atrybutów `data-pl-*`; obiekt `Plossy` daje dostęp do API (np. `Plossy.modal('#okno').show()`).

### CDN

Bez instalacji — dołącz pliki prosto ze strony:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.7/dist/plossy.min.css" />
<script src="https://cdn.jsdelivr.net/npm/plossy@0.7/dist/plossy.min.js" defer></script>
```

Skrypt udostępnia globalny obiekt `window.Plossy`.

### Tylko to, czego używasz

`plossy.min.css` zawiera wszystko, także warstwę zgodności z Bootstrapem. Nie używasz klas Bootstrapa? Załaduj zamiast niego `plossy.pure.min.css` — te same komponenty i wszystkie dziesięć stylów, bez tej warstwy:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.7/dist/plossy.pure.min.css" />
```

<!-- sizes -->
| Plik | Co to jest | Zminifikowany | gzip | Brotli |
| --- | --- | --- | --- | --- |
| `plossy.min.css` | Wszystko: rdzeń, wszystkie style, warstwa Bootstrapa | 624 kB | 86 kB | 62 kB |
| `plossy.pure.min.css` | Rdzeń i wszystkie style, bez warstwy Bootstrapa | 505 kB | 72 kB | 55 kB |
| `plossy.layered.min.css` | To samo co pure, w warstwach CSS — do istniejących motywów | 498 kB | 72 kB | 56 kB |
| `plossy.core.min.css` | Rdzeń z domyślnym stylem, oba motywy, wszystkie akcenty | 457 kB | 67 kB | 52 kB |
| `presets/{style}.min.css` | Jeden dodatkowy styl | ~9 kB | ~2 kB | ~1 kB |
| `plossy.bootstrap.min.css` | Klasy narzędziowe i siatka Bootstrapa | 194 kB | 25 kB | 18 kB |
| `plossy.min.js` | Wszystkie komponenty z ikonami | 282 kB | 84 kB | 71 kB |
| `import { modal } from 'plossy/modal'` | Jeden komponent ze wspólnym rdzeniem (po spakowaniu bundlerem) | 28 kB | 11 kB | 9 kB |
<!-- /sizes -->

Większość CDN-ów, w tym jsDelivr, wysyła pliki w formacie Brotli — to on faktycznie idzie przez sieć.

Najmniejszy wynik da sam rdzeń z dołożonymi tylko potrzebnymi częściami — w tej kolejności:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.7/dist/plossy.core.min.css" />
<!-- opcjonalnie: wybrany styl (data-pl-style="flat") -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.7/dist/presets/flat.min.css" />
<!-- opcjonalnie: klasy Bootstrapa (d-flex, col-md-6, .btn …) -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.7/dist/plossy.bootstrap.min.css" />
```

Rdzeń ma domyślny wygląd (styl „soft"), jasny i ciemny motyw oraz wszystkie akcenty. Pojedynczy preset dokłada 1–2 kB po gzip, a warstwa Bootstrapa ok. <!-- size:bootstrap -->25 kB<!-- /size -->.

### Wybrane komponenty JavaScript

Z bundlerem możesz importować pojedyncze komponenty zamiast całej biblioteki. Każdy import uruchamia automatyczną inicjalizację swojego komponentu z atrybutów `data-pl-*`:

```js
import { modal } from 'plossy/modal';        // modal('#okno').show(), modal.confirm('…')
import { Drop } from 'plossy/drop';          // klasa — np. do instanceof albo rozszerzania
import { tooltip } from 'plossy/tooltip';
```

Nazwa po ukośniku to nazwa komponentu z dokumentacji (`plossy/datepicker`, `plossy/height-match`…). Moduł eksportuje klasę komponentu (także jako `default`) i funkcję o nazwie z API, taką jak `Plossy.modal`. Sam modal z rdzeniem to ok. <!-- size:module -->11 kB<!-- /size --> po gzip, a cała biblioteka ok. <!-- size:js -->84 kB<!-- /size -->.

Wszystkie importy korzystają z jednego wspólnego rdzenia, więc można je mieszać z `import Plossy from 'plossy'` — żaden element nie uruchomi się dwa razy. `plossy/core` daje sam rdzeń: `register`, `Component`, `config`, `api` — do [własnych komponentów](/docs/start/javascript/#własny-komponent). Import pojedynczych komponentów nie tworzy globalnego `window.Plossy`.

### Źródła SCSS

Paczka zawiera źródła SCSS. Z Sassem 1.71+ (importer `pkg:`) możesz zbudować arkusz tylko z potrzebnych części:

```scss
@use 'pkg:plossy/scss/tokens';               // zmienne CSS: kolory, odstępy, motywy, akcenty
@use 'pkg:plossy/scss/base';                 // style bazowe elementów
@use 'pkg:plossy/scss/components/button';
@use 'pkg:plossy/scss/components/close';
@use 'pkg:plossy/scss/components/modal';
```

Nazwy plików nie zawsze pokrywają się z nazwami komponentów — pola formularzy, selecty, checkboksy i przełączniki są w `components/form`, pole kodu OTP w `components/otp`. Każda strona komponentu podaje swój plik na początku sekcji **API**.

`@use 'pkg:plossy'` wczytuje całość (to samo co `plossy.css`). Kompilator potrzebuje importera paczek — w Sassie z Node: `sass.compile(plik, { importers: [new sass.NodePackageImporter()] })`, z wiersza poleceń: `sass --pkg-importer=node`. Wygląd zmieniasz zmiennymi CSS (`--pl-…`, zob. [Motywy i tokeny](/docs/start/motywy/)), nie zmiennymi Sassa — w kolejnych wersjach nazwy plików SCSS mogą się zmieniać, stabilne są klasy i zmienne CSS.

### Pliki w paczce

| Plik | Do czego |
| --- | --- |
| `dist/plossy.min.css` | Wszystko: rdzeń, wszystkie style i zgodność z Bootstrapem. |
| `dist/plossy.pure.min.css` | Rdzeń i wszystkie style, bez zgodności z Bootstrapem. |
| `dist/plossy.layered.min.css` | To samo co `pure`, w warstwach kaskady CSS — CSS twojego motywu zawsze wygrywa. Zob. [E-commerce → Dodanie do istniejącego sklepu](/docs/guides/ecommerce/#dodanie-do-istniejącego-sklepu). |
| `dist/plossy.core.min.css` | Sam rdzeń: komponenty, narzędzia, motywy i akcenty. |
| `dist/presets/{nazwa}.min.css` | Jeden styl (`flat`, `glass`, `pop`…), ładowany po rdzeniu. |
| `dist/plossy.bootstrap.min.css` | Klasy Bootstrapa, ładowane po rdzeniu. |
| `dist/plossy.min.js` | Skrypt dla tagu `<script>` (globalne `Plossy`). |
| `dist/esm/` | Moduły ES dla bundlerów: `import Plossy from 'plossy'`, `plossy/core` i `plossy/{komponent}`. |
| `dist/plossy.esm.js` | Cała biblioteka w jednym module ES — do bezpośredniego ładowania, np. z CDN. |
| `dist/plossy.d.ts` | Deklaracje typów dla TypeScriptu — ładują się same. |
| `src/scss/` | Źródła SCSS (`pkg:plossy/scss/…`). |

Każdy plik CSS i `plossy.js` ma też wersję czytelną, bez `.min`.

Źródła JavaScriptu nie wchodzą do paczki NPM. Jeśli chcesz zbudować własną wersję, pobierz [repozytorium z GitHuba](https://github.com/plossy-ui/plossy) i uruchom `npm install`, a potem `npm run dist`.

Biblioteka nie dołącza krojów pisma. Domyślne tokeny wskazują na **Baloo Tamma 2** (tekst), **Bricolage Grotesque** (nagłówki) i **Geist Mono** (kod) z bezpiecznymi zamiennikami systemowymi — kroje podmienisz zmiennymi `--pl-font-sans`, `--pl-font-display` i `--pl-font-mono`.

## Pierwszy przykład

Klasy mają prefiks `pl-`, a zachowanie dodaje atrybut `data-pl-*`.

```html example center
<button class="pl-button pl-button-primary" type="button">
  Zaczynamy
  <span class="pl-button-arrow" data-pl-icon="arrow-right"></span>
</button>
<button class="pl-button" type="button">Dokumentacja</button>
<button class="pl-button pl-button-ghost" type="button">Pomiń</button>
```

## Jak czytać dokumentację

Każdy przykład składa się z **żywego podglądu** i **kodu** pod nim. Przycisk „Kopiuj" kopiuje kod aktywnej zakładki; gdy przykład wymaga skryptu lub stylów, znajdziesz je w zakładkach obok HTML. Na końcu każdej strony jest sekcja **API** z opcjami, metodami, zdarzeniami i klasami.

W nagłówku możesz przełączyć **motyw** (jasny / ciemny) i **akcent** — wszystkie przykłady reagują natychmiast.

## Konwencje nazw

| Wzorzec | Przykład | Znaczenie |
| --- | --- | --- |
| `.pl-{komponent}` | `.pl-card` | Komponent. |
| `.pl-{komponent}-{część}` | `.pl-card-body` | Część komponentu. |
| `.pl-{komponent}-{modyfikator}` | `.pl-button-primary`, `.pl-button-small` | Wariant, ton lub rozmiar. |
| `.pl-open`, `.pl-active`, `.pl-disabled` | | Stany. |
| `…@s`, `…@m`, `…@l`, `…@xl` | `.pl-width-1-2@m` | Wersja od breakpointu 640 / 960 / 1200 / 1600 px. |
| `data-pl-{komponent}` | `data-pl-accordion="multiple: true"` | Uruchamia skrypt komponentu i przekazuje opcje. |

## Obsługa przeglądarek

Plossy korzysta z tego, co nowoczesne przeglądarki potrafią same, więc potrzebuje w miarę aktualnej przeglądarki. Oto najstarsze wersje, w których działa wszystko:

| Przeglądarka | Od wersji | Wydana |
| --- | --- | --- |
| Chrome, Edge i inne przeglądarki na Chromium | 114 | 2023 |
| Safari (macOS oraz iPhone/iPad) | 17 | 2023 |
| Firefox | 128 | 2024 |

Minimum wyznacza najnowsza funkcja z listy: Popover API (podpowiedzi, menu rozwijane) w Chrome i Safari oraz `@property` (płynne animacje paska postępu) w Firefoksie. Starsze przeglądarki nie są blokowane, ale niektóre komponenty mogą w nich wyglądać lub działać gorzej. Każda zmiana jest testowana automatycznie w Chromium, Firefoksie i WebKicie (silniku Safari).

## Pod maską

To samo, tylko słowami, których używają programiści, porównując frameworki:

| Po ludzku | Technicznie |
| --- | --- |
| Dziesięć stylów, ten sam kod | Przełączane w locie presety wizualne na jednym HTML-u (`data-pl-style`) |
| Twój kolor marki w trzy sekundy | Parametryczny silnik kolorów OKLCH — stany pochodne liczone przez `color-mix()` |
| Wszystko wygląda spójnie | Spójny system wizualny oparty na współdzielonych tokenach (zmienne CSS `--pl-*`) |
| Różny wygląd w różnych miejscach | Motywy o zasięgu lokalnym: styl, motyw i akcent na dowolnym fragmencie drzewa DOM |
| Działa samo i sprząta po sobie | Deklaratywne komponenty z automatycznym zarządzaniem cyklem życia — start przez `MutationObserver`, zwalnianie zasobów przez `AbortController` |
| Lekki i nowoczesny | Oparty na natywnych API przeglądarki: `<dialog>`, Popover API, `:has()`, `@layer`, właściwości logiczne, `Intl` |
| Tylko to, czego używasz | Moduły ES z tree-shakingiem i wspólnym rdzeniem, źródła SCSS, deklaracje TypeScript |
| Dla wszystkich | Dostępność (klawiatura, zarządzanie fokusem, ARIA, ograniczanie ruchu) i internacjonalizacja (odmiana liczebników, RTL) |
| Pasuje do istniejącej strony | Niezależny od frameworka, zero zależności w runtime; wersja w warstwach kaskady dla istniejących motywów |
