---
title: Introduction
description: Plossy is a UI component library — plain, token-based CSS plus small JavaScript modules with zero dependencies.
---

## What is Plossy

Plossy gives you dozens of ready-made components — from buttons and forms, through modals and notifications, to sliders and drag-and-drop sorting. All in one consistent, minimal style with light, springy animations.

- **Zero dependencies** — one CSS file and one JS file.
- **Set up with attributes** — add `data-pl-*` and components start on their own, even for elements inserted later.
- **Design tokens** — colors, radii, shadows and motion are CSS variables; dark mode and a custom accent take a single attribute.
- **Accessibility** — keyboard support, ARIA roles, and respect for `prefers-reduced-motion`.
- **Bootstrap compatibility** — utility classes and the grid (`d-flex`, `my-2`, `col-md-6` …) work out of the box.

## Installation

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
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.2/dist/plossy.min.css" />
<script src="https://cdn.jsdelivr.net/npm/plossy@0.2/dist/plossy.min.js" defer></script>
```

The script exposes a global `window.Plossy` object.

### Only what you use

`plossy.min.css` has everything. If size matters, load just the core and add only the parts you need — in this order:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.2/dist/plossy.core.min.css" />
<!-- optional: a chosen style (data-pl-style="flat") -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.2/dist/presets/flat.min.css" />
<!-- optional: Bootstrap classes (d-flex, col-md-6, .btn …) -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.2/dist/plossy.bootstrap.min.css" />
```

The core includes the default look (the "soft" style), light and dark themes, and all accents. Gzipped, it weighs about 65 kB instead of the full file's 85 kB; a single preset is 1–2 kB, and the Bootstrap layer about 25 kB.

### Files in the package

| File | What it's for |
| --- | --- |
| `dist/plossy.min.css` | Everything: core, all styles and Bootstrap compatibility. |
| `dist/plossy.core.min.css` | Just the core: components, utilities, themes and accents. |
| `dist/presets/{name}.min.css` | A single style (`flat`, `glass`, `pop`…), loaded after the core. |
| `dist/plossy.bootstrap.min.css` | Bootstrap classes, loaded after the core. |
| `dist/plossy.min.js` | Script for a `<script>` tag (global `Plossy`). |
| `dist/plossy.esm.js` | ES module for bundlers — this is what loads with `import Plossy from 'plossy'`. |
| `dist/plossy.d.ts` | TypeScript type declarations — picked up automatically. |

Every CSS file and `plossy.js` also comes in a readable version, without `.min`.

The SCSS and JS sources aren't part of the NPM package. If you want to change Sass variables or build your own version, grab the [GitHub repository](https://github.com/plossy-ui/plossy), run `npm install`, then `npm run dist`.

The library doesn't ship any fonts. The default tokens point to **Geist** (body text), **Bricolage Grotesque** (headings) and **Geist Mono** (code), with safe system fallbacks — swap them via `--pl-font-sans`, `--pl-font-display` and `--pl-font-mono`.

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

Plossy uses modern CSS features (`oklch`, `color-mix`, `:has`, nested `<dialog>`, the Popover API), so it needs up-to-date versions of Chrome, Edge, Firefox and Safari.
