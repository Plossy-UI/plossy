---
title: Chip
description: A compact tag — a label, a filter or a selected person. It can have an icon, an avatar and a remove button, and the selectable version works like a checkbox or radio without a single line of JavaScript.
---

## Basic usage

The `.pl-chip` class on a `<span>` creates a static tag. On an `<a>` or `<button>`, the chip becomes clickable — it reacts to hover and press.

```html example center
<span class="pl-chip">Design</span>
<a class="pl-chip" href="#">Typography</a>
<button class="pl-chip" type="button">Accessibility</button>
```

## Icon, dot and avatar

Put an icon before the text. `.pl-chip-dot` is a colored category dot (lime with `.pl-chip-dot-spark`), and `.pl-chip-avatar` is a round photo that sits flush with the edge.

```html example center
<span class="pl-chip"><span data-pl-icon="map-pin"></span> London</span>
<span class="pl-chip"><span data-pl-icon="calendar"></span> December 12</span>
<span class="pl-chip pl-chip-success"><span class="pl-chip-dot"></span> Paid</span>
<span class="pl-chip"><span class="pl-chip-dot pl-chip-dot-spark"></span> Live</span>
<span class="pl-chip"><img class="pl-chip-avatar" src="/img/avatar-1.svg" alt=""> Grażyna Kowalska</span>
<a class="pl-chip" href="#"><img class="pl-chip-avatar" src="/img/avatar-5.svg" alt=""> Janusz Nowak</a>
```

## Removing

The `.pl-chip-remove` button draws a small "X". The removal itself is up to your code — below is an example using event delegation and the `.pl-chip-leave` class, which animates the chip out.

```html example
<div class="pl-chip-group" id="demo-chip-remove">
  <span class="pl-chip">JavaScript <button class="pl-chip-remove" type="button" aria-label="Remove: JavaScript"></button></span>
  <span class="pl-chip">TypeScript <button class="pl-chip-remove" type="button" aria-label="Remove: TypeScript"></button></span>
  <span class="pl-chip pl-chip-primary"><span data-pl-icon="star"></span> Astro <button class="pl-chip-remove" type="button" aria-label="Remove: Astro"></button></span>
  <span class="pl-chip"><img class="pl-chip-avatar" src="/img/avatar-3.svg" alt=""> Grażyna Nowak <button class="pl-chip-remove" type="button" aria-label="Remove: Grażyna Nowak"></button></span>
</div>
```

```js example-js
document.querySelector('#demo-chip-remove').addEventListener('click', (event) => {
  const button = event.target.closest('.pl-chip-remove');
  if (!button) return;
  const chip = button.closest('.pl-chip');
  chip.classList.add('pl-chip-leave');
  chip.addEventListener('transitionend', () => chip.remove(), { once: true });
});
```

## Tones

```html example center
<span class="pl-chip pl-chip-primary">Primary</span>
<span class="pl-chip pl-chip-secondary">Secondary</span>
<span class="pl-chip pl-chip-success">Success</span>
<span class="pl-chip pl-chip-warning">Warning</span>
<span class="pl-chip pl-chip-danger">Danger</span>
<span class="pl-chip pl-chip-info">Info</span>
```

## Styles

`.pl-chip-solid` fills the chip with solid color, `.pl-chip-outline` leaves just the outline, and `.pl-chip-rounded` turns the pill into a rounded rectangle.

```html example center
<span class="pl-chip pl-chip-solid">Default</span>
<span class="pl-chip pl-chip-solid pl-chip-primary">Primary</span>
<span class="pl-chip pl-chip-solid pl-chip-success"><span data-pl-icon="check"></span> Done</span>
<span class="pl-chip pl-chip-solid pl-chip-danger">Urgent <button class="pl-chip-remove" type="button" aria-label="Remove"></button></span>
```

```html example center
<span class="pl-chip pl-chip-outline">Default</span>
<span class="pl-chip pl-chip-outline pl-chip-primary">Primary</span>
<span class="pl-chip pl-chip-outline pl-chip-warning">In progress</span>
<a class="pl-chip pl-chip-outline pl-chip-info" href="#"><span data-pl-icon="hash"></span> announcements</a>
<span class="pl-chip pl-chip-rounded">Rounded</span>
<span class="pl-chip pl-chip-rounded pl-chip-primary"><span data-pl-icon="tag"></span> Version 2.0</span>
```

## Sizes

```html example center
<span class="pl-chip pl-chip-small">Small</span>
<span class="pl-chip">Default</span>
<span class="pl-chip pl-chip-large">Large</span>
<span class="pl-chip pl-chip-small pl-chip-success"><span class="pl-chip-dot"></span> Active</span>
<span class="pl-chip pl-chip-large"><img class="pl-chip-avatar" src="/img/avatar-2.svg" alt=""> Janusz Kowalski <button class="pl-chip-remove" type="button" aria-label="Remove"></button></span>
```

## Selectable chips

Use a `<label class="pl-chip pl-chip-selectable">` with a hidden `checkbox` inside. The checked state is drawn purely by CSS (`:has(input:checked)`), and the field stays fully keyboard-accessible and is submitted with the form. When checked, a check mark slides in.

```html example
<fieldset class="pl-chip-group">
  <legend class="pl-margin-small-bottom">What are you interested in?</legend>
  <label class="pl-chip pl-chip-selectable"><input type="checkbox" name="topics" value="design" checked> Design</label>
  <label class="pl-chip pl-chip-selectable"><input type="checkbox" name="topics" value="frontend" checked> Frontend</label>
  <label class="pl-chip pl-chip-selectable"><input type="checkbox" name="topics" value="backend"> Backend</label>
  <label class="pl-chip pl-chip-selectable"><input type="checkbox" name="topics" value="devops"> DevOps</label>
  <label class="pl-chip pl-chip-selectable"><input type="checkbox" name="topics" value="ai"> Artificial intelligence</label>
  <label class="pl-chip pl-chip-selectable"><input type="checkbox" name="topics" value="legacy" disabled> Unavailable</label>
</fieldset>
```

### Single choice

With `radio` fields sharing the same `name`, only one chip can be selected.

```html example
<div class="pl-chip-group" role="radiogroup" aria-label="Size">
  <label class="pl-chip pl-chip-selectable pl-chip-plain"><input type="radio" name="demo-size" value="s"> S</label>
  <label class="pl-chip pl-chip-selectable pl-chip-plain"><input type="radio" name="demo-size" value="m" checked> M</label>
  <label class="pl-chip pl-chip-selectable pl-chip-plain"><input type="radio" name="demo-size" value="l"> L</label>
  <label class="pl-chip pl-chip-selectable pl-chip-plain"><input type="radio" name="demo-size" value="xl"> XL</label>
</div>
```

### "Soft" selection and custom color

`.pl-chip-soft` replaces the solid fill with a gentle background. `.pl-chip-plain` hides the check mark. Set the selection color with the `--pl-chip-active` and `--pl-chip-on-active` variables.

```html example
<div class="pl-chip-group pl-margin">
  <label class="pl-chip pl-chip-selectable pl-chip-soft"><input type="checkbox" checked> <span data-pl-icon="truck"></span> Free shipping</label>
  <label class="pl-chip pl-chip-selectable pl-chip-soft"><input type="checkbox"> <span data-pl-icon="percent"></span> On sale</label>
  <label class="pl-chip pl-chip-selectable pl-chip-soft"><input type="checkbox" checked> <span data-pl-icon="leaf"></span> Eco</label>
</div>
<div class="pl-chip-group">
  <label class="pl-chip pl-chip-selectable pl-chip-large" style="--pl-chip-active: var(--pl-spark); --pl-chip-on-active: var(--pl-on-spark)"><input type="radio" name="demo-plan" checked> Monthly</label>
  <label class="pl-chip pl-chip-selectable pl-chip-large" style="--pl-chip-active: var(--pl-spark); --pl-chip-on-active: var(--pl-on-spark)"><input type="radio" name="demo-plan"> Yearly −20%</label>
</div>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-chip` | Tag. Clickable on an `<a>` / `<button>`. |
| `.pl-chip-primary` … `.pl-chip-info`, `-secondary` | Tone. |
| `.pl-chip-solid` | Solid fill. |
| `.pl-chip-outline` | Outline only. |
| `.pl-chip-rounded` | Rounded rectangle instead of a pill. |
| `.pl-chip-small`, `.pl-chip-large` | Sizes. |
| `.pl-chip-avatar` | Photo at the start of the chip. |
| `.pl-chip-dot` | Category dot; `.pl-chip-dot-spark` makes it lime. |
| `.pl-chip-label` | Text truncated with an ellipsis when space runs out. |
| `.pl-chip-remove` | Remove button. |
| `.pl-chip-selectable` | Selectable chip (a `<label>` with a `checkbox` / `radio`). |
| `.pl-chip-soft` | Gentle background for a selected chip. |
| `.pl-chip-plain` | No check mark. |
| `.pl-chip-group` | Wrapping row of chips with spacing. |
| `.pl-chip-leave` | Removal animation state. |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-chip-h` | `2rem` | Height. |
| `--pl-chip-px` | `0.75rem` | Horizontal padding. |
| `--pl-chip-radius` | `var(--pl-radius-pill)` | Corner radius. |
| `--pl-chip-active` | `var(--pl-primary)` | Background of a selected selectable chip. |
| `--pl-chip-on-active` | `var(--pl-on-primary)` | Text color of a selected chip. |
