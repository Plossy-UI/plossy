---
title: Plossy z Tailwind CSS
description: Tailwind do układu i odstępów, Plossy do gotowych, interaktywnych komponentów — modali, menu, kalendarzy, sliderów. Poprawna konfiguracja z warstwami CSS, wspólny tryb ciemny i kolory z Tailwinda jako tokeny Plossy.
order: 7
badge: Nowy
---

## Po co łączyć

Tailwind świetnie sprawdza się w układzie i jednorazowych stylach, ale nie ma komponentów ani JavaScriptu — dlatego projekty dokładają Headless UI, Flowbite, Preline albo DaisyUI do modali, menu i podobnych elementów. Tę rolę może przejąć Plossy:

- **Interaktywne komponenty bez pisania JavaScriptu** — [modal](/docs/overlays/modal/), [drop](/docs/overlays/drop/), [offcanvas](/docs/overlays/offcanvas/), [tooltip](/docs/overlays/tooltip/), [datepicker](/docs/forms/datepicker/), [combobox](/docs/forms/combobox/), [slider](/docs/interactive/slider/), [walidacja](/docs/forms/validation/) i więcej, uruchamiane atrybutem `data-pl-*`.
- **Bez kolizji klas** — klasy Plossy mają przedrostek `pl-`.
- **Krótszy HTML tam, gdzie chcesz** — `pl-button pl-button-primary` zamiast kilkunastu klas narzędziowych, a klasy Tailwinda nadal możesz dopisać (`class="pl-button mt-4"`).
- **Jeden motyw dla obu** — kolory z Tailwinda jako tokeny Plossy i wspólny tryb ciemny.

Sprawdzone z Tailwindem 4.3 (CLI i wersja przeglądarkowa).

## Konfiguracja: rdzeń Plossy w warstwie CSS

Tailwind 4 umieszcza swoje style w warstwach kaskady (`@layer`). Plossy też musi trafić do warstwy — inaczej jego style, jako leżące poza warstwami, wygrywałyby z klasami Tailwinda (`mt-4`, `rounded-none`… na elemencie Plossy byłyby ignorowane). Umieść go między bazą a klasami narzędziowymi Tailwinda:

```css
/* app.css */
@layer theme, base, plossy, components, utilities;
@import "plossy/dist/plossy.core.min.css" layer(plossy);
@import "tailwindcss";
```

```js
// main.js
import 'plossy'; // komponenty uruchamiają się same
```

Taka kolejność daje:

- **Klasy Tailwinda wygrywają** na elementach Plossy (`<button class="pl-button pl-button-primary mt-8">` dostaje margines).
- **Komponenty Plossy zachowują wygląd** mimo resetu Tailwinda (preflight) — ramki, zaokrąglenia, pola formularzy.
- **Twoje reguły w `@layer components`** nadal mogą nadpisać Plossy.

Wczytaj **`plossy.core.min.css`, a nie `plossy.min.css`**. Pełny plik zawiera [warstwę zgodności z Bootstrapem](/docs/start/bootstrap/), której klasy mają te same nazwy co w Tailwindzie (`p-4`, `gap-3`, `container`, `rounded`, `shadow`…), ale inne znaczenie — a jej klasy narzędziowe używają `!important`, które wygrywa z Tailwindem nawet w warstwie. Jeśli chcesz mieć wszystkie dziesięć stylów w jednym pliku, użyj `plossy.pure.min.css` — on też nie zawiera warstwy Bootstrapa.

## Kolory z Tailwinda jako tokeny Plossy

Tailwind 4 zapisuje kolory w OKLCH — w tym samym modelu co akcent Plossy. Przepisz trzy liczby koloru marki:

```css
@theme {
  --color-brand: oklch(0.546 0.245 262.881); /* blue-600 z Tailwinda */
}

:root {
  --pl-accent-l: 0.546;
  --pl-accent-c: 0.245;
  --pl-accent-h: 262.881;
  --pl-radius-md: 0.5rem;   /* jak rounded-lg */
  --pl-font-sans: var(--font-sans);
}
```

Odcienie po najechaniu, wersję „miękką” i kolor tekstu Plossy wyliczy sam — także jaśniejszy wariant dla trybu ciemnego. Więcej ustawień: [Motywy i tokeny](/docs/start/motywy/).

## Wspólny tryb ciemny

Plossy przełącza motyw atrybutem `data-pl-theme`. Skieruj wariant `dark:` Tailwinda na ten sam atrybut, a jeden przełącznik obsłuży wszystko:

```css
@custom-variant dark (&:where([data-pl-theme="dark"], [data-pl-theme="dark"] *));
```

```html
<html data-pl-theme="dark">  <!-- albo "auto", żeby iść za ustawieniem systemu -->
  <div class="bg-white dark:bg-zinc-900">…</div>   <!-- Tailwind -->
  <div class="pl-card">…</div>                      <!-- Plossy -->
```

## Łączenie w praktyce

Tailwind do układu, Plossy do komponentów:

```html example
<div class="pl-card" style="max-width: 32rem">
  <div class="pl-card-body">
    <div class="pl-flex pl-flex-middle pl-flex-between pl-gap-small">
      <div>
        <p class="pl-card-meta">Zamówienie nr 1042</p>
        <h3 class="pl-card-title">Wysłane</h3>
      </div>
      <button class="pl-button pl-button-small" type="button" data-pl-tooltip="Kopiuj numer przesyłki">Śledź</button>
    </div>
    <p class="pl-card-text">Dostawa w czwartek. Termin możesz zmienić do środy do południa.</p>
    <button class="pl-button pl-button-primary" type="button" data-pl-modal-open="#demo-tw-modal">Zmień termin dostawy</button>
  </div>
</div>

<dialog class="pl-modal" id="demo-tw-modal" data-pl-modal>
  <div class="pl-modal-dialog">
    <div class="pl-modal-header">
      <h2 class="pl-modal-title">Termin dostawy</h2>
      <button class="pl-close" type="button" aria-label="Zamknij" data-pl-modal-close></button>
    </div>
    <div class="pl-modal-body">
      <input class="pl-input" data-pl-datepicker="min: today" placeholder="Wybierz dzień" aria-label="Dzień dostawy">
    </div>
  </div>
</dialog>
```

W projekcie części układu byłyby klasami Tailwinda (`flex items-center justify-between gap-3`); ta strona nie wczytuje Tailwinda, więc przykład używa odpowiedników z Plossy.

## Typowe wzorce Tailwinda i ich komponenty w Plossy

Jeśli w niektórych miejscach wolisz krótszy HTML:

| Tailwind | Plossy |
| --- | --- |
| `inline-flex items-center px-4 py-2 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700` | `pl-button pl-button-primary` ([Button](/docs/elements/button/)) |
| `rounded-xl border bg-white p-6 shadow-sm` | `pl-card` + `pl-card-body` ([Card](/docs/elements/card/)) |
| `block w-full rounded-md border px-3 py-2 focus:ring-2` | `pl-input` ([Form](/docs/forms/form/)) |
| `rounded-md bg-green-50 p-4 text-green-800` | `pl-alert pl-alert-success` ([Alert](/docs/elements/alert/)) |
| `inline-flex rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium` | `pl-label` ([Label](/docs/elements/label/)) |
| `animate-spin rounded-full border-2 border-t-transparent size-5` | `pl-spinner` ([Spinner](/docs/elements/spinner/)) |
| `Dialog` z Headless UI, modal Flowbite | `pl-modal` + `data-pl-modal` ([Modal](/docs/overlays/modal/)) |
| `Menu` z Headless UI, dropdown Flowbite | `pl-drop` + `data-pl-drop` ([Drop](/docs/overlays/drop/)) |
| Tooltip Flowbite | `data-pl-tooltip="…"` ([Tooltip](/docs/overlays/tooltip/)) |

## Uczciwie o ograniczeniach

- **Plossy stylizuje zwykłe elementy.** Rdzeń zawiera style bazowe nagłówków, linków, list i pól formularzy — w projekcie z Tailwindem `<h1>` bez klas dostanie rozmiar z Plossy zamiast resetu Tailwinda. Nadpisz je klasami narzędziowymi albo trzymaj takie elementy we własnych komponentach.
- **Dwa systemy, dwa zestawy tokenów.** Skale odstępów i typografii się różnią; zsynchronizuj kolor marki, zaokrąglenie i krój pisma, jak wyżej.
- **Rozmiar:** Tailwind generuje tylko to, czego używasz, a rdzeń Plossy to stałe <!-- size:core -->67 kB<!-- /size --> CSS i <!-- size:js -->83 kB<!-- /size --> JavaScriptu (pojedyncze komponenty z bundlerem — mniej) (po gzip). Opłaca się, gdy inaczej dołożyłbyś osobną bibliotekę komponentów; nie — gdy potrzebujesz tylko przycisku i karty.
- **To nie narzędzie do migracji** — kod z Tailwinda nie zamienia się sam na Plossy; sięgaj po komponenty tam, gdzie oszczędzają pracę.
