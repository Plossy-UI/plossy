---
title: Slidenav
description: Round "previous / next" buttons with CSS-drawn arrows. A subtle glass background keeps them readable on photos too.
---

## Basic usage

Add the `.pl-slidenav-previous` or `.pl-slidenav-next` class to a button or link. The element needs no content — CSS draws the arrow — but always include an `aria-label`.

```html example center
<button class="pl-slidenav-previous" type="button" aria-label="Previous slide"></button>
<button class="pl-slidenav-next" type="button" aria-label="Next slide"></button>
```

## Sizes

`.pl-slidenav-small` and `.pl-slidenav-large` change the button diameter and the arrow size.

```html example center
<button class="pl-slidenav-previous pl-slidenav-small" type="button" aria-label="Previous"></button>
<button class="pl-slidenav-next pl-slidenav-small" type="button" aria-label="Next"></button>
<button class="pl-slidenav-previous" type="button" aria-label="Previous"></button>
<button class="pl-slidenav-next" type="button" aria-label="Next"></button>
<button class="pl-slidenav-previous pl-slidenav-large" type="button" aria-label="Previous"></button>
<button class="pl-slidenav-next pl-slidenav-large" type="button" aria-label="Next"></button>
```

## On a photo

The semi-transparent, blurred background adapts to whatever sits underneath. A typical slideshow layout: arrows vertically centered along the edges.

```html example flush
<div style="position: relative">
  <img src="/img/photo-5.svg" alt="" style="display: block; width: 100%; height: 20rem; object-fit: cover">
  <button class="pl-slidenav-previous pl-slidenav-large" type="button" aria-label="Previous photo" style="position: absolute; top: 50%; left: 1.25rem; margin-top: -1.75rem"></button>
  <button class="pl-slidenav-next pl-slidenav-large" type="button" aria-label="Next photo" style="position: absolute; top: 50%; right: 1.25rem; margin-top: -1.75rem"></button>
</div>
```

## Container

`.pl-slidenav-container` puts a pair of arrows side by side — say, in the corner of a carousel or next to a section heading.

```html example
<div class="pl-flex pl-flex-middle pl-flex-between">
  <h3 style="margin: 0">Picks of the week</h3>
  <div class="pl-slidenav-container">
    <button class="pl-slidenav-previous" type="button" aria-label="Scroll left"></button>
    <button class="pl-slidenav-next" type="button" aria-label="Scroll right"></button>
  </div>
</div>
```

## Variants

`.pl-slidenav-solid` fills the button with "ink", and `.pl-slidenav-ghost` leaves just the arrow, showing a background only on hover.

```html example center
<div class="pl-slidenav-container">
  <button class="pl-slidenav-previous pl-slidenav-solid" type="button" aria-label="Previous"></button>
  <button class="pl-slidenav-next pl-slidenav-solid" type="button" aria-label="Next"></button>
</div>
<div class="pl-slidenav-container">
  <button class="pl-slidenav-previous pl-slidenav-ghost" type="button" aria-label="Previous"></button>
  <button class="pl-slidenav-next pl-slidenav-ghost" type="button" aria-label="Next"></button>
</div>
```

## Vertical

`.pl-slidenav-vertical` turns the arrows up and down; `.pl-slidenav-container-vertical` stacks the pair in a column.

```html example center
<div class="pl-slidenav-container pl-slidenav-container-vertical">
  <button class="pl-slidenav-previous pl-slidenav-vertical" type="button" aria-label="Up"></button>
  <button class="pl-slidenav-next pl-slidenav-vertical" type="button" aria-label="Down"></button>
</div>
```

## Disabled state

The `disabled` attribute (or `.pl-disabled` on a link) grays out the arrow — e.g. on the first and last slide of a carousel that doesn't loop.

```html example center
<div class="pl-slidenav-container">
  <button class="pl-slidenav-previous" type="button" aria-label="Previous" disabled></button>
  <button class="pl-slidenav-next" type="button" aria-label="Next"></button>
</div>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-slidenav-previous` | "Back" arrow. |
| `.pl-slidenav-next` | "Forward" arrow. |
| `.pl-slidenav-small` / `.pl-slidenav-large` | Size. |
| `.pl-slidenav-solid` | Solid dark fill. |
| `.pl-slidenav-ghost` | No background or border. |
| `.pl-slidenav-vertical` | Up / down arrows. |
| `.pl-slidenav-container` | A pair of arrows side by side. |
| `.pl-slidenav-container-vertical` | A pair of arrows in a column. |
| `.pl-disabled` | Disabled state (for links). |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-slidenav-size` | `2.5rem` | Button diameter. |
| `--pl-slidenav-arrow` | `0.55rem` | Arrow size. |
