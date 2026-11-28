---
title: Progress
description: Progress bars — the native progress element, a div-based variant with labels, segments and stripes, and a pure-CSS ring.
---

## Basic usage

Add the `.pl-progress` class to a native `<progress>` element. It looks the same in every browser and is accessible to screen readers out of the box.

```html example narrow
<progress class="pl-progress" value="64" max="100">64%</progress>
```

## Tones

The `.pl-progress-{tone}` classes change the fill color; `.pl-progress-spark` is the lime spark.

```html example narrow
<progress class="pl-progress pl-progress-primary" value="85" max="100"></progress>
<progress class="pl-progress pl-progress-secondary" value="70" max="100"></progress>
<progress class="pl-progress pl-progress-success" value="100" max="100"></progress>
<progress class="pl-progress pl-progress-warning" value="55" max="100"></progress>
<progress class="pl-progress pl-progress-danger" value="20" max="100"></progress>
<progress class="pl-progress pl-progress-info" value="40" max="100"></progress>
<progress class="pl-progress pl-progress-spark" value="62" max="100"></progress>
```

## Sizes

`.pl-progress-small` (a thin line) and `.pl-progress-large`.

```html example narrow
<progress class="pl-progress pl-progress-small" value="45" max="100"></progress>
<progress class="pl-progress" value="45" max="100"></progress>
<progress class="pl-progress pl-progress-large" value="45" max="100"></progress>
```

## Indeterminate

A `<progress>` element without a `value` attribute shows a waiting animation.

```html example narrow
<progress class="pl-progress" aria-label="Loading"></progress>
<progress class="pl-progress pl-progress-small pl-progress-success" aria-label="Syncing"></progress>
```

## Animated value changes

Change `value` from JavaScript — the fill slides smoothly.

```html example narrow
<progress class="pl-progress" id="demo-progress" value="10" max="100"></progress>
<p style="margin-top: 1rem">
  <button class="pl-button pl-button-small" id="demo-progress-start" type="button">Start upload</button>
</p>
```

```js example-js
const bar = document.getElementById('demo-progress');
let timer;
document.getElementById('demo-progress-start').addEventListener('click', () => {
  clearInterval(timer);
  bar.value = 0;
  timer = setInterval(() => {
    bar.value = Math.min(bar.value + 6 + Math.random() * 12, 100);
    if (bar.value >= 100) clearInterval(timer);
  }, 350);
});
```

## Div-based bar

When you need a label inside, segments or stripes, use `.pl-progress-bar` with a `.pl-progress-fill` child. Set the value (0–100) in the `--pl-progress` variable, and for screen readers add `role="progressbar"` and the `aria-value*` attributes.

```html example narrow
<div class="pl-progress-bar" role="progressbar" aria-label="Storage used" aria-valuenow="64" aria-valuemin="0" aria-valuemax="100" style="--pl-progress: 64">
  <div class="pl-progress-fill"></div>
</div>
```

### With a header

A `.pl-progress-label` above the bar shows a description and the value.

```html example narrow
<div class="pl-progress-label"><span>Disk space</span><span>32 GB of 50 GB</span></div>
<div class="pl-progress-bar" role="progressbar" aria-label="Disk space" aria-valuenow="64" aria-valuemin="0" aria-valuemax="100" style="--pl-progress: 64">
  <div class="pl-progress-fill"></div>
</div>
<div class="pl-progress-label" style="margin-top: 1.5rem"><span>Profile completed</span><span>90%</span></div>
<div class="pl-progress-bar pl-progress-success" role="progressbar" aria-label="Profile completed" aria-valuenow="90" aria-valuemin="0" aria-valuemax="100" style="--pl-progress: 90">
  <div class="pl-progress-fill"></div>
</div>
```

### Label inside the bar

At the `.pl-progress-large` size, text inside `.pl-progress-fill` is visible.

```html example narrow
<div class="pl-progress-bar pl-progress-large" role="progressbar" aria-label="Progress" aria-valuenow="72" aria-valuemin="0" aria-valuemax="100" style="--pl-progress: 72">
  <div class="pl-progress-fill">72%</div>
</div>
```

### Segments

Several fills in one bar — each with its own `--pl-progress` value and tone.

```html example narrow
<div class="pl-progress-label"><span>Quarterly budget</span><span>85% allocated</span></div>
<div class="pl-progress-bar pl-progress-large">
  <div class="pl-progress-fill" role="progressbar" aria-label="Marketing" aria-valuenow="40" aria-valuemin="0" aria-valuemax="100" style="--pl-progress: 40">Marketing</div>
  <div class="pl-progress-fill pl-progress-success" role="progressbar" aria-label="Development" aria-valuenow="30" aria-valuemin="0" aria-valuemax="100" style="--pl-progress: 30">Development</div>
  <div class="pl-progress-fill pl-progress-warning" role="progressbar" aria-label="Support" aria-valuenow="15" aria-valuemin="0" aria-valuemax="100" style="--pl-progress: 15">Support</div>
</div>
```

### Stripes and animation

`.pl-progress-striped` adds diagonal stripes, and `.pl-progress-animated` sets them in motion.

```html example narrow
<div class="pl-progress-bar pl-progress-large pl-progress-striped" style="--pl-progress: 55">
  <div class="pl-progress-fill"></div>
</div>
<div class="pl-progress-bar pl-progress-large pl-progress-striped pl-progress-animated pl-progress-success" style="--pl-progress: 75; margin-top: 1rem">
  <div class="pl-progress-fill">Installing…</div>
</div>
<div class="pl-progress-bar pl-progress-striped pl-progress-animated pl-progress-info" style="--pl-progress: 35; margin-top: 1rem">
  <div class="pl-progress-fill"></div>
</div>
```

### Indeterminate

`.pl-progress-indeterminate` — the fill slides in a loop.

```html example narrow
<div class="pl-progress-bar pl-progress-indeterminate" role="progressbar" aria-label="Loading">
  <div class="pl-progress-fill"></div>
</div>
```

## Ring

`.pl-progress-ring` draws a circular indicator in pure CSS (`conic-gradient`). Set the value in `--pl-progress`; the element's content goes in the middle.

```html example center
<div class="pl-progress-ring" role="progressbar" aria-label="Progress" aria-valuenow="64" aria-valuemin="0" aria-valuemax="100" style="--pl-progress: 64">64%</div>
<div class="pl-progress-ring pl-progress-success" role="progressbar" aria-label="Progress" aria-valuenow="100" aria-valuemin="0" aria-valuemax="100" style="--pl-progress: 100"><span data-pl-icon="check"></span></div>
<div class="pl-progress-ring pl-progress-warning" role="progressbar" aria-label="Progress" aria-valuenow="38" aria-valuemin="0" aria-valuemax="100" style="--pl-progress: 38">38%</div>
<div class="pl-progress-ring pl-progress-danger" role="progressbar" aria-label="Progress" aria-valuenow="12" aria-valuemin="0" aria-valuemax="100" style="--pl-progress: 12">12%</div>
```

### Sizes and caption

`.pl-progress-small` and `.pl-progress-large` scale the ring; a `<small>` element inside becomes a caption.

```html example center
<div class="pl-progress-ring pl-progress-small" role="progressbar" aria-label="Progress" aria-valuenow="75" aria-valuemin="0" aria-valuemax="100" style="--pl-progress: 75"></div>
<div class="pl-progress-ring" role="progressbar" aria-label="Progress" aria-valuenow="75" aria-valuemin="0" aria-valuemax="100" style="--pl-progress: 75">75%</div>
<div class="pl-progress-ring pl-progress-large" role="progressbar" aria-label="Progress" aria-valuenow="75" aria-valuemin="0" aria-valuemax="100" style="--pl-progress: 75">7,500<small>steps</small></div>
<div class="pl-progress-ring pl-progress-large pl-progress-spark" role="progressbar" aria-label="Progress" aria-valuenow="42" aria-valuemin="0" aria-valuemax="100" style="--pl-progress: 42; --pl-progress-width: 1rem">42%<small>of goal</small></div>
```

### Animated and indeterminate

Changes to `--pl-progress` animate smoothly. `.pl-progress-indeterminate` turns the ring into a spinning arc.

```html example center
<div class="pl-progress-ring pl-progress-large" id="demo-ring" role="progressbar" aria-label="Progress" aria-valuenow="25" aria-valuemin="0" aria-valuemax="100" style="--pl-progress: 25">25%</div>
<div class="pl-progress-ring pl-progress-indeterminate" role="progressbar" aria-label="Loading"></div>
<button class="pl-button pl-button-small" id="demo-ring-random" type="button">Random value</button>
```

```js example-js
const ring = document.getElementById('demo-ring');
document.getElementById('demo-ring-random').addEventListener('click', () => {
  const value = Math.round(Math.random() * 100);
  ring.style.setProperty('--pl-progress', value);
  ring.setAttribute('aria-valuenow', value);
  ring.textContent = `${value}%`;
});
```

## In a card

```html example
<div class="pl-card" style="max-width: 26rem; margin-inline: auto">
  <div class="pl-card-body pl-flex pl-flex-middle" style="gap: 1.25rem">
    <div class="pl-progress-ring pl-progress-success" role="progressbar" aria-label="Progress" aria-valuenow="80" aria-valuemin="0" aria-valuemax="100" style="--pl-progress: 80">4/5</div>
    <div style="flex: 1">
      <h3 class="pl-card-title">Store setup</h3>
      <p class="pl-card-text" style="font-size: var(--pl-text-sm)">One last step — connect a payment gateway.</p>
    </div>
  </div>
</div>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-progress` | Native `<progress>`; without `value` it's indeterminate. |
| `.pl-progress-bar` | Div-based bar (the track). |
| `.pl-progress-fill` | The bar's fill; several side by side form segments. |
| `.pl-progress-label` | Row above the bar: description + value. |
| `.pl-progress-striped` | Diagonal stripes (on the bar or a single fill). |
| `.pl-progress-animated` | Moving stripes. |
| `.pl-progress-indeterminate` | Indeterminate state of the bar or ring. |
| `.pl-progress-ring` | Progress ring. |
| `.pl-progress-small` `.pl-progress-large` | Sizes (bar and ring). |
| `.pl-progress-primary` … `.pl-progress-info`, `.pl-progress-spark` | Tones. |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-progress` | `0` | Value 0–100 for `.pl-progress-fill` and `.pl-progress-ring`. |
| `--pl-progress-h` | `0.5rem` | Bar height. |
| `--pl-progress-track` | `var(--pl-muted-strong)` | Track color. |
| `--pl-progress-size` | `4.5rem` | Ring diameter. |
| `--pl-progress-width` | `0.4rem` | Ring thickness. |

### Accessibility

A native `<progress>` needs no extra attributes besides a label (`aria-label` or `<label>`). Give the div-based variants `role="progressbar"`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax`, and update `aria-valuenow` together with `--pl-progress`.
