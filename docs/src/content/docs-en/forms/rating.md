---
title: Rating
description: Star ratings. Read-only display in pure CSS (fractions too, e.g. 4.3), plus picking a rating with the keyboard, a hover preview and a springy animation.
---

## Read-only

You don't need JavaScript to show a rating. `.pl-rating` and a value in the `--pl-rating-value` variable are enough; CSS works out the fill, so fractions work too. Add `role="img"` and `aria-label` so screen readers can read the rating.

```html example center
<span class="pl-rating" style="--pl-rating-value: 4.3" role="img" aria-label="Rated 4.3 out of 5"></span>
```

```html example column center
<div class="pl-flex pl-flex-middle pl-gap-small">
  <span class="pl-rating" style="--pl-rating-value: 5" role="img" aria-label="Rated 5 out of 5"></span>
  <strong>5.0</strong> <span class="pl-text-muted">· 96 reviews</span>
</div>
<div class="pl-flex pl-flex-middle pl-gap-small">
  <span class="pl-rating" style="--pl-rating-value: 3.5" role="img" aria-label="Rated 3.5 out of 5"></span>
  <strong>3.5</strong> <span class="pl-text-muted">· 21 reviews</span>
</div>
<div class="pl-flex pl-flex-middle pl-gap-small">
  <span class="pl-rating" style="--pl-rating-value: 1.2" role="img" aria-label="Rated 1.2 out of 5"></span>
  <strong>1.2</strong> <span class="pl-text-muted">· 2 reviews</span>
</div>
```

## Picking a rating

The `data-pl-rating` attribute turns the container into a group of star-shaped radio buttons. The arrow keys work, and the value goes into the form under the name from the `name` option. Clicking the selected star again resets the rating (turn that off with `clearable: false`).

```html example center
<div class="pl-rating" data-pl-rating="value: 3; name: ocena" aria-label="Your rating"></div>
```

## Reacting to changes

The component fires a `pl:change` event with the new value.

```html example column center
<div class="pl-rating pl-rating-large" id="demo-rating" data-pl-rating aria-label="How would you rate your purchase?"></div>
<p class="pl-text-muted pl-margin-remove" id="demo-rating-text">Click a star.</p>
```

```js example-js
const texts = ['Click a star.', 'Poor', 'Meh', 'Okay', 'Good', 'Excellent!'];
document.getElementById('demo-rating').addEventListener('pl:change', (event) => {
  document.getElementById('demo-rating-text').textContent = texts[event.detail.value];
});
```

## Sizes

```html example column center
<span class="pl-rating pl-rating-small" style="--pl-rating-value: 4" role="img" aria-label="Rated 4 out of 5"></span>
<span class="pl-rating" style="--pl-rating-value: 4" role="img" aria-label="Rated 4 out of 5"></span>
<span class="pl-rating pl-rating-large" style="--pl-rating-value: 4" role="img" aria-label="Rated 4 out of 5"></span>
```

Set any size you like with the `--pl-rating-size` variable.

## Colors and scale

The `.pl-rating-primary`, `.pl-rating-danger` and `.pl-rating-ink` classes, or the `--pl-rating-color` variable, change the fill color. The `max` option sets the number of stars (for the no-JS version, the `--pl-rating-max` variable).

```html example column center
<span class="pl-rating pl-rating-primary" style="--pl-rating-value: 4" role="img" aria-label="Rated 4 out of 5"></span>
<span class="pl-rating pl-rating-ink" style="--pl-rating-value: 2.5" role="img" aria-label="Rated 2.5 out of 5"></span>
<span class="pl-rating" style="--pl-rating-value: 7.5; --pl-rating-max: 10" role="img" aria-label="Rated 7.5 out of 10"></span>
<div class="pl-rating pl-rating-danger" data-pl-rating="value: 2; max: 3" aria-label="Spice level"></div>
```

## States

```html example column center
<div class="pl-rating" data-pl-rating="value: 4; readonly: true" aria-label="Locked rating"></div>
<div class="pl-rating pl-disabled" data-pl-rating="value: 2" aria-label="Disabled rating"></div>
```

Only ratings with an explicit `name` contribute a value to the form. A form reset restores the configured initial value of named ratings. Unnamed ratings still support native radio keyboard navigation.

## API

### Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | number | `0` | Initial value. Primary option: `data-pl-rating="3"`. |
| `max` | number | `5` | Number of stars. |
| `name` | string | `''` | Name of the radio buttons; the rating goes into the form under it. |
| `readonly` | boolean | `false` | Blocks changes. |
| `clearable` | boolean | `true` | Clicking the selected star again resets the rating. |
| `label` | string | page language: `'Rating'` | ARIA label for the group when there's no `aria-label` / `aria-labelledby`. |

### Methods

```js
const rating = Plossy.rating('#demo-rating');
rating.value = 4;
```

| Method | Description |
| --- | --- |
| `value` | Getter / setter for the rating. |
| `set(value)` | Sets the rating. |
| `clear()` | Resets the rating. |
| `disable(state)` | Disables (`true`) or enables (`false`) the control. |

### Events

| Event | Description |
| --- | --- |
| `pl:change` | Rating changed. `detail.value` is the new value. |

### Classes

| Class | Description |
| --- | --- |
| `.pl-rating` | Container; without `data-pl-rating` it draws the rating from `--pl-rating-value`. |
| `.pl-rating-star` | A single star (created by JS); `.pl-active` when selected. |
| `.pl-rating-small`, `.pl-rating-large` | Sizes. |
| `.pl-rating-primary`, `.pl-rating-danger`, `.pl-rating-ink` | Colors. |
| `.pl-disabled` | Disabled state. |
