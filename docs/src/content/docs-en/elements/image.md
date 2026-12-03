---
title: Image
description: Image helper classes — fixed aspect ratios, rounded corners, captions below and on top of a photo, a zoom effect and framed thumbnails. CSS only.
---

## Basic usage

Wrap an image in `.pl-image`. The wrapper clips its content and the image fills it completely (`object-fit: cover`). For images below the fold, add native `loading="lazy"` plus `width` and `height` attributes — the browser reserves the space and shows a neutral background until the image loads.

```html example
<div class="pl-image pl-image-rounded" style="max-width: 32rem">
  <img src="/img/photo-1.svg" alt="Mountain landscape at dawn" width="1200" height="800" loading="lazy">
</div>
```

## Aspect ratios

The `.pl-ratio-*` classes force an aspect ratio regardless of the file's dimensions: `21-9`, `16-9`, `3-2`, `4-3`, `1-1`, `3-4`, `2-3`, `9-16`.

```html example
<div class="pl-grid pl-child-width-1-2 pl-child-width-1-4@m">
  <div>
    <div class="pl-image pl-image-rounded pl-ratio-1-1">
      <img src="/img/photo-2.svg" alt="" loading="lazy">
    </div>
    <p class="pl-margin-small-top"><code>.pl-ratio-1-1</code></p>
  </div>
  <div>
    <div class="pl-image pl-image-rounded pl-ratio-4-3">
      <img src="/img/photo-3.svg" alt="" loading="lazy">
    </div>
    <p class="pl-margin-small-top"><code>.pl-ratio-4-3</code></p>
  </div>
  <div>
    <div class="pl-image pl-image-rounded pl-ratio-16-9">
      <img src="/img/photo-4.svg" alt="" loading="lazy">
    </div>
    <p class="pl-margin-small-top"><code>.pl-ratio-16-9</code></p>
  </div>
  <div>
    <div class="pl-image pl-image-rounded pl-ratio-3-4">
      <img src="/img/photo-5.svg" alt="" loading="lazy">
    </div>
    <p class="pl-margin-small-top"><code>.pl-ratio-3-4</code></p>
  </div>
</div>
```

A wide, panoramic crop:

```html example
<div class="pl-image pl-image-rounded pl-ratio-21-9">
  <img src="/img/photo-6.svg" alt="Coastline panorama" loading="lazy">
</div>
```

The ratio classes also work directly on `<img>`, `<video>` and `<iframe>`, and they have responsive variants with the `@s`, `@m`, `@l`, `@xl` suffixes — for example a portrait crop on a phone and a panorama on a larger screen:

```html example
<img class="pl-ratio-3-4 pl-ratio-21-9@s pl-image-rounded" src="/img/photo-7.svg" alt="Forest road" loading="lazy">
```

## Shapes

`.pl-image-rounded` (large radius), `.pl-image-rounded-small` and `.pl-image-circle`. `.pl-image-shadow` adds a soft shadow, and `.pl-image-border` adds a hairline inner outline that separates bright photos from the background.

```html example center
<div class="pl-image pl-ratio-1-1" style="width: 9rem">
  <img src="/img/photo-8.svg" alt="" loading="lazy">
</div>
<div class="pl-image pl-image-rounded-small pl-ratio-1-1" style="width: 9rem">
  <img src="/img/photo-8.svg" alt="" loading="lazy">
</div>
<div class="pl-image pl-image-rounded pl-image-shadow pl-ratio-1-1" style="width: 9rem">
  <img src="/img/photo-8.svg" alt="" loading="lazy">
</div>
<div class="pl-image pl-image-circle pl-image-border" style="width: 9rem">
  <img src="/img/photo-8.svg" alt="" loading="lazy">
</div>
```

## Caption below the image

Use `<figure class="pl-figure">` with a `<figcaption>`. `.pl-figure-label` is a small technical label (number, author) pushed to the right, and `.pl-figure-center` centers the caption.

```html example
<div class="pl-grid pl-child-width-1-2@s">
  <div>
    <figure class="pl-figure">
      <div class="pl-image pl-image-rounded pl-ratio-3-2">
        <img src="/img/photo-1.svg" alt="Mountain hut on a pass" loading="lazy">
      </div>
      <figcaption>
        <span><strong>Mountain hut on the pass.</strong> The last stop before the summit.</span>
        <span class="pl-figure-label">Photo 01</span>
      </figcaption>
    </figure>
  </div>
  <div>
    <figure class="pl-figure pl-figure-center">
      <div class="pl-image pl-image-rounded pl-ratio-3-2">
        <img src="/img/photo-3.svg" alt="Lake at sunset" loading="lazy">
      </div>
      <figcaption>A lake at sunset, seen from the pier.</figcaption>
    </figure>
  </div>
</div>
```

## Caption on the image

A `<figcaption class="pl-image-caption">` inside `.pl-image` lays the caption over the bottom edge of the photo, on a dark gradient. `.pl-image-caption-top` moves it to the top, and `.pl-image-caption-chip` turns it into a small, blurred pill.

```html example
<div class="pl-grid pl-child-width-1-3@m">
  <div>
    <figure class="pl-image pl-image-rounded pl-ratio-4-3">
      <img src="/img/photo-2.svg" alt="" loading="lazy">
      <figcaption class="pl-image-caption">
        <strong>Valley of Five Lakes</strong>
        <small>High Tatras · 1,670 m above sea level</small>
      </figcaption>
    </figure>
  </div>
  <div>
    <figure class="pl-image pl-image-rounded pl-ratio-4-3">
      <img src="/img/photo-4.svg" alt="" loading="lazy">
      <figcaption class="pl-image-caption pl-image-caption-top">
        <strong>Hel Peninsula</strong>
        <small>Baltic coast</small>
      </figcaption>
    </figure>
  </div>
  <div>
    <figure class="pl-image pl-image-rounded pl-ratio-4-3">
      <img src="/img/photo-6.svg" alt="Vineyard in the sun" loading="lazy">
      <figcaption class="pl-image-caption pl-image-caption-chip">Photo: Grażyna Nowak</figcaption>
    </figure>
  </div>
</div>
```

### Caption on hover

`.pl-image-caption-hover` hides the caption until hover or focus. On touch screens the caption is always visible.

```html example
<div class="pl-grid pl-child-width-1-2@s">
  <div>
    <a class="pl-image pl-image-rounded pl-image-zoom pl-ratio-16-9" href="#">
      <img src="/img/photo-5.svg" alt="" loading="lazy">
      <span class="pl-image-caption pl-image-caption-hover">
        <strong>Ceramics studio</strong>
        <small>View project →</small>
      </span>
    </a>
  </div>
  <div>
    <a class="pl-image pl-image-rounded pl-image-zoom pl-ratio-16-9" href="#">
      <img src="/img/photo-7.svg" alt="" loading="lazy">
      <span class="pl-image-caption pl-image-caption-hover">
        <strong>Lake house</strong>
        <small>View project →</small>
      </span>
    </a>
  </div>
</div>
```

## Hover effects

`.pl-image-zoom` gently zooms the image in, `.pl-image-grayscale` shows it in grayscale and brings the color back on hover, and `.pl-image-dim` darkens it slightly. If the effect should trigger on hovering a larger element (e.g. a card), give that element the `.pl-image-zoom-parent` class.

```html example
<div class="pl-grid pl-child-width-1-3@s">
  <div>
    <div class="pl-image pl-image-rounded pl-image-zoom pl-ratio-4-3">
      <img src="/img/photo-1.svg" alt="" loading="lazy">
    </div>
    <p class="pl-margin-small-top"><code>.pl-image-zoom</code></p>
  </div>
  <div>
    <div class="pl-image pl-image-rounded pl-image-grayscale pl-ratio-4-3">
      <img src="/img/photo-3.svg" alt="" loading="lazy">
    </div>
    <p class="pl-margin-small-top"><code>.pl-image-grayscale</code></p>
  </div>
  <div>
    <div class="pl-image pl-image-rounded pl-image-dim pl-ratio-4-3">
      <img src="/img/photo-6.svg" alt="" loading="lazy">
    </div>
    <p class="pl-margin-small-top"><code>.pl-image-dim</code></p>
  </div>
</div>
```

## Frame

`.pl-image-frame` is a thumbnail in a white frame with a hairline outline. On an `<a>` element (or with the `.pl-image-frame-hover` class) it lifts and tilts slightly on hover. It can contain a `<figcaption>`.

```html example center
<img class="pl-image-frame" src="/img/photo-2.svg" alt="" width="180" height="120" loading="lazy">
<a class="pl-image-frame" href="#">
  <img src="/img/photo-4.svg" alt="Open photo" width="180" height="120" loading="lazy">
</a>
<figure class="pl-image-frame pl-image-frame-large pl-image-frame-hover">
  <img src="/img/photo-8.svg" alt="" width="200" height="133" loading="lazy">
  <figcaption>Summer 2026, lake district</figcaption>
</figure>
<span class="pl-image-frame pl-image-frame-circle">
  <img src="/img/avatar-3.svg" alt="" width="96" height="96" loading="lazy">
</span>
```

## Fitting the crop

By default the image fills the wrapper. `.pl-image-contain` fits it in completely, and `.pl-image-top` / `.pl-image-bottom` shift the crop point.

```html example
<div class="pl-grid pl-child-width-1-3@s">
  <div>
    <div class="pl-image pl-image-rounded pl-ratio-1-1">
      <img src="/img/photo-5.svg" alt="" loading="lazy">
    </div>
    <p class="pl-margin-small-top">Cover (default)</p>
  </div>
  <div>
    <div class="pl-image pl-image-rounded pl-image-contain pl-ratio-1-1">
      <img src="/img/photo-5.svg" alt="" loading="lazy">
    </div>
    <p class="pl-margin-small-top"><code>.pl-image-contain</code></p>
  </div>
  <div>
    <div class="pl-image pl-image-rounded pl-image-top pl-ratio-21-9">
      <img src="/img/photo-5.svg" alt="" loading="lazy">
    </div>
    <p class="pl-margin-small-top"><code>.pl-image-top</code></p>
  </div>
</div>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-image` | Image wrapper (clips and fills). |
| `.pl-image-inline` | Wrapper inline with text. |
| `.pl-ratio-21-9`, `-16-9`, `-3-2`, `-4-3`, `-1-1`, `-3-4`, `-2-3`, `-9-16` | Aspect ratios; with `@s`, `@m`, `@l`, `@xl` suffixes. |
| `.pl-image-rounded`, `.pl-image-rounded-small`, `.pl-image-circle` | Shape (also directly on `<img>`). |
| `.pl-image-shadow` | Soft shadow. |
| `.pl-image-border` | Hairline inner outline. |
| `.pl-image-contain` | The whole image fits inside. |
| `.pl-image-top`, `.pl-image-bottom` | Crop point. |
| `.pl-image-zoom` | Zoom on hover; `.pl-image-zoom-parent` on a parent element. |
| `.pl-image-grayscale`, `.pl-image-dim` | Hover effects. |
| `.pl-figure` | Image with a caption below; `.pl-figure-center`, `.pl-figure-label`. |
| `.pl-image-caption` | Caption on the image; `-top`, `-chip`, `-hover`. |
| `.pl-image-frame` | Framed thumbnail; `-large`, `-circle`, `-hover`. |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-image-radius` | `0px` | Wrapper corner radius. |
| `--pl-image-frame-p` | `0.375rem` | Thumbnail frame thickness. |
| `--pl-image-frame-radius` | `var(--pl-radius-md)` | Frame corner radius. |
