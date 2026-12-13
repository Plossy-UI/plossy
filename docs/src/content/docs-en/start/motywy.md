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

The nearest `data-pl-theme` sets the palette mode at any depth. The palette belongs to the nearest `data-pl-style`. For example, a Toy style inside a light section of a dark page uses the light Toy palette. A theme-only scope keeps its inherited accent channels and recalculates the colors with the local theme's accent shift. Changing either attribute takes effect through CSS. A local `auto` scope follows the operating-system preference.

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

### Select accents at build time

Pass the `$accents` map when you first load the Sass entry point. Keys are `data-pl-accent` values and can contain lowercase ASCII letters, digits and hyphens. Values are OKLCH triples in lightness, chroma, hue order.

```scss
@use 'pkg:plossy' with ($accents: ('lagoon': (0.54, 0.13, 210)));
```

The map replaces the defaults. Use `$accents: ()` to omit every built-in accent. Base colors, style preset defaults and `data-pl-accent="custom"` are available in either configuration. To change only part of the list, use `$built-in` from `pkg:plossy/scss/default-accents` with `map.remove` or `map.merge`.

For prebuilt CSS modules, use `resolveCss({ accents: ["ink"] })`. Omitting the option keeps the existing base with every accent. `accents: []` selects the selective base without built-in accent files. Builder offers the same option in its modular export.

### Custom accent

The accent is parametric — it's described by three numbers in the OKLCH space: lightness, chroma and hue. Everything derived from it (hover, "soft" backgrounds, borders, the focus ring) is recalculated automatically, in the dark theme too.

```css
:root {
  --pl-accent-l: 0.58; /* lightness 0–1 */
  --pl-accent-c: 0.18; /* chroma */
  --pl-accent-h: 15;   /* hue 0–360 */
}
```

A `:root` rule overrides the default accent of the style on `<html>` in both themes. A nested style with its own default accent starts with its own palette. To set a section’s accent, choose a name with `data-pl-accent` or mark the section with `data-pl-accent="custom"` and set the three channels there. The custom marker recalculates the background, foreground and derived tokens using the current theme and style. Channels you omit inherit from the parent. Named accents and author CSS on the same element follow the normal cascade.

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
- Plossy selects separate text colors for the base accent (`--pl-on-primary`) and the solid primary button’s hover background (`--pl-on-primary-hover`). On displays reporting sRGB only, browsers with relative colors use an estimate of the displayed sRGB color when selecting the text. Plossy keeps the authored background in its original gamut. On other displays, Plossy uses `contrast-color()` where available or falls back to source luminance. Older browsers use an OKLab lightness approximation with the neutral crossover near 0.564.

Browsers can map saturated colors differently across displays. The automatic choices remain estimates, especially for chromatic accents on older engines. Check normal and hovered text against the actual backgrounds on the browsers and displays you support. If either state has insufficient contrast, override the matching foreground on the same accent scope, for example on a light Toy section with the red accent `oklch(0.6 0.3 0)` tested in sRGB:

```css
#promo[data-pl-accent="custom"] {
  --pl-accent-l: 0.6;
  --pl-accent-c: 0.3;
  --pl-accent-h: 0;
  --pl-on-primary: black;
  --pl-on-primary-hover: white;
}
```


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
| `--pl-dur-1 … -4` | 140 / 220 / 380 / 560 ms | Default animation and transition durations. Elegant and Tender have their own values. |
| `--pl-ease` | | Smooth ease-out — colors, shadows. |
| `--pl-ease-spring` | | A spring with a slight overshoot — movement and scale. |

With reduced motion enabled (`prefers-reduced-motion: reduce`), the built-in `--pl-dur-1`–`--pl-dur-4` tokens resolve to 1 ms in every style, including nested scopes. Changes to the preference take effect on the open page. If you set your own animation durations or override these tokens, place those rules inside `@media (prefers-reduced-motion: no-preference)` to respect the reduced-motion preference.

## Typography

```css
:root {
  --pl-font-sans: 'Inter', system-ui, sans-serif;
  --pl-font-display: 'Fraunces', serif;
  --pl-font-mono: 'JetBrains Mono', monospace;
}
```
