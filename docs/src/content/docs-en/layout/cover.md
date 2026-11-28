---
title: Cover
description: An image, video or iframe that fills its whole container while keeping its proportions — in pure CSS.
---

## Basic usage

Give the container the `.pl-cover-container` class and a height, and give the media the `.pl-cover` class. The image is scaled and cropped to cover the whole area.

```html example
<div class="pl-cover-container pl-height-medium" style="border-radius: var(--pl-radius-lg)">
  <img class="pl-cover" src="/img/photo-1.svg" alt="Mountain landscape at dawn">
</div>
```

## Content over the image

Elements next to `.pl-cover` sit on top of it. Combine it with the [Position](/docs/layout/position/) classes to place content wherever you like.

```html example
<div class="pl-cover-container pl-height-medium" style="border-radius: var(--pl-radius-lg)">
  <img class="pl-cover" src="/img/photo-4.svg" alt="Coastline at sunset">
  <div class="pl-position-bottom-left pl-position-small">
    <div class="pl-card pl-card-small"><div class="pl-card-body">
      <strong>Pacific Coast</strong><br>
      <small>7 days · from $890</small>
    </div></div>
  </div>
</div>
```

## Focal point

By default you see the center of the image. The `.pl-cover-top`, `-bottom`, `-left`, `-right` classes (or the `--pl-cover-position` variable) pick a different part.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-3">
  <div>
    <div class="pl-cover-container pl-height-small" style="border-radius: var(--pl-radius-md)">
      <img class="pl-cover pl-cover-top" src="/img/photo-5.svg" alt="Top crop">
    </div>
    <p><small><code>.pl-cover-top</code></small></p>
  </div>
  <div>
    <div class="pl-cover-container pl-height-small" style="border-radius: var(--pl-radius-md)">
      <img class="pl-cover" src="/img/photo-5.svg" alt="Center crop">
    </div>
    <p><small>default</small></p>
  </div>
  <div>
    <div class="pl-cover-container pl-height-small" style="border-radius: var(--pl-radius-md)">
      <img class="pl-cover pl-cover-bottom" src="/img/photo-5.svg" alt="Bottom crop">
    </div>
    <p><small><code>.pl-cover-bottom</code></small></p>
  </div>
</div>
```

## Aspect ratio instead of height

The container's height can come from `aspect-ratio` — the crop then stays the same at any width.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-2 pl-child-width-1-4@s">
  <div><div class="pl-cover-container" style="aspect-ratio: 1; border-radius: var(--pl-radius-md)"><img class="pl-cover" src="/img/photo-6.svg" alt="Square crop"></div></div>
  <div><div class="pl-cover-container" style="aspect-ratio: 1; border-radius: var(--pl-radius-md)"><img class="pl-cover" src="/img/photo-7.svg" alt="Square crop"></div></div>
  <div><div class="pl-cover-container" style="aspect-ratio: 1; border-radius: var(--pl-radius-md)"><img class="pl-cover" src="/img/photo-8.svg" alt="Square crop"></div></div>
  <div><div class="pl-cover-container" style="aspect-ratio: 1; border-radius: var(--pl-radius-md)"><img class="pl-cover" src="/img/photo-2.svg" alt="Square crop"></div></div>
</div>
```

## Video and iframe

A `<video class="pl-cover">` element works just like an image. `<iframe>` doesn't support `object-fit`, so it's scaled with container units — in that case the container **must** have a set height (`height` or `aspect-ratio`). The embedded video's proportions are set with `--pl-cover-ratio` (16/9 by default).

```html
<div class="pl-cover-container pl-height-large">
  <video class="pl-cover" src="film.mp4" autoplay muted loop playsinline></video>
</div>

<div class="pl-cover-container pl-height-large">
  <iframe class="pl-cover" src="https://example.com/embed/film" style="--pl-cover-ratio: calc(4 / 3)" title="Background video"></iframe>
</div>
```

Media with the `.pl-cover` class ignore clicks (`pointer-events: none`), so they don't block the content on top of them.

## Hero section

Cover as the background of a viewport-height section.

```html example flush
<div class="pl-cover-container pl-flex pl-flex-middle pl-flex-center" style="min-height: 22rem">
  <img class="pl-cover" src="/img/photo-8.svg" alt="">
  <div class="pl-card" style="max-width: 26rem; text-align: center"><div class="pl-card-body">
    <h3>Discover the mountains in fall</h3>
    <p class="pl-card-text">Empty trails, golden beeches and huts with no lines.</p>
    <button class="pl-button pl-button-primary" type="button">Plan your trip</button>
  </div></div>
</div>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-cover-container` | Container: `position: relative` and clipping. |
| `.pl-cover` | Media filling the container (`img`, `video`, `iframe`). |
| `.pl-cover-top` / `-bottom` / `-left` / `-right` | Focal point. |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-cover-position` | `center` | The `object-position` value. |
| `--pl-cover-ratio` | `calc(16 / 9)` | Proportions of the `<iframe>` content. |
