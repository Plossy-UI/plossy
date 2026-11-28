---
title: Overlay
description: A content panel laid over an image — translucent, gradient or in the accent color. Position it with the pl-position-* classes and animate it in with pl-transition-*.
---

## Basic usage

Put an image and a `.pl-overlay` element in a shared `.pl-inline` container (or any other with `position: relative`). The `.pl-position-bottom` class pins the panel to the bottom edge, and `.pl-overlay-default` gives it a "glass" background.

```html example center
<div class="pl-inline pl-overflow-hidden pl-border-rounded" style="max-width: 30rem">
  <img src="/img/photo-1.svg" alt="" width="1200" height="800">
  <div class="pl-overlay pl-overlay-default pl-position-bottom">
    <p>The default overlay, pinned to the bottom edge of the photo.</p>
  </div>
</div>
```

## Backgrounds

Available variants: `.pl-overlay-default` (blurred surface), `.pl-overlay-primary` (accent), `.pl-overlay-dark` (dimming) and gradients. A bare `.pl-overlay` without a variant is just padding.

```html example
<div class="pl-grid pl-child-width-1-3@m">
  <div>
    <div class="pl-inline pl-overflow-hidden pl-border-rounded">
      <img src="/img/photo-3.svg" alt="" width="1200" height="800">
      <div class="pl-overlay pl-overlay-default pl-position-bottom">
        <p><strong>Default</strong><br>Light glass with a blurred backdrop.</p>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-inline pl-overflow-hidden pl-border-rounded">
      <img src="/img/photo-3.svg" alt="" width="1200" height="800">
      <div class="pl-overlay pl-overlay-primary pl-position-bottom">
        <p><strong>Primary</strong><br>Translucent accent.</p>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-inline pl-overflow-hidden pl-border-rounded">
      <img src="/img/photo-3.svg" alt="" width="1200" height="800">
      <div class="pl-overlay pl-overlay-dark pl-position-bottom">
        <p><strong>Dark</strong><br>A dark dimming layer.</p>
      </div>
    </div>
  </div>
</div>
```

## Gradients

`.pl-overlay-gradient` is a dark gradient from the bottom — the text stays readable and the photo stays visible. `.pl-overlay-gradient-top` flips the direction, `.pl-overlay-gradient-primary` uses the accent color.

```html example
<div class="pl-grid pl-child-width-1-3@m">
  <div>
    <div class="pl-inline pl-overflow-hidden pl-border-rounded">
      <img src="/img/photo-4.svg" alt="" width="1200" height="800">
      <div class="pl-overlay pl-overlay-gradient pl-position-bottom">
        <h4 style="margin: 0">Valley of Five Lakes</h4>
        <small>High Tatras · 6 h hike</small>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-inline pl-overflow-hidden pl-border-rounded">
      <img src="/img/photo-4.svg" alt="" width="1200" height="800">
      <div class="pl-overlay pl-overlay-gradient-top pl-position-top">
        <span class="pl-label pl-label-spark">Featured</span>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-inline pl-overflow-hidden pl-border-rounded">
      <img src="/img/photo-4.svg" alt="" width="1200" height="800">
      <div class="pl-overlay pl-overlay-gradient-primary pl-position-bottom">
        <h4 style="margin: 0">Rysy at dawn</h4>
        <small>Guided expedition</small>
      </div>
    </div>
  </div>
</div>
```

## Position

The `.pl-position-top`, `-bottom`, `-left`, `-right`, `-center`, `-cover`, `-top-left`, `-bottom-right` (and so on) classes decide where the panel goes. `.pl-position-cover` stretches it over the whole image.

```html example
<div class="pl-grid pl-child-width-1-2 pl-child-width-1-4@m">
  <div>
    <div class="pl-inline pl-overflow-hidden pl-border-rounded">
      <img src="/img/photo-6.svg" alt="" width="1200" height="800">
      <div class="pl-overlay pl-overlay-small pl-overlay-default pl-position-top">Top</div>
    </div>
  </div>
  <div>
    <div class="pl-inline pl-overflow-hidden pl-border-rounded">
      <img src="/img/photo-6.svg" alt="" width="1200" height="800">
      <div class="pl-overlay pl-overlay-small pl-overlay-default pl-position-left">Left</div>
    </div>
  </div>
  <div>
    <div class="pl-inline pl-overflow-hidden pl-border-rounded">
      <img src="/img/photo-6.svg" alt="" width="1200" height="800">
      <div class="pl-overlay pl-overlay-small pl-overlay-default pl-position-center">Center</div>
    </div>
  </div>
  <div>
    <div class="pl-inline pl-overflow-hidden pl-border-rounded">
      <img src="/img/photo-6.svg" alt="" width="1200" height="800">
      <div class="pl-overlay pl-overlay-small pl-overlay-primary pl-position-cover pl-flex pl-flex-center pl-flex-middle">Cover</div>
    </div>
  </div>
</div>
```

## Floating badge

With the `.pl-position-small` margin and the `.pl-overlay-rounded` class, the panel becomes a rounded badge set off from the edge.

```html example center
<div class="pl-inline pl-overflow-hidden pl-border-rounded" style="max-width: 30rem">
  <img src="/img/photo-7.svg" alt="" width="1200" height="800">
  <div class="pl-overlay pl-overlay-small pl-overlay-default pl-overlay-rounded pl-position-bottom-left pl-position-small">
    <strong>Pine Apartment</strong><br>
    <small class="pl-text-muted">from $110 / night</small>
  </div>
  <div class="pl-overlay pl-overlay-small pl-overlay-primary pl-overlay-rounded pl-position-top-right pl-position-small">
    <small>★ 4.9</small>
  </div>
</div>
```

## Reveal on hover

Add `.pl-transition-toggle` to the container, and one of the `.pl-transition-fade`, `-slide-bottom`, `-slide-top`, `-scale-up` (etc.) classes to the overlay. The `tabindex="0"` attribute lets you trigger the effect from the keyboard.

```html example
<div class="pl-grid pl-child-width-1-3@m">
  <div>
    <div class="pl-inline pl-overflow-hidden pl-border-rounded pl-transition-toggle" tabindex="0">
      <img src="/img/photo-8.svg" alt="" width="1200" height="800">
      <div class="pl-overlay pl-overlay-default pl-position-bottom pl-transition-slide-bottom">
        <p><strong>Slide</strong> — the panel slides in from the bottom.</p>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-inline pl-overflow-hidden pl-border-rounded pl-transition-toggle" tabindex="0">
      <img src="/img/photo-8.svg" alt="" width="1200" height="800">
      <div class="pl-overlay pl-overlay-dark pl-position-cover pl-transition-fade pl-flex pl-flex-center pl-flex-middle">
        <p><strong>Fade</strong> — dimming.</p>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-inline pl-overflow-hidden pl-border-rounded pl-transition-toggle" tabindex="0">
      <img src="/img/photo-8.svg" alt="" width="1200" height="800">
      <div class="pl-overlay pl-overlay-gradient pl-position-bottom pl-transition-fade">
        <h4 style="margin: 0">Gradient + fade</h4>
        <small>The caption fades in smoothly</small>
      </div>
    </div>
  </div>
</div>
```

## Overlay icon

`.pl-overlay-icon` is a glass circle with an icon — e.g. "zoom" or "play". An empty element draws a "+". The icon grows slightly when the cursor is over the tile.

```html example
<div class="pl-grid pl-child-width-1-3@m">
  <div>
    <a class="pl-inline pl-overflow-hidden pl-border-rounded pl-transition-toggle" href="#" style="display: block">
      <img src="/img/photo-2.svg" alt="Enlarge photo" width="1200" height="800">
      <span class="pl-overlay-icon pl-position-center"></span>
    </a>
  </div>
  <div>
    <a class="pl-inline pl-overflow-hidden pl-border-rounded pl-transition-toggle" href="#" style="display: block">
      <img src="/img/photo-5.svg" alt="Play video" width="1200" height="800">
      <span class="pl-overlay-icon pl-position-center" data-pl-icon="play"></span>
    </a>
  </div>
  <div>
    <a class="pl-inline pl-overflow-hidden pl-border-rounded pl-transition-toggle" href="#" style="display: block">
      <img src="/img/photo-1.svg" alt="View gallery" width="1200" height="800">
      <span class="pl-overlay pl-overlay-dark pl-position-cover pl-transition-fade"></span>
      <span class="pl-overlay-icon pl-position-center pl-transition-scale-up" data-pl-icon="zoom-in"></span>
    </a>
  </div>
</div>
```

## Sizes

`.pl-overlay-small` and `.pl-overlay-large` change the padding.

```html example
<div class="pl-grid pl-child-width-1-3@m">
  <div>
    <div class="pl-inline pl-overflow-hidden pl-border-rounded">
      <img src="/img/photo-6.svg" alt="" width="1200" height="800">
      <div class="pl-overlay pl-overlay-small pl-overlay-default pl-position-bottom">Small</div>
    </div>
  </div>
  <div>
    <div class="pl-inline pl-overflow-hidden pl-border-rounded">
      <img src="/img/photo-6.svg" alt="" width="1200" height="800">
      <div class="pl-overlay pl-overlay-default pl-position-bottom">Default</div>
    </div>
  </div>
  <div>
    <div class="pl-inline pl-overflow-hidden pl-border-rounded">
      <img src="/img/photo-6.svg" alt="" width="1200" height="800">
      <div class="pl-overlay pl-overlay-large pl-overlay-default pl-position-bottom">Large</div>
    </div>
  </div>
</div>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-overlay` | Overlay panel (padding, text color). |
| `.pl-overlay-default` | Translucent surface with a blurred backdrop. |
| `.pl-overlay-primary` | Translucent accent, light text. |
| `.pl-overlay-dark` | Dark dimming, light text. |
| `.pl-overlay-gradient` | Dark gradient from the bottom. |
| `.pl-overlay-gradient-top` | Dark gradient from the top. |
| `.pl-overlay-gradient-primary` | Accent-colored gradient from the bottom. |
| `.pl-overlay-rounded` | Rounded corners (floating badge). |
| `.pl-overlay-small` `.pl-overlay-large` | Padding. |
| `.pl-overlay-icon` | Glass circle with an icon; empty, it draws a "+". |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-overlay-p` | `1.25rem` | Panel padding. |
| `--pl-overlay-icon-size` | `3.25rem` | Diameter of `.pl-overlay-icon`. |

### Related utilities

The overlay uses the [Position](/docs/layout/position/) classes (`.pl-position-*`), [Transition](/docs/utilities/transition/) (`.pl-transition-toggle`, `.pl-transition-*`), plus `.pl-inline` and `.pl-overflow-hidden` from the general utilities.
