---
title: Parallax
description: Animates an element's position, scale, rotation, opacity, and filters as the page scrolls. Lightweight, computed once per frame, and turned off when reduced motion is on.
---

## Basic usage

Add `data-pl-parallax` and list the properties to animate. A single value is the end state (the start is the resting state); two comma-separated values are the start and the end. Progress runs from the moment the element appears at the bottom of the window until it disappears at the top.

```html example flush
<div class="demo-parallax-stage">
  <img src="/img/photo-2.svg" alt="" data-pl-parallax="y: -70,70; scale: 1.25">
  <h3 data-pl-parallax="y: 60,-60">Scroll slowly</h3>
</div>
```

```css example-css
.demo-parallax-stage {
  position: relative;
  display: grid;
  place-items: center;
  height: 22rem;
  overflow: hidden;
}
.demo-parallax-stage > img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.demo-parallax-stage > h3 {
  position: relative;
  margin: 0;
  padding: 0.6rem 1.2rem;
  border-radius: var(--pl-radius-pill);
  background: var(--pl-surface);
  box-shadow: var(--pl-shadow-lg);
}
```

## Different speeds

Several elements with different `y` ranges create a sense of depth: closer layers move faster.

```html example
<div class="pl-grid pl-child-width-1-3" style="padding: 4rem 0">
  <div><div class="pl-card" data-pl-parallax="y: 50,-50"><div class="pl-card-body">Slow<br><small>y: 50,-50</small></div></div></div>
  <div><div class="pl-card pl-card-primary" data-pl-parallax="y: 110,-110"><div class="pl-card-body">Faster<br><small>y: 110,-110</small></div></div></div>
  <div><div class="pl-card" data-pl-parallax="y: -40,40"><div class="pl-card-body">Against the flow<br><small>y: -40,40</small></div></div></div>
</div>
```

## Scale, rotation, and opacity

Mix and match properties freely. Transforms are combined into a single `transform` declaration.

```html example center
<div class="pl-card" style="width: 12rem" data-pl-parallax="rotate: -8,8; scale: 0.85,1.05">
  <div class="pl-card-body">Rotate + scale</div>
</div>
<div class="pl-card" style="width: 12rem" data-pl-parallax="opacity: 0.15,1; x: -60,0; end: 60vh">
  <div class="pl-card-body">Slide in and fade</div>
</div>
<div class="pl-card" style="width: 12rem" data-pl-parallax="blur: 8,0; scale: 1.15,1; end: 55vh">
  <div class="pl-card-body">Come into focus</div>
</div>
```

## Start and end

`start` and `end` shift the range boundaries: a number means pixels, `vh` a fraction of the window height, `%` a fraction of the element's height. In the example above, `end: 60vh` finishes the animation before the card reaches the top 60% of the window, so it stays fully visible for the rest of the way.

## More stops

Give three or more values to make the motion change direction along the way. The stops are spread evenly.

```html example center
<span class="pl-label pl-label-solid" style="font-size: 1rem" data-pl-parallax="x: -120,120,-120; rotate: 0,180,360">There and back</span>
```

## Filters

Besides `blur`, you get `grayscale`, `saturate`, `brightness` (in percent), and `hue` (in degrees).

```html example flush
<img src="/img/photo-5.svg" alt="" style="display: block; width: 100%; height: 18rem; object-fit: cover" data-pl-parallax="grayscale: 100,0; brightness: 70,100; end: 50vh">
```

## Background

`bgx` and `bgy` move the background image. The component enlarges the background by the range of motion on its own, so no empty strip appears at the edges.

```html example flush
<div class="demo-parallax-bg" data-pl-parallax="bgy: -140">
  <div>
    <span class="pl-label pl-label-spark">New</span>
    <h3>Fall collection</h3>
  </div>
</div>
```

```css example-css
.demo-parallax-bg {
  display: grid;
  place-items: center;
  height: 20rem;
  text-align: center;
  background: url('/img/photo-4.svg') center / cover no-repeat;
}
.demo-parallax-bg > div {
  padding: 1rem 1.5rem;
  border-radius: var(--pl-radius-lg);
  background: var(--pl-surface);
  box-shadow: var(--pl-shadow-lg);
}
.demo-parallax-bg h3 {
  margin: 0.5rem 0 0;
}
```

## A different reference element

By default, progress is based on the element's own position. The `target` option points to another one, e.g. a whole section (`!.selector` means the closest ancestor). All the elements below animate in sync because they measure progress against a shared container.

```html example
<div class="demo-parallax-group pl-flex pl-flex-center" style="gap: 1rem; padding: 3rem 0">
  <img src="/img/avatar-1.svg" alt="" width="64" height="64" style="border-radius: 50%" data-pl-parallax="target: !.demo-parallax-group; x: -80,0; opacity: 0,1; end: 60vh">
  <img src="/img/avatar-2.svg" alt="" width="64" height="64" style="border-radius: 50%" data-pl-parallax="target: !.demo-parallax-group; y: 60,0; opacity: 0,1; end: 60vh">
  <img src="/img/avatar-3.svg" alt="" width="64" height="64" style="border-radius: 50%" data-pl-parallax="target: !.demo-parallax-group; x: 80,0; opacity: 0,1; end: 60vh">
</div>
```

## Curve and window width

`easing` is the exponent of the progress curve: `1` is linear, values above 1 start slow and speed up, values below 1 do the opposite. `media` turns the effect on only from a given window width.

```html
<img src="…" alt="" data-pl-parallax="y: -120; easing: 2; media: @m">
```

When the user has reduced motion turned on (`prefers-reduced-motion`), the component applies no changes and the element stays in its resting state.

## API

### Options

Each property takes `end`, `start,end`, or a longer list of stops.

| Option | Unit | Resting state | Description |
| --- | --- | --- | --- |
| `x`, `y` | px (or `%`, `vh`, `vw`) | `0` | Offset. |
| `scale` | — | `1` | Scale. |
| `rotate` | deg | `0` | Rotation. |
| `opacity` | — | `1` | Opacity. |
| `blur` | px | `0` | Blur. |
| `grayscale` | % | `0` | Grayscale. |
| `saturate` | % | `100` | Saturation. |
| `brightness` | % | `100` | Brightness. |
| `hue` | deg | `0` | Hue rotation. |
| `bgx`, `bgy` | px | `0` | Background image offset. |

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `easing` | number | `1` | Exponent of the progress curve. |
| `start` | number \| string | `0` | Shifts the start of the range (px, `vh`, `%`). |
| `end` | number \| string | `0` | Shifts the end of the range. |
| `media` | number \| string | `false` | Minimum window width (px), a breakpoint (`@m`), or a media query. |
| `target` | string | — | Element that drives progress; `!.selector` means the closest ancestor. |

The component tracks the browser window's scroll.
