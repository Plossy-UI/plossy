---
title: Placeholder
description: An empty state with an icon, title and action, plus loading skeletons with a subtle shimmer.
---

## Basic usage

`.pl-placeholder` is an area with a dashed border — it signals that there's nothing here yet.

```html example
<div class="pl-placeholder">
  <span class="pl-placeholder-icon" data-pl-icon="folder-open"></span>
  <h3 class="pl-placeholder-title">No projects yet</h3>
  <p class="pl-placeholder-text">Create your first project to invite your team and start planning.</p>
  <div class="pl-placeholder-actions">
    <button class="pl-button pl-button-primary" type="button"><span data-pl-icon="plus"></span> New project</button>
    <button class="pl-button pl-button-ghost" type="button">Import</button>
  </div>
</div>
```

## Text only

The simplest form — just a message.

```html example
<div class="pl-placeholder pl-placeholder-small">
  <p class="pl-placeholder-text">No results found for "oak floor lamp".</p>
</div>
```

## Sizes

`.pl-placeholder-small` for tight spots (a sidebar, a table cell), `.pl-placeholder-large` for empty pages.

```html example
<div class="pl-grid pl-child-width-1-2@m">
  <div>
    <div class="pl-placeholder pl-placeholder-small">
      <span class="pl-placeholder-icon" data-pl-icon="bell-off"></span>
      <h3 class="pl-placeholder-title">All quiet</h3>
      <p class="pl-placeholder-text">You have no new notifications.</p>
    </div>
  </div>
  <div>
    <div class="pl-placeholder pl-placeholder-large">
      <span class="pl-placeholder-icon" data-pl-icon="shopping-cart"></span>
      <h3 class="pl-placeholder-title">Your cart is empty</h3>
      <p class="pl-placeholder-text">Add some products and they'll show up here.</p>
    </div>
  </div>
</div>
```

## Horizontal layout

From the `s` breakpoint up, `.pl-placeholder-horizontal` puts the icon, the content (`.pl-placeholder-content`) and the action in one row.

```html example
<div class="pl-placeholder pl-placeholder-small pl-placeholder-horizontal">
  <span class="pl-placeholder-icon" data-pl-icon="credit-card"></span>
  <div class="pl-placeholder-content">
    <h3 class="pl-placeholder-title">No payment method</h3>
    <p class="pl-placeholder-text">Add a card so your plan renews automatically.</p>
  </div>
  <div class="pl-placeholder-actions">
    <button class="pl-button pl-button-small" type="button">Add card</button>
  </div>
</div>
```

## Borderless

`.pl-placeholder-plain` removes the border and background — for empty states inside a card or table.

```html example
<div class="pl-card">
  <div class="pl-card-header"><h3 class="pl-card-title">Activity</h3></div>
  <div class="pl-placeholder pl-placeholder-plain">
    <span class="pl-placeholder-icon" data-pl-icon="activity"></span>
    <h3 class="pl-placeholder-title">Nothing has happened yet</h3>
    <p class="pl-placeholder-text">The change history will appear after the document is first edited.</p>
  </div>
</div>
```

## Interactive

On an `<a>` or `<button>` element (or with the `.pl-placeholder-hover` class) the whole area reacts to hover — great as an "add" tile or a drop zone. `.pl-active` forces the highlighted state.

```html example
<div class="pl-grid pl-child-width-1-2@s">
  <div>
    <button class="pl-placeholder pl-placeholder-small" type="button">
      <span class="pl-placeholder-icon" data-pl-icon="plus"></span>
      <span class="pl-placeholder-title">Add a shipping address</span>
    </button>
  </div>
  <div>
    <div class="pl-placeholder pl-placeholder-small pl-placeholder-hover pl-active">
      <span class="pl-placeholder-icon" data-pl-icon="cloud-upload"></span>
      <span class="pl-placeholder-title">Drop files here</span>
      <span class="pl-placeholder-text">The <code>.pl-active</code> state — a file over the zone</span>
    </div>
  </div>
</div>
```

## Skeleton

`.pl-skeleton` is a loading skeleton with a moving shimmer. Shape it with `.pl-skeleton-text` (a line), `.pl-skeleton-title`, `.pl-skeleton-circle`, `.pl-skeleton-rect` and `.pl-skeleton-button`. Set the width with the `.pl-width-*` classes.

```html example
<div style="max-width: 26rem; margin-inline: auto" aria-hidden="true">
  <div class="pl-skeleton pl-skeleton-title"></div>
  <div class="pl-skeleton pl-skeleton-text"></div>
  <div class="pl-skeleton pl-skeleton-text"></div>
  <div class="pl-skeleton pl-skeleton-text pl-width-2-3"></div>
</div>
```

### Shapes

```html example row
<div class="pl-skeleton pl-skeleton-circle"></div>
<div class="pl-skeleton pl-skeleton-circle" style="--pl-skeleton-size: 4rem"></div>
<div class="pl-skeleton pl-skeleton-button"></div>
<div class="pl-skeleton pl-skeleton-rect" style="width: 12rem"></div>
<div class="pl-skeleton pl-skeleton-rect" style="width: 8rem; --pl-skeleton-ratio: 1"></div>
```

### Line group

`.pl-skeleton-group` spaces the lines evenly and shortens the last one.

```html example narrow
<div class="pl-flex" style="gap: 1rem" aria-hidden="true">
  <div class="pl-skeleton pl-skeleton-circle"></div>
  <div class="pl-skeleton-group" style="flex: 1; padding-top: 0.4rem">
    <div class="pl-skeleton pl-skeleton-text pl-width-1-3"></div>
    <div class="pl-skeleton pl-skeleton-text"></div>
    <div class="pl-skeleton pl-skeleton-text"></div>
  </div>
</div>
```

### Card skeleton

Build skeletons that match the final layout — so the content doesn't "jump" once it loads.

```html example
<div class="pl-grid pl-child-width-1-3@m" aria-busy="true">
  <div>
    <div class="pl-card" aria-hidden="true">
      <div class="pl-skeleton pl-skeleton-rect" style="border-radius: var(--pl-radius-lg) var(--pl-radius-lg) 0 0"></div>
      <div class="pl-card-body">
        <div class="pl-skeleton pl-skeleton-title"></div>
        <div class="pl-skeleton-group">
          <div class="pl-skeleton pl-skeleton-text"></div>
          <div class="pl-skeleton pl-skeleton-text"></div>
        </div>
        <div class="pl-skeleton pl-skeleton-button" style="margin-top: 1.25rem"></div>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card" aria-hidden="true">
      <div class="pl-skeleton pl-skeleton-rect" style="border-radius: var(--pl-radius-lg) var(--pl-radius-lg) 0 0"></div>
      <div class="pl-card-body">
        <div class="pl-skeleton pl-skeleton-title"></div>
        <div class="pl-skeleton-group">
          <div class="pl-skeleton pl-skeleton-text"></div>
          <div class="pl-skeleton pl-skeleton-text"></div>
        </div>
        <div class="pl-skeleton pl-skeleton-button" style="margin-top: 1.25rem"></div>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card" aria-hidden="true">
      <div class="pl-skeleton pl-skeleton-rect" style="border-radius: var(--pl-radius-lg) var(--pl-radius-lg) 0 0"></div>
      <div class="pl-card-body">
        <div class="pl-skeleton pl-skeleton-title"></div>
        <div class="pl-skeleton-group">
          <div class="pl-skeleton pl-skeleton-text"></div>
          <div class="pl-skeleton pl-skeleton-text"></div>
        </div>
        <div class="pl-skeleton pl-skeleton-button" style="margin-top: 1.25rem"></div>
      </div>
    </div>
  </div>
</div>
```

### Animation type

By default the skeleton shimmers. `.pl-skeleton-pulse` swaps that for an opacity pulse, and `.pl-skeleton-static` turns the animation off.

```html example
<div class="pl-grid pl-child-width-1-3@s">
  <div>
    <p class="pl-text-meta">Shimmer</p>
    <div class="pl-skeleton pl-skeleton-text"></div>
    <div class="pl-skeleton pl-skeleton-text pl-width-2-3"></div>
  </div>
  <div>
    <p class="pl-text-meta">Pulse</p>
    <div class="pl-skeleton pl-skeleton-pulse pl-skeleton-text"></div>
    <div class="pl-skeleton pl-skeleton-pulse pl-skeleton-text pl-width-2-3"></div>
  </div>
  <div>
    <p class="pl-text-meta">Static</p>
    <div class="pl-skeleton pl-skeleton-static pl-skeleton-text"></div>
    <div class="pl-skeleton pl-skeleton-static pl-skeleton-text pl-width-2-3"></div>
  </div>
</div>
```

### Skeleton over existing content

The `.pl-skeleton` class hides an element's text and children while keeping its dimensions. Just remove it once the data has loaded.

```html example
<p><span class="pl-skeleton" id="demo-skeleton-text" style="display: inline-block">Order #10482 has been shipped</span></p>
<button class="pl-button pl-button-small" id="demo-skeleton-toggle" type="button">Toggle loading</button>
```

```js example-js
document.getElementById('demo-skeleton-toggle').addEventListener('click', () => {
  document.getElementById('demo-skeleton-text').classList.toggle('pl-skeleton');
});
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-placeholder` | Empty-state area with a dashed border. |
| `.pl-placeholder-icon` | Icon in a tile. |
| `.pl-placeholder-title` `-text` | Title and description. |
| `.pl-placeholder-actions` | Row of buttons. |
| `.pl-placeholder-content` | Content container in the horizontal layout. |
| `.pl-placeholder-small` `-large` | Sizes. |
| `.pl-placeholder-plain` | No border or background. |
| `.pl-placeholder-horizontal` | Horizontal layout from `s` up. |
| `.pl-placeholder-hover` | Interactive hover (automatic for `a` / `button`); `.pl-active` forces the highlight. |
| `.pl-skeleton` | Loading skeleton (shimmer). |
| `.pl-skeleton-text` `-title` `-circle` `-rect` `-button` | Shapes. |
| `.pl-skeleton-group` | Column of lines with a shorter last one. |
| `.pl-skeleton-pulse` `.pl-skeleton-static` | Pulse instead of shimmer / no animation. |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-placeholder-p` | `2.5rem` | Padding. |
| `--pl-skeleton-size` | `2.75rem` | Diameter of `.pl-skeleton-circle`. |
| `--pl-skeleton-ratio` | `16 / 9` | Aspect ratio of `.pl-skeleton-rect`. |
| `--pl-skeleton-base` / `-shine` | `muted` tokens | Background and shimmer color. |

### Accessibility

Mark skeletons with `aria-hidden="true"`, and the loading region with `aria-busy="true"`. With `prefers-reduced-motion` the shimmer animation is turned off.
