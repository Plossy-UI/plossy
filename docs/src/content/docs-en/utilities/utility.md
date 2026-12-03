---
title: Utility
description: A collection of small helpers — panels, floats, overflow, image fitting, rounded corners, borders, shadows, the glass effect and more.
---

## Glass

`.pl-glass` is a semi-transparent, "frosted" surface: it blurs and slightly saturates whatever sits beneath it. It works well for navbars, cards over a photo and floating panels. The `.pl-glass-subtle` and `.pl-glass-strong` variants change the opacity and blur strength.

Glass blurs only what is painted outside its animated ancestor: inside an element that is fading or sliding in (`.pl-transition-*`, `.pl-animation-*`) the blur shows up only when the animation ends. Put `.pl-glass` on the animated element itself.

```html example flush
<div class="pl-background-cover pl-padding-large" style="background-image: url(/img/photo-6.svg)">
  <div class="pl-grid pl-grid-small pl-child-width-1-3@m">
    <div>
      <div class="pl-glass pl-glass-subtle pl-radius-lg pl-padding-small">
        <p class="pl-text-eyebrow">.pl-glass-subtle</p>
        <strong>64°F · Aspen</strong>
        <p class="pl-text-meta pl-margin-remove">Sunny, wind 4 mph</p>
      </div>
    </div>
    <div>
      <div class="pl-glass pl-radius-lg pl-padding-small">
        <p class="pl-text-eyebrow">.pl-glass</p>
        <strong>70°F · Denver</strong>
        <p class="pl-text-meta pl-margin-remove">Partly cloudy</p>
      </div>
    </div>
    <div>
      <div class="pl-glass pl-glass-strong pl-radius-lg pl-padding-small">
        <p class="pl-text-eyebrow">.pl-glass-strong</p>
        <strong>61°F · Seattle</strong>
        <p class="pl-text-meta pl-margin-remove">Passing showers</p>
      </div>
    </div>
  </div>
</div>
```

Fine-tune the opacity and blur with the `--pl-glass-opacity` (`58%` by default) and `--pl-glass-blur` (`18px`) variables. In browsers without `backdrop-filter`, the surface becomes nearly opaque, so the text stays readable.

## Shadows

Four levels of soft, layered shadow: `.pl-box-shadow-small`, `-medium`, `-large`, `-xlarge`.

```html example
<div class="pl-grid pl-child-width-1-2@s pl-child-width-1-4@m pl-text-center">
  <div><div class="pl-box-shadow-small pl-background-surface pl-radius-lg pl-padding-small">small</div></div>
  <div><div class="pl-box-shadow-medium pl-background-surface pl-radius-lg pl-padding-small">medium</div></div>
  <div><div class="pl-box-shadow-large pl-background-surface pl-radius-lg pl-padding-small">large</div></div>
  <div><div class="pl-box-shadow-xlarge pl-background-surface pl-radius-lg pl-padding-small">xlarge</div></div>
</div>
```

### Shadow on hover

The `.pl-box-shadow-hover-*` classes change the shadow on hover — with a smooth transition. Combine them with `.pl-hover-lift` to make the element springily lift up as well.

```html example
<div class="pl-grid pl-child-width-1-3@m pl-text-center">
  <div><div class="pl-box-shadow-hover-medium pl-background-surface pl-border pl-radius-lg pl-padding-small">hover-medium</div></div>
  <div><div class="pl-box-shadow-small pl-box-shadow-hover-large pl-background-surface pl-radius-lg pl-padding-small">small → hover-large</div></div>
  <div><div class="pl-box-shadow-small pl-box-shadow-hover-xlarge pl-hover-lift pl-background-surface pl-radius-lg pl-padding-small">hover-xlarge + lift</div></div>
</div>
```

### Shadow beneath

`.pl-box-shadow-bottom` draws a blurred ellipse under the element — the image looks like it's floating above the page.

```html example center
<div class="pl-box-shadow-bottom">
  <img class="pl-radius-lg" src="/img/photo-7.svg" width="360" height="240" alt="Desert landscape">
</div>
```

## Rounded corners

```html example row
<img class="pl-border-rounded" src="/img/photo-1.svg" width="150" height="100" alt="">
<img class="pl-border-circle pl-object-cover" src="/img/photo-2.svg" width="100" height="100" alt="">
<img class="pl-border-pill" src="/img/photo-3.svg" width="150" height="100" alt="">
```

The `.pl-radius-*` classes map to the `--pl-radius-*` tokens.

```html example row
<div class="demo-r pl-radius-none">none</div>
<div class="demo-r pl-radius-xs">xs</div>
<div class="demo-r pl-radius-sm">sm</div>
<div class="demo-r pl-radius-md">md</div>
<div class="demo-r pl-radius-lg">lg</div>
<div class="demo-r pl-radius-xl">xl</div>
```

```css example-css
.demo-r {
  display: grid;
  place-items: center;
  width: 5.5rem;
  height: 5.5rem;
  border: 1px solid var(--pl-primary-border);
  background: var(--pl-primary-soft);
  color: var(--pl-primary-text);
  font-family: var(--pl-font-mono);
  font-size: var(--pl-text-xs);
}
```

## Borders

`.pl-border` adds a hairline border; `-top`, `-bottom`, `-left`, `-right` add it on one side only. The `.pl-border-strong`, `.pl-border-dashed` and `.pl-border-{tone}` modifiers change how it looks.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-2@s pl-child-width-1-4@m pl-text-center">
  <div><div class="pl-border pl-padding-small pl-radius-md">.pl-border</div></div>
  <div><div class="pl-border pl-border-strong pl-padding-small pl-radius-md">-strong</div></div>
  <div><div class="pl-border pl-border-dashed pl-border-strong pl-padding-small pl-radius-md">-dashed</div></div>
  <div><div class="pl-border pl-border-primary pl-padding-small pl-radius-md">-primary</div></div>
  <div><div class="pl-border-top pl-padding-small">-top</div></div>
  <div><div class="pl-border-bottom pl-padding-small">-bottom</div></div>
  <div><div class="pl-border-left pl-padding-small">-left</div></div>
  <div><div class="pl-border-right pl-padding-small">-right</div></div>
</div>
```

## Panel

`.pl-panel` is a neutral container: it creates a positioning context, contains floats and removes the bottom margin of its last child. `.pl-panel-scrollable` gives you a fixed-height scrolling box that the user can resize.

```html example
<div class="pl-panel-scrollable" tabindex="0" role="region" aria-label="Scrollable content">
  <p><strong>§1.</strong> These terms set out the rules for using the service and the rights and obligations of its users.</p>
  <p><strong>§2.</strong> Creating an account is free. Users are responsible for keeping their password confidential.</p>
  <p><strong>§3.</strong> Payments for paid plans are charged in advance for each billing period.</p>
  <p><strong>§4.</strong> You can cancel your subscription at any time in your account settings.</p>
  <p><strong>§5.</strong> We handle complaints within 14 days of receiving them.</p>
  <p><strong>§6.</strong> Matters not covered here are governed by applicable law.</p>
</div>
```

## Floats and clearfix

`.pl-float-left` and `.pl-float-right` set the float, and `.pl-clearfix` on the container contains floated children.

```html example
<div class="pl-clearfix pl-background-muted pl-padding-small pl-radius-md">
  <span class="pl-float-left pl-label">.pl-float-left</span>
  <span class="pl-float-right pl-label">.pl-float-right</span>
</div>
```

## Overflow and resize

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-2@m">
  <div>
    <p class="pl-text-eyebrow">.pl-overflow-auto</p>
    <div class="pl-overflow-auto pl-border pl-radius-md pl-padding-small" style="height: 7rem" tabindex="0" role="region" aria-label="Scrollable content">
      <p style="width: 34rem">Wide content scrolls inside the container in both directions instead of pushing the page layout apart. Handy for tables and code blocks.</p>
      <p style="width: 34rem">The second paragraph adds vertical scrolling.</p>
    </div>
  </div>
  <div>
    <p class="pl-text-eyebrow">.pl-resize-vertical</p>
    <div class="pl-resize-vertical pl-border pl-radius-md pl-padding-small" style="height: 7rem">
      Grab the bottom-right corner and drag to change the box's height.
    </div>
  </div>
</div>
```

There's also `.pl-overflow-hidden`, `.pl-overflow-visible`, `.pl-overflow-x-auto`, `.pl-resize` and `.pl-resize-horizontal`.

## Display

```html example
<span class="pl-display-block pl-background-muted pl-padding-xsmall pl-radius-sm">span with .pl-display-block</span>
<div class="pl-margin-small-top">
  <div class="pl-display-inline-block pl-background-muted pl-padding-xsmall pl-radius-sm">div with .pl-display-inline-block</div>
  <div class="pl-display-inline-block pl-background-muted pl-padding-xsmall pl-radius-sm">another one next to it</div>
</div>
```

### Inline container

`.pl-inline` is an inline block with `position: relative` — it wraps an image exactly along its edges, so it's easy to put a badge or an overlay on top.

```html example
<div class="pl-inline">
  <img class="pl-radius-lg" src="/img/photo-8.svg" width="320" height="213" alt="Product photo">
  <span class="pl-label" style="position: absolute; top: 0.75rem; left: 0.75rem">New</span>
</div>
```

## Image fitting

The `.pl-object-*` classes set `object-fit`, and `.pl-object-position-*` set the anchor point. Aspect ratios come from the `.pl-ratio-*` classes described on the [Image](/docs/elements/image/) page.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-2@s pl-child-width-1-4@m">
  <div><img class="demo-o pl-object-cover" src="/img/photo-1.svg" alt=""><p class="pl-text-meta pl-margin-small-top">cover</p></div>
  <div><img class="demo-o pl-object-contain" src="/img/photo-1.svg" alt=""><p class="pl-text-meta pl-margin-small-top">contain</p></div>
  <div><img class="demo-o pl-object-cover pl-object-position-top-left" src="/img/photo-1.svg" alt=""><p class="pl-text-meta pl-margin-small-top">cover + top-left</p></div>
  <div><img class="demo-o pl-object-cover pl-ratio-16-9" style="height: auto" src="/img/photo-1.svg" alt=""><p class="pl-text-meta pl-margin-small-top">cover + ratio-16-9</p></div>
</div>
```

```css example-css
.demo-o {
  width: 100%;
  height: 9rem;
  border-radius: var(--pl-radius-md);
  background: var(--pl-muted);
}
```

### Responsive media

`.pl-responsive-width` limits the width to the container while keeping the proportions; `.pl-responsive-height` does the same for height.

```html example
<div class="pl-border pl-radius-md pl-padding-small" style="height: 9rem">
  <img class="pl-responsive-height pl-radius-sm" src="/img/photo-2.svg" width="1200" height="800" alt="">
</div>
```

## Drop cap

`.pl-dropcap` enlarges the first letter of a paragraph.

```html example
<p class="pl-dropcap">Once upon a time, before component libraries really caught on, every button was drawn from scratch. Today a set of ready-made, polished elements lets you focus on what truly sets a product apart from the competition — the content and the user experience.</p>
```

## Logo

`.pl-logo` gives a brand name the heading typeface and lines it up with an image. The optional `.pl-logo-mark` is a small spark-colored mark.

```html example row
<a class="pl-logo" href="#"><span class="pl-logo-mark"></span>Nordwind</a>
<a class="pl-logo" href="#"><img src="/img/avatar-4.svg" class="pl-border-circle" alt="">Wave Studio</a>
```

## States and cursors

`.pl-disabled` grays out an element and turns off its interactions. `.pl-drag` marks an element that's being dragged.

```html example row
<a class="pl-button pl-disabled" href="#" aria-disabled="true" tabindex="-1">.pl-disabled</a>
<span class="pl-label pl-cursor-pointer">pointer</span>
<span class="pl-label pl-cursor-grab">grab</span>
<span class="pl-label pl-cursor-help">help</span>
<span class="pl-label pl-cursor-not-allowed">not-allowed</span>
<span class="pl-label pl-cursor-zoom-in">zoom-in</span>
<span class="pl-label pl-user-select-none">user-select-none</span>
```

## Blending

The `.pl-blend-*` classes set the element's `mix-blend-mode` against the background.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-3@m">
  <div><div class="pl-inline"><img class="pl-radius-md" src="/img/photo-3.svg" alt=""><div class="demo-blend pl-blend-multiply">multiply</div></div></div>
  <div><div class="pl-inline"><img class="pl-radius-md" src="/img/photo-3.svg" alt=""><div class="demo-blend pl-blend-overlay">overlay</div></div></div>
  <div><div class="pl-inline"><img class="pl-radius-md" src="/img/photo-3.svg" alt=""><div class="demo-blend pl-blend-difference">difference</div></div></div>
</div>
```

```css example-css
.demo-blend {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  border-radius: var(--pl-radius-md);
  background: var(--pl-primary);
  color: var(--pl-on-primary);
  font-family: var(--pl-font-mono);
  font-size: var(--pl-text-sm);
}
```

## Accessibility

`.pl-visually-hidden` hides an element visually while keeping it available to screen readers. `.pl-visually-hidden-focusable` shows it once it receives focus — a ready-made "Skip to content" link.

```html example
<button class="pl-button pl-button-icon" type="button">
  <span data-pl-icon="search"></span>
  <span class="pl-visually-hidden">Search</span>
</button>
<a class="pl-visually-hidden-focusable pl-button pl-button-primary pl-margin-small-left" href="#">Skip to content (visible on Tab)</a>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-glass` (+ `-subtle`, `-strong`) | Glass surface. |
| `.pl-box-shadow-{small\|medium\|large\|xlarge}` | Shadow. |
| `.pl-box-shadow-hover-{…}` | Shadow on hover. |
| `.pl-box-shadow-bottom` | Blurred shadow beneath the element. |
| `.pl-box-shadow-remove` | Removes the shadow. |
| `.pl-hover-lift` | Springy lift on hover. |
| `.pl-border-rounded` / `-circle` / `-pill` | Rounded corners. |
| `.pl-radius-{none\|xs\|sm\|md\|lg\|xl}` | Radius from tokens. |
| `.pl-border` (+ `-top`, `-bottom`, `-left`, `-right`) | Border. |
| `.pl-border-strong` / `-dashed` / `-remove` / `-{tone}` | Border modifiers. |
| `.pl-panel` / `.pl-panel-scrollable` | Container / scrolling box. |
| `.pl-clearfix` | Contains floated children. |
| `.pl-float-left` / `-right` / `-none` | Float. |
| `.pl-overflow-hidden` / `-auto` / `-visible` / `-x-auto` | Overflow. |
| `.pl-resize` / `-vertical` / `-horizontal` | User resizing. |
| `.pl-display-block` / `-inline` / `-inline-block` / `-contents` | Display. |
| `.pl-inline` | Inline container with positioning. |
| `.pl-object-{cover\|contain\|fill\|none\|scale-down}` | `object-fit`. |
| `.pl-object-position-{…}` | `object-position` (9 points). |
| `.pl-responsive-width` / `-height` | Responsive media. |
| `.pl-dropcap` | Drop cap. |
| `.pl-logo` / `.pl-logo-mark` | Logo. |
| `.pl-disabled` | Disabled state. |
| `.pl-drag` | Element being dragged. |
| `.pl-cursor-{pointer\|default\|grab\|help\|not-allowed\|zoom-in}` | Cursor. |
| `.pl-user-select-none` / `-all`, `.pl-pointer-events-none` | Selection and pointer events. |
| `.pl-blend-{mode}` | `mix-blend-mode`. |
| `.pl-transform-center`, `.pl-transform-origin-{…}` | Transforms. |
| `.pl-visually-hidden` / `-focusable` | Hidden but available to screen readers. |
| `.pl-preserve-color` | Restores the theme colors within a [`.pl-light` / `.pl-dark`](/docs/utilities/inverse/) scope. |
