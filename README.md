# Plossy™

**One framework. Many personalities.**

A modular, runtime-themable UI framework for building web applications, e-commerce platforms and design systems: 96 components and utilities, ten complete visual styles and a parametric OKLCH token engine.

Powered by native web APIs (`<dialog>`, the Popover API, `:has()`, CSS logical properties, `Intl`), declarative components and automatic lifecycle management. Zero runtime dependencies, framework-agnostic, no build step required.

[![Tests](https://github.com/plossy-ui/plossy/actions/workflows/test.yml/badge.svg)](https://github.com/plossy-ui/plossy/actions/workflows/test.yml)
[![npm](https://img.shields.io/npm/v/plossy?color=5b4fd9)](https://www.npmjs.com/package/plossy)
[![license: MIT](https://img.shields.io/badge/license-MIT-5b4fd9)](./LICENSE)
![dependencies: 0](https://img.shields.io/badge/dependencies-0-5b4fd9)

**[Documentation](https://plossyui.com/docs/start/introduction/)** · **[Guides](https://plossyui.com/docs/guides/migration/)** · **[Components](https://plossyui.com/docs/elements/button/)** · **[Examples](https://plossyui.com/examples/)** · **[Theme builder](https://plossyui.com/builder/)** · **[Live store (PrestaShop 9.2)](https://ecommerce.plossyui.com/)** · [Dokumentacja po polsku](https://plossyui.com/pl/)

![Plossy — An open-source UI framework. Built with CSS and Vanilla JavaScript.](https://raw.githubusercontent.com/Plossy-UI/plossy/main/assets/readme-banner.png)

## Why Plossy

### A design system, not a skin

- **Ten complete visual languages, one markup.** `data-pl-style="flat"` (or `elegant`, `tender`, `pop`, `glass`, `paper`, `editorial`…) changes typography, shape, depth and motion of the whole UI — at runtime, without touching your HTML.
- **Parametric color engine.** All colors are computed in OKLCH with `color-mix()`. Your brand accent is three numbers (lightness, chroma, hue); hover states, soft backgrounds, borders and focus rings are derived from it automatically, in both themes, with contrast verified for every style and theme.
- **Scoped theming.** Style, theme (`light`, `dark`, `auto`) and accent work on `<html>` or on any element — one page can mix a dark sidebar, a branded section and a different style in a single card.
- **Design tokens all the way down.** Colors, radii, shadows, fonts and motion are `--pl-*` CSS variables. Build your own style with the SCSS engine or the visual [theme builder](https://plossyui.com/builder/).

### Built on the modern web platform

- **Native primitives instead of re-implementations:** `<dialog>`, the Popover API, `:has()`, `@property`, `inert`, CSS logical properties, `ResizeObserver`/`IntersectionObserver`, `Intl.PluralRules`, `Intl.DateTimeFormat`, `Intl.NumberFormat` and `Intl.Collator`.
- **Zero dependencies, no build step.** One CSS file and one JS file from a CDN — or tree-shakable ES modules and SCSS sources (`@use 'pkg:plossy/…'`) when you have a bundler.

### A JavaScript layer with managed lifecycle

- **Declarative and reactive to the DOM.** Add `data-pl-modal`, `data-pl-combobox` or `data-pl-datepicker` and the component starts on its own — also for HTML inserted later by AJAX, a router, a CMS or a micro-frontend.
- **Automatic resource management.** Each instance owns an `AbortController`: when its element leaves the DOM, listeners on `window`/`document`, observers, timers, floating layers and pending requests are released automatically — covered by lifecycle tests that check for leftover listeners, timers and requests. Moved elements keep their state; `data-pl-persist` keeps cached SPA views alive. `destroy()` undoes what the component added to the DOM and keeps the user's state.
- **One consistent API.** Options from attributes or JSON, `Plossy.{component}(el)` in code, bubbling `pl:*` events (with cancelable `pl:before*` events), and a public `Component` base class for your own components with the same lifecycle.
- **Modular and typed.** `import { modal } from 'plossy/modal'` loads one component plus a shared core (~<!-- size:module -->17 kB<!-- /size --> gzipped); every module shares one runtime. TypeScript declarations cover every component's options and methods.

### Accessible, international, verified

- **Accessibility built in.** Components provide keyboard support, focus management, ARIA roles, live-region announcements and `prefers-reduced-motion`. Automated axe-core checks cover selected WCAG 2.1 A/AA rules on the pages and component states described under [Quality](#quality).
- **International from day one:** UI texts follow the page language with proper plural rules; dates, numbers and sorting use the browser's `Intl`. Right-to-left languages work from the same stylesheet with `dir="rtl"`.
- **Hundreds of automated tests** in real browsers on pushes to `main` and pull requests — behavior, lifecycle and resource cleanup, contrast, accessibility and layout on phone, tablet and desktop.

### Fits into what you already have

- **Any stack:** plain HTML, PHP/Laravel, PrestaShop and other CMS themes, React, Vue, SPAs and micro-frontends. Plossy never owns your data or routing.
- **Bootstrap-compatible:** with the optional `plossy.bootstrap.min.css`, Bootstrap's utility classes, grid and component classes (`d-flex`, `my-2`, `col-md-6`, `.btn`…) keep working while you adopt Plossy. The optional `plossy.bootstrap.min.js` adapter runs markup written for Bootstrap 4 / 5 JavaScript (`data-bs-*`, `*.bs.*` events, `bootstrap.Modal`…) without Bootstrap. It covers the common widgets, not every Bootstrap option — see the docs for the differences.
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

For component-level CSS, generate a stylesheet entry during your build. Resolve the whole selection together so shared styles occur once and keep their original cascade order.

```js
import { writeFileSync } from 'node:fs';
import { resolveCss } from 'plossy/css/resolve';

const assets = resolveCss({ components: ['button', 'modal'], presets: ['glass'] });
writeFileSync('plossy.generated.css', assets.map(({ specifier }) => `@import "${specifier}";`).join('\n'));
```

Give the generated stylesheet to your bundler. For CDN links, use the same result's `path` values relative to the exact package version, or export the selection from the Theme Builder. Load your own CSS after the generated entry. CSS selection is independent of JavaScript imports. [Theme Builder](https://plossyui.com/builder/) · [Installation guide](https://plossyui.com/docs/start/install-step-by-step/)

### Select accents and JavaScript independently

`resolveCss({ components: ['button'], accents: ['ink'] })` loads the selective base and the Ink channels. Omit `accents` for the legacy base with all built-ins, or pass `accents: []` for the selective base without built-in accent files. Preset defaults and `data-pl-accent="custom"` remain available.

For Sass, configure the first package import with `@use 'pkg:plossy' with ($accents: ('lagoon': (0.54, 0.13, 210)));`. Use `$accents: ()` to omit the built-ins. Derive a partial override from `$built-in` in `pkg:plossy/scss/default-accents`.

`plossy/manifest.json` describes component IDs, usage scenarios, CSS dependencies, public ESM entries and the emitted JS graph. Builder exports full JS, selected ESM or CSS only independently of the CSS choice. For npm builds, import public entries such as `plossy/modal`; for CDN exports Builder pins an exact package version. Shared chunks are resolved by the module loader. [Implementation and measurements](ARCHITECTURE.md)

Build public documentation with `npm run docs:public`. It checks the exact package version on npm and checks Builder assets against the actual versioned CDN files before building the deployable site. `npm run docs` remains the local preview build.

### CDN

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.12/dist/plossy.min.css">
<script src="https://cdn.jsdelivr.net/npm/plossy@0.12/dist/plossy.min.js" defer></script>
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
| `plossy.min.css` | Core and all ten styles | 523 kB | 76 kB | 59 kB |
| `plossy.layered.min.css` | Same as `plossy.min.css`, inside CSS layers — for existing themes | 516 kB | 76 kB | 59 kB |
| `plossy.core.min.css` | Core with the default style, both themes, all accents | 499 kB | 72 kB | 56 kB |
| `presets/{style}.min.css` | One extra style | ~3 kB | ~1 kB | ~1 kB |
| `plossy.bootstrap.min.css` | Optional: Bootstrap utility classes, grid and widget styles | 295 kB | 39 kB | 28 kB |
| `plossy.min.js` | All components, icons included | 349 kB | 107 kB | 89 kB |
| `import { modal } from 'plossy/modal'` | One component with the shared core (after bundling) | 45 kB | 17 kB | 15 kB |
| `plossy.bootstrap.min.js` | Optional: runs Bootstrap 4 / 5 markup (`data-bs-*`, `*.bs.*` events) without Bootstrap | 42 kB | 14 kB | 13 kB |
| `plossy.esm.min.js` | All components in one native module, with a source map | 420 kB | 119 kB | 97 kB |
<!-- /sizes -->

Most CDNs, jsDelivr included, serve Brotli — that is what actually travels over the network.

Need less? Load the core and add only the style you use.

**Bootstrap classes are optional.** `plossy.min.css` contains only Plossy's own `pl-*` classes. To use Bootstrap's class names (`d-flex`, `col-md-6`, `.btn`…), load `plossy.bootstrap.min.css` after it.

**Markup written for Bootstrap's JavaScript** (`data-bs-toggle="modal"`, dropdown, collapse, tabs, offcanvas, tooltip, popover, toast, carousel, scrollspy — also the Bootstrap 4 `data-toggle` forms and `*.bs.*` events) runs without Bootstrap when you add `plossy.bootstrap.min.js` next to that stylesheet. It is meant for third-party modules and templates you can't rewrite.

## Browser support

Plossy uses modern CSS (`oklch`, `color-mix`, `:has`, the Popover API, `<dialog>`), so it needs **Chrome/Edge 114+, Safari 17+ or Firefox 128+** (all released in 2023–2024). Older browsers aren't blocked, but some components may look or behave worse: Safari 16.2–16.6 renders correctly with small gaps, Safari 16.1 and older loses every `color-mix()` color. The [introduction](https://plossyui.com/docs/start/introduction/#what-happens-in-older-safari) lists what degrades in each version.

## Quality

[GitHub Actions](https://github.com/plossy-ui/plossy/actions/workflows/test.yml) runs the CI suite in Chromium, Firefox and WebKit on pushes to `main` and pull requests. The Chromium job also runs the TypeScript compiler. The release gate includes regressions for all [15 architectural invariants](ARCHITECTURE.md#niezmienniki-i-kryteria-odbioru), including [Trust Boundary Integrity](ARCHITECTURE.md#trust-boundary-integrity). Run `CI=true PW_CHANNEL=none npx playwright test --config=playwright.release.config.mjs --list` to enumerate the current release matrix. Browser-specific tests, such as the Chromium IME test, only run where their required APIs are available.

| Suite | Coverage |
| --- | --- |
| Pages, styles and contrast | Responsive layout and JavaScript errors on phone, tablet and desktop. Key pages and rendered primary-button contrast across ten styles, two themes, and four interaction states. |
| Accessibility | axe-core checks selected WCAG 2.1 A/AA rules. Tests compare serious and critical findings with the known-violations baseline and cover opened components, selected phone layouts and key pages across styles and themes. |
| Behavior and integrations | Keyboard, focus and events, lifecycle and resource cleanup, language navigation and RTL, security regressions, and the Bootstrap adapter. |
| API and distribution | Public API snapshot, component options, ESM exports and TypeScript declarations. |
| Visual and performance | Local screenshots for selected pages across styles and themes. Optional Chromium benchmarks measure throttled startup and AJAX list replacement, plus unthrottled product-card insertion and cleanup. |

The broad page and accessibility sweeps include English documentation and examples, Polish Start pages and the Polish examples index, plus public pages such as the home page and builder. Separate tests check links and metadata across both languages.

Locally, `npm test` builds the distribution and docs, then runs the tests (Google Chrome by default). CI excludes the 20 visual tests, which use local baselines. Run `npm run test:performance` to run both benchmarks. See the [Quality & Testing guide](https://plossyui.com/docs/start/quality/) for browser selection, test commands and the verified CSP scope.

## Versioning and compatibility

Plossy follows [Semantic Versioning](https://semver.org/). While it is in `0.x`:

- **minor** releases (`0.4 → 0.5`) may change behavior; every such change is listed in the [changelog](./CHANGELOG.md), together with a way to keep the previous behavior where possible (for example `Plossy.config.autoDestroy = false`);
- **patch** releases (`0.4.0 → 0.4.1`) contain fixes and backward-compatible additions — existing code keeps working. TypeScript types may get stricter when that catches real mistakes (like a typo in a component name); such changes are listed in the changelog.

The CDN links above use `plossy@0.12`, so you get fixes and additions automatically but never an unexpected minor update. From `1.0` on, breaking changes will only happen in major versions.

The public interface is what the documentation describes: class names, `data-pl-*` attributes and options, `--pl-*` design tokens, events, the `Plossy` JavaScript API, the documented `Plossy.util` helpers, and the package entry points listed in `package.json` (`plossy`, `plossy/core`, `plossy/<component>`, `plossy/locale/<code>`, `plossy/manifest.json`, `plossy/css/…`, `plossy/dist/…`, `plossy/scss/…`). Anything else — helpers marked `@internal` in the types (`$`, `$$`, `uid`, `clamp`, `parseOptions`, `queryTargets`), internal chunk files, undocumented options — may change in any release.

### Deprecations

When part of the public interface is going away, it is first marked as deprecated: the changelog names the replacement, and the old form keeps working for at least one more minor release. In `0.x` it is removed in a later minor release at the earliest; from `1.0` on, only in the next major version.

### Support

- Fixes, security fixes included, are released for the **latest minor version**. Upgrading within `0.x` means reading the changelog entries of the minor releases you skip.
- From `1.0` on, the previous major version will get security fixes and critical bug fixes for 12 months after a new major version is released.
- Bugs and questions: [GitHub issues](https://github.com/plossy-ui/plossy/issues). Security problems: see [SECURITY.md](./SECURITY.md).

### The road to 1.0

`1.0` is a promise that the public interface stays stable, not a date. It will be released when:

- the lifecycle API and the `destroy()` contract are final (done),
- a snapshot test guards the public interface (class names, attributes, options, tokens, events) against accidental changes (done),
- the options of every component have been reviewed for names and defaults that should not be carried into a stable version,
- Plossy has run in production on at least one shop through two consecutive `0.x` minor upgrades (for example `0.8 → 0.9 → 0.10`) without manual fixes.

Before 1.0, rerun the documentation’s performance benchmarks on the release candidate and record the measured version.

How to report a bug or send a change: [CONTRIBUTING.md](./CONTRIBUTING.md).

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

Building this repository requires Node.js 22.23.4 or newer and npm 9.6.5 or newer (required by the locked Astro version). The published package declares Node.js 18 or newer for npm consumers; loading the built files in a browser needs no Node.js. More in [CONTRIBUTING.md](./CONTRIBUTING.md).

## Author

Created by **Katarzyna Płoska**. Questions, bugs and ideas: [plossyui.com/contact](https://plossyui.com/contact/) or [GitHub issues](https://github.com/plossy-ui/plossy/issues).

## License

[MIT](./LICENSE) © 2026 Katarzyna Płoska

Lucide artwork is distributed under ISC, with MIT notices for Feather-derived icons. Standalone JavaScript files and their maps carry the notices for their contents. The complete upstream notice ships in `dist/LICENSE-LUCIDE`. [Lucide license](https://lucide.dev/license)

Plossy™ is a trademark of Katarzyna Płoska. The MIT license covers the code — not the Plossy name or logo. You're welcome to say that your project is built with Plossy; please don't use the name for your own forks or products.
