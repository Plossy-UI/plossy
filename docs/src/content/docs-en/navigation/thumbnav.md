---
title: Thumbnav
description: Image thumbnail navigation for galleries and slideshows. Inactive thumbnails are dimmed, and the active one gets an accent-colored ring.
---

## Basic usage

Add the `.pl-thumbnav` class to a list of links containing images. Mark the active thumbnail with `.pl-active` on its `<li>`. Thumbnails have a fixed size and the image is cropped to fit (`object-fit: cover`).

```html example center
<ul class="pl-thumbnav">
  <li class="pl-active"><a href="#"><img src="/img/photo-1.svg" alt="Photo 1"></a></li>
  <li><a href="#"><img src="/img/photo-2.svg" alt="Photo 2"></a></li>
  <li><a href="#"><img src="/img/photo-3.svg" alt="Photo 3"></a></li>
  <li><a href="#"><img src="/img/photo-4.svg" alt="Photo 4"></a></li>
  <li><a href="#"><img src="/img/photo-5.svg" alt="Photo 5"></a></li>
</ul>
```

## Gallery with Switcher

Thumbnav works with Switcher, Slider and Slideshow. Below, the thumbnails switch the large photo.

```html example
<div class="pl-switcher" id="demo-thumbnav-gallery">
  <div class="pl-active"><img src="/img/photo-6.svg" alt="View 1" style="display: block; width: 100%; height: 18rem; object-fit: cover; border-radius: var(--pl-radius-lg)"></div>
  <div><img src="/img/photo-7.svg" alt="View 2" style="display: block; width: 100%; height: 18rem; object-fit: cover; border-radius: var(--pl-radius-lg)"></div>
  <div><img src="/img/photo-8.svg" alt="View 3" style="display: block; width: 100%; height: 18rem; object-fit: cover; border-radius: var(--pl-radius-lg)"></div>
  <div><img src="/img/photo-1.svg" alt="View 4" style="display: block; width: 100%; height: 18rem; object-fit: cover; border-radius: var(--pl-radius-lg)"></div>
</div>
<ul class="pl-thumbnav pl-thumbnav-center pl-margin-top" data-pl-switcher="connect: #demo-thumbnav-gallery">
  <li class="pl-active"><a href="#"><img src="/img/photo-6.svg" alt="View 1"></a></li>
  <li><a href="#"><img src="/img/photo-7.svg" alt="View 2"></a></li>
  <li><a href="#"><img src="/img/photo-8.svg" alt="View 3"></a></li>
  <li><a href="#"><img src="/img/photo-1.svg" alt="View 4"></a></li>
</ul>
```

## Vertical

`.pl-thumbnav-vertical` stacks the thumbnails in a column — the classic product gallery layout.

```html example
<div style="display: flex; gap: 1rem">
  <ul class="pl-thumbnav pl-thumbnav-vertical pl-thumbnav-square" data-pl-switcher="connect: #demo-thumbnav-product" style="flex: none">
    <li class="pl-active"><a href="#"><img src="/img/photo-2.svg" alt="Front"></a></li>
    <li><a href="#"><img src="/img/photo-3.svg" alt="Side"></a></li>
    <li><a href="#"><img src="/img/photo-4.svg" alt="Detail"></a></li>
    <li><a href="#"><img src="/img/photo-5.svg" alt="In a room"></a></li>
  </ul>
  <div class="pl-switcher" id="demo-thumbnav-product" style="flex: 1; min-width: 0">
    <div class="pl-active"><img src="/img/photo-2.svg" alt="Front" style="display: block; width: 100%; height: 16.25rem; object-fit: cover; border-radius: var(--pl-radius-lg)"></div>
    <div><img src="/img/photo-3.svg" alt="Side" style="display: block; width: 100%; height: 16.25rem; object-fit: cover; border-radius: var(--pl-radius-lg)"></div>
    <div><img src="/img/photo-4.svg" alt="Detail" style="display: block; width: 100%; height: 16.25rem; object-fit: cover; border-radius: var(--pl-radius-lg)"></div>
    <div><img src="/img/photo-5.svg" alt="In a room" style="display: block; width: 100%; height: 16.25rem; object-fit: cover; border-radius: var(--pl-radius-lg)"></div>
  </div>
</div>
```

## Shapes

`.pl-thumbnav-square` gives you square thumbnails, and `.pl-thumbnav-circle` round ones (e.g. for picking a product color or a person).

```html example center
<ul class="pl-thumbnav pl-thumbnav-square">
  <li><a href="#"><img src="/img/photo-1.svg" alt="Variant 1"></a></li>
  <li class="pl-active"><a href="#"><img src="/img/photo-2.svg" alt="Variant 2"></a></li>
  <li><a href="#"><img src="/img/photo-3.svg" alt="Variant 3"></a></li>
</ul>
<ul class="pl-thumbnav pl-thumbnav-circle">
  <li class="pl-active"><a href="#"><img src="/img/avatar-1.svg" alt="Grażyna"></a></li>
  <li><a href="#"><img src="/img/avatar-2.svg" alt="Janusz"></a></li>
  <li><a href="#"><img src="/img/avatar-3.svg" alt="Grażyna"></a></li>
  <li><a href="#"><img src="/img/avatar-4.svg" alt="Janusz"></a></li>
</ul>
```

## Sizes

```html example column
<ul class="pl-thumbnav pl-thumbnav-small">
  <li class="pl-active"><a href="#"><img src="/img/photo-4.svg" alt="Photo 1"></a></li>
  <li><a href="#"><img src="/img/photo-5.svg" alt="Photo 2"></a></li>
  <li><a href="#"><img src="/img/photo-6.svg" alt="Photo 3"></a></li>
  <li><a href="#"><img src="/img/photo-7.svg" alt="Photo 4"></a></li>
</ul>
<ul class="pl-thumbnav pl-thumbnav-large">
  <li><a href="#"><img src="/img/photo-4.svg" alt="Photo 1"></a></li>
  <li class="pl-active"><a href="#"><img src="/img/photo-5.svg" alt="Photo 2"></a></li>
  <li><a href="#"><img src="/img/photo-6.svg" alt="Photo 3"></a></li>
</ul>
```

## On a photo

`.pl-thumbnav-light` makes the ring white — for thumbnails placed over a photo or a dark background.

```html example flush
<div style="position: relative">
  <img src="/img/photo-8.svg" alt="" style="display: block; width: 100%; height: 18rem; object-fit: cover">
  <ul class="pl-thumbnav pl-thumbnav-small pl-thumbnav-light pl-thumbnav-center" style="position: absolute; left: 0; right: 0; bottom: 1.25rem">
    <li><a href="#"><img src="/img/photo-6.svg" alt="Photo 1"></a></li>
    <li><a href="#"><img src="/img/photo-7.svg" alt="Photo 2"></a></li>
    <li class="pl-active"><a href="#"><img src="/img/photo-8.svg" alt="Photo 3"></a></li>
    <li><a href="#"><img src="/img/photo-1.svg" alt="Photo 4"></a></li>
  </ul>
</div>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-thumbnav` | The list of thumbnails. |
| `.pl-thumbnav-vertical` | Vertical layout. |
| `.pl-thumbnav-square` | Square thumbnails. |
| `.pl-thumbnav-circle` | Round thumbnails. |
| `.pl-thumbnav-small` / `.pl-thumbnav-large` | Size. |
| `.pl-thumbnav-light` | White ring — for photos and dark backgrounds. |
| `.pl-thumbnav-center` | Centers the thumbnails. |
| `.pl-active` / `.pl-disabled` | Item states (on the `<li>`). |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-thumbnav-w` / `--pl-thumbnav-h` | `5rem` / `3.25rem` | Thumbnail dimensions. |
| `--pl-thumbnav-radius` | `--pl-radius-sm` | Corner radius. |
| `--pl-thumbnav-gap` | `0.625rem` | Spacing between thumbnails. |
| `--pl-thumbnav-ring` | `--pl-primary` | Ring color of the active thumbnail. |
| `--pl-thumbnav-ring-gap` | `--pl-bg` | Color of the gap between the thumbnail and the ring. |
