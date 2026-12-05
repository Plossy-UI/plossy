---
title: Upgrading from 0.8.x to 0.9.x
description: Distribution changes and behavior to check when adopting the next minor release.
order: 1.5
---

This guide describes changes prepared for 0.9.x. Check [the changelog](https://github.com/plossy-ui/plossy/blob/main/CHANGELOG.md) for the full list and release status.

- **Stylesheets.** `plossy.min.css` contains the Plossy styles. If the page uses Bootstrap utility, grid or component classes, load `plossy.bootstrap.min.css` after it. In Sass, follow `@use 'pkg:plossy/scss/plossy';` with `@use 'pkg:plossy/scss/plossy.bootstrap' as bootstrap;`. Existing `plossy.pure.min.css` links still work and can be changed to `plossy.min.css`. The optional Bootstrap JavaScript adapter is a separate file for Bootstrap markup. [Bootstrap compatibility](/docs/start/bootstrap/)
- **Escape and focus.** One press dismisses one component in the active layer. Check nested overlays and any application handlers that cancel Escape. To intercept the shared handler, cancel the keydown earlier in propagation, for example on `document`. [Modal keyboard behavior](/docs/overlays/modal/#static-modal)
- **Lifecycle.** Review cleanup code that assumed Plossy left its classes, ARIA attributes or inline styles on elements after `destroy()`. Components now undo their own DOM changes and preserve user state such as field values and sort order. The names `start`, `stop` and `destroy` are reserved. [JavaScript and lifecycle](/docs/start/javascript/)
- **Options and imports.** Check the console for options rejected by the new schema validation. Use explicit `true` or `false` for boolean options. If you imported component functions from the typed `api` in `plossy/core`, import them from their component entry points, such as `plossy/modal`, or use the full `plossy` entry. [JavaScript and ESM](/docs/start/javascript/)
