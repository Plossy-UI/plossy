---
title: Height
description: Fixed, percentage, maximum and viewport-based heights.
---

## Fixed heights

`.pl-height-small`, `-medium` and `-large` give an element a fixed height.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-3 pl-grid-bottom">
  <div><div class="pl-card pl-card-small pl-height-small"><div class="pl-card-body">small · 152px</div></div></div>
  <div><div class="pl-card pl-card-small pl-height-medium"><div class="pl-card-body">medium · 300px</div></div></div>
  <div><div class="pl-card pl-card-small pl-height-large"><div class="pl-card-body">large · 448px</div></div></div>
</div>
```

## Full parent height

`.pl-height-1-1` sets `height: 100%` — the parent needs a defined height.

```html example
<div class="pl-tile pl-tile-muted pl-tile-xsmall pl-tile-rounded pl-height-medium">
  <div class="pl-card pl-card-small pl-height-1-1"><div class="pl-card-body">I fill the whole tile vertically</div></div>
</div>
```

## Viewport height

`.pl-height-viewport` sets the minimum height to 100% of the browser window. It uses the `svh` unit, so on phones the content doesn't hide under the address bar. There's also `.pl-height-viewport-half` (50%) and `.pl-height-viewport-2-3` (66%).

```html
<section class="pl-section pl-section-secondary pl-height-viewport pl-flex pl-flex-middle">
  <div class="pl-container">
    <h1>A full-screen section</h1>
  </div>
</section>
```

```html example flush
<div class="pl-cover-container pl-height-viewport-half pl-flex pl-flex-middle pl-flex-center">
  <img class="pl-cover" src="/img/photo-7.svg" alt="">
  <div class="pl-card pl-card-small"><div class="pl-card-body">At least half the window height</div></div>
</div>
```

## Maximum height

`.pl-height-max-small`, `-max-medium`, `-max-large` cap the height — handy for images and scrollable panels.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-3 pl-grid-middle">
  <div><img class="pl-height-max-small" src="/img/photo-1.svg" alt="Photo with a small max height" style="border-radius: var(--pl-radius-md)"></div>
  <div><img class="pl-height-max-medium" src="/img/photo-2.svg" alt="Photo with a medium max height" style="border-radius: var(--pl-radius-md)"></div>
  <div>
    <div class="pl-card pl-card-small pl-height-max-small" style="overflow: auto" tabindex="0" role="region" aria-label="Scrollable card"><div class="pl-card-body">
      <p>The "Fall cleanup" promotion terms apply from November 1 to 30.</p>
      <p>The discount is applied automatically in the cart once you add at least two products from the eligible categories.</p>
      <p>Promotions can't be combined with other discount codes.</p>
    </div></div>
  </div>
</div>
```

## Minimum height

`.pl-height-min-small`, `-min-medium`, `-min-large` guarantee a minimum height but let the content go beyond it.

```html example
<div class="pl-tile pl-tile-small pl-tile-primary pl-tile-rounded pl-height-min-small pl-flex pl-flex-middle">
  <p>This block is at least 152px tall, and with longer content it simply grows.</p>
</div>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-height-1-1` | `height: 100%`. |
| `.pl-height-auto` | `height: auto`. |
| `.pl-height-viewport` | `min-height: 100svh`. |
| `.pl-height-viewport-half` | `min-height: 50svh`. |
| `.pl-height-viewport-2-3` | `min-height: 66svh`. |
| `.pl-height-small` / `-medium` / `-large` | Fixed height: 9.5rem / 18.75rem / 28rem. |
| `.pl-height-max-small` / `-max-medium` / `-max-large` | Maximum height. |
| `.pl-height-min-small` / `-min-medium` / `-min-large` | Minimum height. |
