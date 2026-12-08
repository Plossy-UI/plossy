---
title: Migrating from Bootstrap and UIkit
description: Move an existing site to Plossy step by step — without rewriting your HTML on day one. What works right away, what needs a small change, and what to watch out for.
---

## Three ways to migrate

You don't have to rewrite everything at once. Pick the pace that suits the project:

1. **Swap the files, keep the HTML.** Plossy's [Bootstrap compatibility layer](/docs/start/bootstrap/) understands the grid, utilities and the most common component classes (`btn`, `card`, `form-control`, `alert`, `badge`, `table`…). The site gets the Plossy look and themes immediately.
2. **Migrate gradually.** Keep old pages as they are and build new sections with `pl-*` classes. Both live side by side, so you can move one template at a time.
3. **Go all in.** Replace classes and attributes with Plossy equivalents, drop the compatibility layer and load only the core — the smallest and cleanest result.

## Step 1: swap the files

```html
<!-- Before -->
<link rel="stylesheet" href="bootstrap.min.css">
<script src="bootstrap.bundle.min.js" defer></script>

<!-- After: Plossy with the Bootstrap compatibility layer -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.11/dist/plossy.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.11/dist/plossy.bootstrap.min.css">
<script src="https://cdn.jsdelivr.net/npm/plossy@0.11/dist/plossy.min.js" defer></script>
```

This Bootstrap markup works unchanged — and a Plossy component sits right next to it:

```html example
<div class="row g-3">
  <div class="col-md-6">
    <div class="card">
      <div class="card-body">
        <h5 class="card-title">Linen throw</h5>
        <p class="card-text text-body-secondary">Bootstrap classes, Plossy look — the theme and accent apply automatically.</p>
        <button class="btn btn-primary" type="button" data-pl-modal-open="#demo-migration-modal">Quick view</button>
        <button class="btn btn-outline-secondary" type="button" data-pl-tooltip="Saved to your list">♡</button>
      </div>
    </div>
  </div>
  <div class="col-md-6">
    <div class="alert alert-success">Free shipping on this order.</div>
    <div class="d-flex gap-2 align-items-center">
      <span class="badge">New</span>
      <span class="spinner-border spinner-border-sm" role="status"></span>
      <span class="text-body-secondary small">Loading recommendations…</span>
    </div>
  </div>
</div>

<dialog class="pl-modal" id="demo-migration-modal" data-pl-modal>
  <div class="pl-modal-dialog">
    <div class="pl-modal-header">
      <h2 class="pl-modal-title">Linen throw</h2>
      <button class="pl-close" type="button" aria-label="Close" data-pl-modal-close></button>
    </div>
    <div class="pl-modal-body"><p>A Plossy modal opened from a Bootstrap-styled button.</p></div>
  </div>
</dialog>
```

## Step 2: replace the JavaScript components

In the end, interactive components use Plossy's own markup and `data-pl-*` attributes. Most changes are mechanical — see the table below. During the move, or for code you can't rewrite (modules, ready-made templates), the [Bootstrap adapter](/docs/start/bootstrap/#javascript-adapter) runs `data-bs-*` attributes with no HTML changes.

| Bootstrap | Plossy |
| --- | --- |
| Modal: `<div class="modal">` + `data-bs-toggle="modal" data-bs-target="#x"` | [Modal](/docs/overlays/modal/): `<dialog class="pl-modal" id="x" data-pl-modal>` + `data-pl-modal-open="#x"` |
| Offcanvas: `data-bs-toggle="offcanvas"` | [Offcanvas](/docs/overlays/offcanvas/): `<dialog class="pl-offcanvas" data-pl-offcanvas>` + `data-pl-offcanvas-open="#x"` |
| Dropdown: `.dropdown-menu` + `data-bs-toggle="dropdown"` | [Drop](/docs/overlays/drop/): a `.pl-drop` element with `data-pl-drop` placed right after the button |
| Collapse: `data-bs-toggle="collapse"` | [Toggle](/docs/interactive/toggle/): `data-pl-toggle="#x"` |
| Tabs: `.nav-tabs` + `data-bs-toggle="tab"` | [Tab](/docs/navigation/tab/) + [Switcher](/docs/interactive/switcher/): `<ul class="pl-tab" data-pl-switcher>` |
| Accordion | [Accordion](/docs/interactive/accordion/): `.pl-accordion` + `data-pl-accordion` |
| Carousel | [Slideshow](/docs/interactive/slideshow/) or [Slider](/docs/interactive/slider/) |
| Tooltip: `data-bs-toggle="tooltip" title="…"` | [Tooltip](/docs/overlays/tooltip/): `data-pl-tooltip="…"` |
| Popover | [Popover](/docs/overlays/popover/): `data-pl-popover="title: …; content: …"` |
| Toast | [Notification](/docs/overlays/notification/): `Plossy.notification('Saved', { status: 'success' })` |
| Navbar with collapse | [Navbar](/docs/navigation/navbar/) + `.pl-navbar-toggle` |

From JavaScript:

```js
// Bootstrap
bootstrap.Modal.getOrCreateInstance('#cart').show();
document.querySelector('#cart').addEventListener('shown.bs.modal', onShown);

// Plossy
Plossy.modal('#cart').show();
document.querySelector('#cart').addEventListener('pl:shown', onShown);
```

Unlike Bootstrap, you never need to initialize components by hand — and you don't need to dispose of them either: Plossy starts components added later (AJAX, SPA) and cleans up the ones you remove.

## Step 3: theming instead of Sass variables

Bootstrap is customized through Sass variables and a rebuild. In Plossy, everything is a CSS variable you can set at runtime — no build step:

```css
:root {
  --pl-accent-h: 150;     /* hue of your brand color */
  --pl-radius-md: 6px;
}
```

Use the [theme builder](/kreator/) to get these lines, or switch the whole character with a [style preset](/docs/start/style/).

## Step 4 (optional): drop the compatibility layer

Once your templates use `pl-*` classes, remove the `plossy.bootstrap.min.css` line — about <!-- size:bootstrap -->39 kB<!-- /size --> less gzipped. `plossy.min.css` alone is all you need:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.11/dist/plossy.min.css">
```

## Coming from UIkit

Plossy's naming will feel familiar: most classes follow the same pattern with a `pl-` prefix (`uk-flex` → `pl-flex`, `uk-child-width-1-3@s` → `pl-child-width-1-3@s`, `uk-margin-small-top` → `pl-margin-small-top`), and component attributes get a `data-` prefix with the same `key: value` option syntax (`uk-switcher` → `data-pl-switcher`, `uk-sticky="offset: 80"` → `data-pl-sticky="offset: 80"`).

Differences worth knowing:

| UIkit | Plossy |
| --- | --- |
| `<div class="uk-modal" uk-modal>` | `<dialog class="pl-modal" data-pl-modal>` — a native dialog (focus trap and top layer for free) |
| `uk-toggle="target: #x"` on a modal button | `data-pl-modal-open="#x"` (for modals and offcanvas); `data-pl-toggle` for show/hide |
| `uk-card-default`, `uk-card-primary` | `pl-card` is already styled; variants are listed on the [Card](/docs/elements/card/) page |
| `uk-icon="heart"` | `data-pl-icon="heart"` — [Lucide](https://lucide.dev) icon names, which sometimes differ |
| `uk-light` | `pl-light` |
| `UIkit.modal(el).show()`, event `shown` | `Plossy.modal(el).show()`, event `pl:shown` |

## Honest limits

- **`data-bs-*` only through the optional adapter.** Without `plossy.bootstrap.min.js`, interactive Bootstrap components need the small markup changes from step 2.
- **Bootstrap's Sass API doesn't carry over** (variables, maps, mixins). Plossy is configured with CSS variables instead.
- **Plugins built on Bootstrap's JavaScript** (e.g. jQuery plugins calling `$.fn.modal`) won't find it.
- **Bootstrap Icons aren't included** — Plossy ships Lucide icons. Keep your icon font if you rely on it.
- **Modern browsers only** — Plossy uses `oklch`, `:has` and the Popover API, so it targets current Chrome, Edge, Firefox and Safari (Bootstrap 5 supports slightly older versions).
- **Right-to-left works without a separate build** — one stylesheet for both directions, switched with `dir="rtl"`. See [Right-to-left languages](/docs/start/rtl/).

## Checklist

1. Replace the CSS and JS files.
2. Check every page with modals, dropdowns, tabs and tooltips — convert them using the table above.
3. Replace `bootstrap.*` calls and `*.bs.*` events in your scripts.
4. Move Sass variables to CSS variables (or generate them in the [theme builder](/kreator/)).
5. Set `<html lang="…">` — component texts follow it (see [Localization](/docs/start/jezyki/)).
6. When you're done with Bootstrap classes, remove `plossy.bootstrap.min.css`. If you use only the default style, you can also switch to `plossy.core.min.css`.
