---
title: Introduction
description: Plossy is a complete kit for building websites — 96 ready-made components, ten styles you switch with one attribute, light and dark mode, and your own brand color. No dependencies.
---

## What is Plossy

Plossy is a complete kit for building websites and apps: 96 ready-made components — from buttons and forms, through dialogs, date pickers and tooltips, to sliders and drag-and-drop. Everything looks consistent and polished from the start, and one attribute changes the look of the whole page.

- **Ten styles, the same code** — add `data-pl-style="flat"` (or `elegant`, `glass`, `paper`…) and the whole page changes character: fonts, shapes, shadows and motion. Your HTML stays the same. The default style is **soft**.
- **Your brand color in seconds** — set the accent with three numbers and Plossy works out matching shades for buttons, backgrounds, borders and focus rings — in light and dark mode, with good contrast (colors are calculated in the modern OKLCH color space).
- **Different looks in different places** — a dark sidebar, another style in one section? The style, theme and accent attributes work on the whole page or on any part of it.
- **Managed lifecycle: works on its own, even with content loaded later** — components start as soon as they appear on the page, including content loaded later (a cart, filters, the next page of products). When they're removed, Plossy cleans up after them (event listeners, timers, pending requests), so the page doesn't slow down or leak memory over time.
- **Light and modern** — it uses what today's browsers can do on their own (like native `<dialog>` windows) instead of adding heavy libraries. Zero dependencies: one CSS and one JS file — or just the components you use.
- **For everyone** — keyboard and screen reader support, respect for the "reduce motion" setting, texts in the page's language, and right-to-left languages like Arabic. All checked by automated tests.
- **Bootstrap compatibility** — familiar classes like `d-flex`, `my-2` or `col-md-6` work out of the box.

## Installation

New to Plossy? Follow the [step-by-step installation guide](/docs/start/install-step-by-step/) for Windows, macOS and Linux. No prior experience with Node.js, npm or Git is required.

### NPM

```bash
npm install plossy
```

In a project with a bundler (Vite, Astro, webpack…), import the built files from the package:

```js
import 'plossy/dist/plossy.min.css';
import Plossy from 'plossy';
```

Importing the JavaScript kicks off automatic setup of components from `data-pl-*` attributes; the `Plossy` object gives you the API (e.g. `Plossy.modal('#dialog').show()`).

### CDN

No install needed — link the files straight from your page:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.7/dist/plossy.min.css" />
<script src="https://cdn.jsdelivr.net/npm/plossy@0.7/dist/plossy.min.js" defer></script>
```

The script exposes a global `window.Plossy` object.

### Only what you use

`plossy.min.css` has everything, including the Bootstrap compatibility layer. Not using Bootstrap classes? Load `plossy.pure.min.css` instead — the same components and all ten styles, without that layer:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.7/dist/plossy.pure.min.css" />
```

<!-- sizes -->
| File | What it is | Minified | gzip | Brotli |
| --- | --- | --- | --- | --- |
| `plossy.min.css` | Everything: core, all styles, Bootstrap layer | 624 kB | 86 kB | 62 kB |
| `plossy.pure.min.css` | Core and all styles, without the Bootstrap layer | 505 kB | 72 kB | 55 kB |
| `plossy.layered.min.css` | Same as pure, inside CSS layers — for existing themes | 497 kB | 72 kB | 55 kB |
| `plossy.core.min.css` | Core with the default style, both themes, all accents | 457 kB | 67 kB | 52 kB |
| `presets/{style}.min.css` | One extra style | ~9 kB | ~2 kB | ~1 kB |
| `plossy.bootstrap.min.css` | Bootstrap utility classes and grid | 193 kB | 25 kB | 18 kB |
| `plossy.min.js` | All components, icons included | 282 kB | 84 kB | 71 kB |
| `import { modal } from 'plossy/modal'` | One component with the shared core (after bundling) | 28 kB | 11 kB | 9 kB |
<!-- /sizes -->

Most CDNs, jsDelivr included, serve Brotli — that's what actually travels over the network.

For the smallest result, load just the core and add only the parts you need — in this order:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.7/dist/plossy.core.min.css" />
<!-- optional: a chosen style (data-pl-style="flat") -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.7/dist/presets/flat.min.css" />
<!-- optional: Bootstrap classes (d-flex, col-md-6, .btn …) -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.7/dist/plossy.bootstrap.min.css" />
```

The core includes the default look (the "soft" style), light and dark themes, and all accents. A single preset adds 1–2 kB gzipped, and the Bootstrap layer about <!-- size:bootstrap -->25 kB<!-- /size -->.

### Individual JavaScript components

With a bundler, you can import single components instead of the whole library. Each import starts automatic setup of its component from `data-pl-*` attributes:

```js
import { modal } from 'plossy/modal';        // modal('#dialog').show(), modal.confirm('…')
import { Drop } from 'plossy/drop';          // the class — e.g. for instanceof or extending
import { tooltip } from 'plossy/tooltip';
```

The name after the slash is the component's name from these docs (`plossy/datepicker`, `plossy/height-match`…). Each module exports the component class (also as `default`) and the function named as in the API, like `Plossy.modal`. The modal with the core is about <!-- size:module -->11 kB<!-- /size --> gzipped, while the whole library is about <!-- size:js -->84 kB<!-- /size -->.

All imports share one core, so you can mix them with `import Plossy from 'plossy'` — no element starts twice. `plossy/core` gives you just the core: `register`, `Component`, `config`, `api` — for [your own components](/docs/start/javascript/#your-own-component). Importing single components doesn't create the global `window.Plossy`.

### SCSS sources

The package includes the SCSS sources. With Sass 1.71+ (the `pkg:` importer) you can build a stylesheet from just the parts you need:

```scss
@use 'pkg:plossy/scss/tokens';               // CSS variables: colors, spacing, themes, accents
@use 'pkg:plossy/scss/base';                 // base element styles
@use 'pkg:plossy/scss/components/button';
@use 'pkg:plossy/scss/components/close';
@use 'pkg:plossy/scss/components/modal';
```

File names don't always match component names — form fields, selects, checkboxes and switches all live in `components/form`, the OTP input in `components/otp`. Every component page names its file at the top of the **API** section.

`@use 'pkg:plossy'` loads everything (same as `plossy.css`). The compiler needs the package importer — in Sass for Node: `sass.compile(file, { importers: [new sass.NodePackageImporter()] })`, on the command line: `sass --pkg-importer=node`. Change the look with CSS variables (`--pl-…`, see [Themes and tokens](/docs/start/motywy/)), not Sass variables — SCSS file names may change between versions; classes and CSS variables are the stable part.

### Files in the package

| File | What it's for |
| --- | --- |
| `dist/plossy.min.css` | Everything: core, all styles and Bootstrap compatibility. |
| `dist/plossy.pure.min.css` | Core and all styles, without Bootstrap compatibility. |
| `dist/plossy.layered.min.css` | The same as `pure`, inside CSS cascade layers — your theme's CSS always wins. See [E-commerce → Adding it to an existing shop](/docs/guides/ecommerce/#adding-it-to-an-existing-shop). |
| `dist/plossy.core.min.css` | Just the core: components, utilities, themes and accents. |
| `dist/presets/{name}.min.css` | A single style (`flat`, `glass`, `pop`…), loaded after the core. |
| `dist/plossy.bootstrap.min.css` | Bootstrap classes, loaded after the core. |
| `dist/plossy.min.js` | Script for a `<script>` tag (global `Plossy`). |
| `dist/esm/` | ES modules for bundlers: `import Plossy from 'plossy'`, `plossy/core` and `plossy/{component}`. |
| `dist/plossy.esm.js` | The whole library as one ES module — for loading directly, e.g. from a CDN. |
| `dist/plossy.d.ts` | TypeScript type declarations — picked up automatically. |
| `src/scss/` | SCSS sources (`pkg:plossy/scss/…`). |

Every CSS file and `plossy.js` also comes in a readable version, without `.min`.

The JavaScript sources aren't part of the NPM package. If you want to build your own version, grab the [GitHub repository](https://github.com/plossy-ui/plossy), run `npm install`, then `npm run dist`.

The library doesn't ship any fonts. The default tokens point to **Baloo Tamma 2** (body text), **Bricolage Grotesque** (headings) and **Geist Mono** (code), with safe system fallbacks — swap them via `--pl-font-sans`, `--pl-font-display` and `--pl-font-mono`.

## First example

Classes use the `pl-` prefix, and behavior comes from `data-pl-*` attributes.

```html example center
<button class="pl-button pl-button-primary" type="button">
  Get started
  <span class="pl-button-arrow" data-pl-icon="arrow-right"></span>
</button>
<button class="pl-button" type="button">Documentation</button>
<button class="pl-button pl-button-ghost" type="button">Skip</button>
```

## How to read the docs

Each example has a **live preview** with the **code** below it. The "Copy" button copies the code from the active tab; if an example needs a script or styles, you'll find them in tabs next to the HTML. Every page ends with an **API** section listing options, methods, events and classes.

In the header you can switch the **theme** (light / dark) and the **accent** — all examples update instantly.

## Naming conventions

| Pattern | Example | Meaning |
| --- | --- | --- |
| `.pl-{component}` | `.pl-card` | A component. |
| `.pl-{component}-{part}` | `.pl-card-body` | Part of a component. |
| `.pl-{component}-{modifier}` | `.pl-button-primary`, `.pl-button-small` | Variant, tone or size. |
| `.pl-open`, `.pl-active`, `.pl-disabled` | | States. |
| `…@s`, `…@m`, `…@l`, `…@xl` | `.pl-width-1-2@m` | Applies from the 640 / 960 / 1200 / 1600 px breakpoint up. |
| `data-pl-{component}` | `data-pl-accordion="multiple: true"` | Starts the component's script and passes options. |

## Browser support

Plossy uses what modern browsers can do on their own, so it needs a reasonably recent browser. These are the oldest versions everything works in:

| Browser | From version | Released |
| --- | --- | --- |
| Chrome, Edge and other Chromium browsers | 114 | 2023 |
| Safari (macOS and iPhone/iPad) | 17 | 2023 |
| Firefox | 128 | 2024 |

The newest feature on that list decides the minimum: the Popover API (tooltips, dropdowns) in Chrome and Safari, and `@property` (smooth progress animations) in Firefox. Older browsers aren't blocked, but some components may look or behave worse. Every change is tested automatically in Chromium, Firefox and WebKit (Safari's engine).

## Under the hood

The same thing, in the words developers use when comparing frameworks:

| In plain words | Technically |
| --- | --- |
| Ten styles, the same code | Runtime-switchable visual presets on one markup (`data-pl-style`) |
| Your brand color in seconds | Parametric OKLCH color engine — derived states computed with `color-mix()` |
| Everything looks consistent | One visual system built on shared design tokens (`--pl-*` CSS custom properties) |
| Different looks in different places | Scoped theming: style, theme and accent on any subtree |
| Works on its own, cleans up after itself | Declarative components with automatic lifecycle management — `MutationObserver` start-up, `AbortController`-based resource release |
| Light and modern | Built on native browser APIs: `<dialog>`, Popover API, `:has()`, `@layer`, logical properties, `Intl` |
| Only what you use | Tree-shakable ES modules with a shared core, SCSS sources, TypeScript declarations |
| For everyone | Accessibility (keyboard, focus management, ARIA, reduced motion) and internationalization (plural rules, RTL) |
| Fits an existing site | Framework-agnostic, zero runtime dependencies; cascade-layered build for existing themes |
