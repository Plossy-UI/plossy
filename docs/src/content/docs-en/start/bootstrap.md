---
title: Bootstrap compatibility
description: Know Bootstrap? Its utility classes, grid and helpers work in Plossy right away — in the library's colors, radii and shadows.
---

## Utilities

All the popular utility classes have the same names and the same scale as in Bootstrap 5 (`0–5` = 0 / 0.25 / 0.5 / 1 / 1.5 / 3 rem), including the responsive `-sm`, `-md`, `-lg`, `-xl`, `-xxl` variants.

```html example
<div class="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 p-4 border rounded-4 bg-body-tertiary shadow-sm">
  <div>
    <p class="text-uppercase small fw-semibold text-primary mb-1">Pro plan</p>
    <p class="h4 mb-1">$12 / month</p>
    <p class="text-body-secondary mb-0">Unlimited projects and priority support.</p>
  </div>
  <button class="pl-button pl-button-primary ms-md-auto" type="button">Choose</button>
</div>
```

## Grid

`.container`, `.row`, `.col-*`, `.offset-*`, `.row-cols-*` and the `.g-*`, `.gx-*`, `.gy-*` gutters behave exactly like in Bootstrap (12 columns, breakpoints at 576 / 768 / 992 / 1200 / 1400 px).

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

## Colors and backgrounds

Color classes use Plossy's tokens, so they respond to the theme and accent.

```html example row
<span class="px-3 py-2 rounded-pill text-bg-primary">text-bg-primary</span>
<span class="px-3 py-2 rounded-pill text-bg-success">text-bg-success</span>
<span class="px-3 py-2 rounded-pill text-bg-warning">text-bg-warning</span>
<span class="px-3 py-2 rounded-pill text-bg-danger">text-bg-danger</span>
<span class="px-3 py-2 rounded-pill bg-info-subtle text-info">bg-info-subtle</span>
<span class="px-3 py-2 rounded-pill text-bg-dark">text-bg-dark</span>
```

## Components

The most common Bootstrap component classes are aliases for Plossy components — your existing HTML gets a new look without any changes.

```html example
<div class="row g-4">
  <div class="col-md-6">
    <div class="card">
      <div class="card-header"><h5 class="card-title">New account</h5></div>
      <div class="card-body">
        <div class="mb-3">
          <label class="form-label" for="demo-bs-email">Email</label>
          <input class="form-control" id="demo-bs-email" type="email" placeholder="you@company.com" />
          <div class="form-text">We never share your address with anyone.</div>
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
          <button class="btn btn-primary" type="button">Create account</button>
          <button class="btn btn-outline-secondary" type="button">Cancel</button>
        </div>
      </div>
    </div>
  </div>
  <div class="col-md-6">
    <div class="alert alert-success mb-3" role="alert">Payment received.</div>
    <ul class="list-group mb-3">
      <li class="list-group-item d-flex justify-content-between align-items-center">Invoices <span class="badge">12</span></li>
      <li class="list-group-item d-flex justify-content-between align-items-center">Orders <span class="badge">4</span></li>
      <li class="list-group-item">Settings</li>
    </ul>
    <div class="d-flex flex-wrap gap-2 align-items-center">
      <button class="btn btn-success btn-sm" type="button">Small</button>
      <button class="btn btn-danger" type="button">Delete</button>
      <button class="btn btn-light" type="button">Light</button>
      <button class="btn btn-link" type="button">Link</button>
      <span class="spinner-border spinner-border-sm" role="status"></span>
    </div>
  </div>
</div>
```

| Bootstrap | Plossy |
| --- | --- |
| `btn`, `btn-{tone}`, `btn-outline-{tone}`, `btn-sm`, `btn-lg`, `btn-link`, `btn-group`, `btn-close` | [Button](/docs/elements/button/), [Close](/docs/elements/close/) |
| `card`, `card-body`, `card-header`, `card-footer`, `card-title`, `card-subtitle`, `card-text`, `card-img-top` | [Card](/docs/elements/card/) |
| `form-control`, `form-select`, `form-label`, `form-text`, `form-check`, `form-check-input`, `form-switch`, `form-range`, `form-floating`, `input-group`, `input-group-text`, `is-valid`, `is-invalid` | [Form](/docs/forms/form/) |
| `alert`, `alert-{tone}`, `alert-heading` | [Alert](/docs/elements/alert/) |
| `badge` | [Label](/docs/elements/label/) |
| `table`, `table-striped`, `table-hover`, `table-bordered`, `table-sm` | [Table](/docs/elements/table/) |
| `list-group`, `list-group-item`, `list-group-flush` | [List](/docs/elements/list/) |
| `spinner-border`, `spinner-grow` | [Spinner](/docs/elements/spinner/) |

> Components with a different HTML structure or their own script — **modal, dropdown, navbar, collapse, offcanvas, tabs, tooltip** — and `data-bs-*` attributes aren't aliased. Use their `pl-*` counterparts with `data-pl-*` attributes, covered on the following pages.

## Coverage

| Group | Classes |
| --- | --- |
| Display | `d-none`, `d-block`, `d-flex`, `d-grid`, `d-inline-flex` … + `d-{bp}-*`, `d-print-*` |
| Flex | `flex-row`, `flex-column`, `flex-wrap`, `flex-fill`, `flex-grow-1`, `justify-content-*`, `align-items-*`, `align-self-*`, `align-content-*`, `order-*` |
| Spacing | `m-*`, `mt- mb- ms- me- mx- my-`, `p-*`, `pt- …`, `gap-*`, `row-gap-*`, `column-gap-*`, `*-auto`, negative `m*-n1…n5` |
| Grid | `container`, `container-fluid`, `container-{bp}`, `row`, `col`, `col-{1–12}`, `col-{bp}-*`, `col-auto`, `offset-*`, `row-cols-*`, `g-*`, `gx-*`, `gy-*` |
| Sizing | `w-25 … w-100`, `w-auto`, `h-*`, `mw-100`, `mh-100`, `vw-100`, `vh-100`, `min-vh-100` |
| Text | `text-start / -center / -end`, `fs-1 … fs-6`, `fw-*`, `fst-*`, `lh-*`, `text-uppercase`, `text-truncate`, `text-nowrap`, `text-break`, `text-decoration-*`, `lead`, `small`, `h1 … h6`, `display-1 … display-6`, `font-monospace` |
| Colors | `text-{tone}`, `text-body`, `text-body-secondary`, `text-muted`, `bg-{tone}`, `bg-{tone}-subtle`, `bg-body`, `bg-light`, `bg-dark`, `text-bg-{tone}`, `border-{tone}`, `opacity-*` |
| Borders and shape | `border`, `border-top …`, `border-0`, `border-1 … 5`, `rounded`, `rounded-0 … 5`, `rounded-circle`, `rounded-pill`, `rounded-top …`, `shadow-sm`, `shadow`, `shadow-lg`, `shadow-none` |
| Position | `position-*`, `top-0 / 50 / 100`, `start-*`, `end-*`, `bottom-*`, `translate-middle`, `fixed-top`, `sticky-top`, `z-0 … z-3` |
| Helpers | `hstack`, `vstack`, `vr`, `ratio ratio-16x9`, `stretched-link`, `visually-hidden`, `clearfix`, `img-fluid`, `img-thumbnail`, `list-unstyled`, `list-inline`, `overflow-*`, `visible`, `invisible`, `pe-none`, `user-select-*`, `float-*`, `object-fit-*`, `align-*` |

## Which file to load

The compatibility layer is part of the full stylesheet, so with `plossy.min.css` everything on this page works right away. If you don't use Bootstrap classes, pick a file without the layer:

| File | Bootstrap classes | Styles | Gzipped |
| --- | --- | --- | --- |
| `plossy.min.css` | yes | all ten | <!-- size:css -->86 kB<!-- /size --> |
| `plossy.pure.min.css` | no | all ten | <!-- size:pure -->72 kB<!-- /size --> |
| `plossy.core.min.css` | no | default only | <!-- size:core -->67 kB<!-- /size --> |

You can also add the layer to the core yourself: load `plossy.bootstrap.min.css` after `plossy.core.min.css` — see [Only what you use](/docs/start/wprowadzenie/#only-what-you-use).
