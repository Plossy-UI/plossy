---
title: Align
description: Wrapping text around elements — align left, right or center with ready-made margins, responsive too.
---

## Basic usage

The `.pl-align-left` and `.pl-align-right` classes put an element (usually an image) to the side and let the text wrap around it. The space between it and the text equals `--pl-gutter`. Add `.pl-clearfix` to the container so it contains the floated element.

```html example
<div class="pl-clearfix">
  <img class="pl-align-left pl-border-rounded" src="/img/photo-1.svg" width="240" height="160" alt="Mountain landscape at dawn">
  <p>The trail to the pass starts right behind the mountain hut and runs through the forest for the first hour. Above the tree line, the path comes out onto open meadows, where on a clear day you can see the whole range.</p>
  <p>Plan for about three hours on the way up. In summer, set off early in the morning — storms often roll in during the afternoon, and there's nowhere to take shelter on the ridge.</p>
</div>
```

```html example
<div class="pl-clearfix">
  <img class="pl-align-right pl-border-rounded" src="/img/photo-2.svg" width="240" height="160" alt="Lake surrounded by forest">
  <p>The way down to the lake is gentler and takes just under an hour and a half. Along the way you pass two viewpoints and a spring with drinkable water.</p>
  <p>There's a small kayak rental on the shore, open from May through the end of September. Off-season, the place is completely empty.</p>
</div>
```

## Centering

`.pl-align-center` turns the element into a block and centers it with automatic margins.

```html example
<p>Trail map with rest stops marked:</p>
<img class="pl-align-center pl-border-rounded" src="/img/photo-3.svg" width="420" height="280" alt="Trail map">
<p>The whole loop is 14 kilometers long with 820 meters of elevation gain.</p>
```

## Responsive variants

With an `@s`, `@m`, `@l` or `@xl` suffix, the element only starts floating from that breakpoint — on narrower screens it stays a regular block above the text.

```html example
<div class="pl-clearfix">
  <img class="pl-align-left@m pl-border-rounded" src="/img/photo-4.svg" width="260" height="173" alt="Mountain hut">
  <p>The hut is open to guests all year round. You need to book a bed on weekends and during the summer holidays; on weekdays there's usually a free bunk in the dorm.</p>
  <p>The kitchen serves hot meals until 8 PM. Card payment is possible, but the signal can be patchy — bring some cash.</p>
</div>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-align-left` | Element floats left, margin on the right. |
| `.pl-align-right` | Element floats right, margin on the left. |
| `.pl-align-center` | Horizontally centered block. |
| `.pl-align-left@s…@xl` | Float left from a breakpoint. |
| `.pl-align-right@s…@xl` | Float right from a breakpoint. |
