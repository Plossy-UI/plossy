---
title: Zgodność z Bootstrapem
description: Znasz Bootstrapa? Jego klasy narzędziowe, siatka i helpery działają w Plossy od razu — w kolorach, promieniach i cieniach biblioteki.
order: 5
---

**Warstwa Bootstrapa jest opcjonalna.** To osobny plik, a nie część `plossy.min.css` — załaduj go po Plossy, gdy chcesz, żeby działały nazwy klas z Bootstrapa:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.12/dist/plossy.min.css" />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.12/dist/plossy.bootstrap.min.css" />
```

Sam Plossy nie potrzebuje ani Bootstrapa, ani tej warstwy: każdy komponent działa na samych klasach `pl-*`.

Arkusz CSS używa nazw z Bootstrapa 5 i klas wspólnych dla obu wersji, np. `.form-control`. Obsługuje też klasy Bootstrapa 4 `.sr-only`, `.sr-only-focusable`, `.custom-select` i jej rozmiary, `.custom-range`, `.no-gutters`, `.btn-block` oraz narzędzia lewego i prawego marginesu i wyrównania tekstu. Te dwie ostatnie grupy zachowują fizyczne strony w RTL. Kierunki logiczne zapewniają `.ms-*`, `.me-*`, `.text-start` i `.text-end`. Klasy takie jak `.close` i `.custom-control` wymagają odpowiedniej struktury Bootstrapa 5. Adapter JavaScript obsługuje opisane niżej widżety i atrybuty obu wersji.

Atrybuty Bootstrapa w adapterze zachowują swoją składnię. Przy zamianie na natywny Tooltip lub Popover Plossy zastosuj nowy podział tekstu i opcji. [Migration](/pl/docs/guides/migration/#tooltip-popover-notification)

## Narzędzia

Wszystkie popularne klasy narzędziowe mają te same nazwy i tę samą skalę co w Bootstrapie 5 (`0–5` = 0 / 0.25 / 0.5 / 1 / 1.5 / 3 rem), łącznie z wariantami responsywnymi `-sm`, `-md`, `-lg`, `-xl`, `-xxl`.

```html example
<div class="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 p-4 border rounded-4 bg-body-tertiary shadow-sm">
  <div>
    <p class="text-uppercase small fw-semibold text-primary mb-1">Plan Pro</p>
    <p class="h4 mb-1">49 zł / miesiąc</p>
    <p class="text-body-secondary mb-0">Nielimitowane projekty i priorytetowe wsparcie.</p>
  </div>
  <button class="pl-button pl-button-primary ms-md-auto" type="button">Wybieram</button>
</div>
```

## Siatka

`.container`, `.row`, `.col-*`, `.offset-*`, `.row-cols-*` oraz odstępy `.g-*`, `.gx-*`, `.gy-*` zachowują się identycznie jak w Bootstrapie (12 kolumn, breakpointy 576 / 768 / 992 / 1200 / 1400 px).

```html example
<div class="row g-3">
  <div class="col-12 col-md-8"><div class="p-3 rounded-3 bg-primary-subtle text-primary">.col-12 .col-md-8</div></div>
  <div class="col-6 col-md-4"><div class="p-3 rounded-3 bg-primary-subtle text-primary">.col-6 .col-md-4</div></div>
  <div class="col-6 col-md-4"><div class="p-3 rounded-3 bg-body-secondary">.col-6 .col-md-4</div></div>
  <div class="col-6 col-md-4"><div class="p-3 rounded-3 bg-body-secondary">.col-6 .col-md-4</div></div>
  <div class="col-6 col-md-4"><div class="p-3 rounded-3 bg-body-secondary">.col-6 .col-md-4</div></div>
</div>
```

```html example
<div class="row row-cols-2 row-cols-lg-4 g-2 text-center">
  <div class="col"><div class="py-3 border rounded-3">1</div></div>
  <div class="col"><div class="py-3 border rounded-3">2</div></div>
  <div class="col"><div class="py-3 border rounded-3">3</div></div>
  <div class="col"><div class="py-3 border rounded-3">4</div></div>
</div>
```

## Kolory i tła

Klasy kolorów korzystają z tokenów Plossy, więc reagują na motyw i akcent.

```html example row
<span class="px-3 py-2 rounded-pill text-bg-primary">text-bg-primary</span>
<span class="px-3 py-2 rounded-pill text-bg-success">text-bg-success</span>
<span class="px-3 py-2 rounded-pill text-bg-warning">text-bg-warning</span>
<span class="px-3 py-2 rounded-pill text-bg-danger">text-bg-danger</span>
<span class="px-3 py-2 rounded-pill bg-info-subtle text-info">bg-info-subtle</span>
<span class="px-3 py-2 rounded-pill text-bg-dark">text-bg-dark</span>
```

## Komponenty

Najczęściej używane klasy komponentów Bootstrapa są aliasami komponentów Plossy — istniejący kod HTML dostaje nowy wygląd bez zmian.

```html example
<div class="row g-4">
  <div class="col-md-6">
    <div class="card">
      <div class="card-header"><h5 class="card-title">Nowe konto</h5></div>
      <div class="card-body">
        <div class="mb-3">
          <label class="form-label" for="demo-bs-email">E-mail</label>
          <input class="form-control" id="demo-bs-email" type="email" placeholder="ty@firma.pl" />
          <div class="form-text">Nie udostępniamy adresu nikomu.</div>
        </div>
        <div class="mb-3">
          <label class="form-label" for="demo-bs-plan">Plan</label>
          <select class="form-select" id="demo-bs-plan">
            <option>Starter</option>
            <option>Pro</option>
          </select>
        </div>
        <div class="form-check form-switch mb-3">
          <input class="form-check-input" type="checkbox" id="demo-bs-news" checked />
          <label class="form-check-label" for="demo-bs-news">Newsletter</label>
        </div>
        <div class="d-flex gap-2">
          <button class="btn btn-primary" type="button">Załóż konto</button>
          <button class="btn btn-outline-secondary" type="button">Anuluj</button>
        </div>
      </div>
    </div>
  </div>
  <div class="col-md-6">
    <div class="alert alert-success mb-3" role="alert">Płatność została zaksięgowana.</div>
    <ul class="list-group mb-3">
      <li class="list-group-item d-flex justify-content-between align-items-center">Faktury <span class="badge">12</span></li>
      <li class="list-group-item d-flex justify-content-between align-items-center">Zamówienia <span class="badge">4</span></li>
      <li class="list-group-item">Ustawienia</li>
    </ul>
    <div class="d-flex flex-wrap gap-2 align-items-center">
      <button class="btn btn-success btn-sm" type="button">Mały</button>
      <button class="btn btn-danger" type="button">Usuń</button>
      <button class="btn btn-light" type="button">Light</button>
      <button class="btn btn-link" type="button">Link</button>
      <span class="spinner-border spinner-border-sm" role="status"></span>
    </div>
  </div>
</div>
```

| Bootstrap | Plossy |
| --- | --- |
| `btn`, `btn-{ton}`, `btn-outline-{ton}`, `btn-sm`, `btn-lg`, `btn-link`, `btn-group`, `btn-close` | [Button](/docs/elements/button/), [Close](/docs/elements/close/) |
| `card`, `card-body`, `card-header`, `card-footer`, `card-title`, `card-subtitle`, `card-text`, `card-img-top` | [Card](/docs/elements/card/) |
| `form-control`, `form-select`, `form-label`, `form-text`, `form-check`, `form-check-input`, `form-switch`, `form-range`, `form-floating`, `input-group`, `input-group-text`, `is-valid`, `is-invalid` | [Form](/docs/forms/form/) |
| `alert`, `alert-{ton}`, `alert-heading` | [Alert](/docs/elements/alert/) |
| `badge` | [Label](/docs/elements/label/) |
| `table`, `table-striped`, `table-hover`, `table-bordered`, `table-sm` | [Table](/docs/elements/table/) |
| `list-group`, `list-group-item`, `list-group-flush` | [List](/docs/elements/list/) |
| `spinner-border`, `spinner-grow` | [Spinner](/docs/elements/spinner/) |

> **Modal, offcanvas, dropdown, collapse, accordion, tabs, tooltip, popover, toast, carousel, scrollspy i navbar** mają w Bootstrapie własną strukturę HTML i własny skrypt. Warstwa zgodności zawiera ich style, a zachowanie daje opcjonalny adapter opisany niżej.

## Adapter JavaScript

`plossy.bootstrap.min.js` uruchamia kod HTML napisany pod skrypt Bootstrapa 4 i 5 — bez Bootstrapa. Jest po to, żeby moduły i gotowe szablony, których nie możesz przepisać, działały w motywie bez Bootstrapa.

```html
<link rel="stylesheet" href="plossy.min.css">
<link rel="stylesheet" href="plossy.bootstrap.min.css">
<script src="plossy.min.js" defer></script>
<script src="plossy.bootstrap.min.js" defer></script>
```

Adapter jest samodzielny: nie wymaga `plossy.min.js`, ale wymaga `plossy.bootstrap.min.css`, bo stamtąd pochodzą style okien, menu i paneli.

| Co działa | Szczegóły |
| --- | --- |
| Atrybuty | `data-bs-toggle`, `data-bs-target`, `data-bs-dismiss`, `data-bs-parent`, `data-bs-backdrop`, `data-bs-keyboard`, `data-bs-scroll`, `data-bs-auto-close`, `data-bs-placement`, `data-bs-trigger`, `data-bs-title`, `data-bs-content`, `data-bs-config` (Bootstrap 5), `data-bs-delay`, `data-bs-autohide`, `data-bs-ride`, `data-bs-interval`, `data-bs-slide`, `data-bs-slide-to`, `data-bs-spy`, `data-bs-offset` oraz odpowiedniki pojedynczych atrybutów z Bootstrapa 4 bez `bs-` (`data-toggle`, `data-target`, `data-dismiss`…) |
| Widżety | modal, offcanvas, dropdown, collapse (też accordion i przycisk navbara), tab / pill / list, tooltip, popover, toast, carousel, scrollspy, zamykanie alertu, przycisk-przełącznik (`data-bs-toggle="button"`) |
| Zdarzenia | `show` / `shown` / `hide` / `hidden` z końcówką `.bs.modal`, `.bs.offcanvas`, `.bs.dropdown`, `.bs.collapse`, `.bs.tab`, `.bs.tooltip`, `.bs.popover`, `.bs.toast`; `inserted.bs.tooltip` / `.bs.popover`; `slide.bs.carousel` / `slid.bs.carousel`; `activate.bs.scrollspy`; `hidePrevented.bs.modal`; `close.bs.alert` / `closed.bs.alert`. `preventDefault()` na `show`, `hide` i `slide` zatrzymuje akcję. Zdarzenia trafiają do `addEventListener` i, jeśli na stronie jest jQuery, do `$(…).on()` |
| API | `bootstrap.Modal`, `Offcanvas`, `Dropdown`, `Collapse`, `Tab`, `Tooltip`, `Popover`, `Toast`, `Carousel`, `ScrollSpy`, `Alert` z `getInstance()`, `getOrCreateInstance()`, `dispose()` i metodami danego widżetu (`show()`, `hide()`, `toggle()`, `next()`, `prev()`, `to()`, `cycle()`, `pause()`, `refresh()`, `setContent()`…). Z jQuery także `$('#okno').modal('show')`, `.collapse('toggle')`, `.tab('show')`, `.tooltip()`, `.toast('show')`, `.carousel('next')` |
| Klawiatura i dostępność | Esc zamyka, Tab nie wychodzi poza okno, strzałki w menu, między zakładkami i w karuzeli, `aria-expanded`, `aria-selected`, `aria-modal`, `aria-describedby`, powrót fokusu po zamknięciu |

Czym adapter różni się od Bootstrapa:

- **Kolejność obsługi kliknięcia w modalu.** Zarówno `data-toggle="modal"`, jak i `data-bs-toggle="modal"` działają po dotarciu kliknięcia do dokumentu w fazie bąbelkowania. Bootstrap 5 obsługuje swój atrybut wcześniej, w fazie przechwytywania. W Plossy `stopPropagation()` w obsłudze przycisku blokuje przełączenie z atrybutu. Samo `preventDefault()` anuluje akcję domyślną przeglądarki, a anulowanie `show.bs.modal` lub `hide.bs.modal` blokuje akcję modala. Dla jednego kliknięcia wybierz jeden sposób otwierania: atrybut albo własny handler wywołujący `show()`. Połączenie obu sposobów może zamknąć okno zaraz po jego otwarciu.
- **Tooltip i popover nie wymagają inicjalizacji.** W Bootstrapie trzeba wywołać `new bootstrap.Tooltip(el)` dla każdego elementu; tutaj wystarczy atrybut `data-bs-toggle="tooltip"` — instancja powstaje przy pierwszym najechaniu, fokusie albo kliknięciu. Kod, który inicjalizuje je ręcznie, działa bez zmian.
- **HTML w tooltipie i popoverze tylko z JavaScriptu.** `data-bs-html="true"` jest ignorowane, bo atrybuty `data-*` w sklepach i CMS-ach mogą pochodzić od użytkowników. `new bootstrap.Popover(el, { html: true, content: '<b>…</b>' })` działa. Gdy przy `html: true` treść i tak jest czytana z atrybutu (`title`, `data-bs-title`, `data-bs-content`), adapter najpierw ją oczyszcza: zostaje proste formatowanie (`b`, `i`, `a`, `img`, listy…), a znikają skrypty, atrybuty `on*` i adresy `javascript:`. Treść przekazana z JavaScriptu trafia do dymka bez zmian. Jeżeli funkcja tytułu nie zwróci wartości, adapter sanitizuje zastępczy tytuł odczytany z elementu.
- **Opcje JSON.** `data-bs-config='{"keyboard":false,"backdrop":"static"}'` podaje ustawienia domyślne widżetu. Pojedynczy atrybut ma pierwszeństwo przed JSON-em, a jawne opcje JavaScriptu mają pierwszeństwo przed oboma. Adapter sprawdza obsługiwane klucze i typy osobno dla każdego widżetu. Pomija błędny JSON, nieznane klucze i niepoprawne wartości. Tooltip i Popover nadal przyjmują zaufany HTML i własny kontener tylko z JavaScriptu.
- **Opóźnienia.** W Toast `data-bs-delay` określa czas do automatycznego ukrycia. Tooltip i Popover przyjmują liczbę milisekund lub osobne opóźnienia pokazania i ukrycia, np. `data-bs-delay='{"show":150,"hide":80}'`. Opóźnienia dotyczą najechania, fokusu i kliknięcia. Wywołania `show()`, `hide()` i `toggle()` działają od razu. Wyłączenie tooltipa lub popovera blokuje jego otwarcie i anuluje oczekujące pokazanie. Zaplanowane ukrycie nadal następuje po swoim opóźnieniu.
- **Pozycjonowanie.** Menu, tooltip i popover korzystają z pozycjonowania Plossy względem obszaru widocznego. Do Tooltip i Popover służy `placement`, a do menu klasy kierunku rozwijania. `popperConfig` zależy od modyfikatorów Poppera i po podaniu wyświetla ostrzeżenie. Opcje Poppera `offset` i `boundary` są pomijane.
- **Karuzela** obsługuje przesuwanie i `carousel-fade`, strzałki, wskaźniki, autoodtwarzanie, pauzę po najechaniu i gest przesunięcia palcem.
- **Navbar** to style (`.navbar`, `.navbar-nav`, `.navbar-toggler`, `.navbar-expand-{sm…xxl}`); jego przycisk działa przez collapse. Klasy kolorów `navbar-dark` / `navbar-light` / `bg-*` nie zmieniają kolorów — pasek bierze je z tokenów Plossy.
- **Gdy na stronie jest prawdziwy Bootstrap** (`window.bootstrap` albo rozpoznane wtyczki jQuery Bootstrapa 4 lub 5), adapter nic nie robi — nie ma podwójnej obsługi. Dotyczy to też Bootstrapa załadowanego później niż adapter: od tej chwili adapter przestaje reagować i zamyka swoje otwarte widżety, gdy wykryje przejęcie obsługi po załadowaniu skryptu lub przy kolejnej interakcji. Otwartych widżetów nie przekazuje Bootstrapowi — ładuj jedną z tych bibliotek, nie obie. Adapter zachowuje istniejące wtyczki innych bibliotek, także wtyczkę o nazwie `modal`.
- **Sprząta po sobie sam.** Gdy otwarty modal, offcanvas, dropdown albo element z tooltipem zniknie ze strony (np. podmieniony odpowiedzią AJAX), adapter usuwa tło, dymek i blokadę przewijania. `dispose()` zamyka widżet od razu, bez zdarzeń i także wtedy, gdy `hide.bs.*` zostało anulowane, oraz odpina wszystkie nasłuchy. `new bootstrap.Modal(el)` na elemencie, który ma już instancję, zwraca tę samą instancję. Metody instancji po `dispose()` nic nie robią, a `dispose()` wywołane w obsłudze `show.bs.*` anuluje otwarcie. Element przeniesiony w inne miejsce strony w tym samym zadaniu zachowuje instancję i stan.
- **Fokus zostaje w otwartym modalu.** Poza nim może znaleźć się tylko w tym, co do modala należy: w natywnym `<dialog>` otwartym nad nim albo w okienku, którego wyzwalacz jest w modalu i wskazuje na nie przez `aria-describedby`, `aria-controls`, `aria-owns` lub `popovertarget` — także w okienku otwartym z takiego okienka. Klawisz Tab w takim okienku obsługuje ono samo; Tab w modalu dalej krąży po modalu.
- **`bootstrap.Modal.VERSION`** ma wartość `5.3.3`, bo sprawdzają ją moduły — oznacza wersję API, na której adapter się wzoruje, a nie pełną zgodność z nią.
- **Razem z komponentami Plossy.** Modal i offcanvas adaptera liczą blokadę przewijania wspólnie z modalem, offcanvasem i lightboxem Plossy, bez względu na to, jak Plossy jest załadowane — `plossy.min.js`, paczka ESM czy pojedyncze moduły — i w dowolnej kolejności zamykania: strona przewija się znowu, gdy zamknie się ostatnie z nich. Komponenty Plossy działają w modalu i offcanvasie adaptera: kalendarz datepickera, popover i tooltip są w DOM poza modalem, a mimo to liczą się jako jego część; combobox i drop zostają w środku. Esc zamyka jedną rzecz naraz — najpierw otwartą listę, kalendarz, tooltip, popover albo drop, potem modal — także w drugą stronę: dropdown adaptera otwarty w modalu Plossy zamyka się przed nim. Blokada wymaga arkusza adaptera, który zawsze jest ładowany razem z `plossy.min.css` albo `plossy.core.min.css`; adapter i Plossy powinny pochodzić z tego samego wydania.
- **TypeScript.** `dist/plossy.bootstrap.d.ts` opisuje to, co adapter naprawdę ma: jedenaście klas z opcjami, metodami i zdarzeniami (`show.bs.modal`…) oraz globalny obiekt `bootstrap`. Wczytasz je przez `import 'plossy/dist/plossy.bootstrap.js'`. Plik jest zwykłym skryptem, który definiuje obiekt globalny i niczego nie eksportuje, dlatego klasy można importować tylko jako typy (`import type { Modal } from 'plossy/dist/plossy.bootstrap.js'`); w działającym kodzie używaj `bootstrap.Modal`. API Bootstrapa, którego adapter nie implementuje (`bootstrap.Button`, `popperConfig`…), nie jest zadeklarowane, więc kompilator je wskaże. Wywołania wtyczek jQuery (`$(el).modal('show')`) działają, ale nie mają typów.
- **`autoClose` z JavaScriptu.** `new bootstrap.Dropdown(el, { autoClose: 'outside' })` działa tak jak atrybut `data-bs-auto-close`.
- Wygląd pochodzi z Plossy: modal, offcanvas, dropdown, zakładki, pigułki, akordeon, tooltip i popover dziedziczą style odpowiednich komponentów Plossy, a toast, karuzela i navbar są zbudowane na tokenach Plossy. Nie jest identyczny z Bootstrapem co do piksela. Kod, który sięga do prywatnych pól Bootstrapa (`_config`, `_popper`), może wymagać poprawki.

- **Brak elementu docelowego.** `getInstance()` zwraca `null`. `getOrCreateInstance()` i konstruktor dla brakującego celu albo błędnego selektora zwracają nieaktywną instancję. Jej metody, w tym wielokrotne `dispose()`, nie zmieniają strony. Z chwilą pojawienia się elementu kolejne wywołanie fabryki może go zainicjalizować. Bootstrap 5.3.3 nie gwarantuje takiego zachowania, a w Bootstrapie 4.6.2 wywołanie wtyczki jQuery na pustym zbiorze działa bez tworzenia instancji. [Bootstrap 5](https://github.com/twbs/bootstrap/blob/v5.3.3/js/src/modal.js#L60-L70) · [Bootstrap 4](https://github.com/twbs/bootstrap/blob/v4.6.2/js/src/modal.js#L498-L511)


## Zakres

| Grupa | Klasy |
| --- | --- |
| Wyświetlanie | `d-none`, `d-block`, `d-flex`, `d-grid`, `d-inline-flex` … + `d-{bp}-*`, `d-print-*` |
| Flex | `flex-row`, `flex-column`, `flex-wrap`, `flex-fill`, `flex-grow-1`, `justify-content-*`, `align-items-*`, `align-self-*`, `align-content-*`, `order-*` |
| Odstępy | `m-*`, `mt- mb- ms- me- mx- my-`, `p-*`, `pt- …`, `gap-*`, `row-gap-*`, `column-gap-*`, `*-auto`, ujemne `m*-n1…n5` |
| Siatka | `container`, `container-fluid`, `container-{bp}`, `row`, `col`, `col-{1–12}`, `col-{bp}-*`, `col-auto`, `offset-*`, `row-cols-*`, `g-*`, `gx-*`, `gy-*` |
| Rozmiary | `w-25 … w-100`, `w-auto`, `h-*`, `mw-100`, `mh-100`, `vw-100`, `vh-100`, `min-vh-100` |
| Tekst | `text-start / -center / -end`, `fs-1 … fs-6`, `fw-*`, `fst-*`, `lh-*`, `text-uppercase`, `text-truncate`, `text-nowrap`, `text-break`, `text-decoration-*`, `lead`, `small`, `h1 … h6`, `display-1 … display-6`, `font-monospace` |
| Kolory | `text-{ton}`, `text-body`, `text-body-secondary`, `text-muted`, `bg-{ton}`, `bg-{ton}-subtle`, `bg-body`, `bg-light`, `bg-dark`, `text-bg-{ton}`, `border-{ton}`, `opacity-*` |
| Ramki i kształt | `border`, `border-top …`, `border-0`, `border-1 … 5`, `rounded`, `rounded-0 … 5`, `rounded-circle`, `rounded-pill`, `rounded-top …`, `shadow-sm`, `shadow`, `shadow-lg`, `shadow-none` |
| Pozycja | `position-*`, `top-0 / 50 / 100`, `start-*`, `end-*`, `bottom-*`, `translate-middle`, `fixed-top`, `sticky-top`, `z-0 … z-3` |
| Helpery | `hstack`, `vstack`, `vr`, `ratio ratio-16x9`, `stretched-link`, `visually-hidden`, `clearfix`, `img-fluid`, `img-thumbnail`, `list-unstyled`, `list-inline`, `overflow-*`, `visible`, `invisible`, `pe-none`, `user-select-*`, `float-*`, `object-fit-*`, `align-*` |

## Który plik załadować

Warstwa jest zawsze osobnym plikiem, `plossy.bootstrap.min.css` (ok. <!-- size:bootstrap -->39 kB<!-- /size --> po gzip), ładowanym po jednym z tych:

| Plik | Style | Po gzip |
| --- | --- | --- |
| `plossy.min.css` | wszystkie dziesięć | <!-- size:css -->76 kB<!-- /size --> |
| `plossy.core.min.css` | tylko domyślny | <!-- size:core -->72 kB<!-- /size --> |

W Sassie: `@use 'pkg:plossy/scss/plossy';`, a potem `@use 'pkg:plossy/scss/plossy.bootstrap' as bootstrap;`.

Nie ładuj warstwy obok prawdziwego Bootstrapa ani w motywie, który już używa jego nazw klas — zmieniłaby wygląd `.btn`, `.card` i `.form-control` tego motywu.

Do wersji 0.8 warstwa była wbudowana w `plossy.min.css`. Jeśli twoje strony używają klas Bootstrapa, przy aktualizacji dodaj drugi plik. `plossy.pure.min.css` to teraz ten sam plik co `plossy.min.css` i zniknie w wersji 1.0.
