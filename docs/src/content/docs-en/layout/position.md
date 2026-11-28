---
title: Position
description: Positioning elements relative to their parent — edges, corners, center, offsets and layers.
---

## Corners and edges

Give the parent `.pl-position-relative` and the element one of the `.pl-position-*` classes. The element is positioned absolutely at the chosen spot.

```html example
<div class="pl-position-relative pl-height-medium pl-tile pl-tile-muted pl-tile-rounded">
  <span class="pl-badge pl-position-top-left">top-left</span>
  <span class="pl-badge pl-position-top-center">top-center</span>
  <span class="pl-badge pl-position-top-right">top-right</span>
  <span class="pl-badge pl-position-center-left">center-left</span>
  <span class="pl-badge pl-position-center">center</span>
  <span class="pl-badge pl-position-center-right">center-right</span>
  <span class="pl-badge pl-position-bottom-left">bottom-left</span>
  <span class="pl-badge pl-position-bottom-center">bottom-center</span>
  <span class="pl-badge pl-position-bottom-right">bottom-right</span>
</div>
```

## Offset from the edge

`.pl-position-small`, `-medium` and `-large` move the element away from the parent's edges.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-3@s">
  <div>
    <div class="pl-cover-container pl-height-small" style="border-radius: var(--pl-radius-md)">
      <img class="pl-cover" src="/img/photo-1.svg" alt="">
      <span class="pl-badge pl-position-top-right pl-position-small">small</span>
    </div>
  </div>
  <div>
    <div class="pl-cover-container pl-height-small" style="border-radius: var(--pl-radius-md)">
      <img class="pl-cover" src="/img/photo-2.svg" alt="">
      <span class="pl-badge pl-position-top-right pl-position-medium">medium</span>
    </div>
  </div>
  <div>
    <div class="pl-cover-container pl-height-small" style="border-radius: var(--pl-radius-md)">
      <img class="pl-cover" src="/img/photo-3.svg" alt="">
      <span class="pl-badge pl-position-top-right pl-position-large">large</span>
    </div>
  </div>
</div>
```

## Strips

`.pl-position-top`, `-bottom`, `-left`, `-right` stretch the element along a whole edge; `.pl-position-cover` fills the parent's entire area.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-2@s">
  <div>
    <div class="pl-cover-container pl-height-medium" style="border-radius: var(--pl-radius-lg)">
      <img class="pl-cover" src="/img/photo-5.svg" alt="Mountain lake">
      <div class="pl-position-bottom pl-tile pl-tile-xsmall pl-tile-secondary">
        <strong>Lake Louise</strong> · 1750 m above sea level
      </div>
    </div>
  </div>
  <div>
    <div class="pl-cover-container pl-height-medium" style="border-radius: var(--pl-radius-lg)">
      <img class="pl-cover" src="/img/photo-6.svg" alt="Forest in the fog">
      <div class="pl-position-cover pl-position-small pl-flex pl-flex-center pl-flex-middle" style="border: 1px dashed var(--pl-border-strong); border-radius: var(--pl-radius-md)">
        <span class="pl-badge">cover + small</span>
      </div>
    </div>
  </div>
</div>
```

## Position types

`.pl-position-relative`, `-absolute`, `-fixed`, `-sticky` and `-static` set just the `position` property.

`.pl-position-sticky` sticks the element to the top edge of the scrolling area; the offset is set with the `--pl-position-offset` variable.

```html example scroll
<div class="pl-position-sticky pl-card pl-card-small" style="--pl-position-offset: .5rem">
  <div class="pl-card-body"><strong>Sticky header</strong> — scroll the preview</div>
</div>
<p style="margin-top: 1rem">The parcel was shipped on Monday at 9:14 AM from the sorting center in Columbus.</p>
<p>On Tuesday at 6:02 AM it reached the Boston branch and was handed over to the courier.</p>
<p>The courier made the first delivery attempt at 11:40 AM. Nobody was home, so they left a notice.</p>
<p>On Wednesday the parcel went to the pickup point at 12 Long Street, where it will wait for seven days.</p>
<p>After that, the package goes back to the sender, and the return cost is added to the order.</p>
<p>Pickup is available Monday to Saturday, 8:00 AM–8:00 PM, after showing the code from the text message.</p>
<p>If you have any questions, call our helpline with the tracking number shown at the top of the page.</p>
<p>Thanks for shopping with us — see you again soon.</p>
```

## Layers

`.pl-position-z-index` lifts an element above its siblings (`z-index: 1`); there's also `-z-index-zero`, `-z-index-negative` and `-z-index-high`.

```html example
<div class="pl-position-relative pl-height-small">
  <div class="pl-card pl-card-small pl-position-top-left pl-position-z-index" style="width: 12rem"><div class="pl-card-body">On top (z-index: 1)</div></div>
  <div class="pl-card pl-card-small pl-card-muted pl-position-top-left" style="width: 12rem; margin: 2rem 0 0 5rem"><div class="pl-card-body">Underneath, even though it comes later in the code</div></div>
</div>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-position-relative` / `-absolute` / `-fixed` / `-static` | The `position` value. |
| `.pl-position-sticky` | `position: sticky` with an offset of `--pl-position-offset`. |
| `.pl-position-top` / `-bottom` / `-left` / `-right` | Strip along an edge. |
| `.pl-position-top-left` / `-top-center` / `-top-right` | Top points. |
| `.pl-position-center-left` / `-center` / `-center-right` | Middle points. |
| `.pl-position-bottom-left` / `-bottom-center` / `-bottom-right` | Bottom points. |
| `.pl-position-cover` | The parent's entire area. |
| `.pl-position-small` / `-medium` / `-large` | Offset from the edge: 0.75rem / 1.5rem / 2rem (3rem from `m`). |
| `.pl-position-z-index` | `z-index: 1`. |
| `.pl-position-z-index-zero` / `-negative` / `-high` | `z-index: 0` / `-1` / the sticky elements layer. |
