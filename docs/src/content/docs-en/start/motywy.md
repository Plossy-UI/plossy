---
title: Themes and tokens
description: The whole look of Plossy is built on CSS variables. Dark mode, an accent color or your own brand take just a few lines.
---

> Prefer tweaking the look with sliders? The [Theme builder](/kreator/) shows changes live, keeps an eye on contrast and writes out ready-to-use CSS.

## Light and dark theme

The theme is set with the `data-pl-theme` attribute — usually on the `<html>` element. The value `auto` follows the system setting.

```html
<html data-pl-theme="dark">
```

The attribute works locally too: any part of the page can have its own theme.

```html example
<div class="pl-grid pl-child-width-1-2@s">
  <div>
    <div class="pl-card" data-pl-theme="light">
      <div class="pl-card-body">
        <h3 class="pl-card-title">Light</h3>
        <p class="pl-card-text">This section always uses the light theme.</p>
        <button class="pl-button pl-button-primary" type="button">Action</button>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card" data-pl-theme="dark">
      <div class="pl-card-body">
        <h3 class="pl-card-title">Dark</h3>
        <p class="pl-card-text">And this one is always dark.</p>
        <button class="pl-button pl-button-primary" type="button">Action</button>
      </div>
    </div>
  </div>
</div>
```

## Accent

The `data-pl-accent` attribute picks one of the built-in accents: `iris` (default), `moss`, `coral`, `ocean`, `plum`, `ink`. Just like the theme, it works both globally and locally.

```html example center
<button class="pl-button pl-button-primary" data-pl-accent="iris" type="button">Iris</button>
<button class="pl-button pl-button-primary" data-pl-accent="moss" type="button">Moss</button>
<button class="pl-button pl-button-primary" data-pl-accent="coral" type="button">Coral</button>
<button class="pl-button pl-button-primary" data-pl-accent="ocean" type="button">Ocean</button>
<button class="pl-button pl-button-primary" data-pl-accent="plum" type="button">Plum</button>
<button class="pl-button pl-button-primary" data-pl-accent="ink" type="button">Ink</button>
```

### Custom accent

The accent is parametric — it's described by three numbers in the OKLCH space: lightness, chroma and hue. Everything derived from it (hover, "soft" backgrounds, borders, the focus ring) is recalculated automatically, in the dark theme too.

```css
:root {
  --pl-accent-l: 0.58; /* lightness 0–1 */
  --pl-accent-c: 0.18; /* chroma */
  --pl-accent-h: 15;   /* hue 0–360 */
}
```

#### Accent from a hex color

Have your brand color as a hex value? Type it below — the converter gives you the three numbers to paste into your CSS. The "Apply to this page" button shows right away how the accent looks on components.

<div class="docs-hex" data-docs-hex>
  <label class="pl-form-label" for="docs-hex-input">Brand color (hex)</label>
  <div class="docs-hex-row">
    <input class="docs-hex-picker" type="color" value="#e0457b" aria-label="Pick a color" data-docs-hex-picker>
    <input class="pl-input" id="docs-hex-input" type="text" value="#e0457b" maxlength="7" spellcheck="false" autocomplete="off" data-docs-hex-text>
    <span class="docs-hex-swatch" aria-hidden="true" data-docs-hex-swatch></span>
  </div>
  <pre class="docs-hex-out" aria-live="polite" aria-label="Accent tokens"><code data-docs-hex-out></code></pre>
  <div class="docs-hex-row">
    <button class="pl-button pl-button-primary pl-button-small" type="button" data-docs-hex-apply>Apply to this page</button>
    <button class="pl-button pl-button-small" type="button" data-docs-hex-reset>Reset</button>
  </div>
</div>

Two things worth knowing:

- In the light theme `--pl-primary` is exactly the color you entered. In the dark theme Plossy lightens the accent by 0.1 (`--pl-accent-shift`) so it stays readable on a dark background.
- The text color on the accent (`--pl-on-primary`) picks itself: light on a dark accent, dark on a light one.

## Colors

Each tone has a full set of tokens: `--pl-{tone}` (solid), `--pl-on-{tone}` (text on a solid background), `--pl-{tone}-soft` (subtle background), `--pl-{tone}-border` and `--pl-{tone}-text` (readable, tinted text).

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-3 pl-child-width-1-6@m">
  <div><div class="docs-swatch" style="background: var(--pl-primary); color: var(--pl-on-primary)">primary</div></div>
  <div><div class="docs-swatch" style="background: var(--pl-secondary); color: var(--pl-on-secondary)">secondary</div></div>
  <div><div class="docs-swatch" style="background: var(--pl-success); color: var(--pl-on-success)">success</div></div>
  <div><div class="docs-swatch" style="background: var(--pl-warning); color: var(--pl-on-warning)">warning</div></div>
  <div><div class="docs-swatch" style="background: var(--pl-danger); color: var(--pl-on-danger)">danger</div></div>
  <div><div class="docs-swatch" style="background: var(--pl-info); color: var(--pl-on-info)">info</div></div>
  <div><div class="docs-swatch" style="background: var(--pl-primary-soft); color: var(--pl-primary-text)">soft</div></div>
  <div><div class="docs-swatch" style="background: var(--pl-secondary-soft); color: var(--pl-secondary-text)">soft</div></div>
  <div><div class="docs-swatch" style="background: var(--pl-success-soft); color: var(--pl-success-text)">soft</div></div>
  <div><div class="docs-swatch" style="background: var(--pl-warning-soft); color: var(--pl-warning-text)">soft</div></div>
  <div><div class="docs-swatch" style="background: var(--pl-danger-soft); color: var(--pl-danger-text)">soft</div></div>
  <div><div class="docs-swatch" style="background: var(--pl-info-soft); color: var(--pl-info-text)">soft</div></div>
</div>
```

```css example-css
.docs-swatch {
  display: grid;
  place-items: end start;
  height: 4.5rem;
  padding: 0.5rem 0.7rem;
  border-radius: var(--pl-radius-md);
  font-family: var(--pl-font-mono);
  font-size: 0.6875rem;
}
```

### Neutrals

| Token | Used for |
| --- | --- |
| `--pl-bg` | Page background. |
| `--pl-surface` | Card and control background. |
| `--pl-surface-raised` | Background of floating elements (menus, popovers). |
| `--pl-muted`, `--pl-muted-strong` | Subtle fills. |
| `--pl-border`, `--pl-border-strong` | Borders. |
| `--pl-text`, `--pl-text-muted`, `--pl-text-subtle` | Text: primary, secondary, supporting. |
| `--pl-ink`, `--pl-on-ink` | Inverted surface (tooltips, dark sections). |
| `--pl-spark`, `--pl-on-spark` | A lime "spark" — for small highlights. |

## Shape, shadow, motion

| Token | Value | Description |
| --- | --- | --- |
| `--pl-radius-xs … -xl`, `-pill` | 6 / 8 / 12 / 18 / 28 px | Corner radii. |
| `--pl-shadow-xs … -xl` | | Soft, layered shadows. |
| `--pl-space-1 … -9` | 0.25 – 6 rem | Spacing scale. |
| `--pl-control-h`, `-sm`, `-lg` | 2.5 / 2 / 3 rem | Control height. |
| `--pl-dur-1 … -4` | 120 / 200 / 320 / 520 ms | Animation durations. |
| `--pl-ease` | | Smooth ease-out — colors, shadows. |
| `--pl-ease-spring` | | A spring with a slight overshoot — movement and scale. |

When reduced motion is turned on in the system (`prefers-reduced-motion`), animation durations automatically drop to zero.

## Typography

```css
:root {
  --pl-font-sans: 'Inter', system-ui, sans-serif;
  --pl-font-display: 'Fraunces', serif;
  --pl-font-mono: 'JetBrains Mono', monospace;
}
```
