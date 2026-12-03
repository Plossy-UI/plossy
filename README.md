# Plossy™

**One framework. Many personalities.**

A modular, runtime-themable UI framework for building web applications, e-commerce platforms and design systems: 96 components and utilities, ten complete visual styles and a parametric OKLCH token engine.

Powered by native web APIs (`<dialog>`, the Popover API, `:has()`, CSS logical properties, `Intl`), declarative components and automatic lifecycle management. Zero runtime dependencies, framework-agnostic, no build step required.

[![Tests](https://github.com/plossy-ui/plossy/actions/workflows/test.yml/badge.svg)](https://github.com/plossy-ui/plossy/actions/workflows/test.yml)
[![npm](https://img.shields.io/npm/v/plossy?color=5b4fd9)](https://www.npmjs.com/package/plossy)
[![license: MIT](https://img.shields.io/badge/license-MIT-5b4fd9)](./LICENSE)
![dependencies: 0](https://img.shields.io/badge/dependencies-0-5b4fd9)

**[Documentation](https://plossyui.com/docs/start/introduction/)** · **[Guides](https://plossyui.com/docs/guides/migration/)** · **[Components](https://plossyui.com/docs/elements/button/)** · **[Examples](https://plossyui.com/examples/)** · **[Theme builder](https://plossyui.com/builder/)** · **[Live store (PrestaShop 9.2)](https://ecommerce.plossyui.com/)** · [Dokumentacja po polsku](https://plossyui.com/pl/)

![Plossy — One framework. Many personalities.](https://plossyui.com/og.png?v=3)

## Why Plossy

### A design system, not a skin

- **Ten complete visual languages, one markup.** `data-pl-style="flat"` (or `elegant`, `tender`, `pop`, `glass`, `paper`, `editorial`…) changes typography, shape, depth and motion of the whole UI — at runtime, without touching your HTML.
- **Parametric color engine.** All colors are computed in OKLCH with `color-mix()`. Your brand accent is three numbers (lightness, chroma, hue); hover states, soft backgrounds, borders and focus rings are derived from it automatically, in both themes, with contrast verified for every style and theme.
- **Scoped theming.** Style, theme (`light`, `dark`, `auto`) and accent work on `<html>` or on any element — one page can mix a dark sidebar, a branded section and a different style in a single card.
- **Design tokens all the way down.** Colors, radii, shadows, fonts and motion are `--pl-*` CSS variables. Build your own style with the SCSS engine or the visual [theme builder](https://plossyui.com/builder/).

### Built on the modern web platform

- **Native primitives instead of re-implementations:** `<dialog>`, the Popover API, `:has()`, `@property`, container queries, `inert`, CSS logical properties, `ResizeObserver`/`IntersectionObserver`, `Intl.PluralRules`, `Intl.DateTimeFormat`, `Intl.NumberFormat` and `Intl.Collator`.
- **Zero dependencies, no build step.** One CSS file and one JS file from a CDN — or tree-shakable ES modules and SCSS sources (`@use 'pkg:plossy/…'`) when you have a bundler.

### A JavaScript layer with managed lifecycle

- **Declarative and reactive to the DOM.** Add `data-pl-modal`, `data-pl-combobox` or `data-pl-datepicker` and the component starts on its own — also for HTML inserted later by AJAX, a router, a CMS or a micro-frontend.
- **Automatic resource management.** Each instance owns an `AbortController`: when its element leaves the DOM, listeners on `window`/`document`, observers, timers, floating layers and pending requests are released automatically — covered by lifecycle tests that check for leftover listeners, timers and requests. Moved elements keep their state; `data-pl-persist` keeps cached SPA views alive.
- **One consistent API.** Options from attributes or JSON, `Plossy.{component}(el)` in code, bubbling `pl:*` events (with cancelable `pl:before*` events), and a public `Component` base class for your own components with the same lifecycle.
- **Modular and typed.** `import { modal } from 'plossy/modal'` loads one component plus a shared core (~<!-- size:module -->11 kB<!-- /size --> gzipped); every module shares one runtime. TypeScript declarations cover every component's options and methods.

### Accessible, international, verified

- **Accessibility built in:** keyboard support, focus management, ARIA roles, live-region announcements and `prefers-reduced-motion`. Automated axe-core checks (WCAG 2.1 A/AA rules) run on every documentation page, plus key pages in all 10 styles × 2 themes, with no known violations. Automated checks catch a large share of issues, but they are not a full WCAG conformance audit — test your own pages with a keyboard and a screen reader too.
- **International from day one:** UI texts follow the page language with proper plural rules; dates, numbers and sorting use the browser's `Intl`. Right-to-left languages work from the same stylesheet with `dir="rtl"`.
- **Hundreds of automated tests** in real browsers on every push — behavior, lifecycle and resource cleanup, contrast, accessibility and layout on phone, tablet and desktop.

### Fits into what you already have

- **Any stack:** plain HTML, PHP/Laravel, PrestaShop and other CMS themes, React, Vue, SPAs and micro-frontends. Plossy never owns your data or routing.
- **Bootstrap-compatible classes:** Bootstrap's utility classes, grid and a few component classes (`d-flex`, `my-2`, `col-md-6`, `.btn`…) work out of the box, so existing markup keeps working while you adopt Plossy. This is class compatibility, not a drop-in replacement for Bootstrap's JavaScript.
- **Drop-in for existing themes:** `plossy.layered.css` puts Plossy inside CSS cascade layers, so the theme's own CSS always wins — no `!important`, no selector wars.
- **AI-ready documentation:** `llms.txt`, the full docs in one file and a Markdown version of every page.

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
import { modal } from 'plossy/modal';     // one component with the shared core
import { tooltip } from 'plossy/tooltip';
```

SCSS sources are included too: `@use 'pkg:plossy/scss/components/modal';` (Sass 1.71+).

### CDN

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.8/dist/plossy.min.css">
<script src="https://cdn.jsdelivr.net/npm/plossy@0.8/dist/plossy.min.js" defer></script>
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

**Ten styles (presets):** **soft — the default**, used when `data-pl-style` is not set — plus flat, elegant, tender, round, pop, editorial, paper, glass and toy — each available as a separate small file, too.

### Files and sizes

<!-- sizes -->
| File | What it is | Minified | gzip | Brotli |
| --- | --- | --- | --- | --- |
| `plossy.min.css` | Everything: core, all styles, Bootstrap layer | 626 kB | 86 kB | 62 kB |
| `plossy.pure.min.css` | Core and all styles, without the Bootstrap layer | 506 kB | 72 kB | 56 kB |
| `plossy.layered.min.css` | Same as pure, inside CSS layers — for existing themes | 499 kB | 72 kB | 56 kB |
| `plossy.core.min.css` | Core with the default style, both themes, all accents | 458 kB | 67 kB | 52 kB |
| `presets/{style}.min.css` | One extra style | ~9 kB | ~2 kB | ~1 kB |
| `plossy.bootstrap.min.css` | Bootstrap utility classes and grid | 194 kB | 25 kB | 18 kB |
| `plossy.min.js` | All components, icons included | 283 kB | 84 kB | 71 kB |
| `import { modal } from 'plossy/modal'` | One component with the shared core (after bundling) | 28 kB | 11 kB | 9 kB |
<!-- /sizes -->

Most CDNs, jsDelivr included, serve Brotli — that is what actually travels over the network.

Need less? Load the core, add only the style you use, and skip the Bootstrap layer.

## Browser support

Plossy uses modern CSS (`oklch`, `color-mix`, `:has`, the Popover API, `<dialog>`), so it needs **Chrome/Edge 114+, Safari 17+ or Firefox 128+** (all released in 2023–2024). Older browsers aren't blocked, but some components may look or behave worse.

## Quality

The documentation site doubles as the test bed: **over 450 automated Playwright tests** run against every page of the built docs.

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
- **patch** releases (`0.4.0 → 0.4.1`) contain fixes and backward-compatible additions — existing code keeps working. TypeScript types may get stricter when that catches real mistakes (like a typo in a component name); such changes are listed in the changelog.

The CDN links above use `plossy@0.8`, so you get fixes and additions automatically but never an unexpected minor update. From `1.0` on, breaking changes will only happen in major versions.

The public interface is what the documentation describes: class names, `data-pl-*` attributes and options, `--pl-*` design tokens, events, the `Plossy` JavaScript API, the documented `Plossy.util` helpers, and the package entry points listed in `package.json` (`plossy`, `plossy/core`, `plossy/<component>`, `plossy/locale/<code>`, `plossy/dist/…`, `plossy/scss/…`). Anything else — helpers marked `@internal` in the types (`$`, `$$`, `uid`, `clamp`, `parseOptions`, `queryTargets`), internal chunk files, undocumented options — may change in any release.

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

Requires Node.js 22.12 or newer.

## Author

Created by **Katarzyna Płoska**. Questions, bugs and ideas: [plossyui.com/contact](https://plossyui.com/contact/) or [GitHub issues](https://github.com/plossy-ui/plossy/issues).

## License

[MIT](./LICENSE) © 2026 Katarzyna Płoska

Icons from [Lucide](https://lucide.dev) (ISC License); the license text ships with the package in `dist/LICENSE-LUCIDE`.

Plossy™ is a trademark of Katarzyna Płoska. The MIT license covers the code — not the Plossy name or logo. You're welcome to say that your project is built with Plossy; please don't use the name for your own forks or products.
