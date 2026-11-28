---
title: Counter
description: An animated counter that counts up to a target value when it scrolls into view. It formats numbers for the page language and doesn't cause layout shift.
---

## Basic usage

Put the target value in the `data-pl-counter` attribute. The counter starts when the element comes into view. Digits have a fixed width (`tabular-nums`), so the text next to them doesn't jump around.

```html example center
<span class="demo-counter" data-pl-counter="12500"></span>
```

```css example-css
.demo-counter {
  font-family: var(--pl-font-display);
  font-size: var(--pl-text-4xl);
  font-weight: 620;
  letter-spacing: -0.03em;
  line-height: 1;
}
```

You can also write the value inside the element. Handy when the number should be visible without JavaScript.

```html example center
<span class="demo-counter" data-pl-counter>48 300</span>
```

## Prefix, suffix, decimal places

```html example
<div class="pl-grid pl-child-width-1-3@s" style="text-align: center">
  <div>
    <div class="demo-counter" data-pl-counter="to: 98.6; decimals: 1; suffix: %"></div>
    <p>happy customers</p>
  </div>
  <div>
    <div class="demo-counter" data-pl-counter="to: 600; prefix: $"></div>
    <p>saved per year</p>
  </div>
  <div>
    <div class="demo-counter" data-pl-counter="to: 350; suffix: +"></div>
    <p>projects shipped</p>
  </div>
</div>
```

## Formatting

By default, numbers are formatted for the page language with `Intl.NumberFormat` — in English a comma as the thousands separator and a decimal point. The `separator` and `decimal` options swap those characters, and `locale` changes the whole format.

```html example
<div class="pl-grid pl-child-width-1-3@s" style="text-align: center">
  <div>
    <div class="demo-counter" data-pl-counter="to: 1000; decimals: 2"></div>
    <p>default (page language)</p>
  </div>
  <div>
    <div class="demo-counter" data-pl-counter="to: 1000; decimals: 2; separator: '.'"></div>
    <p><code>separator: '.'</code></p>
  </div>
  <div>
    <div class="demo-counter" data-pl-counter="to: 1000; decimals: 2; locale: de-DE"></div>
    <p><code>locale: de-DE</code></p>
  </div>
</div>
```

## Duration, delay, and direction

`duration` sets the animation length, `delay` postpones the start, and `from` sets the starting value. It can be larger than the end value, in which case the counter counts down.

```html example
<div class="pl-grid pl-child-width-1-3@s" style="text-align: center">
  <div>
    <div class="demo-counter" data-pl-counter="to: 500; duration: 600"></div>
    <p>fast: 600 ms</p>
  </div>
  <div>
    <div class="demo-counter" data-pl-counter="to: 500; duration: 3000; delay: 400"></div>
    <p>slow, with a delay</p>
  </div>
  <div>
    <div class="demo-counter" data-pl-counter="from: 100; to: 0; duration: 2400; easing: linear; suffix: ' s'"></div>
    <p>counting down</p>
  </div>
</div>
```

## Repeating

By default, the animation plays once. With `once: false`, the counter resets when it leaves the screen and starts again every time it comes back.

```html example scroll
<p>Scroll down…</p>
<div style="height: 26rem"></div>
<p style="text-align: center"><span class="demo-counter" data-pl-counter="to: 7250; once: false"></span></p>
<div style="height: 26rem"></div>
<p>…and come back.</p>
```

## In practice

```html example
<div class="pl-grid pl-child-width-1-2 pl-child-width-1-4@m">
  <div>
    <div class="pl-card"><div class="pl-card-body">
      <div class="pl-card-meta">Revenue</div>
      <div class="demo-counter" style="font-size: var(--pl-text-2xl)" data-pl-counter="to: 46250; prefix: $"></div>
    </div></div>
  </div>
  <div>
    <div class="pl-card"><div class="pl-card-body">
      <div class="pl-card-meta">Orders</div>
      <div class="demo-counter" style="font-size: var(--pl-text-2xl)" data-pl-counter="to: 1392; delay: 100"></div>
    </div></div>
  </div>
  <div>
    <div class="pl-card"><div class="pl-card-body">
      <div class="pl-card-meta">Conversion</div>
      <div class="demo-counter" style="font-size: var(--pl-text-2xl)" data-pl-counter="to: 3.84; decimals: 2; suffix: %; delay: 200"></div>
    </div></div>
  </div>
  <div>
    <div class="pl-card"><div class="pl-card-body">
      <div class="pl-card-meta">Average order</div>
      <div class="demo-counter" style="font-size: var(--pl-text-2xl)" data-pl-counter="to: 33.2; decimals: 2; prefix: $; delay: 300"></div>
    </div></div>
  </div>
</div>
```

## Controlling from JavaScript

With `autostart: false`, the counter waits for you to call `start()`. The method optionally takes a new target value.

```html example center
<span class="demo-counter" id="demo-counter-js" data-pl-counter="to: 2025; autostart: false; duration: 1200"></span>
<button class="pl-button pl-button-primary" id="demo-counter-start" type="button">Start</button>
<button class="pl-button" id="demo-counter-random" type="button">Random value</button>
<small id="demo-counter-log" style="color: var(--pl-text-muted)"></small>
```

```js example-js
const counter = Plossy.counter('#demo-counter-js');
const log = document.querySelector('#demo-counter-log');

document.querySelector('#demo-counter-start').addEventListener('click', () => counter.start());
document.querySelector('#demo-counter-random').addEventListener('click', () => {
  counter.start(Math.round(Math.random() * 90000) + 1000);
});

counter.el.addEventListener('pl:start', () => (log.textContent = 'Counting…'));
counter.el.addEventListener('pl:complete', (event) => (log.textContent = `Done: ${event.detail.value}`));
```

## Accessibility

Screen readers get the final value right away; the animated digits are hidden from them. When reduced motion is on, the counter shows the result without animating.

## API

### Options

A bare attribute value (`data-pl-counter="12500"`) goes to the `to` option.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `to` | number | element content | End value. |
| `from` | number | `0` | Start value. |
| `duration` | number | `1600` | Animation duration in milliseconds. |
| `delay` | number | `0` | Start delay in milliseconds. |
| `decimals` | number | `0` | Number of decimal places. |
| `separator` | string | from `locale` | Thousands separator (e.g. `' '`, `'.'`, empty `''`). |
| `decimal` | string | from `locale` | Decimal separator. |
| `prefix` | string | — | Text before the number. |
| `suffix` | string | — | Text after the number. Spaces need quotes: `suffix: ' kg'`. |
| `locale` | string | page language | Locale used for formatting. |
| `easing` | string | `ease-out` | `linear`, `ease-out`, `ease-in-out`. |
| `once` | boolean | `true` | Animate only the first time it comes into view. |
| `autostart` | boolean | `true` | Start when it comes into view. |

### Methods

| Method | Description |
| --- | --- |
| `start(to?)` | Starts or restarts counting, optionally to a new value. |
| `reset()` | Stops and goes back to the start value. |
| `stop()` | Stops the animation where it is. |

### Events

| Event | Description |
| --- | --- |
| `pl:start` | Counting has started. |
| `pl:complete` | The end value was reached; `detail.value`. |
