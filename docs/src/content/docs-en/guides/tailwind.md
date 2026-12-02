---
title: Plossy with Tailwind CSS
description: Use Tailwind for layout and spacing, and Plossy for ready-made, interactive components — modals, dropdowns, datepickers, sliders. The correct setup with CSS layers, a shared dark mode and your Tailwind colors as Plossy tokens.
---

## Why use them together

Tailwind is great for layout and one-off styling, but it ships no components and no JavaScript — so projects add Headless UI, Flowbite, Preline or DaisyUI for modals, dropdowns and the like. Plossy can take that role:

- **Interactive components without writing JavaScript** — [modal](/docs/overlays/modal/), [drop](/docs/overlays/drop/), [offcanvas](/docs/overlays/offcanvas/), [tooltip](/docs/overlays/tooltip/), [datepicker](/docs/forms/datepicker/), [combobox](/docs/forms/combobox/), [slider](/docs/interactive/slider/), [validation](/docs/forms/validation/) and more, started by a `data-pl-*` attribute.
- **No class collisions** — Plossy's classes are prefixed with `pl-`.
- **Shorter markup where you want it** — `pl-button pl-button-primary` instead of a dozen utilities, while you can still add Tailwind classes on top (`class="pl-button mt-4"`).
- **One theme for both** — Tailwind colors as Plossy tokens and a shared dark mode.

Tested with Tailwind 4.3 (CLI and the browser build).

## Setup: Plossy core in a CSS layer

Tailwind 4 puts its styles in CSS cascade layers. Plossy has to go into a layer too — otherwise its styles, being outside any layer, would beat your Tailwind classes (`mt-4`, `rounded-none`… on a Plossy element would be ignored). Put it between Tailwind's base and utilities:

```css
/* app.css */
@layer theme, base, plossy, components, utilities;
@import "plossy/dist/plossy.core.min.css" layer(plossy);
@import "tailwindcss";
```

```js
// main.js
import 'plossy'; // components start on their own
```

This order gives you:

- **Tailwind utilities win** on Plossy elements (`<button class="pl-button pl-button-primary mt-8">` gets its margin).
- **Plossy components keep their look** despite Tailwind's preflight reset (borders, radii, form fields).
- **Your own `@layer components`** rules can still override Plossy.

Use **`plossy.core.min.css`, not `plossy.min.css`**. The full file includes the [Bootstrap compatibility layer](/docs/start/bootstrap/), whose classes share names with Tailwind's (`p-4`, `gap-3`, `container`, `rounded`, `shadow`…) but mean different things — and its utilities use `!important`, which beats Tailwind even inside a layer. If you want all ten styles in one file, use `plossy.pure.min.css` — it has no Bootstrap layer either.

## Your Tailwind colors as Plossy tokens

Tailwind 4 defines colors in OKLCH — the same model as Plossy's accent. Copy the three numbers of your brand color:

```css
@theme {
  --color-brand: oklch(0.546 0.245 262.881); /* Tailwind's blue-600 */
}

:root {
  --pl-accent-l: 0.546;
  --pl-accent-c: 0.245;
  --pl-accent-h: 262.881;
  --pl-radius-md: 0.5rem;   /* like rounded-lg */
  --pl-font-sans: var(--font-sans);
}
```

Plossy then builds the hover, soft and text variants of the accent by itself — including the lighter version for dark mode. More knobs: [Themes and tokens](/docs/start/motywy/).

## One dark mode for both

Plossy switches themes with `data-pl-theme`. Point Tailwind's `dark:` variant at the same attribute, and one switch controls everything:

```css
@custom-variant dark (&:where([data-pl-theme="dark"], [data-pl-theme="dark"] *));
```

```html
<html data-pl-theme="dark">  <!-- or "auto" to follow the system -->
  <div class="bg-white dark:bg-zinc-900">…</div>   <!-- Tailwind -->
  <div class="pl-card">…</div>                      <!-- Plossy -->
```

## Mixing in practice

Tailwind for the layout, Plossy for the components:

```html example
<div class="pl-card" style="max-width: 32rem">
  <div class="pl-card-body">
    <div class="pl-flex pl-flex-middle pl-flex-between pl-gap-small">
      <div>
        <p class="pl-card-meta">Order #1042</p>
        <h3 class="pl-card-title">Shipped</h3>
      </div>
      <button class="pl-button pl-button-small" type="button" data-pl-tooltip="Copy tracking number">Track</button>
    </div>
    <p class="pl-card-text">Arrives Thursday. You can change the delivery time until Wednesday noon.</p>
    <button class="pl-button pl-button-primary" type="button" data-pl-modal-open="#demo-tw-modal">Change delivery time</button>
  </div>
</div>

<dialog class="pl-modal" id="demo-tw-modal" data-pl-modal>
  <div class="pl-modal-dialog">
    <div class="pl-modal-header">
      <h2 class="pl-modal-title">Delivery time</h2>
      <button class="pl-close" type="button" aria-label="Close" data-pl-modal-close></button>
    </div>
    <div class="pl-modal-body">
      <input class="pl-input" data-pl-datepicker="min: today" placeholder="Choose a day" aria-label="Delivery day">
    </div>
  </div>
</dialog>
```

In your project the layout parts would be Tailwind classes (`flex items-center justify-between gap-3`); this page doesn't load Tailwind, so the example uses Plossy's equivalents.

## Common Tailwind patterns and their Plossy components

If you'd like shorter markup in some places:

| Tailwind | Plossy |
| --- | --- |
| `inline-flex items-center px-4 py-2 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700` | `pl-button pl-button-primary` ([Button](/docs/elements/button/)) |
| `rounded-xl border bg-white p-6 shadow-sm` | `pl-card` + `pl-card-body` ([Card](/docs/elements/card/)) |
| `block w-full rounded-md border px-3 py-2 focus:ring-2` | `pl-input` ([Form](/docs/forms/form/)) |
| `rounded-md bg-green-50 p-4 text-green-800` | `pl-alert pl-alert-success` ([Alert](/docs/elements/alert/)) |
| `inline-flex rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium` | `pl-label` ([Label](/docs/elements/label/)) |
| `animate-spin rounded-full border-2 border-t-transparent size-5` | `pl-spinner` ([Spinner](/docs/elements/spinner/)) |
| Headless UI `Dialog`, Flowbite modal | `pl-modal` + `data-pl-modal` ([Modal](/docs/overlays/modal/)) |
| Headless UI `Menu`, Flowbite dropdown | `pl-drop` + `data-pl-drop` ([Drop](/docs/overlays/drop/)) |
| Flowbite tooltip | `data-pl-tooltip="…"` ([Tooltip](/docs/overlays/tooltip/)) |

## Honest limits

- **Plossy styles plain elements.** Its core includes base styles for headings, links, lists and form fields — in a Tailwind project, an `<h1>` without classes gets Plossy's size instead of Tailwind's reset. Override them with utilities, or keep such elements inside your own components.
- **Two systems, two sets of tokens.** Spacing and typography scales differ; keep the brand color, radius and font in sync as shown above.
- **Bundle size:** Tailwind generates only what you use, while Plossy's core is a fixed <!-- size:core -->67 kB<!-- /size --> of CSS plus <!-- size:js -->84 kB<!-- /size --> of JavaScript (less with single-component imports) (gzipped). Worth it when you'd otherwise add a separate component library; not if you only need a button and a card.
- **Not a migration tool** — Tailwind markup isn't converted to Plossy automatically; adopt components where they save you work.
