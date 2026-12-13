---
title: Bootstrap compatibility
description: Know Bootstrap? Its utility classes, grid and helpers work in Plossy right away — in the library's colors, radii and shadows.
---

**The Bootstrap layer is optional.** It's a separate file, not part of `plossy.min.css` — load it after Plossy when you want Bootstrap's class names to work:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.12/dist/plossy.min.css" />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.12/dist/plossy.bootstrap.min.css" />
```

Plossy itself doesn't need Bootstrap or this layer: every component works with `pl-*` classes alone.

The CSS layer uses Bootstrap 5 class names and also covers classes shared by both versions, such as `.form-control`. It includes Bootstrap 4 aliases for `.sr-only`, `.sr-only-focusable`, `.custom-select` and its sizes, `.custom-range`, `.no-gutters`, `.btn-block`, and the left/right margin and text alignment utilities. The last two families keep their physical sides in RTL. Use `.ms-*`, `.me-*`, `.text-start` and `.text-end` for logical directions. Bootstrap 4 markup such as `.close` and `.custom-control` needs the corresponding Bootstrap 5 structure. The JavaScript adapter supports the widgets and attributes listed below for both versions.

Bootstrap attributes retain their syntax in the adapter. When switching to native Plossy Tooltip or Popover, migrate to separate text and option attributes. [Migration](/docs/guides/migration/#tooltip-popover-notification)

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

> **Modal, offcanvas, dropdown, collapse, accordion, tabs, tooltip, popover, toast, carousel, scrollspy and navbar** have their own HTML structure and their own script in Bootstrap. The compatibility layer includes their styles, and the optional adapter described below gives them behavior.

## JavaScript adapter

`plossy.bootstrap.min.js` runs HTML written for Bootstrap 4 and 5 JavaScript — without Bootstrap. It exists so that modules and ready-made templates you can't rewrite keep working in a theme without Bootstrap.

```html
<link rel="stylesheet" href="plossy.min.css">
<link rel="stylesheet" href="plossy.bootstrap.min.css">
<script src="plossy.min.js" defer></script>
<script src="plossy.bootstrap.min.js" defer></script>
```

The adapter is standalone: it doesn't need `plossy.min.js`, but it does need `plossy.bootstrap.min.css`, which holds the styles of the dialogs, menus and panels.

| What works | Details |
| --- | --- |
| Attributes | `data-bs-toggle`, `data-bs-target`, `data-bs-dismiss`, `data-bs-parent`, `data-bs-backdrop`, `data-bs-keyboard`, `data-bs-scroll`, `data-bs-auto-close`, `data-bs-placement`, `data-bs-trigger`, `data-bs-title`, `data-bs-content`, `data-bs-config` (Bootstrap 5), `data-bs-delay`, `data-bs-autohide`, `data-bs-ride`, `data-bs-interval`, `data-bs-slide`, `data-bs-slide-to`, `data-bs-spy`, `data-bs-offset`, and Bootstrap 4 forms of the individual attributes without `bs-` (`data-toggle`, `data-target`, `data-dismiss`…) |
| Widgets | modal, offcanvas, dropdown, collapse (also accordion and the navbar toggler), tab / pill / list, tooltip, popover, toast, carousel, scrollspy, alert dismissal, toggle button (`data-bs-toggle="button"`) |
| Events | `show` / `shown` / `hide` / `hidden` ending in `.bs.modal`, `.bs.offcanvas`, `.bs.dropdown`, `.bs.collapse`, `.bs.tab`, `.bs.tooltip`, `.bs.popover`, `.bs.toast`; `inserted.bs.tooltip` / `.bs.popover`; `slide.bs.carousel` / `slid.bs.carousel`; `activate.bs.scrollspy`; `hidePrevented.bs.modal`; `close.bs.alert` / `closed.bs.alert`. `preventDefault()` on `show`, `hide` and `slide` stops the action. Events reach `addEventListener` and, when jQuery is on the page, `$(…).on()` |
| API | `bootstrap.Modal`, `Offcanvas`, `Dropdown`, `Collapse`, `Tab`, `Tooltip`, `Popover`, `Toast`, `Carousel`, `ScrollSpy`, `Alert` with `getInstance()`, `getOrCreateInstance()`, `dispose()` and each widget's methods (`show()`, `hide()`, `toggle()`, `next()`, `prev()`, `to()`, `cycle()`, `pause()`, `refresh()`, `setContent()`…). With jQuery also `$('#dialog').modal('show')`, `.collapse('toggle')`, `.tab('show')`, `.tooltip()`, `.toast('show')`, `.carousel('next')` |
| Keyboard and accessibility | Esc closes, Tab stays inside the dialog, arrow keys in menus, between tabs and in the carousel, `aria-expanded`, `aria-selected`, `aria-modal`, `aria-describedby`, focus returns after closing |

How the adapter differs from Bootstrap:

- **Modal click order.** Both `data-toggle="modal"` and `data-bs-toggle="modal"` run as the click bubbles to the document. Bootstrap 5 handles its declarative modal earlier, during capture. In Plossy, `stopPropagation()` in the trigger handler blocks the declarative toggle. `preventDefault()` alone only cancels the browser’s default action, while cancelling `show.bs.modal` or `hide.bs.modal` blocks the widget action. Use one way to open the modal per click: the attribute or your own handler calling `show()`. With both, the declarative toggle may close the modal that the handler just opened.
- **Tooltip and popover need no initialization.** Bootstrap requires `new bootstrap.Tooltip(el)` for every element; here the `data-bs-toggle="tooltip"` attribute is enough — the instance is created on the first hover, focus or click. Code that initializes them by hand works unchanged.
- **HTML in tooltips and popovers only from JavaScript.** `data-bs-html="true"` is ignored, because in shops and CMSs `data-*` attributes can come from users. `new bootstrap.Popover(el, { html: true, content: '<b>…</b>' })` works. When `html: true` is set but the content is still read from an attribute (`title`, `data-bs-title`, `data-bs-content`), the adapter sanitizes it first: simple formatting stays (`b`, `i`, `a`, `img`, lists…), while scripts, `on*` attributes and `javascript:` addresses are removed. Content passed from JavaScript goes in unchanged. If a JavaScript title callback returns no value, the fallback title from the element is sanitized.
- **JSON options.** `data-bs-config='{"keyboard":false,"backdrop":"static"}'` supplies defaults to a widget. A matching individual attribute takes precedence, and explicit JavaScript options take precedence over both. The adapter validates supported keys and value types per widget and ignores malformed JSON, unknown keys, and invalid values. Tooltip and Popover still accept trusted HTML and custom containers only through JavaScript.
- **Delays.** Toast uses `data-bs-delay` for autohide. Tooltip and Popover accept a number of milliseconds or separate show and hide delays, for example `data-bs-delay='{"show":150,"hide":80}'`. These delays apply to hover, focus and click triggers. Explicit `show()`, `hide()` and `toggle()` act immediately. Disabling a tooltip or popover prevents it from opening and cancels a pending show. A hide already scheduled keeps its delay.
- **Positioning.** Menus, tooltips and popovers use Plossy’s viewport positioning. Use `placement` for Tooltip and Popover, or the dropdown direction classes for menus. `popperConfig` depends on Popper modifiers and emits a warning when supplied. Popper’s `offset` and `boundary` options are unsupported.
- **Carousel** supports sliding and `carousel-fade`, arrows, indicators, autoplay, pause on hover and swipe.
- **Navbar** is styles (`.navbar`, `.navbar-nav`, `.navbar-toggler`, `.navbar-expand-{sm…xxl}`); its toggler works through collapse. The color classes `navbar-dark` / `navbar-light` / `bg-*` don't change colors — the bar takes them from Plossy tokens.
- **When real Bootstrap is on the page** (`window.bootstrap` or the recognized Bootstrap 4 or 5 jQuery plugins), the adapter does nothing — nothing is handled twice. This also holds for Bootstrap loaded later than the adapter: from then on the adapter stops reacting, and closes its open widgets when it detects the switch after script load or during the next interaction. Open widgets are not handed over to Bootstrap — load one of the two libraries, not both. The adapter preserves existing third-party jQuery plugins, including plugins named `modal`.
- **It cleans up after itself.** When an open modal, offcanvas, dropdown or an element with a tooltip leaves the page (replaced by an AJAX response, for example), the adapter removes the backdrop, the tip and the scroll lock. `dispose()` closes the widget at once, without events and also when `hide.bs.*` was cancelled, and removes every listener. `new bootstrap.Modal(el)` on an element that already has an instance returns that instance. Methods of an instance do nothing after `dispose()`, and `dispose()` called in a `show.bs.*` handler cancels the opening. An element moved elsewhere on the page within the same task keeps its instance and state.
- **Focus stays in an open modal.** Outside it, focus may only be in something that belongs to the modal: a native `<dialog>` opened above it, or a popup whose trigger is inside the modal and points at it with `aria-describedby`, `aria-controls`, `aria-owns` or `popovertarget` — also a popup opened from such a popup. Tab inside such a popup is left to the popup; Tab in the modal keeps cycling through the modal.
- **`bootstrap.Modal.VERSION`** is `5.3.3` because modules check it — it names the API version the adapter follows, not full compatibility with it.
- **Next to Plossy components.** The adapter's modal and offcanvas count the scroll lock together with Plossy's modal, offcanvas and lightbox, whichever way Plossy is loaded — `plossy.min.js`, the ESM bundle or single modules — and in any closing order: the page scrolls again when the last of them closes. Plossy components work inside the adapter's modal and offcanvas: the calendar of a datepicker, a popover or a tooltip is placed outside the modal in the DOM and still counts as part of it, and a combobox or a drop stays inside it. Esc closes one thing at a time — the open list, calendar, tooltip, popover or drop first, then the modal — and the other way round too: an adapter dropdown open in a Plossy modal closes before it. The lock needs the adapter's stylesheet, which is always loaded with `plossy.min.css` or `plossy.core.min.css`; the adapter and Plossy should come from the same release.
- **TypeScript.** `dist/plossy.bootstrap.d.ts` describes what the adapter really has: the eleven classes with their options, methods and events (`show.bs.modal`…), and the global `bootstrap`. Load it with `import 'plossy/dist/plossy.bootstrap.js'`. The file is a plain script that defines the global and exports nothing, so the classes can be imported as types only (`import type { Modal } from 'plossy/dist/plossy.bootstrap.js'`); at runtime use `bootstrap.Modal`. Bootstrap API the adapter doesn't implement (`bootstrap.Button`, `popperConfig`…) is not declared, so the compiler points it out. The jQuery plugin calls (`$(el).modal('show')`) work but are not typed.
- **`autoClose` from JavaScript.** `new bootstrap.Dropdown(el, { autoClose: 'outside' })` works like the `data-bs-auto-close` attribute.
- The look comes from Plossy: modal, offcanvas, dropdown, tabs, pills, accordion, tooltip and popover inherit the styles of the matching Plossy components, while toast, carousel and navbar are built on Plossy tokens. It doesn't match Bootstrap pixel for pixel. Code that reaches into Bootstrap's private fields (`_config`, `_popper`) may need a fix.

- **Missing targets.** `getInstance()` returns `null`. For a missing element or invalid selector, `getOrCreateInstance()` and the constructor return an inert instance. Its methods, including repeated `dispose()`, leave the page alone. A later call can initialize an element that has since appeared. Bootstrap 5.3.3 does not guarantee this behavior. The Bootstrap 4.6.2 jQuery plug-in leaves an empty collection alone without creating an instance. [Bootstrap 5](https://github.com/twbs/bootstrap/blob/v5.3.3/js/src/modal.js#L60-L70) · [Bootstrap 4](https://github.com/twbs/bootstrap/blob/v4.6.2/js/src/modal.js#L498-L511)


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

The layer always comes as its own file, `plossy.bootstrap.min.css` (about <!-- size:bootstrap -->39 kB<!-- /size --> gzipped), loaded after one of these:

| File | Styles | Gzipped |
| --- | --- | --- |
| `plossy.min.css` | all ten | <!-- size:css -->76 kB<!-- /size --> |
| `plossy.core.min.css` | default only | <!-- size:core -->72 kB<!-- /size --> |

With Sass: `@use 'pkg:plossy/scss/plossy';` followed by `@use 'pkg:plossy/scss/plossy.bootstrap' as bootstrap;`.

Don't load the layer next to real Bootstrap, or in a theme that already uses Bootstrap's class names — it would restyle that theme's `.btn`, `.card` and `.form-control`.

Up to version 0.8 the layer was built into `plossy.min.css`. If your pages use Bootstrap classes, add the second file when you upgrade. `plossy.pure.min.css` is now the same file as `plossy.min.css` and will be removed in 1.0.
