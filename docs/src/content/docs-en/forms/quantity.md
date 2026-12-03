---
title: Quantity
description: A quantity stepper with − / + buttons. Range and step come from the field's attributes, holding a button repeats the change, and the number gives a little hop in the direction of the change.
---

## Basic usage

Add `data-pl-quantity` to a `.pl-quantity` container and put an `<input type="number">` inside. JS creates the buttons. The component takes the range and step from the field's `min`, `max` and `step` attributes.

```html example center
<div class="pl-quantity" data-pl-quantity>
  <input type="number" name="ilosc" value="1" min="1" max="10" aria-label="Quantity">
</div>
```

The <kbd>↑</kbd> / <kbd>↓</kbd> arrows change the value, holding a button repeats the change, and at either end of the range the button turns off. A value typed in by hand that's out of range gets clamped when the field loses focus.

## Step and range

```html example center
<div class="pl-quantity" data-pl-quantity>
  <input type="number" value="250" min="0" max="1000" step="50" aria-label="Weight in grams">
</div>
<div class="pl-quantity" data-pl-quantity>
  <input type="number" value="1.5" min="0.5" max="5" step="0.5" aria-label="Length in meters">
</div>
```

## Sizes

```html example center
<div class="pl-quantity pl-quantity-small" data-pl-quantity><input type="number" value="1" min="1" aria-label="Quantity"></div>
<div class="pl-quantity" data-pl-quantity><input type="number" value="1" min="1" aria-label="Quantity"></div>
<div class="pl-quantity pl-quantity-large" data-pl-quantity><input type="number" value="1" min="1" aria-label="Quantity"></div>
```

## Variants

`.pl-quantity-divided` separates the buttons with lines, `.pl-quantity-pill` rounds the whole thing, `.pl-quantity-ghost` removes the border (nice for cart rows), and `.pl-quantity-block` stretches the stepper to full width.

```html example column center
<div class="pl-quantity pl-quantity-divided" data-pl-quantity><input type="number" value="2" min="1" aria-label="Quantity"></div>
<div class="pl-quantity pl-quantity-pill" data-pl-quantity><input type="number" value="2" min="1" aria-label="Quantity"></div>
<div class="pl-quantity pl-quantity-ghost" data-pl-quantity><input type="number" value="2" min="1" aria-label="Quantity"></div>
<div class="pl-width-medium">
  <div class="pl-quantity pl-quantity-block pl-quantity-divided" data-pl-quantity><input type="number" value="2" min="1" aria-label="Quantity"></div>
</div>
```

## Next to a button

```html example center
<div class="pl-flex pl-gap-small">
  <div class="pl-quantity pl-quantity-large" data-pl-quantity>
    <input type="number" name="ilosc" value="1" min="1" max="14" aria-label="Quantity">
  </div>
  <button class="pl-button pl-button-primary pl-button-large" type="button">
    <span data-pl-icon="shopping-bag"></span> Add to cart
  </button>
</div>
```

## Reacting to changes

The `pl:change` event carries the new and previous value. It fires on every step.

The field itself also sends the native events, like a plain `<input type="number">`: `input` on every step and `change` once the user is done — after releasing a button or an arrow key, or after typing and leaving the field. Send requests (cart update, price refresh) on `change`, so holding a button makes one request, not a dozen. Code that listens to `change` on the field — also through jQuery — works without changes.

```html example column center
<div class="pl-quantity" id="demo-quantity" data-pl-quantity>
  <input type="number" value="1" min="1" max="20" aria-label="Quantity">
</div>
<p class="pl-margin-remove">Total: <strong id="demo-quantity-sum">$19</strong></p>
```

```js example-js
document.getElementById('demo-quantity').addEventListener('pl:change', (event) => {
  document.getElementById('demo-quantity-sum').textContent = `$${event.detail.value * 19}`;
});
```

## Disabled state

```html example center
<div class="pl-quantity pl-disabled" data-pl-quantity>
  <input type="number" value="3" disabled aria-label="Quantity">
</div>
```

## API

### Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `min` | number | `min` attribute or `0` | Smallest value. |
| `max` | number | `max` attribute or none | Largest value. |
| `step` | number | `step` attribute or `1` | Change step. |
| `repeat` | boolean | `true` | Holding a button repeats the change. |
| `minus-label` | string | page language: `'Decrease'` | ARIA label of the − button. |
| `plus-label` | string | page language: `'Increase'` | ARIA label of the + button. |

### Methods

```js
const quantity = Plossy.quantity('#demo-quantity');
quantity.value = 5;
quantity.step(-1);
```

| Method | Description |
| --- | --- |
| `value` | Getter / setter for the value. |
| `set(value)` | Sets the value (clamped to the range). |
| `step(direction)` | Changes the value by one step: `1` up, `-1` down. |
| `refresh()` | Re-reads the field after another script changed it without an event (e.g. jQuery `.val()`). |
| `disable(state)` | Disables (`true`) or enables (`false`) the stepper. |

### Events

| Event | Description |
| --- | --- |
| `pl:change` | Changed by the user, on every step. `detail.value`, `detail.previous`. |
| `input` (native, on the field) | Every step. |
| `change` (native, on the field) | Once per finished interaction: button or arrow key released, or a typed value confirmed. |

### Classes

| Class | Description |
| --- | --- |
| `.pl-quantity` | Container. |
| `.pl-quantity-input` | The number field (JS adds the class). |
| `.pl-quantity-button` | Button; `.pl-quantity-minus` / `.pl-quantity-plus`. |
| `.pl-quantity-small`, `.pl-quantity-large` | Sizes. |
| `.pl-quantity-divided`, `.pl-quantity-pill`, `.pl-quantity-ghost`, `.pl-quantity-block` | Variants. |
| `.pl-disabled` | Disabled state. |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-quantity-h` | `var(--pl-control-h)` | Height; the buttons are squares of this size. |
| `--pl-quantity-w` | `3rem` | Width of the number field. |
| `--pl-quantity-min` | `2.25rem` | Smallest width the number field shrinks to in a tight layout. |
| `--pl-quantity-radius` | `var(--pl-radius-md)` | Corner radius. |
