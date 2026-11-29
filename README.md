# Plossy™

**One framework. Many personalities.**

Plossy is a UI component library made of clean, token-based CSS and small vanilla JavaScript modules — with ten switchable styles, light and dark themes, and custom accent colors. No dependencies, no build step required.

[![Tests](https://github.com/plossy-ui/plossy/actions/workflows/test.yml/badge.svg)](https://github.com/plossy-ui/plossy/actions/workflows/test.yml)
[![npm](https://img.shields.io/npm/v/plossy?color=5b4fd9)](https://www.npmjs.com/package/plossy)
[![license: MIT](https://img.shields.io/badge/license-MIT-5b4fd9)](./LICENSE)
![dependencies: 0](https://img.shields.io/badge/dependencies-0-5b4fd9)

**[Documentation](https://plossyui.com/docs/start/introduction/)** · **[Guides](https://plossyui.com/docs/guides/migration/)** · **[Components](https://plossyui.com/docs/elements/button/)** · **[Examples](https://plossyui.com/examples/)** · **[Theme builder](https://plossyui.com/builder/)** · [Dokumentacja po polsku](https://plossyui.com/pl/)

![Plossy — One framework. Many personalities.](https://plossyui.com/og.png?v=2)

## Why Plossy

- **Zero dependencies.** One CSS file and one JS file. Works with plain HTML, server-rendered pages, CMS themes and SPAs alike.
- **One attribute, one behavior.** Add `data-pl-modal`, `data-pl-slider` or `data-pl-combobox` and the component starts on its own — also for elements inserted later with AJAX.
- **Ten styles, one markup.** `data-pl-style="flat"` (or `elegant`, `tender`, `pop`, `glass`, `paper`…) changes the whole character of the UI without touching your HTML.
- **Design tokens.** Colors, radii, shadows and motion are CSS variables. Dark mode is one attribute; your own accent is three numbers.
- **Accessible by default.** Keyboard support, focus management, ARIA roles and `prefers-reduced-motion`, checked with automated axe-core audits.
- **Lifecycle-safe.** Components removed from the DOM are cleaned up automatically, moved ones keep their state — ready for dynamic e-commerce and SPA navigation.
- **Bootstrap-friendly.** Bootstrap utility classes and grid (`d-flex`, `my-2`, `col-md-6`…) work out of the box.
- **Multilingual.** UI texts follow the page language — English and Polish built in, more with one function.
- **TypeScript types included.**

## Installation

### npm

```bash
npm install plossy
```

```js
import 'plossy/dist/plossy.min.css';
import Plossy from 'plossy';
```

Or import only the components you use — they share one core:

```js
import { modal } from 'plossy/modal';     // ~10 kB gzipped with the core
import { tooltip } from 'plossy/tooltip';
```

SCSS sources are included too: `@use 'pkg:plossy/scss/components/modal';` (Sass 1.71+).

### CDN

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.6/dist/plossy.min.css">
<script src="https://cdn.jsdelivr.net/npm/plossy@0.6/dist/plossy.min.js" defer></script>
```

## Quick start

```html
<html data-pl-style="soft" data-pl-theme="light">
  …
  <button class="pl-button pl-button-primary" type="button" data-pl-modal-open="#hello">Say hello</button>

  <dialog class="pl-modal" id="hello" data-pl-modal>
    <div class="pl-modal-dialog">
      <div class="pl-modal-body">Hello from Plossy 👋</div>
      <div class="pl-modal-footer">
        <button class="pl-button" type="button" data-pl-modal-close>Close</button>
      </div>
    </div>
  </dialog>
</html>
```

```js
// Everything is also available from JavaScript
Plossy.modal('#hello').show();

document.addEventListener('pl:shown', (event) => console.log('Shown:', event.target));
```

Naming conventions: classes start with `pl-`, behavior attributes with `data-pl-`, CSS variables with `--pl-`, and events with `pl:`.

## What's inside

**96 documented components and utilities** in seven groups: layout, elements, navigation, forms, overlays, interactive and utilities — from buttons, cards and tables to combobox, datepicker, modal, offcanvas, slider, sortable and validation. Browse them all at [plossyui.com](https://plossyui.com/).

**Ten styles (presets):** soft (default), flat, elegant, tender, round, pop, editorial, paper, glass and toy — each available as a separate small file, too.

### Files and sizes

| File | What it is | Minified | Gzipped |
| --- | --- | --- | --- |
| `plossy.min.css` | Everything: core, all styles, Bootstrap layer | 787 kB | 88 kB |
| `plossy.pure.min.css` | Core and all styles, without the Bootstrap layer | 668 kB | 74 kB |
| `plossy.core.min.css` | Core with the default style, both themes, all accents | 509 kB | 67 kB |
| `presets/{style}.min.css` | One extra style | ~20 kB | ~2 kB |
| `plossy.bootstrap.min.css` | Bootstrap utility classes and grid | 193 kB | 25 kB |
| `plossy.min.js` | All components, icons included | 266 kB | 79 kB |
| `plossy.esm.js` / `plossy.d.ts` | ES module build and TypeScript types | | |

Need less? Load the core, add only the style you use, and skip the Bootstrap layer.

## Browser support

Plossy uses modern CSS (`oklch`, `color-mix`, `:has`, the Popover API, `<dialog>`), so it targets current versions of **Chrome, Edge, Firefox and Safari**.

## Quality

The documentation site doubles as the test bed: **417 automated Playwright tests** run against every page of the built docs.

| Suite | What it checks |
| --- | --- |
| Pages | Every page loads without JavaScript errors and fits phone, tablet and desktop screens. |
| Accessibility | axe-core audit (WCAG 2.1 AA) of every page, plus key pages in every style and theme. |
| Contrast | Text and UI color pairs reach at least 4.5:1 in every style and theme. |
| Styles | Key pages load without errors and fit the screen in all 10 styles × 2 themes. |
| Behavior | Keyboard, focus, events and animations of interactive components. |
| Lifecycle | Automatic cleanup on removal, moving, re-mounting and freeing resources (listeners, timers, requests). |
| Languages | English/Polish docs: switcher, localized links, alternate-language metadata. |
| Visual | Screenshot comparison against local reference images. |

They run on every push and pull request in [GitHub Actions](https://github.com/plossy-ui/plossy/actions/workflows/test.yml) (all suites except the visual one, whose reference images are local). Locally: `npm test` (requires Google Chrome).

## Versioning and compatibility

Plossy follows [Semantic Versioning](https://semver.org/). While it is in `0.x`:

- **minor** releases (`0.4 → 0.5`) may change behavior; every such change is listed in the [changelog](./CHANGELOG.md), together with a way to keep the previous behavior where possible (for example `Plossy.config.autoDestroy = false`);
- **patch** releases (`0.4.0 → 0.4.1`) contain only fixes.

The CDN links above use `plossy@0.6`, so you get fixes automatically but never an unexpected minor update. From `1.0` on, breaking changes will only happen in major versions.

The public interface is what the documentation describes: class names, `data-pl-*` attributes and options, `--pl-*` design tokens, events and the `Plossy` JavaScript API.

## Languages

Texts the library adds by itself — button labels, validation messages, screen reader announcements — follow the page language (`<html lang="…">`). English and Polish are built in; any other language can be added with `Plossy.addLocale('de', { … })`, and `Plossy.config.locale` forces one for the whole page. See [Localization](https://plossyui.com/docs/start/localization/). The documentation itself is available in English and [Polish](https://plossyui.com/pl/).

Right-to-left languages work with `dir="rtl"` — one stylesheet for both directions. See [RTL](https://plossyui.com/docs/start/rtl/).

## For AI assistants

The docs are agent-friendly: [`llms.txt`](https://plossyui.com/llms.txt), the full documentation in one file at [`llms-full.txt`](https://plossyui.com/llms-full.txt), and a Markdown version of every page (replace the trailing `/` of a docs URL with `.md`).

## Development

```bash
npm install
npm run dev     # documentation with live reload
npm run build   # dist/ bundles + static documentation
npm test        # build the docs and run all tests
```

Requires Node.js 22.12 or newer. Coding conventions are described in [CONVENTIONS.md](./CONVENTIONS.md).

## Author

Created by **Katarzyna Płoska**. Questions, bugs and ideas: [plossyui.com/contact](https://plossyui.com/contact/) or [GitHub issues](https://github.com/plossy-ui/plossy/issues).

## License

[MIT](./LICENSE) © 2026 Katarzyna Płoska

Icons from [Lucide](https://lucide.dev) (ISC License); the license text ships with the package in `dist/LICENSE-LUCIDE`.

Plossy™ is a trademark of Katarzyna Płoska. The MIT license covers the code — not the Plossy name or logo. You're welcome to say that your project is built with Plossy; please don't use the name for your own forks or products.
