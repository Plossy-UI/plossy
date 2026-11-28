---
title: Dotnav
description: Dot navigation for slideshows, carousels and page sections. The active dot springs out into a pill.
---

## Basic usage

Add the `.pl-dotnav` class to a list. The active item gets `.pl-active` on its `<li>`. The link text is visually hidden but still available to screen readers — always include it.

```html example center
<ul class="pl-dotnav">
  <li class="pl-active"><a href="#">Slide 1</a></li>
  <li><a href="#">Slide 2</a></li>
  <li><a href="#">Slide 3</a></li>
  <li><a href="#">Slide 4</a></li>
  <li><a href="#">Slide 5</a></li>
</ul>
```

## Switching

Dotnav works with Switcher, Slider and Slideshow — all it needs is a component that moves the `.pl-active` class around. Click the dots below to see the animation.

```html example
<div class="pl-switcher" id="demo-dotnav-panels">
  <div class="pl-active">
    <h4>Design</h4>
    <p>Start with ready-made components and match them to your brand with tokens.</p>
  </div>
  <div>
    <h4>Build</h4>
    <p>Plain HTML and <code>data-pl-*</code> attributes — no build step, no dependencies.</p>
  </div>
  <div>
    <h4>Ship</h4>
    <p>Lightweight CSS and modules that load only when they're needed.</p>
  </div>
</div>
<ul class="pl-dotnav pl-margin-top" data-pl-switcher="connect: #demo-dotnav-panels">
  <li class="pl-active"><a href="#">Design</a></li>
  <li><a href="#">Build</a></li>
  <li><a href="#">Ship</a></li>
</ul>
```

## Vertical

`.pl-dotnav-vertical` stacks the dots in a column — the active one stretches vertically. It works well as a section indicator along the edge of the screen.

```html example center
<ul class="pl-dotnav pl-dotnav-vertical">
  <li><a href="#">Intro</a></li>
  <li class="pl-active"><a href="#">Features</a></li>
  <li><a href="#">Pricing</a></li>
  <li><a href="#">Reviews</a></li>
  <li><a href="#">Contact</a></li>
</ul>
```

## On a photo

On photos and dark backgrounds, use `.pl-dotnav-light`.

```html example flush
<div style="position: relative">
  <img src="/img/photo-3.svg" alt="" style="display: block; width: 100%; height: 16rem; object-fit: cover">
  <ul class="pl-dotnav pl-dotnav-light" style="position: absolute; left: 0; right: 0; bottom: 1.25rem; justify-content: center">
    <li><a href="#">Photo 1</a></li>
    <li class="pl-active"><a href="#">Photo 2</a></li>
    <li><a href="#">Photo 3</a></li>
    <li><a href="#">Photo 4</a></li>
  </ul>
</div>
```

## Sizes and color

The `.pl-dotnav-small` and `.pl-dotnav-large` modifiers change the size, and `.pl-dotnav-spark` paints the active dot with the lime "spark" color.

```html example center
<ul class="pl-dotnav pl-dotnav-small">
  <li class="pl-active"><a href="#">1</a></li>
  <li><a href="#">2</a></li>
  <li><a href="#">3</a></li>
  <li><a href="#">4</a></li>
</ul>
<ul class="pl-dotnav">
  <li><a href="#">1</a></li>
  <li class="pl-active"><a href="#">2</a></li>
  <li><a href="#">3</a></li>
  <li><a href="#">4</a></li>
</ul>
<ul class="pl-dotnav pl-dotnav-large">
  <li><a href="#">1</a></li>
  <li><a href="#">2</a></li>
  <li class="pl-active"><a href="#">3</a></li>
  <li><a href="#">4</a></li>
</ul>
<ul class="pl-dotnav pl-dotnav-large pl-dotnav-spark">
  <li><a href="#">1</a></li>
  <li><a href="#">2</a></li>
  <li><a href="#">3</a></li>
  <li class="pl-active"><a href="#">4</a></li>
</ul>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-dotnav` | The list of dots. |
| `.pl-dotnav-vertical` | Vertical layout. |
| `.pl-dotnav-light` | Light dots for photos and dark backgrounds. |
| `.pl-dotnav-spark` | Active dot in the "spark" color. |
| `.pl-dotnav-small` / `.pl-dotnav-large` | Size. |
| `.pl-active` | Active item (on the `<li>`). |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-dotnav-size` | `0.5rem` | Dot diameter. |
| `--pl-dotnav-active` | `1.5rem` | Length of the active pill. |
| `--pl-dotnav-gap` | `0.5rem` | Spacing between dots. |
| `--pl-dotnav-color` | `--pl-border-strong` | Dot color. |
| `--pl-dotnav-color-active` | `--pl-primary` | Active dot color. |
