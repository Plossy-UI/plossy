---
title: Background
description: Background colors, helper classes for images and Plossy's decorative backgrounds — dots, grid, aurora and grain.
---

## Colors

The `.pl-background-*` classes set the background color from tokens. Tone backgrounds (`-primary`, `-secondary`, `-success`…) and `-spark` also set a matching text color.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-2@s pl-child-width-1-3@m">
  <div><div class="demo-bg pl-background-default pl-border">default</div></div>
  <div><div class="demo-bg pl-background-surface pl-border">surface</div></div>
  <div><div class="demo-bg pl-background-muted">muted</div></div>
  <div><div class="demo-bg pl-background-muted-strong">muted-strong</div></div>
  <div><div class="demo-bg pl-background-primary">primary</div></div>
  <div><div class="demo-bg pl-background-secondary">secondary</div></div>
  <div><div class="demo-bg pl-background-spark">spark</div></div>
  <div><div class="demo-bg pl-background-success">success</div></div>
  <div><div class="demo-bg pl-background-warning">warning</div></div>
  <div><div class="demo-bg pl-background-danger">danger</div></div>
  <div><div class="demo-bg pl-background-info">info</div></div>
  <div><div class="demo-bg pl-background-gradient">gradient</div></div>
</div>
```

```css example-css
.demo-bg {
  display: flex;
  align-items: flex-end;
  min-height: 5.5rem;
  padding: 0.75rem 1rem;
  border-radius: var(--pl-radius-md);
  font-family: var(--pl-font-mono);
  font-size: var(--pl-text-xs);
}
```

### Soft tones

The `-soft` suffix gives a lightly tinted background — great for messages and highlighted blocks.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-2@s pl-child-width-1-4@m">
  <div><div class="demo-bg pl-background-primary-soft pl-text-primary">primary-soft</div></div>
  <div><div class="demo-bg pl-background-secondary-soft">secondary-soft</div></div>
  <div><div class="demo-bg pl-background-success-soft pl-text-success">success-soft</div></div>
  <div><div class="demo-bg pl-background-warning-soft pl-text-warning">warning-soft</div></div>
  <div><div class="demo-bg pl-background-danger-soft pl-text-danger">danger-soft</div></div>
  <div><div class="demo-bg pl-background-info-soft pl-text-info">info-soft</div></div>
  <div><div class="demo-bg pl-background-spark-soft">spark-soft</div></div>
</div>
```

## Decorations

Plossy's signature backgrounds. They're all built on tokens, so they adapt to the theme and accent color on their own.

### Dots and grid

`.pl-background-dots` and `.pl-background-grid` set only the pattern, so they combine with the color classes. Change the pattern's size and color with the `--pl-pattern-size` and `--pl-pattern-color` variables. Add `.pl-background-fade` to make the pattern fade out toward the edges.

```html example plain
<div class="pl-grid pl-grid-small pl-child-width-1-2@m">
  <div><div class="demo-deco pl-background-dots pl-background-surface pl-border"><strong>.pl-background-dots</strong></div></div>
  <div><div class="demo-deco pl-background-grid pl-background-surface pl-border"><strong>.pl-background-grid</strong></div></div>
  <div><div class="demo-deco pl-background-dots pl-background-fade pl-border"><strong>dots + fade</strong></div></div>
  <div><div class="demo-deco pl-background-grid pl-background-fade pl-border"><strong>grid + fade</strong></div></div>
  <div><div class="demo-deco pl-background-dots pl-background-primary"><strong>dots + primary</strong></div></div>
  <div><div class="demo-deco pl-background-grid pl-background-muted" style="--pl-pattern-size: 16px"><strong>grid 16px + muted</strong></div></div>
</div>
```

```css example-css
.demo-deco {
  display: grid;
  place-items: center;
  min-height: 11rem;
  padding: 1.5rem;
  border-radius: var(--pl-radius-lg);
  text-align: center;
}
```

### Aurora

`.pl-background-aurora` paints soft, blurry blobs of the accent and spark colors that slowly drift around. The animation switches off with `prefers-reduced-motion`; the `.pl-background-aurora-static` class stops it for good, and `.pl-background-aurora-strong` boosts the colors.

```html example plain
<div class="pl-background-aurora pl-background-surface pl-border pl-radius-xl pl-padding-large pl-text-center">
  <p class="pl-text-eyebrow">Spring edition</p>
  <h2 class="pl-margin-small-top">A lighter interface. <span class="pl-text-gradient">More light.</span></h2>
  <p class="pl-text-lead pl-margin-auto" style="max-width: 34rem">The aurora background works great in hero sections, on pricing cards and anywhere you need a touch of depth.</p>
  <p class="pl-margin-medium-top">
    <a class="pl-button pl-button-primary" href="#">Start for free</a>
    <a class="pl-button pl-button-ghost" href="#">See the demo</a>
  </p>
</div>
```

The aurora looks best paired with a dark background and the [`.pl-light`](/docs/utilities/inverse/) class:

```html example plain
<div class="pl-light pl-background-default pl-background-aurora pl-background-aurora-strong pl-background-noise pl-radius-xl pl-padding-large">
  <p class="pl-text-eyebrow">Night mode</p>
  <h3 class="pl-margin-small-top">Aurora, grain and a dark surface</h3>
  <p class="pl-text-muted" style="max-width: 30rem">Three background classes and one color inversion class — without a single line of custom CSS.</p>
</div>
```

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-aurora-strength` | `1` | Blob saturation multiplier. |
| `--pl-aurora-blur` | `0px` | Extra blur on top of the soft gradients (rarely needed — large blurs can show banding). |
| `--pl-aurora-speed` | `24s` | Duration of one animation cycle. |

### Grain

`.pl-background-noise` lays a subtle noise texture on top (an SVG filter embedded in CSS). Set the intensity with `--pl-noise-opacity`.

```html example plain
<div class="pl-grid pl-grid-small pl-child-width-1-3@m">
  <div><div class="demo-deco pl-background-noise pl-background-muted"><strong>muted + noise</strong></div></div>
  <div><div class="demo-deco pl-background-noise pl-background-primary"><strong>primary + noise</strong></div></div>
  <div><div class="demo-deco pl-background-noise pl-background-gradient" style="--pl-noise-opacity: 0.55"><strong>gradient + heavy grain</strong></div></div>
</div>
```

> Aurora, grain and `-fade` use pseudo-elements and set `position: relative` and `isolation: isolate` — the element's content always stays above the decoration.

## Background images

Set the image itself with `background-image`. The classes control size, repetition and position.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-3@m">
  <div><div class="demo-img pl-background-cover" style="background-image: url(/img/photo-1.svg)"><span>cover</span></div></div>
  <div><div class="demo-img pl-background-contain pl-background-muted" style="background-image: url(/img/photo-2.svg)"><span>contain</span></div></div>
  <div><div class="demo-img pl-background-norepeat pl-background-top-right pl-background-muted" style="background-image: url(/img/avatar-1.svg); background-size: 4rem"><span>norepeat + top-right</span></div></div>
</div>
```

```css example-css
.demo-img {
  display: flex;
  align-items: flex-end;
  height: 11rem;
  padding: 0.75rem;
  border-radius: var(--pl-radius-md);
}
.demo-img span {
  padding: 0.2rem 0.55rem;
  border-radius: var(--pl-radius-pill);
  background: var(--pl-surface);
  color: var(--pl-text);
  font-family: var(--pl-font-mono);
  font-size: var(--pl-text-xs);
}
```

### Position

Nine classes: `.pl-background-top-left`, `-top-center`, `-top-right`, `-center-left`, `-center-center`, `-center-right`, `-bottom-left`, `-bottom-center`, `-bottom-right`.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-3">
  <div><div class="demo-img pl-background-cover pl-background-top-left" style="background-image: url(/img/photo-3.svg); height: 6rem"><span>top-left</span></div></div>
  <div><div class="demo-img pl-background-cover pl-background-center-center" style="background-image: url(/img/photo-3.svg); height: 6rem"><span>center-center</span></div></div>
  <div><div class="demo-img pl-background-cover pl-background-bottom-right" style="background-image: url(/img/photo-3.svg); height: 6rem"><span>bottom-right</span></div></div>
</div>
```

### Fixed background

`.pl-background-fixed` pins the image to the window (a parallax effect when scrolling). The class is disabled on touch devices.

```html example
<div class="demo-img pl-background-cover pl-background-fixed" style="background-image: url(/img/photo-4.svg); height: 14rem"><span>fixed — scroll the page</span></div>
```

### Blending

The `.pl-background-blend-*` classes set `background-blend-mode` — the image blends with the element's background color.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-2@s pl-child-width-1-4@m">
  <div><div class="demo-img pl-background-cover pl-background-primary pl-background-blend-multiply" style="background-image: url(/img/photo-5.svg)"><span>multiply</span></div></div>
  <div><div class="demo-img pl-background-cover pl-background-primary pl-background-blend-screen" style="background-image: url(/img/photo-5.svg)"><span>screen</span></div></div>
  <div><div class="demo-img pl-background-cover pl-background-primary pl-background-blend-overlay" style="background-image: url(/img/photo-5.svg)"><span>overlay</span></div></div>
  <div><div class="demo-img pl-background-cover pl-background-primary pl-background-blend-luminosity" style="background-image: url(/img/photo-5.svg)"><span>luminosity</span></div></div>
</div>
```

Available modes: `multiply`, `screen`, `overlay`, `darken`, `lighten`, `color-dodge`, `color-burn`, `hard-light`, `soft-light`, `difference`, `exclusion`, `hue`, `saturation`, `color`, `luminosity`.

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-background-default` | Page background (`--pl-bg`). |
| `.pl-background-surface` | Surface background (cards). |
| `.pl-background-muted` / `-muted-strong` | Muted background. |
| `.pl-background-transparent` | Transparent background. |
| `.pl-background-{tone}` | Solid tone color + text color. |
| `.pl-background-{tone}-soft` | Lightly tinted background. |
| `.pl-background-spark` / `-spark-soft` | Lime spark. |
| `.pl-background-gradient` | Accent gradient. |
| `.pl-background-dots` / `-grid` | Dot / grid pattern. |
| `.pl-background-fade` | Pattern fading out toward the edges. |
| `.pl-background-aurora` | Animated aurora. |
| `.pl-background-aurora-strong` / `-static` | Stronger colors / no animation. |
| `.pl-background-noise` | Grain texture. |
| `.pl-background-cover` / `-contain` | Image size. |
| `.pl-background-width-1-1` / `-height-1-1` | Full-width / full-height image. |
| `.pl-background-norepeat` | No repeat. |
| `.pl-background-fixed` | Background pinned to the window. |
| `.pl-background-{top\|center\|bottom}-{left\|center\|right}` | Image position. |
| `.pl-background-blend-{mode}` | Blend mode. |
