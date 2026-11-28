---
title: Tile
description: A simple block with a background and generous padding, made to sit side by side in a grid.
---

## Basic usage

`.pl-tile` is a block with padding. Its style comes from the `-default`, `-muted`, `-primary` and `-secondary` modifiers. Combined with `.pl-grid-collapse`, tiles form a seamless mosaic.

```html example
<div class="pl-grid pl-grid-collapse pl-child-width-1-2@s pl-grid-match">
  <div>
    <div class="pl-tile pl-tile-default">
      <h4>Default</h4>
      <p>A light surface with a hairline border.</p>
    </div>
  </div>
  <div>
    <div class="pl-tile pl-tile-muted">
      <h4>Muted</h4>
      <p>A muted, sandy background.</p>
    </div>
  </div>
  <div>
    <div class="pl-tile pl-tile-primary">
      <h4>Primary</h4>
      <p>The accent color with a <a href="#">readable link</a>.</p>
    </div>
  </div>
  <div>
    <div class="pl-tile pl-tile-secondary">
      <h4>Secondary</h4>
      <p>An "ink" background with light text.</p>
    </div>
  </div>
</div>
```

## Padding

The default padding is 2rem (3rem from `m`). Change it with the `-xsmall`, `-small`, `-large`, `-xlarge` classes, or remove it with `-padding-remove`.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-2@s pl-grid-middle">
  <div><div class="pl-tile pl-tile-muted pl-tile-xsmall"><code>.pl-tile-xsmall</code></div></div>
  <div><div class="pl-tile pl-tile-muted pl-tile-small"><code>.pl-tile-small</code></div></div>
  <div><div class="pl-tile pl-tile-muted"><code>.pl-tile</code></div></div>
  <div><div class="pl-tile pl-tile-muted pl-tile-large"><code>.pl-tile-large</code></div></div>
  <div class="pl-width-1-1"><div class="pl-tile pl-tile-muted pl-tile-xlarge"><code>.pl-tile-xlarge</code></div></div>
</div>
```

## Rounded corners

Tiles are square-cornered by default so they can sit edge to edge. `.pl-tile-rounded` adds rounded corners for tiles that stand on their own.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-3@s pl-grid-match">
  <div>
    <div class="pl-tile pl-tile-small pl-tile-muted pl-tile-rounded">
      <h5>Design</h5>
      <p>Wireframes, prototypes and a visual system.</p>
    </div>
  </div>
  <div>
    <div class="pl-tile pl-tile-small pl-tile-primary pl-tile-rounded">
      <h5>Build</h5>
      <p>Coding and backend integration.</p>
    </div>
  </div>
  <div>
    <div class="pl-tile pl-tile-small pl-tile-secondary pl-tile-rounded">
      <h5>Maintenance</h5>
      <p>Updates, monitoring, growth.</p>
    </div>
  </div>
</div>
```

## Tile as a link

An `<a class="pl-tile">` element (or any tile with `.pl-tile-hover`) lifts slightly on hover and has a visible focus ring.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-2@s pl-grid-match">
  <div>
    <a class="pl-tile pl-tile-small pl-tile-default pl-tile-rounded" href="#">
      <h5>Documentation →</h5>
      <p>Every component explained, with examples.</p>
    </a>
  </div>
  <div>
    <a class="pl-tile pl-tile-small pl-tile-muted pl-tile-rounded" href="#">
      <h5>Templates →</h5>
      <p>Ready-made pages to copy.</p>
    </a>
  </div>
</div>
```

## Tile with an image

Tiles pair nicely with [Cover](/docs/layout/cover/): the image fills the neighboring cell at full height.

```html example
<div class="pl-grid pl-grid-collapse pl-child-width-1-2@s pl-grid-match">
  <div>
    <div class="pl-cover-container" style="min-height: 14rem">
      <img class="pl-cover" src="/img/photo-3.svg" alt="Pottery studio">
    </div>
  </div>
  <div>
    <div class="pl-tile pl-tile-secondary">
      <h4>Handmade pottery</h4>
      <p>Every piece is made in a small studio and fired twice.</p>
      <button class="pl-button pl-button-primary" type="button">See the collection</button>
    </div>
  </div>
</div>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-tile` | Tile with padding. |
| `.pl-tile-default` | Light surface with a border. |
| `.pl-tile-muted` | Muted background. |
| `.pl-tile-primary` | Accent background, inverted text tokens. |
| `.pl-tile-secondary` | "Ink" background, inverted text tokens. |
| `.pl-tile-xsmall` / `-small` / `-large` / `-xlarge` | Padding size. |
| `.pl-tile-padding-remove` | No padding. |
| `.pl-tile-rounded` | Rounded corners. |
| `.pl-tile-hover` | Lift on hover (default for `a.pl-tile`). |

### CSS variables

| Variable | Description |
| --- | --- |
| `--pl-tile-p` | Tile padding. |
