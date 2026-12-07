---
title: Animation
description: Ready-made entrance animations and motion accents. They play when you add a class, have Plossy's springy feel and respect the reduced motion setting.
---

## Basic usage

Add one of the `.pl-animation-*` classes to an element — the animation plays once when the class appears on it. Click a card to play the animation again.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-2@s pl-child-width-1-4@m" id="demo-anim-basic">
  <div><button class="demo-anim" type="button" data-anim="pl-animation-fade">fade</button></div>
  <div><button class="demo-anim" type="button" data-anim="pl-animation-scale-up">scale-up</button></div>
  <div><button class="demo-anim" type="button" data-anim="pl-animation-scale-down">scale-down</button></div>
  <div><button class="demo-anim" type="button" data-anim="pl-animation-blur">blur</button></div>
  <div><button class="demo-anim" type="button" data-anim="pl-animation-spring">spring</button></div>
  <div><button class="demo-anim" type="button" data-anim="pl-animation-shake">shake</button></div>
  <div><button class="demo-anim" type="button" data-anim="pl-animation-slide-up">slide-up</button></div>
  <div><button class="demo-anim" type="button" data-anim="pl-animation-slide-down">slide-down</button></div>
  <div><button class="demo-anim" type="button" data-anim="pl-animation-slide-left">slide-left</button></div>
  <div><button class="demo-anim" type="button" data-anim="pl-animation-slide-right">slide-right</button></div>
</div>
```

```js example-js
// Replay: remove the class, force a layout recalculation, add it back.
function replay(el, classes) {
  if (!classes) return;
  const list = classes.split(' ');
  el.classList.remove(...list);
  void el.offsetWidth;
  el.classList.add(...list);
}

document.querySelectorAll('.demo-anim').forEach((button) => {
  replay(button, button.dataset.anim);
  button.addEventListener('click', () => replay(button, button.dataset.anim));
});
```

```css example-css
.demo-anim {
  display: grid;
  place-items: center;
  width: 100%;
  min-height: 5.5rem;
  padding: 0.75rem;
  border: 1px solid var(--pl-border);
  border-radius: var(--pl-radius-lg);
  background: var(--pl-surface);
  box-shadow: var(--pl-shadow-sm);
  color: var(--pl-text);
  font-family: var(--pl-font-mono);
  font-size: var(--pl-text-xs);
  cursor: pointer;
}
.demo-anim:hover {
  border-color: var(--pl-border-strong);
}
```

| Class | Effect |
| --- | --- |
| `.pl-animation-fade` | Fade → fully visible. |
| `.pl-animation-scale-up` | Appears while scaling up slightly (0.9 → 1). |
| `.pl-animation-scale-down` | Appears while scaling down (1.1 → 1). |
| `.pl-animation-slide-up` | Slides in from the bottom upward. |
| `.pl-animation-slide-down` | Slides in from the top downward. |
| `.pl-animation-slide-left` | Slides in from the right to the left. |
| `.pl-animation-slide-right` | Slides in from the left to the right. |
| `.pl-animation-blur` | Appears while coming into focus. |
| `.pl-animation-spring` | A springy "pop" with overshoot. |
| `.pl-animation-shake` | A shake — e.g. for a validation error. |

The direction name means the **direction of motion**: `slide-up` moves the element upward, so it starts below its final position.

## Slide distance

The `slide` animations come in distance variants: `-small` (0.5rem), the default (1.5rem), `-medium` (3rem) and `-full` (100% of the element's size). Set your own value with the `--pl-animation-distance` variable.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-2@s pl-child-width-1-4@m">
  <div><button class="demo-anim" type="button" data-anim="pl-animation-slide-up-small">slide-up-small</button></div>
  <div><button class="demo-anim" type="button" data-anim="pl-animation-slide-up">slide-up</button></div>
  <div><button class="demo-anim" type="button" data-anim="pl-animation-slide-up-medium">slide-up-medium</button></div>
  <div><button class="demo-anim" type="button" data-anim="pl-animation-slide-up-full">slide-up-full</button></div>
  <div><button class="demo-anim" type="button" data-anim="pl-animation-slide-right-small">slide-right-small</button></div>
  <div><button class="demo-anim" type="button" data-anim="pl-animation-slide-right">slide-right</button></div>
  <div><button class="demo-anim" type="button" data-anim="pl-animation-slide-right-medium">slide-right-medium</button></div>
  <div><button class="demo-anim" type="button" data-anim="pl-animation-slide-right-full">slide-right-full</button></div>
</div>
```

## Speed and direction

`.pl-animation-fast` shortens the animation, `.pl-animation-slow` lengthens it. `.pl-animation-reverse` plays it backward — that's how an entrance animation becomes an exit animation.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-2@s pl-child-width-1-4@m">
  <div><button class="demo-anim" type="button" data-anim="pl-animation-scale-up pl-animation-fast">fast</button></div>
  <div><button class="demo-anim" type="button" data-anim="pl-animation-scale-up">default</button></div>
  <div><button class="demo-anim" type="button" data-anim="pl-animation-scale-up pl-animation-slow">slow</button></div>
  <div><button class="demo-anim" type="button" id="demo-anim-reverse">reverse (disappears and comes back)</button></div>
</div>
```

```js example-js
const reverse = document.querySelector('#demo-anim-reverse');

reverse.addEventListener('click', () => {
  reverse.classList.remove('pl-animation-slide-up', 'pl-animation-reverse');
  void reverse.offsetWidth;
  reverse.classList.add('pl-animation-slide-up', 'pl-animation-reverse');
  reverse.addEventListener('animationend', () => {
    reverse.classList.remove('pl-animation-reverse');
    void reverse.offsetWidth;
    reverse.classList.add('pl-animation-slide-up');
  }, { once: true });
});
```

You can also set the exact duration with the `--pl-animation-duration` variable.

## Delays and staggering

The `.pl-animation-delay-1` … `-5` classes delay the start by another 100 ms each. Lined up in order, they create a staggered effect.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-3@s" id="demo-anim-stagger">
  <div><div class="pl-card pl-card-body pl-animation-slide-up"><strong>Plan</strong><p class="pl-text-meta pl-margin-remove">no delay</p></div></div>
  <div><div class="pl-card pl-card-body pl-animation-slide-up pl-animation-delay-1"><strong>Design</strong><p class="pl-text-meta pl-margin-remove">delay-1</p></div></div>
  <div><div class="pl-card pl-card-body pl-animation-slide-up pl-animation-delay-2"><strong>Launch</strong><p class="pl-text-meta pl-margin-remove">delay-2</p></div></div>
</div>
<p class="pl-margin-top"><button class="pl-button pl-button-small" id="demo-anim-stagger-replay" type="button"><span data-pl-icon="refresh-cw"></span> Play again</button></p>
```

```js example-js
document.querySelector('#demo-anim-stagger-replay').addEventListener('click', () => {
  document.querySelectorAll('#demo-anim-stagger .pl-card').forEach((card) => {
    card.classList.remove('pl-animation-slide-up');
    void card.offsetWidth;
    card.classList.add('pl-animation-slide-up');
  });
});
```

To animate elements as they come into the browser viewport, use the Scrollspy component: `data-pl-scrollspy="cls: pl-animation-slide-up; target: > *; delay: 80"`.

## Play on hover

Inside a `.pl-animation-toggle` container, child animations wait for mouse hover or keyboard focus and replay every time you enter again. Add `tabindex="0"` so the container can be reached with the keyboard.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-3@m">
  <div>
    <div class="pl-animation-toggle pl-card pl-card-body pl-text-center" tabindex="0">
      <span class="pl-animation-spring pl-display-inline-block pl-text-3xl" data-pl-icon="heart"></span>
      <p class="pl-margin-small-top">Hover — <code>spring</code></p>
    </div>
  </div>
  <div>
    <div class="pl-animation-toggle pl-card pl-card-body pl-text-center" tabindex="0">
      <span class="pl-animation-shake pl-display-inline-block pl-text-3xl" data-pl-icon="bell"></span>
      <p class="pl-margin-small-top">Hover — <code>shake</code></p>
    </div>
  </div>
  <div>
    <div class="pl-animation-toggle pl-card pl-card-body pl-text-center" tabindex="0">
      <span class="pl-animation-slide-up-small pl-display-inline-block pl-text-3xl" data-pl-icon="arrow-up"></span>
      <p class="pl-margin-small-top">Hover — <code>slide-up-small</code></p>
    </div>
  </div>
</div>
```

## Ken Burns

`.pl-animation-kenburns` slowly zooms into an image (15 s). The animation starts on its own the moment the class is added and plays once — it doesn't react to hover. The container needs `overflow: hidden`. The point the image "drifts" toward is set with the `.pl-transform-origin-*` classes; `.pl-animation-reverse` turns the zoom-in into a zoom-out.

In the example, the class is added by [Scrollspy](/docs/interactive/scrollspy/) every time the image enters the view — so the motion starts when you scroll to it, not when the page loads.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-2@s">
  <div>
    <div class="pl-overflow-hidden pl-radius-lg">
      <img data-pl-scrollspy="cls: pl-animation-kenburns; hidden: false; repeat: true" src="/img/photo-5.svg" alt="Coastline at sunset">
    </div>
    <p class="pl-text-meta pl-margin-small-top">Zoom in toward the center</p>
  </div>
  <div>
    <div class="pl-overflow-hidden pl-radius-lg">
      <img class="pl-transform-origin-bottom-right" data-pl-scrollspy="cls: pl-animation-kenburns pl-animation-reverse; hidden: false; repeat: true" src="/img/photo-6.svg" alt="Forest in the fog">
    </div>
    <p class="pl-text-meta pl-margin-small-top">Zoom out from the bottom-right corner</p>
  </div>
</div>
```

## Drawing an SVG stroke

`.pl-animation-stroke` on an `<svg>` element draws the outlines of its shapes. The simplest way is to give the shapes a `pathLength="1"` attribute; without it, set the `--pl-animation-stroke` variable to the path length.

```html example center
<svg class="pl-animation-stroke pl-text-primary" id="demo-anim-stroke" width="220" height="120" viewBox="0 0 220 120" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Rising chart">
  <path pathLength="1" d="M10 100 L60 70 L100 84 L150 36 L210 14" />
  <path pathLength="1" d="M176 14 H210 V48" />
</svg>
<button class="pl-button pl-button-small" id="demo-anim-stroke-replay" type="button"><span data-pl-icon="refresh-cw"></span> Draw again</button>
```

```js example-js
document.querySelector('#demo-anim-stroke-replay').addEventListener('click', () => {
  const svg = document.querySelector('#demo-anim-stroke');
  svg.classList.remove('pl-animation-stroke');
  void svg.getBoundingClientRect();
  svg.classList.add('pl-animation-stroke');
});
```

## Looping animations

Three loops for small accents: `.pl-animation-float` (floating), `.pl-animation-pulse` (pulsing) and `.pl-animation-spin` (spinning).

```html example center
<div class="pl-text-center">
  <div class="pl-animation-float pl-card pl-card-body pl-box-shadow-large">New message</div>
  <p class="pl-text-meta pl-margin-top">float</p>
</div>
<div class="pl-text-center">
  <span class="pl-animation-pulse pl-display-inline-block pl-border-circle pl-background-spark" style="width: 1rem; height: 1rem"></span>
  <p class="pl-text-meta pl-margin-top">pulse</p>
</div>
<div class="pl-text-center">
  <span class="pl-animation-spin pl-display-inline-block pl-text-2xl" data-pl-icon="loader"></span>
  <p class="pl-text-meta pl-margin-top">spin</p>
</div>
```

## Reduced motion

When the user turns on "reduce motion" in their system settings (`prefers-reduced-motion: reduce`), entrance animations shrink to practically zero — the element lands in its final state right away. The `shake`, `kenburns`, `stroke`, `float` and `pulse` animations are switched off, and `spin` slows down.

## Replaying from JavaScript

An animation starts the moment the class is added. To play it again, remove the class, force a layout recalculation and add it back:

```js
function replay(el, cls) {
  el.classList.remove(cls);
  void el.offsetWidth; // forces a reflow
  el.classList.add(cls);
}

replay(document.querySelector('#komunikat'), 'pl-animation-shake');
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-animation-fade` | Fade. |
| `.pl-animation-scale-up` / `-scale-down` | Scale with fade. |
| `.pl-animation-slide-{up\|down\|left\|right}` | 1.5rem slide with fade. |
| `…-small` / `…-medium` / `…-full` | Distance of 0.5rem / 3rem / 100%. |
| `.pl-animation-blur` | Fade + come into focus. |
| `.pl-animation-spring` | Springy pop. |
| `.pl-animation-shake` | Shake. |
| `.pl-animation-kenburns` | Slow image zoom. |
| `.pl-animation-stroke` | SVG stroke drawing. |
| `.pl-animation-fast` / `-slow` | Speed. |
| `.pl-animation-reverse` | Play backward. |
| `.pl-animation-delay-{1…5}` | 100–500 ms delay. |
| `.pl-animation-toggle` | Container: child animations on hover / focus. |
| `.pl-animation-float` / `-pulse` / `-spin` | Looping animations. |
| `.pl-transform-origin-{…}` | Transform origin point. |

### Variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-animation-duration` | `var(--pl-dur-4)` (560 ms) | Duration. |
| `--pl-animation-distance` | `1.5rem` | Distance of the `slide` animations. |
| `--pl-animation-stroke` | `1` | Path length for `stroke`. |
