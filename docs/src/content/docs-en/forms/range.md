---
title: Range
description: A slider built on the native range input, with a filled track, a springy thumb, a value bubble, tick marks and a two-thumb variant (from–to range).
---

## Basic usage

Add `.pl-range` to an `<input type="range">`. The `data-pl-range` attribute keeps the track fill in sync with the value (the `--pl-range-progress` and `--pl-range-ratio` variables). In Firefox the fill works without the script too.

```html example column narrow
<div class="pl-width-1-1 pl-form-field">
  <label class="pl-form-label" for="demo-volume">Volume</label>
  <input class="pl-range" id="demo-volume" type="range" min="0" max="100" value="60" data-pl-range>
</div>
<div class="pl-width-1-1 pl-form-field">
  <label class="pl-form-label" for="demo-step">Rating (step 1, range 1–10)</label>
  <input class="pl-range" id="demo-step" type="range" min="1" max="10" step="1" value="7" data-pl-range>
</div>
<div class="pl-width-1-1 pl-form-field">
  <label class="pl-form-label" for="demo-off">Disabled</label>
  <input class="pl-range" id="demo-off" type="range" value="35" disabled data-pl-range>
</div>
```

## Value bubble

The `tooltip: true` option shows the value above the thumb on hover, drag and focus. `tooltip: always` keeps the bubble visible all the time. `prefix` and `suffix` add a unit (it also goes into `aria-valuetext`).

```html example column narrow
<div class="pl-width-1-1 pl-form-field">
  <label class="pl-form-label" for="demo-bright">Brightness</label>
  <input class="pl-range" id="demo-bright" type="range" min="0" max="100" value="45" data-pl-range="tooltip: true; suffix: '%'">
</div>
<div class="pl-width-1-1 pl-form-field">
  <label class="pl-form-label" for="demo-budget">Monthly budget</label>
  <input class="pl-range" id="demo-budget" type="range" min="500" max="20000" step="500" value="7500" data-pl-range="tooltip: always; prefix: '$'">
</div>
```

## Value next to the slider

The `output` option points to an element where the component writes the formatted value.

```html example narrow
<div class="pl-form-field">
  <div class="pl-flex pl-flex-between pl-flex-middle">
    <label class="pl-form-label" for="demo-team">Team size</label>
    <strong id="demo-team-out"></strong>
  </div>
  <input class="pl-range" id="demo-team" type="range" min="1" max="50" value="12" data-pl-range="output: #demo-team-out; suffix: ' people'">
</div>
```

## Tick marks

The `ticks` option generates evenly spaced marks with values under the slider. You can build your own scale (e.g. with descriptions) by hand: a `.pl-range-wrap` with the input and a `.pl-range-ticks` list.

```html example column narrow
<input class="pl-range" type="range" min="0" max="100" step="25" value="50" aria-label="Export quality" data-pl-range="ticks: 5; suffix: '%'">
<div class="pl-width-1-1 pl-range-wrap">
  <input class="pl-range" type="range" min="1" max="4" step="1" value="2" aria-label="Level of detail" data-pl-range>
  <div class="pl-range-ticks" aria-hidden="true">
    <span data-value="1">Draft</span>
    <span data-value="2">Standard</span>
    <span data-value="3">High</span>
    <span data-value="4">Print</span>
  </div>
</div>
```

## Tones

The `.pl-form-{tone}` classes change the color of the fill and the thumb.

```html example column narrow
<input class="pl-range pl-form-success" type="range" value="70" aria-label="Success" data-pl-range>
<input class="pl-range pl-form-warning" type="range" value="50" aria-label="Warning" data-pl-range>
<input class="pl-range pl-form-danger" type="range" value="30" aria-label="Danger" data-pl-range>
<input class="pl-range pl-form-secondary" type="range" value="60" aria-label="Secondary" data-pl-range>
```

## Sizes

`.pl-form-small` and `.pl-form-large` on the control.

```html example column narrow
<input class="pl-range pl-form-small" type="range" value="30" aria-label="Small" data-pl-range>
<input class="pl-range" type="range" value="50" aria-label="Default" data-pl-range>
<input class="pl-range pl-form-large" type="range" value="70" aria-label="Large" data-pl-range="tooltip: true">
```

## From–to range

A `.pl-range-dual` wrapper with two inputs and the `dual: true` option creates a slider with two thumbs. The thumbs can't pass each other, and `gap` enforces a minimum distance. Clicking the track moves the nearer thumb, and each thumb handles the keyboard like a regular range input.

```html example column narrow
<div class="pl-width-1-1 pl-form-field">
  <div class="pl-flex pl-flex-between pl-flex-middle">
    <span class="pl-form-label" id="demo-price-label">Price</span>
    <strong id="demo-price-out"></strong>
  </div>
  <div class="pl-range-dual" role="group" aria-labelledby="demo-price-label" data-pl-range="dual: true; gap: 50; prefix: '$'; output: #demo-price-out">
    <input class="pl-range" type="range" min="0" max="1000" step="10" value="180" aria-label="Minimum price">
    <input class="pl-range" type="range" min="0" max="1000" step="10" value="640" aria-label="Maximum price">
  </div>
</div>
<div class="pl-width-1-1 pl-form-field">
  <span class="pl-form-label" id="demo-hours-label">Delivery hours</span>
  <div class="pl-range-dual pl-form-success" role="group" aria-labelledby="demo-hours-label" data-pl-range="dual: true; tooltip: always; ticks: 5; suffix: ':00'">
    <input class="pl-range" type="range" min="8" max="20" step="1" value="10" aria-label="From hour">
    <input class="pl-range" type="range" min="8" max="20" step="1" value="16" aria-label="To hour">
  </div>
</div>
```

## Events and scripting

The component fires `pl:input` while dragging and `pl:change` once the change is committed. The `set()` method sets the value and refreshes the look.

```html example column narrow
<input class="pl-range" id="demo-api" type="range" min="0" max="100" value="25" aria-label="Progress" data-pl-range="tooltip: true">
<div class="pl-width-1-1 pl-flex pl-flex-middle" style="gap: 0.6rem">
  <button class="pl-button pl-button-small" type="button" id="demo-api-0">0</button>
  <button class="pl-button pl-button-small" type="button" id="demo-api-50">50</button>
  <button class="pl-button pl-button-small" type="button" id="demo-api-100">100</button>
  <span class="pl-form-help" id="demo-api-log" style="margin: 0">Move the slider…</span>
</div>
```

```js example-js
const range = document.querySelector('#demo-api');
const log = document.querySelector('#demo-api-log');
range.addEventListener('pl:input', (event) => (log.textContent = `pl:input → ${event.detail.value}`));
range.addEventListener('pl:change', (event) => (log.textContent = `pl:change → ${event.detail.value}`));
for (const value of [0, 50, 100]) {
  document.querySelector(`#demo-api-${value}`).addEventListener('click', () => Plossy.range(range).set(value));
}
```

## API

### Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `dual` | boolean | `false` | Two thumbs; the element is a `.pl-range-dual` wrapper with two inputs. |
| `tooltip` | boolean \| `always` | `false` | Value bubble above the thumb. |
| `ticks` | number | `0` | Number of generated tick marks (2–101). |
| `gap` | number | `0` | Minimum gap on the two native value grids. An unattainable initial gap uses the largest attainable difference and logs a warning. An unattainable `configure()` keeps the current mount and logs a warning. |
| `prefix` / `suffix` | string | `''` | Text before / after the value (bubble, ticks, `output`). |
| `output` | string | `''` | Selector of the element that receives the formatted value. |

### Methods

| Method | Description |
| --- | --- |
| `set(value)` | Sets the value: a number, or `[from, to]` in `dual` mode. |
| `update()` | Refreshes the look after a script changes `value` / `min` / `max`. |
| `value` | Getter: the current value (a number or `[from, to]`). |

### Events

| Event | Description |
| --- | --- |
| `pl:input` | While changing. `detail.value` (a number or a pair), `detail.values` (always an array). |
| `pl:change` | After the change is committed or `set()` is called. |

### Classes

| Class | Description |
| --- | --- |
| `.pl-range` | Slider (`<input type="range">`). |
| `.pl-form-small` `.pl-form-large` | Sizes (aliases: `.pl-range-small`, `.pl-range-large`). |
| `.pl-form-primary` … `.pl-form-info` | Tone. |
| `.pl-range-wrap` | Wrapper for a single slider (bubble, ticks); created automatically when needed. |
| `.pl-range-dual` | Wrapper for two inputs: the from–to range. |
| `.pl-range-bubble` | Value bubble; `.pl-range-bubble-always` keeps it visible. |
| `.pl-range-ticks` | Tick marks; the active one gets `.pl-active`. |

### CSS variables

| Variable | Description |
| --- | --- |
| `--pl-range-progress` | Progress as a percentage (set by JS). |
| `--pl-range-ratio` | Progress as a number from 0 to 1 (set by JS; you can set it by hand without the script). |
| `--pl-range-thumb` `--pl-range-track` | Thumb size and track thickness. |
| `--pl-range-accent` `--pl-range-rail` | Fill color and track background. |
