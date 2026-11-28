---
title: Container
description: A centered column of content with a capped width and side padding that grows with the screen.
---

## Basic usage

The `.pl-container` class caps the content width at the `--pl-container` token (1200px by default), centers it and adds side padding: 1rem on phones, 1.5rem from `s` and 2.5rem from `m`.

```html example flush
<div class="pl-section pl-section-muted pl-section-small">
  <div class="pl-container">
    <div class="pl-card pl-card-small"><div class="pl-card-body">
      <strong>.pl-container</strong> — the content stays centered, whatever the window width.
    </div></div>
  </div>
</div>
```

## Widths

Modifiers change the maximum width. `.pl-container-expand` removes the limit but keeps the side padding.

```html example flush
<div class="pl-section pl-section-muted pl-section-small">
  <div class="pl-container pl-container-xsmall">
    <div class="pl-card pl-card-small"><div class="pl-card-body"><code>.pl-container-xsmall</code> — 720px, a narrow reading column</div></div>
  </div>
  <div class="pl-container pl-container-small" style="margin-top: .75rem">
    <div class="pl-card pl-card-small"><div class="pl-card-body"><code>.pl-container-small</code> — 900px</div></div>
  </div>
  <div class="pl-container" style="margin-top: .75rem">
    <div class="pl-card pl-card-small"><div class="pl-card-body"><code>.pl-container</code> — 1200px</div></div>
  </div>
  <div class="pl-container pl-container-large" style="margin-top: .75rem">
    <div class="pl-card pl-card-small"><div class="pl-card-body"><code>.pl-container-large</code> — 1400px</div></div>
  </div>
  <div class="pl-container pl-container-xlarge" style="margin-top: .75rem">
    <div class="pl-card pl-card-small"><div class="pl-card-body"><code>.pl-container-xlarge</code> — 1600px</div></div>
  </div>
  <div class="pl-container pl-container-expand" style="margin-top: .75rem">
    <div class="pl-card pl-card-small"><div class="pl-card-body"><code>.pl-container-expand</code> — the full available width</div></div>
  </div>
</div>
```

## Custom width

The limit is a CSS variable. Set `--pl-container` globally (on `:root`) to change the default width across the whole project, or `--pl-container-max` on a single container.

```html example flush
<div class="pl-section pl-section-muted pl-section-small">
  <div class="pl-container" style="--pl-container-max: 30rem">
    <div class="pl-card pl-card-small"><div class="pl-card-body">A 30rem wide container — e.g. for a login form.</div></div>
  </div>
</div>
```

```css
:root {
  --pl-container: 1320px;
}
```

## Nesting

A container placed inside another container doesn't add a second layer of side padding — so you can safely narrow down part of the content.

```html example flush
<div class="pl-section pl-section-muted pl-section-small">
  <div class="pl-container">
    <div class="pl-card pl-card-small"><div class="pl-card-body">Outer container</div></div>
    <div class="pl-container pl-container-xsmall" style="margin-top: .75rem">
      <div class="pl-card pl-card-small"><div class="pl-card-body">Inner <code>.pl-container-xsmall</code> — narrower, no double padding</div></div>
    </div>
  </div>
</div>
```

## Full-bleed element

`.pl-container-item-padding-remove-left` and `-right` cancel the container's side padding for a chosen element — so a photo reaches the edge on narrow screens. The version without a suffix works on both sides.

```html example flush
<div class="pl-section pl-section-muted pl-section-small">
  <div class="pl-container pl-container-small">
    <p>The text keeps the container's padding, while the photo below breaks out of it on the right.</p>
    <div class="pl-container-item-padding-remove-right">
      <img src="/img/photo-2.svg" alt="Aerial view" style="display: block; width: 100%; height: 12rem; object-fit: cover">
    </div>
  </div>
</div>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-container` | Container with a width of `--pl-container` (1200px). |
| `.pl-container-xsmall` | Max. 720px. |
| `.pl-container-small` | Max. 900px. |
| `.pl-container-large` | Max. 1400px. |
| `.pl-container-xlarge` | Max. 1600px. |
| `.pl-container-expand` | No width limit, with side padding. |
| `.pl-container-padding-remove` | Container without side padding. |
| `.pl-container-item-padding-remove` | Child element breaks out of the padding on both sides. |
| `.pl-container-item-padding-remove-left` | …on the left only. |
| `.pl-container-item-padding-remove-right` | …on the right only. |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-container` | `1200px` | Global container width (token). |
| `--pl-container-max` | `var(--pl-container)` | Limit for a single container. |
| `--pl-container-pad` | `1rem` / `1.5rem` / `2.5rem` | Side padding (base / from `s` / from `m`). |
