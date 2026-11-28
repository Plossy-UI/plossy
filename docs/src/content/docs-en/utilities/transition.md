---
title: Transition
description: Smooth transitions revealed on container hover — fades, scaling and slides. They also work with keyboard focus and the .pl-active class.
---

## Basic usage

Give the container the `.pl-transition-toggle` class and an element inside it one of the `.pl-transition-*` classes. The element is hidden and appears when the cursor is over the container or focus moves inside it. Add `tabindex="0"` so the container can be reached with the keyboard.

```html example center
<div class="pl-transition-toggle demo-tr" tabindex="0">
  <img src="/img/photo-1.svg" alt="Mountain landscape">
  <div class="pl-transition-fade demo-tr-cover">
    <span class="pl-button pl-button-small">View photo</span>
  </div>
</div>
```

```css example-css
.demo-tr {
  position: relative;
  display: block;
  max-width: 22rem;
  border-radius: var(--pl-radius-lg);
  overflow: hidden;
}
.demo-tr img {
  display: block;
  width: 100%;
}
.demo-tr-cover {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: var(--pl-overlay);
}
.demo-tr-caption {
  position: absolute;
  padding: 0.6rem 0.9rem;
  background: var(--pl-surface);
  color: var(--pl-text);
  font-size: var(--pl-text-sm);
  font-weight: 540;
}
.demo-tr-caption.is-bottom { inset: auto 0 0 0; }
.demo-tr-caption.is-top { inset: 0 0 auto 0; }
.demo-tr-caption.is-left { inset: 0 auto 0 0; display: grid; place-items: center; }
.demo-tr-caption.is-right { inset: 0 0 0 auto; display: grid; place-items: center; }
.demo-tr-chip {
  position: absolute;
  inset: auto auto 0.75rem 0.75rem;
  padding: 0.35rem 0.75rem;
  border-radius: var(--pl-radius-pill);
  background: var(--pl-surface);
  box-shadow: var(--pl-shadow-md);
  color: var(--pl-text);
  font-size: var(--pl-text-sm);
  font-weight: 540;
}
```

## Scaling

`.pl-transition-scale-up` enlarges the element, `.pl-transition-scale-down` starts enlarged and returns to its natural size. Paired with `.pl-transition-opaque`, the element stays visible the whole time — only the scale animates. It's the classic photo "zoom" effect.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-2@s">
  <div>
    <div class="pl-transition-toggle demo-tr" tabindex="0">
      <img class="pl-transition-scale-up pl-transition-opaque" src="/img/photo-2.svg" alt="Lake">
    </div>
    <p class="pl-text-meta pl-margin-small-top">scale-up + opaque</p>
  </div>
  <div>
    <div class="pl-transition-toggle demo-tr" tabindex="0">
      <img class="pl-transition-scale-down pl-transition-opaque" src="/img/photo-3.svg" alt="Forest">
    </div>
    <p class="pl-text-meta pl-margin-small-top">scale-down + opaque</p>
  </div>
</div>
```

## Slides

The `.pl-transition-slide-top`, `-bottom`, `-left`, `-right` classes slide the element in from the given edge — by its full size. The name is the side the element comes **from**.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-2@s pl-child-width-1-4@m">
  <div><div class="pl-transition-toggle demo-tr" tabindex="0"><img src="/img/photo-4.svg" alt=""><div class="pl-transition-slide-top demo-tr-caption is-top">slide-top</div></div></div>
  <div><div class="pl-transition-toggle demo-tr" tabindex="0"><img src="/img/photo-5.svg" alt=""><div class="pl-transition-slide-bottom demo-tr-caption is-bottom">slide-bottom</div></div></div>
  <div><div class="pl-transition-toggle demo-tr" tabindex="0"><img src="/img/photo-6.svg" alt=""><div class="pl-transition-slide-left demo-tr-caption is-left">slide-left</div></div></div>
  <div><div class="pl-transition-toggle demo-tr" tabindex="0"><img src="/img/photo-7.svg" alt=""><div class="pl-transition-slide-right demo-tr-caption is-right">slide-right</div></div></div>
</div>
```

### Small and medium

The `-small` (0.5rem) and `-medium` (3rem) variants move the element by a fixed, shorter distance — good for labels and buttons on a photo.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-2@s pl-child-width-1-4@m">
  <div><div class="pl-transition-toggle demo-tr" tabindex="0"><img src="/img/photo-8.svg" alt=""><div class="pl-transition-slide-bottom-small demo-tr-chip">bottom-small</div></div></div>
  <div><div class="pl-transition-toggle demo-tr" tabindex="0"><img src="/img/photo-1.svg" alt=""><div class="pl-transition-slide-bottom-medium demo-tr-chip">bottom-medium</div></div></div>
  <div><div class="pl-transition-toggle demo-tr" tabindex="0"><img src="/img/photo-2.svg" alt=""><div class="pl-transition-slide-left-small demo-tr-chip">left-small</div></div></div>
  <div><div class="pl-transition-toggle demo-tr" tabindex="0"><img src="/img/photo-3.svg" alt=""><div class="pl-transition-slide-right-medium demo-tr-chip">right-medium</div></div></div>
</div>
```

## Combining transitions

Several transitions can run in one container at once. `.pl-transition-delay-1` … `-5` delay each next element by 60 ms, and `.pl-transition-blur` brings a blurred element into focus. The caption has the [`.pl-light`](/docs/utilities/inverse/) class, so it's light in both themes.

```html example center
<a class="pl-transition-toggle demo-tr" href="#">
  <img class="pl-transition-scale-up pl-transition-opaque" src="/img/photo-5.svg" alt="Coastline">
  <div class="pl-transition-fade demo-tr-cover"></div>
  <div class="demo-tr-stack pl-light">
    <span class="pl-transition-slide-bottom-small pl-text-eyebrow">Travel</span>
    <strong class="pl-transition-slide-bottom-small pl-transition-delay-1 pl-text-large">A week on the Algarve coast</strong>
    <span class="pl-transition-slide-bottom-small pl-transition-delay-2 pl-text-small">Read the story →</span>
  </div>
</a>
```

```css example-css
.demo-tr-stack {
  position: absolute;
  inset: auto 0 0 0;
  display: grid;
  gap: 0.2rem;
  padding: 1rem 1.1rem;
}
.demo-tr-stack .pl-text-eyebrow {
  color: var(--pl-spark);
}
```

## Slower transition

`.pl-transition-slow` makes the transition longer. Set the exact value with the `--pl-transition-duration` variable.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-2@s">
  <div>
    <div class="pl-transition-toggle demo-tr" tabindex="0">
      <img class="pl-transition-scale-up pl-transition-opaque" src="/img/photo-6.svg" alt="">
    </div>
    <p class="pl-text-meta pl-margin-small-top">default speed</p>
  </div>
  <div>
    <div class="pl-transition-toggle demo-tr" tabindex="0">
      <img class="pl-transition-scale-up pl-transition-opaque pl-transition-slow" src="/img/photo-6.svg" alt="">
    </div>
    <p class="pl-text-meta pl-margin-small-top">.pl-transition-slow</p>
  </div>
</div>
```

## Controlling with .pl-active

The transition is also triggered by the `.pl-active` class on the `.pl-transition-toggle` container, or on any ancestor with the `.pl-transition-active` class (that's how slideshow slides do it, for example). This way you can trigger the effect from JavaScript.

```html example center
<div class="pl-transition-toggle demo-tr" id="demo-tr-active">
  <img src="/img/photo-7.svg" alt="Desert">
  <div class="pl-transition-slide-bottom demo-tr-caption is-bottom">Sahara, Morocco — 2024</div>
</div>
<button class="pl-button" type="button" data-pl-toggle="target: #demo-tr-active; cls: pl-active">Toggle caption</button>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-transition-toggle` | Trigger container (hover, `:focus-within`, `.pl-active`). |
| `.pl-transition-active` | Ancestor whose `.pl-active` triggers the transitions. |
| `.pl-transition-fade` | Fade. |
| `.pl-transition-scale-up` / `-scale-down` | Scale. |
| `.pl-transition-slide-{top\|bottom\|left\|right}` | Slide in by 100% from the given side. |
| `…-small` / `…-medium` | Slide in by 0.5rem / 3rem. |
| `.pl-transition-blur` | Brings a blurred element into focus. |
| `.pl-transition-opaque` | Element always visible (no fade). |
| `.pl-transition-slow` | Slower transition. |
| `.pl-transition-delay-{1…5}` | 60–300 ms delay. |

### Variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-transition-duration` | `var(--pl-dur-3)` (320 ms) | Transition duration. |
