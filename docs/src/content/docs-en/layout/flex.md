---
title: Flex
description: Flexbox utilities — alignment, direction, wrapping, order and gaps without writing your own CSS.
---

## Basic usage

`.pl-flex` turns an element into a flex container, `.pl-flex-inline` into an inline one. The children line up in a row.

```html example
<div class="pl-flex pl-gap-small">
  <div class="pl-card pl-card-small"><div class="pl-card-body">First</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">Second</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">Third</div></div>
</div>
```

## Horizontal alignment

`.pl-flex-left`, `-center`, `-right`, `-between`, `-around` and `-evenly` distribute items along the main axis.

```html example column
<div class="pl-flex pl-flex-center pl-gap-small">
  <div class="pl-card pl-card-small"><div class="pl-card-body">center</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">center</div></div>
</div>
<div class="pl-flex pl-flex-right pl-gap-small">
  <div class="pl-card pl-card-small"><div class="pl-card-body">right</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">right</div></div>
</div>
<div class="pl-flex pl-flex-between">
  <div class="pl-card pl-card-small"><div class="pl-card-body">between</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">between</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">between</div></div>
</div>
<div class="pl-flex pl-flex-around">
  <div class="pl-card pl-card-small"><div class="pl-card-body">around</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">around</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">around</div></div>
</div>
<div class="pl-flex pl-flex-evenly">
  <div class="pl-card pl-card-small"><div class="pl-card-body">evenly</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">evenly</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">evenly</div></div>
</div>
```

## Vertical alignment

`.pl-flex-top`, `-middle`, `-bottom`, `-baseline` and `-stretch` (the default) position items on the cross axis.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-2 pl-child-width-1-4@m">
  <div>
    <div class="pl-flex pl-flex-top pl-gap-small" style="height: 8rem">
      <div class="pl-card pl-card-small"><div class="pl-card-body">top</div></div>
      <div class="pl-card pl-card-small"><div class="pl-card-body">top</div></div>
    </div>
  </div>
  <div>
    <div class="pl-flex pl-flex-middle pl-gap-small" style="height: 8rem">
      <div class="pl-card pl-card-small"><div class="pl-card-body">middle</div></div>
      <div class="pl-card pl-card-small"><div class="pl-card-body">middle</div></div>
    </div>
  </div>
  <div>
    <div class="pl-flex pl-flex-bottom pl-gap-small" style="height: 8rem">
      <div class="pl-card pl-card-small"><div class="pl-card-body">bottom</div></div>
      <div class="pl-card pl-card-small"><div class="pl-card-body">bottom</div></div>
    </div>
  </div>
  <div>
    <div class="pl-flex pl-flex-stretch pl-gap-small" style="height: 8rem">
      <div class="pl-card pl-card-small"><div class="pl-card-body">stretch</div></div>
      <div class="pl-card pl-card-small"><div class="pl-card-body">stretch</div></div>
    </div>
  </div>
</div>
```

### Perfect centering

Combining `.pl-flex-center` and `.pl-flex-middle` puts an element right in the middle.

```html example
<div class="pl-flex pl-flex-center pl-flex-middle pl-tile pl-tile-muted pl-tile-rounded" style="height: 10rem">
  <div class="pl-card pl-card-small"><div class="pl-card-body">Dead center</div></div>
</div>
```

## Direction

`.pl-flex-row`, `-row-reverse`, `-column` and `-column-reverse` change the main axis.

```html example
<div class="pl-grid pl-child-width-1-2">
  <div>
    <div class="pl-flex pl-flex-row-reverse pl-gap-small">
      <div class="pl-card pl-card-small"><div class="pl-card-body">1</div></div>
      <div class="pl-card pl-card-small"><div class="pl-card-body">2</div></div>
      <div class="pl-card pl-card-small"><div class="pl-card-body">3</div></div>
    </div>
  </div>
  <div>
    <div class="pl-flex pl-flex-column pl-gap-small">
      <div class="pl-card pl-card-small"><div class="pl-card-body">1</div></div>
      <div class="pl-card pl-card-small"><div class="pl-card-body">2</div></div>
      <div class="pl-card pl-card-small"><div class="pl-card-body">3</div></div>
    </div>
  </div>
</div>
```

## Responsive

The alignment, direction, order and size classes have `@s`, `@m`, `@l`, `@xl` variants. Below: a column on phones, a spread-out row from `s` up.

```html example
<div class="pl-flex pl-flex-column pl-flex-row@s pl-flex-between@s pl-flex-middle@s pl-gap-small">
  <div class="pl-card pl-card-small"><div class="pl-card-body">Logo</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">Navigation</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">Account</div></div>
</div>
```

## Wrapping

`.pl-flex-wrap` lets items move to the next row (`-nowrap` and `-wrap-reverse` are the other modes). The distribution of rows is set with `.pl-flex-wrap-top`, `-middle`, `-bottom`, `-between`, `-around`, `-stretch`.

```html example
<div class="pl-flex pl-flex-wrap pl-gap-small">
  <div class="pl-card pl-card-small"><div class="pl-card-body">Architecture</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">Product design</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">Photography</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">Typography</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">Illustration</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">Interior design</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">Fashion</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">Crafts</div></div>
</div>
```

## Order

`.pl-flex-first` moves an item to the start, `.pl-flex-last` to the end. Add a suffix to change the order only on larger screens.

```html example
<div class="pl-flex pl-gap-small">
  <div class="pl-card pl-card-small pl-flex-last"><div class="pl-card-body">1 (last)</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">2</div></div>
  <div class="pl-card pl-card-small pl-flex-first@m"><div class="pl-card-body">3 (first@m)</div></div>
</div>
```

## Item size

`.pl-flex-1` fills the free space, `.pl-flex-auto` grows from its content size, `.pl-flex-none` doesn't resize at all.

```html example
<div class="pl-flex pl-gap-small">
  <div class="pl-card pl-card-small pl-flex-none"><div class="pl-card-body">none</div></div>
  <div class="pl-card pl-card-small pl-flex-1"><div class="pl-card-body">flex-1 — takes up the rest</div></div>
  <div class="pl-card pl-card-small pl-flex-none"><div class="pl-card-body">none</div></div>
</div>
```

## Single item

`.pl-flex-self-top`, `-middle`, `-bottom`, `-stretch` override the alignment of one child.

```html example
<div class="pl-flex pl-gap-small" style="height: 8rem">
  <div class="pl-card pl-card-small pl-flex-self-top"><div class="pl-card-body">self-top</div></div>
  <div class="pl-card pl-card-small pl-flex-self-middle"><div class="pl-card-body">self-middle</div></div>
  <div class="pl-card pl-card-small pl-flex-self-bottom"><div class="pl-card-body">self-bottom</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">stretch</div></div>
</div>
```

## Gaps

`.pl-gap-xsmall`, `-small`, `-medium` (or just `.pl-gap`), `-large` set the `gap` — they work in both flex and grid containers.

```html example column
<div class="pl-flex pl-gap-xsmall">
  <div class="pl-card pl-card-small"><div class="pl-card-body">xsmall</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">xsmall</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">xsmall</div></div>
</div>
<div class="pl-flex pl-gap-small">
  <div class="pl-card pl-card-small"><div class="pl-card-body">small</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">small</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">small</div></div>
</div>
<div class="pl-flex pl-gap-medium">
  <div class="pl-card pl-card-small"><div class="pl-card-body">medium</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">medium</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">medium</div></div>
</div>
<div class="pl-flex pl-gap-large">
  <div class="pl-card pl-card-small"><div class="pl-card-body">large</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">large</div></div>
  <div class="pl-card pl-card-small"><div class="pl-card-body">large</div></div>
</div>
```

## API

### Classes

Classes marked with ● have `@s @m @l @xl` responsive variants.

| Class | Description |
| --- | --- |
| `.pl-flex` / `.pl-flex-inline` | Flex / inline-flex container. |
| `.pl-flex-left` `-center` `-right` `-between` `-around` `-evenly` ● | Main-axis alignment. |
| `.pl-flex-top` `-middle` `-bottom` `-baseline` `-stretch` ● | Cross-axis alignment. |
| `.pl-flex-row` `-row-reverse` `-column` `-column-reverse` ● | Direction. |
| `.pl-flex-wrap` `-nowrap` `-wrap-reverse` | Wrapping. |
| `.pl-flex-wrap-top` `-middle` `-bottom` `-between` `-around` `-stretch` | Distribution of wrapped rows. |
| `.pl-flex-first` `-last` `-initial` ● | Item order. |
| `.pl-flex-1` `-auto` `-none` ● | Item size. |
| `.pl-flex-self-top` `-middle` `-bottom` `-stretch` | Alignment of a single item. |
| `.pl-gap-xsmall` `-small` `-medium` `-large` `-remove` | Gap between items. |
