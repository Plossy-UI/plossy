---
title: Styles (presets)
description: One attribute changes the character of the whole library. Ten ready-made styles — from clean flat to glass and paper — and your own takes just a dozen or so CSS variables.
---

> Prefer tweaking the look with sliders? The [Theme builder](/kreator/) shows changes live, keeps an eye on contrast and writes out ready-to-use CSS.

## How it works

Plossy's look has three independent axes, each controlled by an attribute — usually on `<html>`, but it works on any part of the page too:

| Attribute | What it changes | Values |
| --- | --- | --- |
| `data-pl-style` | **Character**: shapes, shadows, fonts, button typography, motion, the neutral palette. | *(none)* = soft, `flat`, `elegant`, `tender`, `round`, `pop`, `editorial`, `paper`, `glass`, `toy` |
| `data-pl-theme` | Lightness. | `light`, `dark`, `auto` |
| `data-pl-accent` | Accent color. | `iris`, `moss`, `coral`, `ocean`, `plum`, `ink` |

**Defaults:** with no attributes, Plossy uses the **soft** style, the **light** theme and the **iris** accent. `data-pl-style="soft"` brings the default style back inside a part of the page that has another style. Soft is built into every CSS file, including `plossy.core.min.css`; the other nine come with `plossy.min.css`, or one by one as `presets/{name}.min.css`.

```html
<html data-pl-style="flat" data-pl-theme="light">
```

You can switch styles live with the **Style** list in the docs header — every component on every page changes. In the [examples](/examples/), the same list sits in the floating bar in the bottom-left corner.

### Optional shadows in Elegant

Add `data-pl-elegant-shadows` to the same element as `data-pl-style="elegant"` to allow component shadows. Elegant's default shadow tokens still resolve to `none`. Set your own tokens, such as `--pl-shadow-sm`, or choose shadows in the builder, which includes the attribute and CSS in its export.

## Built-in styles

The same HTML in ten styles:

```html example
<div class="pl-grid pl-grid-match pl-child-width-1-2@s">
  <div>
    <div class="pl-card" data-pl-style="soft">
      <div class="pl-card-body">
        <span class="pl-label pl-label-primary">Soft</span>
        <h3 class="pl-card-title pl-margin-small-top">Fjord Lamp</h3>
        <p class="pl-card-text">Soft shadows, rounded corners and springy motion — the default style.</p>
        <input class="pl-input pl-margin-small-bottom" type="text" placeholder="Your email" />
        <div class="pl-flex pl-flex-wrap pl-gap-small">
          <button class="pl-button pl-button-primary" type="button">Add to cart</button>
          <button class="pl-button" type="button">More</button>
        </div>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card" data-pl-style="flat">
      <div class="pl-card-body">
        <span class="pl-label pl-label-primary">Flat</span>
        <h3 class="pl-card-title pl-margin-small-top">Fjord Lamp</h3>
        <p class="pl-card-text">Pure minimalism: black and white, sharp corners, no shadows.</p>
        <input class="pl-input pl-margin-small-bottom" type="text" placeholder="Your email" />
        <div class="pl-flex pl-flex-wrap pl-gap-small">
          <button class="pl-button pl-button-primary" type="button">Add to cart</button>
          <button class="pl-button" type="button">More</button>
        </div>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card" data-pl-style="elegant">
      <div class="pl-card-body">
        <span class="pl-label pl-label-primary">Elegant</span>
        <h3 class="pl-card-title pl-margin-small-top">Fjord Lamp</h3>
        <p class="pl-card-text">Serif headings, cream and gold, letter-spaced capitals.</p>
        <input class="pl-input pl-margin-small-bottom" type="text" placeholder="Your email" />
        <div class="pl-flex pl-flex-wrap pl-gap-small">
          <button class="pl-button pl-button-primary" type="button">Add to cart</button>
          <button class="pl-button" type="button">More</button>
        </div>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card" data-pl-style="tender">
      <div class="pl-card-body">
        <span class="pl-label pl-label-primary">Tender</span>
        <h3 class="pl-card-title pl-margin-small-top">Fjord Lamp</h3>
        <p class="pl-card-text">Warm pastels, pill buttons with a soft glow.</p>
        <input class="pl-input pl-margin-small-bottom" type="text" placeholder="Your email" />
        <div class="pl-flex pl-flex-wrap pl-gap-small">
          <button class="pl-button pl-button-primary" type="button">Add to cart</button>
          <button class="pl-button" type="button">More</button>
        </div>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card" data-pl-style="round">
      <div class="pl-card-body">
        <span class="pl-label pl-label-primary">Round</span>
        <h3 class="pl-card-title pl-margin-small-top">Fjord Lamp</h3>
        <p class="pl-card-text">Big rounded corners, pills, stronger shadows.</p>
        <input class="pl-input pl-margin-small-bottom" type="text" placeholder="Your email" />
        <div class="pl-flex pl-flex-wrap pl-gap-small">
          <button class="pl-button pl-button-primary" type="button">Add to cart</button>
          <button class="pl-button" type="button">More</button>
        </div>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card" data-pl-style="pop">
      <div class="pl-card-body">
        <span class="pl-label pl-label-primary">Pop</span>
        <h3 class="pl-card-title pl-margin-small-top">Fjord Lamp</h3>
        <p class="pl-card-text">Thick black borders, hard shadows, bold color.</p>
        <input class="pl-input pl-margin-small-bottom" type="text" placeholder="Your email" />
        <div class="pl-flex pl-flex-wrap pl-gap-small">
          <button class="pl-button pl-button-primary" type="button">Add to cart</button>
          <button class="pl-button" type="button">More</button>
        </div>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card" data-pl-style="editorial">
      <div class="pl-card-body">
        <span class="pl-label pl-label-primary">Editorial</span>
        <h3 class="pl-card-title pl-margin-small-top">Fjord Lamp</h3>
        <p class="pl-card-text">Monumental serif, a cream page, black rules.</p>
        <input class="pl-input pl-margin-small-bottom" type="text" placeholder="Your email" />
        <div class="pl-flex pl-flex-wrap pl-gap-small">
          <button class="pl-button pl-button-primary" type="button">Add to cart</button>
          <button class="pl-button" type="button">More</button>
        </div>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card" data-pl-style="paper">
      <div class="pl-card-body">
        <span class="pl-label pl-label-primary">Paper</span>
        <h3 class="pl-card-title pl-margin-small-top">Fjord Lamp</h3>
        <p class="pl-card-text">Paper texture, earthy tones, a soft serif.</p>
        <input class="pl-input pl-margin-small-bottom" type="text" placeholder="Your email" />
        <div class="pl-flex pl-flex-wrap pl-gap-small">
          <button class="pl-button pl-button-primary" type="button">Add to cart</button>
          <button class="pl-button" type="button">More</button>
        </div>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card" data-pl-style="glass">
      <div class="pl-card-body">
        <span class="pl-label pl-label-primary">Glass</span>
        <h3 class="pl-card-title pl-margin-small-top">Fjord Lamp</h3>
        <p class="pl-card-text">Translucent, blurred surfaces and a glow.</p>
        <input class="pl-input pl-margin-small-bottom" type="text" placeholder="Your email" />
        <div class="pl-flex pl-flex-wrap pl-gap-small">
          <button class="pl-button pl-button-primary" type="button">Add to cart</button>
          <button class="pl-button" type="button">More</button>
        </div>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card" data-pl-style="toy">
      <div class="pl-card-body">
        <span class="pl-label pl-label-primary">Toy</span>
        <h3 class="pl-card-title pl-margin-small-top">Fjord Lamp</h3>
        <p class="pl-card-text">Chunky shapes and buttons with a building-block edge.</p>
        <input class="pl-input pl-margin-small-bottom" type="text" placeholder="Your email" />
        <div class="pl-flex pl-flex-wrap pl-gap-small">
          <button class="pl-button pl-button-primary" type="button">Add to cart</button>
          <button class="pl-button" type="button">More</button>
        </div>
      </div>
    </div>
  </div>
</div>
```

| Style | Character | Fonts |
| --- | --- | --- |
| *soft* (default) | Soft shadows, rounded corners, springy motion. | Bricolage Grotesque, Baloo Tamma 2 |
| `flat` | The clean minimalism of a fashion store: black, white, sharp corners, hairlines, uppercase buttons. | Baloo Tamma 2 |
| `elegant` | Refined: serif, cream and gold, sharp corners, letter-spaced capitals, slow motion. | Cormorant Garamond, Jost |
| `tender` | Gentle: warm pastels, blobs of color in the background, glowing pills. | Playfair Display, Nunito |
| `round` | Friendly: big rounded corners, stronger shadows. | same as soft |
| `pop` | Maximalism: thick black borders, hard shadows, saturated color. | same as soft, bolder |
| `editorial` | Magazine-like: monumental serif, a cream page, black rules, a red accent. | DM Serif Display, Geist |
| `paper` | Tactile: paper grain, earthy tones, warm shadows. | Fraunces, Geist |
| `glass` | Depth: translucent, blurred surfaces on a luminous background. | same as soft |
| `toy` | Playful: chunky shapes, colorful borders, buttons that press in like building blocks. | same as soft, bolder |

> The library doesn't ship any fonts. Styles with their own fonts set them in `--pl-font-display` and `--pl-font-sans` — load them yourself or swap these variables for your own.

## Style knobs

A preset is simply a set of CSS variables. Besides the regular [tokens](/docs/start/motywy/) (radii, colors, fonts, animation durations), the library has a dozen or so "knobs" that control the character of every component at once:

| Variable | Default | What it does |
| --- | --- | --- |
| `--pl-radius-xs … -xl`, `-pill` | 6 – 28 px | Corner rounding for all components. `0px` = sharp corners. |
| `--pl-shadow-scale` | `1` | Strength of all shadows. `0` = no shadows. |
| `--pl-gloss` | `1` | Sheen and colored glow on buttons. `0` = flat. |
| `--pl-lift` | `1` | How much buttons and cards lift on hover. `0` = none. |
| `--pl-press` | `0.965` | Button scale on click. `1` = none. |
| `--pl-border-w` | `1px` | Border width of buttons and cards. |
| `--pl-font-sans`, `--pl-font-display`, `--pl-font-mono` | | Fonts. |
| `--pl-body-weight` | `400` | Body text weight. |
| `--pl-heading-weight`, `--pl-heading-tracking`, `--pl-heading-case` | `620`, `-0.022em`, `none` | `h1–h6` headings. |
| `--pl-display-weight`, `--pl-display-tracking` | *(per component)* | Titles inside components (cards, modals, accordion …). |
| `--pl-control-weight`, `--pl-control-tracking`, `--pl-control-case`, `--pl-control-text` | `540`, `-0.006em`, `none`, `0.9375rem` | Button typography. |
| `--pl-control-h`, `-sm`, `-lg` | 2.5 / 2 / 3 rem | Control height. |
| `--pl-dur-1 … -4`, `--pl-ease`, `--pl-ease-spring` | | Pace and feel of motion. |
| `--pl-text-xs … -5xl` | | Type scale. |
| `--pl-bg`, `--pl-surface`, `--pl-border`, `--pl-text` … | | Neutral palette. |

## Your own style

All it takes is a CSS block with a name of your choice. The example below defines a `brutal` style — thick borders, hard shadows, uppercase — and applies it to just one section:

```html example center
<div class="pl-card" data-pl-style="brutal" style="max-width: 24rem">
  <div class="pl-card-body">
    <h3 class="pl-card-title">Custom style</h3>
    <p class="pl-card-text">A dozen or so variables and the components look completely different.</p>
    <button class="pl-button pl-button-primary" type="button">Order now</button>
    <button class="pl-button" type="button">Cancel</button>
  </div>
</div>
```

```css example-css
[data-pl-style='brutal'] {
  --pl-radius-xs: 0px;
  --pl-radius-sm: 0px;
  --pl-radius-md: 0px;
  --pl-radius-lg: 0px;
  --pl-border-w: 2px;
  --pl-border: var(--pl-text);
  --pl-gloss: 0;
  --pl-lift: 3;
  --pl-heading-weight: 800;
  --pl-display-weight: 800;
  --pl-control-weight: 700;
  --pl-control-case: uppercase;
  --pl-control-tracking: 0.04em;
  /* hard shadow instead of a soft one — override the shadow tokens */
  --pl-shadow-xs: 3px 3px 0 var(--pl-text);
  --pl-shadow-sm: 5px 5px 0 var(--pl-text);
  --pl-shadow-lg: 8px 8px 0 var(--pl-text);
}

/* optional tweaks for individual components */
[data-pl-style='brutal'] .pl-button {
  box-shadow: 3px 3px 0 var(--pl-text);
}
```

### In Sass

The library's presets live in `src/scss/styles/` and are included in `plossy.scss` — remove the ones you don't need from there. In the NPM package, each preset is also a separate `dist/presets/{name}.min.css` file that loads after `plossy.core.min.css`; `plossy.min.css` is the core with all presets in one file. Add your own with the mixins from `_engine.scss`; they take care of recalculating derived colors (hover, "soft" backgrounds, shadows), even when the style is applied locally rather than on `<html>`.

```scss
@use 'engine' as *;

// knobs + light palette
@include preset('mine') {
  --pl-radius-md: 4px;
  --pl-shadow-scale: 0.5;
  --pl-font-display: 'Fraunces', serif;
  --pl-bg: oklch(0.98 0.01 90);
}

// dark palette and default accent (optional)
@include preset-dark('mine') {
  --pl-bg: oklch(0.16 0.01 90);
}
@include preset-accent('mine', 0.55, 0.2, 30);

// tweaks for individual components (optional)
[data-pl-style='mine'] {
  @include no-depth; // turns off components' own glows
  .pl-button { --pl-button-px: 2em; }
}
```

## Scope and limitations

- Style, theme and accent **mix freely** — each style has its own light and dark palette and a default accent, but `data-pl-accent` still overrides it.
- Tokens control the vast majority of the look. A few component details (e.g. their own glows) are adjusted by a preset with extra rules — the `no-depth` and `outline-button` mixins from `_engine.scss` handle that in bulk.
- A preset changes the look, not the structure: layout, inner spacing and JavaScript behavior stay the same.
