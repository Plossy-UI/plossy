---
title: Countdown
description: Count down to a chosen date or through a set number of seconds. Each digit changes with its own springy animation.
---

## Basic usage

Add `data-pl-countdown` with a date in ISO 8601 format. Inside, place `.pl-countdown-number` cells with unit classes: `.pl-countdown-days`, `-hours`, `-minutes`, `-seconds`. An empty `.pl-countdown-separator` element draws a colon that "ticks" along with the clock.

```html example center
<div class="pl-countdown" data-pl-countdown="date: 2027-01-01T00:00:00">
  <div class="pl-countdown-item">
    <div class="pl-countdown-number pl-countdown-days"></div>
    <div class="pl-countdown-label">Days</div>
  </div>
  <div class="pl-countdown-separator"></div>
  <div class="pl-countdown-item">
    <div class="pl-countdown-number pl-countdown-hours"></div>
    <div class="pl-countdown-label">Hours</div>
  </div>
  <div class="pl-countdown-separator"></div>
  <div class="pl-countdown-item">
    <div class="pl-countdown-number pl-countdown-minutes"></div>
    <div class="pl-countdown-label">Minutes</div>
  </div>
  <div class="pl-countdown-separator"></div>
  <div class="pl-countdown-item">
    <div class="pl-countdown-number pl-countdown-seconds"></div>
    <div class="pl-countdown-label">Seconds</div>
  </div>
</div>
```

A date without a time zone is read in the user's local time. To point at a specific moment, add the zone: `2027-01-01T00:00:00+01:00`.

## Relative countdown

The `seconds` option counts down the given number of seconds from page load. Units missing from the markup "flow" into smaller ones — without a days cell, hours show the total number of hours, and without hours, minutes show the total number of minutes.

```html example center
<div class="pl-countdown pl-countdown-small" data-pl-countdown="seconds: 5400">
  <div class="pl-countdown-item">
    <div class="pl-countdown-number pl-countdown-minutes"></div>
    <div class="pl-countdown-label">Minutes</div>
  </div>
  <div class="pl-countdown-separator"></div>
  <div class="pl-countdown-item">
    <div class="pl-countdown-number pl-countdown-seconds"></div>
    <div class="pl-countdown-label">Seconds</div>
  </div>
</div>
```

## Variants

### Cards

`.pl-countdown-card` puts each unit on its own card.

```html example center
<div class="pl-countdown pl-countdown-card" data-pl-countdown="date: 2027-06-21T12:00:00">
  <div class="pl-countdown-item">
    <div class="pl-countdown-number pl-countdown-days"></div>
    <div class="pl-countdown-label">Days</div>
  </div>
  <div class="pl-countdown-item">
    <div class="pl-countdown-number pl-countdown-hours"></div>
    <div class="pl-countdown-label">Hours</div>
  </div>
  <div class="pl-countdown-item">
    <div class="pl-countdown-number pl-countdown-minutes"></div>
    <div class="pl-countdown-label">Minutes</div>
  </div>
  <div class="pl-countdown-item">
    <div class="pl-countdown-number pl-countdown-seconds"></div>
    <div class="pl-countdown-label">Seconds</div>
  </div>
</div>
```

### Muted and ink

`.pl-countdown-muted` gives a soft background with no border, and `.pl-countdown-ink` inverted, dark cards with a lime label on the last unit.

```html example center
<div class="pl-countdown pl-countdown-muted" data-pl-countdown="seconds: 93784">
  <div class="pl-countdown-item">
    <div class="pl-countdown-number pl-countdown-days"></div>
    <div class="pl-countdown-label">Days</div>
  </div>
  <div class="pl-countdown-item">
    <div class="pl-countdown-number pl-countdown-hours"></div>
    <div class="pl-countdown-label">Hours</div>
  </div>
  <div class="pl-countdown-item">
    <div class="pl-countdown-number pl-countdown-minutes"></div>
    <div class="pl-countdown-label">Minutes</div>
  </div>
  <div class="pl-countdown-item">
    <div class="pl-countdown-number pl-countdown-seconds"></div>
    <div class="pl-countdown-label">Seconds</div>
  </div>
</div>
```

```html example center
<div class="pl-countdown pl-countdown-ink" data-pl-countdown="seconds: 7325">
  <div class="pl-countdown-item">
    <div class="pl-countdown-number pl-countdown-hours"></div>
    <div class="pl-countdown-label">Hours</div>
  </div>
  <div class="pl-countdown-separator"></div>
  <div class="pl-countdown-item">
    <div class="pl-countdown-number pl-countdown-minutes"></div>
    <div class="pl-countdown-label">Minutes</div>
  </div>
  <div class="pl-countdown-separator"></div>
  <div class="pl-countdown-item">
    <div class="pl-countdown-number pl-countdown-seconds"></div>
    <div class="pl-countdown-label">Seconds</div>
  </div>
</div>
```

### Inline

`.pl-countdown-inline` fits the countdown into the surrounding text — for banners, buttons and labels.

```html example
<div class="pl-alert pl-alert-warning">
  <span class="pl-alert-icon"><span data-pl-icon="timer"></span></span>
  <div class="pl-alert-body">
    Your cart reservation expires in
    <strong class="pl-countdown pl-countdown-inline" data-pl-countdown="seconds: 899">
      <span class="pl-countdown-item"><span class="pl-countdown-number pl-countdown-minutes"></span><span class="pl-countdown-label">min</span></span>
      <span class="pl-countdown-item"><span class="pl-countdown-number pl-countdown-seconds"></span><span class="pl-countdown-label">s</span></span>
    </strong>
  </div>
</div>
```

## Digit animation

By default, digits slide in from the top. `.pl-countdown-flip` rotates them around the horizontal axis, and `.pl-countdown-fade` cross-fades them with a slight blur. Only the digit that actually changed is animated. With `prefers-reduced-motion`, digits swap without animation.

```html example center
<div class="pl-countdown pl-countdown-card pl-countdown-flip pl-countdown-small" data-pl-countdown="seconds: 3599">
  <div class="pl-countdown-item">
    <div class="pl-countdown-number pl-countdown-minutes"></div>
    <div class="pl-countdown-label">Flip · min</div>
  </div>
  <div class="pl-countdown-item">
    <div class="pl-countdown-number pl-countdown-seconds"></div>
    <div class="pl-countdown-label">Flip · s</div>
  </div>
</div>
<div class="pl-countdown pl-countdown-card pl-countdown-fade pl-countdown-small" data-pl-countdown="seconds: 3599">
  <div class="pl-countdown-item">
    <div class="pl-countdown-number pl-countdown-minutes"></div>
    <div class="pl-countdown-label">Fade · min</div>
  </div>
  <div class="pl-countdown-item">
    <div class="pl-countdown-number pl-countdown-seconds"></div>
    <div class="pl-countdown-label">Fade · s</div>
  </div>
</div>
```

## Sizes and tones

`.pl-countdown-small` and `.pl-countdown-large` change the scale, and the tone classes (`.pl-countdown-primary` … `-info`) color the numbers.

```html example center
<div class="pl-countdown pl-countdown-large pl-countdown-primary" data-pl-countdown="date: 2027-09-01T09:00:00">
  <div class="pl-countdown-item">
    <div class="pl-countdown-number pl-countdown-days"></div>
    <div class="pl-countdown-label">Days</div>
  </div>
  <div class="pl-countdown-separator"></div>
  <div class="pl-countdown-item">
    <div class="pl-countdown-number pl-countdown-hours"></div>
    <div class="pl-countdown-label">Hours</div>
  </div>
  <div class="pl-countdown-separator"></div>
  <div class="pl-countdown-item">
    <div class="pl-countdown-number pl-countdown-minutes"></div>
    <div class="pl-countdown-label">Minutes</div>
  </div>
</div>
```

## Control and the end event

With `autostart: false`, the countdown waits for a call to `start()`. When it reaches zero, the component fires a `pl:end` event and gets the `.pl-countdown-ended` class. The `reset()` method starts the counter over — optionally with a new value.

```html example center
<div class="pl-countdown pl-countdown-card pl-countdown-danger" id="demo-countdown" data-pl-countdown="seconds: 10; autostart: false">
  <div class="pl-countdown-item">
    <div class="pl-countdown-number pl-countdown-seconds"></div>
    <div class="pl-countdown-label">Seconds</div>
  </div>
</div>
<div>
  <button class="pl-button pl-button-small pl-button-primary" id="demo-countdown-start" type="button">Start</button>
  <button class="pl-button pl-button-small" id="demo-countdown-stop" type="button">Pause</button>
  <button class="pl-button pl-button-small" id="demo-countdown-reset" type="button">Restart</button>
  <small id="demo-countdown-log" style="margin-left: .5rem; color: var(--pl-text-muted)"></small>
</div>
```

```js example-js
const countdown = Plossy.countdown('#demo-countdown');
const log = document.querySelector('#demo-countdown-log');

document.querySelector('#demo-countdown-start').addEventListener('click', () => countdown.start());
document.querySelector('#demo-countdown-stop').addEventListener('click', () => countdown.stop());
document.querySelector('#demo-countdown-reset').addEventListener('click', () => {
  countdown.reset({ seconds: 10 });
  log.textContent = '';
});

countdown.el.addEventListener('pl:end', () => {
  log.textContent = "Time's up!";
});
```

## Accessibility

The container gets `role="timer"`. The animated digits are hidden from screen readers — instead, the component keeps an invisible text with the remaining time, updated every minute rather than every second.

## API

### Options

Pass options in the attribute: `data-pl-countdown="date: 2027-01-01T00:00:00"`, or just the date: `data-pl-countdown="2027-01-01T00:00:00"`.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `date` | string \| number | `''` | Target date (ISO 8601) or a timestamp in milliseconds. |
| `seconds` | number | `0` | Relative countdown — number of seconds from the start. Used when there's no `date`. |
| `autostart` | boolean | `true` | Starts the countdown right away. |
| `pad` | number | `2` | Minimum number of digits in a cell (padded with zeros). |
| `reload` | boolean | `false` | When it reaches zero, a relative countdown starts over. |

### Methods

| Method | Description |
| --- | --- |
| `start()` | Starts or resumes the countdown. |
| `stop()` | Stops it. A relative countdown resumes from the same point; with an absolute date, time keeps running. |
| `reset(options?)` | Starts the counter over; optionally with a new `date` or `seconds`. |

### Events

| Event | Description |
| --- | --- |
| `pl:tick` | Every second. `detail` contains `days`, `hours`, `minutes`, `seconds` (the units present) and `remaining` in ms. |
| `pl:end` | The countdown has finished. |

### Classes

| Class | Description |
| --- | --- |
| `.pl-countdown` | Container. |
| `.pl-countdown-item` | Cell: number + label. |
| `.pl-countdown-number` | Number; together with `.pl-countdown-days`, `-hours`, `-minutes` or `-seconds`. |
| `.pl-countdown-label` | Unit label. |
| `.pl-countdown-separator` | Colon drawn in CSS. |
| `.pl-countdown-card`, `-muted`, `-ink` | Cell variants. |
| `.pl-countdown-inline` | Inline countdown. |
| `.pl-countdown-flip`, `.pl-countdown-fade` | Digit animation type. |
| `.pl-countdown-small`, `.pl-countdown-large` | Sizes. |
| `.pl-countdown-primary` … `.pl-countdown-info` | Number tone. |
| `.pl-countdown-running`, `.pl-countdown-ended` | State classes set by the script. |

### CSS variables

| Variable | Description |
| --- | --- |
| `--pl-countdown-size` | Digit size. |
| `--pl-countdown-gap` | Gap between cells. |
| `--pl-countdown-progress` | Set by the script: progress from 0 to 1 — for your own progress bars. |
