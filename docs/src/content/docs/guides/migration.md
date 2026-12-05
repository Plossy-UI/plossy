---
title: Migracja z Bootstrapa i UIkita
description: Przenieś istniejącą stronę na Plossy krok po kroku — bez przepisywania HTML-a pierwszego dnia. Co działa od razu, co wymaga drobnej zmiany i na co uważać.
order: 1
badge: Nowy
---

## Trzy drogi migracji

Nie musisz przepisywać wszystkiego naraz. Wybierz tempo, które pasuje do projektu:

1. **Podmień pliki, zostaw HTML.** [Warstwa zgodności z Bootstrapem](/docs/start/bootstrap/) rozumie siatkę, klasy pomocnicze i najczęstsze klasy komponentów (`btn`, `card`, `form-control`, `alert`, `badge`, `table`…). Strona od razu dostaje wygląd i motywy Plossy.
2. **Migruj stopniowo.** Stare strony zostaw bez zmian, a nowe sekcje buduj na klasach `pl-*`. Jedno i drugie działa obok siebie, więc możesz przenosić szablon po szablonie.
3. **Przejdź w całości.** Zamień klasy i atrybuty na odpowiedniki z Plossy, usuń warstwę zgodności i ładuj sam rdzeń — wynik będzie najmniejszy i najczystszy.

## Krok 1: podmień pliki

```html
<!-- Przed -->
<link rel="stylesheet" href="bootstrap.min.css">
<script src="bootstrap.bundle.min.js" defer></script>

<!-- Po: Plossy z warstwą zgodności z Bootstrapem -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.9/dist/plossy.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.9/dist/plossy.bootstrap.min.css">
<script src="https://cdn.jsdelivr.net/npm/plossy@0.9/dist/plossy.min.js" defer></script>
```

Ten kod z Bootstrapa działa bez zmian — a tuż obok stoi komponent Plossy:

```html example
<div class="row g-3">
  <div class="col-md-6">
    <div class="card">
      <div class="card-body">
        <h5 class="card-title">Lniany pled</h5>
        <p class="card-text text-body-secondary">Klasy z Bootstrapa, wygląd Plossy — motyw i akcent działają automatycznie.</p>
        <button class="btn btn-primary" type="button" data-pl-modal-open="#demo-migration-modal">Szybki podgląd</button>
        <button class="btn btn-outline-secondary" type="button" data-pl-tooltip="Zapisano na liście">♡</button>
      </div>
    </div>
  </div>
  <div class="col-md-6">
    <div class="alert alert-success">Darmowa dostawa dla tego zamówienia.</div>
    <div class="d-flex gap-2 align-items-center">
      <span class="badge">Nowość</span>
      <span class="spinner-border spinner-border-sm" role="status"></span>
      <span class="text-body-secondary small">Wczytuję rekomendacje…</span>
    </div>
  </div>
</div>

<dialog class="pl-modal" id="demo-migration-modal" data-pl-modal>
  <div class="pl-modal-dialog">
    <div class="pl-modal-header">
      <h2 class="pl-modal-title">Lniany pled</h2>
      <button class="pl-close" type="button" aria-label="Zamknij" data-pl-modal-close></button>
    </div>
    <div class="pl-modal-body"><p>Modal Plossy otwarty przyciskiem ostylowanym klasami Bootstrapa.</p></div>
  </div>
</dialog>
```

## Krok 2: zamień komponenty JavaScript

Docelowo komponenty interaktywne używają własnego kodu HTML Plossy i atrybutów `data-pl-*`. Większość zmian jest mechaniczna — tabela niżej. Na czas przejścia, albo dla kodu, którego nie możesz przepisać (moduły, gotowe szablony), [adapter Bootstrapa](/docs/start/bootstrap/#adapter-javascript) uruchamia atrybuty `data-bs-*` bez zmian w HTML.

| Bootstrap | Plossy |
| --- | --- |
| Modal: `<div class="modal">` + `data-bs-toggle="modal" data-bs-target="#x"` | [Modal](/docs/overlays/modal/): `<dialog class="pl-modal" id="x" data-pl-modal>` + `data-pl-modal-open="#x"` |
| Offcanvas: `data-bs-toggle="offcanvas"` | [Offcanvas](/docs/overlays/offcanvas/): `<dialog class="pl-offcanvas" data-pl-offcanvas>` + `data-pl-offcanvas-open="#x"` |
| Dropdown: `.dropdown-menu` + `data-bs-toggle="dropdown"` | [Drop](/docs/overlays/drop/): element `.pl-drop` z `data-pl-drop` umieszczony zaraz za przyciskiem |
| Collapse: `data-bs-toggle="collapse"` | [Toggle](/docs/interactive/toggle/): `data-pl-toggle="#x"` |
| Zakładki: `.nav-tabs` + `data-bs-toggle="tab"` | [Tab](/docs/navigation/tab/) + [Switcher](/docs/interactive/switcher/): `<ul class="pl-tab" data-pl-switcher>` |
| Accordion | [Accordion](/docs/interactive/accordion/): `.pl-accordion` + `data-pl-accordion` |
| Carousel | [Slideshow](/docs/interactive/slideshow/) albo [Slider](/docs/interactive/slider/) |
| Tooltip: `data-bs-toggle="tooltip" title="…"` | [Tooltip](/docs/overlays/tooltip/): `data-pl-tooltip="…"` |
| Popover | [Popover](/docs/overlays/popover/): `data-pl-popover="title: …; content: …"` |
| Toast | [Notification](/docs/overlays/notification/): `Plossy.notification('Zapisano', { status: 'success' })` |
| Navbar ze zwijaniem | [Navbar](/docs/navigation/navbar/) + `.pl-navbar-toggle` |

Z poziomu JavaScriptu:

```js
// Bootstrap
bootstrap.Modal.getOrCreateInstance('#cart').show();
document.querySelector('#cart').addEventListener('shown.bs.modal', onShown);

// Plossy
Plossy.modal('#cart').show();
document.querySelector('#cart').addEventListener('pl:shown', onShown);
```

W przeciwieństwie do Bootstrapa nigdy nie musisz inicjalizować komponentów ręcznie — ani po nich sprzątać: Plossy sam uruchamia komponenty dodane później (AJAX, SPA) i porządkuje te, które usuniesz.

## Krok 3: motywy zamiast zmiennych Sass

Bootstrapa dostosowuje się zmiennymi Sass i ponownym budowaniem. W Plossy wszystko jest zmienną CSS, którą ustawisz w działającej stronie — bez kroku budowania:

```css
:root {
  --pl-accent-h: 150;     /* odcień koloru Twojej marki */
  --pl-radius-md: 6px;
}
```

Te linijki wygeneruje [kreator motywu](/kreator/), a cały charakter strony zmienisz jednym [stylem (presetem)](/docs/start/style/).

## Krok 4 (opcjonalny): usuń warstwę zgodności

Gdy szablony używają już klas `pl-*`, usuń linijkę z `plossy.bootstrap.min.css` — to około <!-- size:bootstrap -->35 kB<!-- /size --> mniej po kompresji gzip. Sam `plossy.min.css` w zupełności wystarczy:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.9/dist/plossy.min.css">
```

## Przejście z UIkita

Nazewnictwo Plossy wyda się znajome: większość klas ma ten sam schemat z prefiksem `pl-` (`uk-flex` → `pl-flex`, `uk-child-width-1-3@s` → `pl-child-width-1-3@s`, `uk-margin-small-top` → `pl-margin-small-top`), a atrybuty komponentów dostają prefiks `data-` i tę samą składnię opcji `klucz: wartość` (`uk-switcher` → `data-pl-switcher`, `uk-sticky="offset: 80"` → `data-pl-sticky="offset: 80"`).

Różnice, o których warto wiedzieć:

| UIkit | Plossy |
| --- | --- |
| `<div class="uk-modal" uk-modal>` | `<dialog class="pl-modal" data-pl-modal>` — natywny dialog (pułapka fokusu i górna warstwa w gratisie) |
| `uk-toggle="target: #x"` na przycisku modala | `data-pl-modal-open="#x"` (dla modali i offcanvas); `data-pl-toggle` do pokazywania i ukrywania |
| `uk-card-default`, `uk-card-primary` | `pl-card` ma już styl; warianty znajdziesz na stronie [Card](/docs/elements/card/) |
| `uk-icon="heart"` | `data-pl-icon="heart"` — nazwy ikon [Lucide](https://lucide.dev), które czasem się różnią |
| `uk-light` | `pl-light` |
| `UIkit.modal(el).show()`, zdarzenie `shown` | `Plossy.modal(el).show()`, zdarzenie `pl:shown` |

## Uczciwie o ograniczeniach

- **`data-bs-*` tylko przez opcjonalny adapter.** Bez `plossy.bootstrap.min.js` interaktywne komponenty Bootstrapa wymagają drobnych zmian w HTML-u z kroku 2.
- **API Sass z Bootstrapa nie przechodzi** (zmienne, mapy, miksiny). Plossy konfiguruje się zmiennymi CSS.
- **Wtyczki oparte na JavaScripcie Bootstrapa** (np. wtyczki jQuery wywołujące `$.fn.modal`) go nie znajdą.
- **Bootstrap Icons nie są dołączone** — Plossy ma ikony Lucide. Jeśli korzystasz z fontu ikon, zostaw go.
- **Tylko nowoczesne przeglądarki** — Plossy używa `oklch`, `:has` i Popover API, więc celuje w aktualne Chrome, Edge, Firefoksa i Safari (Bootstrap 5 obsługuje nieco starsze wersje).
- **Układ od prawej do lewej działa bez osobnej wersji** — jeden arkusz dla obu kierunków, przełączany atrybutem `dir="rtl"`. Zob. [Języki pisane od prawej](/docs/start/rtl/).

## Lista kontrolna

1. Podmień pliki CSS i JS.
2. Sprawdź każdą stronę z modalami, dropdownami, zakładkami i tooltipami — przerób je według tabeli powyżej.
3. Zamień wywołania `bootstrap.*` i zdarzenia `*.bs.*` w swoich skryptach.
4. Przenieś zmienne Sass do zmiennych CSS (albo wygeneruj je w [kreatorze motywu](/kreator/)).
5. Ustaw `<html lang="…">` — teksty komponentów dopasują się do niego (patrz [Języki](/docs/start/jezyki/)).
6. Gdy skończysz z klasami Bootstrapa, usuń `plossy.bootstrap.min.css`. Jeśli używasz tylko domyślnego stylu, możesz też przejść na `plossy.core.min.css`.
