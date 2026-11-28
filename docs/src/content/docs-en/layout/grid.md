---
title: Grid
description: A flexible grid with gutters, responsive widths and modern CSS Grid layouts — without a single line of JavaScript.
---

## Basic usage

Add `.pl-grid` to a container. Every direct child becomes a cell. Set cell widths with the [Width](/docs/layout/width/) classes, or all at once with the `.pl-child-width-*` classes on the grid.

```html example
<div class="pl-grid">
  <div class="pl-width-1-2"><div class="pl-card pl-card-small"><div class="pl-card-body">1-2</div></div></div>
  <div class="pl-width-1-4"><div class="pl-card pl-card-small"><div class="pl-card-body">1-4</div></div></div>
  <div class="pl-width-1-4"><div class="pl-card pl-card-small"><div class="pl-card-body">1-4</div></div></div>
</div>
```

## Child widths

`.pl-child-width-1-1` … `.pl-child-width-1-6` give all cells the same width. The `@s`, `@m`, `@l`, `@xl` suffixes turn a class on from a given breakpoint — below it, cells stack one under another.

```html example
<div class="pl-grid pl-child-width-1-2 pl-child-width-1-3@s pl-child-width-1-6@l">
  <div><div class="pl-card pl-card-small"><div class="pl-card-body">1</div></div></div>
  <div><div class="pl-card pl-card-small"><div class="pl-card-body">2</div></div></div>
  <div><div class="pl-card pl-card-small"><div class="pl-card-body">3</div></div></div>
  <div><div class="pl-card pl-card-small"><div class="pl-card-body">4</div></div></div>
  <div><div class="pl-card pl-card-small"><div class="pl-card-body">5</div></div></div>
  <div><div class="pl-card pl-card-small"><div class="pl-card-body">6</div></div></div>
</div>
```

### Equal split and content width

`.pl-child-width-expand` splits the row equally between all cells, `.pl-child-width-auto` sizes each one to its content.

```html example
<div class="pl-grid pl-child-width-expand">
  <div><div class="pl-card pl-card-small"><div class="pl-card-body">Expand</div></div></div>
  <div><div class="pl-card pl-card-small"><div class="pl-card-body">Expand</div></div></div>
  <div><div class="pl-card pl-card-small"><div class="pl-card-body">Expand</div></div></div>
</div>
<div class="pl-grid pl-child-width-auto">
  <div><div class="pl-card pl-card-small"><div class="pl-card-body">Auto</div></div></div>
  <div><div class="pl-card pl-card-small"><div class="pl-card-body">Auto — longer content</div></div></div>
  <div><div class="pl-card pl-card-small"><div class="pl-card-body">Auto</div></div></div>
</div>
```

### Mixing widths

A class on the cell always wins over a `.pl-child-width-*` class. A typical "sidebar + content" layout: a fixed column plus `.pl-width-expand`.

```html example
<div class="pl-grid">
  <div class="pl-width-1-1 pl-width-medium@m"><div class="pl-card pl-card-small"><div class="pl-card-body">Sidebar — 300px from the m breakpoint</div></div></div>
  <div class="pl-width-1-1 pl-width-expand@m"><div class="pl-card pl-card-small"><div class="pl-card-body">Content — takes up the rest of the row</div></div></div>
</div>
```

## Gutters

The default gutter is `--pl-gutter` (1.5rem). The `-small`, `-medium`, `-large` and `-collapse` modifiers change it in both directions. Wrapped rows get the same spacing automatically.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-3">
  <div><div class="pl-card pl-card-small"><div class="pl-card-body">Small</div></div></div>
  <div><div class="pl-card pl-card-small"><div class="pl-card-body">Small</div></div></div>
  <div><div class="pl-card pl-card-small"><div class="pl-card-body">Small</div></div></div>
  <div><div class="pl-card pl-card-small"><div class="pl-card-body">Small</div></div></div>
  <div><div class="pl-card pl-card-small"><div class="pl-card-body">Small</div></div></div>
  <div><div class="pl-card pl-card-small"><div class="pl-card-body">Small</div></div></div>
</div>
```

```html example
<div class="pl-grid pl-grid-large pl-child-width-1-3">
  <div><div class="pl-card pl-card-small"><div class="pl-card-body">Large</div></div></div>
  <div><div class="pl-card pl-card-small"><div class="pl-card-body">Large</div></div></div>
  <div><div class="pl-card pl-card-small"><div class="pl-card-body">Large</div></div></div>
</div>
```

```html example
<div class="pl-grid pl-grid-collapse pl-child-width-1-3">
  <div><div class="pl-tile pl-tile-small pl-tile-muted">Collapse</div></div>
  <div><div class="pl-tile pl-tile-small pl-tile-primary">Collapse</div></div>
  <div><div class="pl-tile pl-tile-small pl-tile-secondary">Collapse</div></div>
</div>
```

### Separately for columns and rows

`.pl-grid-column-*` and `.pl-grid-row-*` (with the same sizes) set the gutter in one direction only.

```html example
<div class="pl-grid pl-grid-column-small pl-grid-row-large pl-child-width-1-2">
  <div><div class="pl-card pl-card-small"><div class="pl-card-body">Narrow horizontal gutter</div></div></div>
  <div><div class="pl-card pl-card-small"><div class="pl-card-body">Narrow horizontal gutter</div></div></div>
  <div><div class="pl-card pl-card-small"><div class="pl-card-body">Large row gap</div></div></div>
  <div><div class="pl-card pl-card-small"><div class="pl-card-body">Large row gap</div></div></div>
</div>
```

## Dividers

`.pl-grid-divider` draws hairlines between columns and rows. The lines only appear between cells — even after a row wraps.

```html example
<div class="pl-grid pl-grid-divider pl-child-width-1-1 pl-child-width-1-3@s">
  <div>
    <h5>Quick start</h5>
    <p>One CSS file and one JS module. Components initialize themselves.</p>
  </div>
  <div>
    <h5>Themes</h5>
    <p>Light and dark themes plus six token-based accents.</p>
  </div>
  <div>
    <h5>Accessibility</h5>
    <p>Keyboard support and ARIA attributes in every component.</p>
  </div>
  <div>
    <h5>No dependencies</h5>
    <p>Plain JavaScript in ES modules — you only take what you use.</p>
  </div>
  <div>
    <h5>Animations</h5>
    <p>Springy, light motion that switches off when reduced motion is on.</p>
  </div>
  <div>
    <h5>Responsive</h5>
    <p>Four breakpoints and the <code>@s</code>–<code>@xl</code> suffixes.</p>
  </div>
</div>
```

## Equal height

Cells in a row always have the same height. To stretch their content too (e.g. cards), add `.pl-grid-match`.

```html example
<div class="pl-grid pl-grid-match pl-child-width-1-3@s">
  <div>
    <div class="pl-card"><div class="pl-card-body">
      <h5 class="pl-card-title">Starter</h5>
      <p class="pl-card-text">For one person.</p>
    </div></div>
  </div>
  <div>
    <div class="pl-card"><div class="pl-card-body">
      <h5 class="pl-card-title">Team</h5>
      <p class="pl-card-text">Shared workspaces, roles and permissions, plus priority support on business days.</p>
    </div></div>
  </div>
  <div>
    <div class="pl-card"><div class="pl-card-body">
      <h5 class="pl-card-title">Business</h5>
      <p class="pl-card-text">SSO login and an SLA.</p>
    </div></div>
  </div>
</div>
```

## Alignment

`.pl-grid-middle` and `.pl-grid-bottom` align cells vertically, `.pl-grid-center` horizontally. For more complex cases use the [Flex](/docs/layout/flex/) classes — the grid is a flex container.

```html example
<div class="pl-grid pl-grid-middle pl-grid-center pl-child-width-1-4">
  <div><div class="pl-card pl-card-small" style="height: 7rem"><div class="pl-card-body">Tall</div></div></div>
  <div><div class="pl-card pl-card-small"><div class="pl-card-body">Centered</div></div></div>
  <div><div class="pl-card pl-card-small"><div class="pl-card-body">Centered</div></div></div>
</div>
```

## Nesting

You can put a grid inside a cell of another grid — each one keeps its own gutters.

```html example
<div class="pl-grid pl-child-width-1-2">
  <div><div class="pl-card pl-card-small"><div class="pl-card-body">Left column</div></div></div>
  <div>
    <div class="pl-grid pl-grid-small pl-child-width-1-2">
      <div><div class="pl-card pl-card-small"><div class="pl-card-body">A</div></div></div>
      <div><div class="pl-card pl-card-small"><div class="pl-card-body">B</div></div></div>
      <div><div class="pl-card pl-card-small"><div class="pl-card-body">C</div></div></div>
      <div><div class="pl-card pl-card-small"><div class="pl-card-body">D</div></div></div>
    </div>
  </div>
</div>
```

## Auto grid

`.pl-grid-auto` is a CSS Grid that picks the number of columns by itself: each one is at least `--pl-grid-min` wide (16rem by default), and the free space is shared equally. No breakpoints needed. The `.pl-grid-auto-fill` variant doesn't stretch items when there are fewer of them than columns.

```html example
<div class="pl-grid-auto" style="--pl-grid-min: 11rem">
  <div class="pl-card pl-card-small"><div class="pl-card-body">Analytics</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">Invoices</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">Customers</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">Inventory</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">Reports</div></div>
</div>
```

```html example
<div class="pl-grid-auto-fill pl-grid-small" style="--pl-grid-min: 11rem">
  <div class="pl-card pl-card-small"><div class="pl-card-body">auto-fill</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">auto-fill</div></div>
</div>
```

## Bento

`.pl-bento` builds a mosaic of tiles: 1 column on phones, 2 from `s`, 4 from `m` (change the count with `.pl-bento-2|3|5|6` or the `--pl-bento-cols` variable). Stretch tiles with `.pl-span-2…6`, `.pl-span-full` and `.pl-row-span-2|3`; gaps fill in automatically.

```html example
<div class="pl-bento pl-grid-small">
  <div class="pl-tile pl-tile-small pl-tile-primary pl-tile-rounded pl-span-2 pl-row-span-2">
    <h3>128K</h3>
    <p>active users this month</p>
  </div>
  <div class="pl-tile pl-tile-small pl-tile-muted pl-tile-rounded">
    <h5>Conversion</h5>
    <p>4.8%</p>
  </div>
  <div class="pl-tile pl-tile-small pl-tile-muted pl-tile-rounded">
    <h5>Avg. order</h5>
    <p>$54</p>
  </div>
  <div class="pl-tile pl-tile-small pl-tile-secondary pl-tile-rounded pl-span-2">
    <h5>New orders</h5>
    <p>312 today, 18% more than yesterday</p>
  </div>
  <div class="pl-tile pl-tile-small pl-tile-default pl-tile-rounded pl-span-full">
    <h5>Full row</h5>
    <p><code>.pl-span-full</code> stretches a tile across all columns.</p>
  </div>
</div>
```

Spans with a suffix (`.pl-span-2@l`, `.pl-row-span-2@m`) kick in from the given breakpoint.

```html example
<div class="pl-bento pl-bento-3" style="--pl-bento-row: 6rem">
  <div class="pl-card pl-card-small pl-span-2@l"><div class="pl-card-body">span-2@l</div></div>
  <div class="pl-card pl-card-small pl-row-span-2@m"><div class="pl-card-body">row-span-2@m</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">1</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">2</div></div>
</div>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-grid` | Flex grid with gutters. |
| `.pl-grid-small` / `-medium` / `-large` / `-collapse` | Gutter size in both directions. |
| `.pl-grid-column-{small,medium,large,collapse}` | Gutter between columns only. |
| `.pl-grid-row-{small,medium,large,collapse}` | Gap between rows only. |
| `.pl-grid-divider` | Lines between cells. |
| `.pl-grid-match` | Equal-height cell content. |
| `.pl-grid-middle` / `-bottom` / `-center` | Cell alignment. |
| `.pl-child-width-1-1` … `1-6` | Width of all children (with `@s @m @l @xl` suffixes). |
| `.pl-child-width-auto` | Children sized to their content. |
| `.pl-child-width-expand` | Children share the row equally. |
| `.pl-grid-auto` / `.pl-grid-auto-fill` | CSS Grid with an automatic number of columns. |
| `.pl-bento` | CSS Grid mosaic (`.pl-bento-2|3|5|6` — number of columns from `m`). |
| `.pl-span-2` … `6`, `.pl-span-full` | Column span (suffixes too). |
| `.pl-row-span-2`, `.pl-row-span-3` | Row span (suffixes too). |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-grid-gap` | `var(--pl-gutter)` | Gutter in both directions. |
| `--pl-grid-gap-x` / `--pl-grid-gap-y` | `var(--pl-grid-gap)` | Horizontal / vertical gutter. |
| `--pl-grid-min` | `16rem` | Minimum column width in `.pl-grid-auto`. |
| `--pl-bento-cols` | `4` | Number of bento columns from `m`. |
| `--pl-bento-row` | `11rem` | Minimum bento row height. |
