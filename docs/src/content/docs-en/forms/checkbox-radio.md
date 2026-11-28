---
title: Checkbox and radio
description: CSS-drawn choice controls, with a checkmark that "draws itself" and springs into place, an indeterminate state, sizes, tones and a card variant.
---

## Basic usage

Add `.pl-checkbox` or `.pl-radio` to a native input. A `.pl-form-check` label ties the control to its text and makes the click area bigger.

```html example column
<label class="pl-form-check">
  <input class="pl-checkbox" type="checkbox" checked>
  Remember me on this device
</label>
<label class="pl-form-check">
  <input class="pl-checkbox" type="checkbox">
  Send me the newsletter (once a month)
</label>
<label class="pl-form-check">
  <input class="pl-checkbox" type="checkbox" disabled>
  Not available on your plan
</label>
```

## Radio

Radio inputs with the same `name` form a group. `.pl-form-checks` stacks them in a column, and `.pl-form-checks-inline` puts them in a row.

```html example column
<div class="pl-form-checks" role="radiogroup" aria-label="Delivery method">
  <label class="pl-form-check"><input class="pl-radio" type="radio" name="demo-delivery" checked> Courier — $9.99</label>
  <label class="pl-form-check"><input class="pl-radio" type="radio" name="demo-delivery"> Parcel locker — $4.99</label>
  <label class="pl-form-check"><input class="pl-radio" type="radio" name="demo-delivery"> In-store pickup — free</label>
</div>
<div class="pl-form-checks pl-form-checks-inline" role="radiogroup" aria-label="Size">
  <label class="pl-form-check"><input class="pl-radio" type="radio" name="demo-size"> S</label>
  <label class="pl-form-check"><input class="pl-radio" type="radio" name="demo-size" checked> M</label>
  <label class="pl-form-check"><input class="pl-radio" type="radio" name="demo-size"> L</label>
  <label class="pl-form-check"><input class="pl-radio" type="radio" name="demo-size" disabled> XL</label>
</div>
```

## With a description

Put a longer description in `.pl-form-check-body`, and the title and the `.pl-form-check-text` helper text will stack one under the other.

```html example column
<label class="pl-form-check">
  <input class="pl-checkbox" type="checkbox" checked>
  <span class="pl-form-check-body">
    Comment notifications
    <span class="pl-form-check-text">We'll send an email when someone replies in your thread.</span>
  </span>
</label>
<label class="pl-form-check">
  <input class="pl-checkbox" type="checkbox">
  <span class="pl-form-check-body">
    Weekly summary
    <span class="pl-form-check-text">The most important project changes, every Monday.</span>
  </span>
</label>
```

## Indeterminate state

The `indeterminate` state can only be set from a script. The typical use is a "select all" checkbox.

```html example column
<label class="pl-form-check">
  <input class="pl-checkbox" type="checkbox" id="demo-all">
  <strong>All permissions</strong>
</label>
<div class="pl-form-checks" id="demo-perms" style="padding-left: 1.75rem">
  <label class="pl-form-check"><input class="pl-checkbox" type="checkbox" checked> Read</label>
  <label class="pl-form-check"><input class="pl-checkbox" type="checkbox"> Edit</label>
  <label class="pl-form-check"><input class="pl-checkbox" type="checkbox"> Delete</label>
</div>
```

```js example-js
const all = document.querySelector('#demo-all');
const items = [...document.querySelectorAll('#demo-perms .pl-checkbox')];
const sync = () => {
  const checked = items.filter((item) => item.checked).length;
  all.checked = checked === items.length;
  all.indeterminate = checked > 0 && checked < items.length;
};
all.addEventListener('change', () => items.forEach((item) => (item.checked = all.checked)));
items.forEach((item) => item.addEventListener('change', sync));
sync();
```

## Sizes

`.pl-form-small` and `.pl-form-large` on the control.

```html example row
<label class="pl-form-check"><input class="pl-checkbox pl-form-small" type="checkbox" checked> Small</label>
<label class="pl-form-check"><input class="pl-checkbox" type="checkbox" checked> Default</label>
<label class="pl-form-check"><input class="pl-checkbox pl-form-large" type="checkbox" checked> Large</label>
<label class="pl-form-check"><input class="pl-radio pl-form-small" type="radio" name="demo-rs" checked> Small</label>
<label class="pl-form-check"><input class="pl-radio" type="radio" name="demo-rm" checked> Default</label>
<label class="pl-form-check"><input class="pl-radio pl-form-large" type="radio" name="demo-rl" checked> Large</label>
```

## Tones

The `.pl-form-{tone}` classes change the color of the checked state.

```html example row
<input class="pl-checkbox pl-form-primary" type="checkbox" checked aria-label="Primary">
<input class="pl-checkbox pl-form-secondary" type="checkbox" checked aria-label="Secondary">
<input class="pl-checkbox pl-form-success" type="checkbox" checked aria-label="Success">
<input class="pl-checkbox pl-form-warning" type="checkbox" checked aria-label="Warning">
<input class="pl-checkbox pl-form-danger" type="checkbox" checked aria-label="Danger">
<input class="pl-checkbox pl-form-info" type="checkbox" checked aria-label="Info">
<input class="pl-radio pl-form-success" type="radio" name="demo-tone-a" checked aria-label="Success">
<input class="pl-radio pl-form-danger" type="radio" name="demo-tone-b" checked aria-label="Danger">
<input class="pl-radio pl-form-info" type="radio" name="demo-tone-c" checked aria-label="Info">
```

## Choice cards

`.pl-form-card` turns a label into a clickable card that lights up when checked. Inside: `.pl-form-card-body` with `.pl-form-card-title` and `.pl-form-card-text`, plus an optional `.pl-form-card-meta` (e.g. a price).

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-3@m" role="radiogroup" aria-label="Plan">
  <div>
    <label class="pl-form-card">
      <input class="pl-radio" type="radio" name="demo-plan">
      <span class="pl-form-card-body">
        <span class="pl-form-card-title">Starter</span>
        <span class="pl-form-card-text">1 project, 2 people, 5 GB for files.</span>
        <span class="pl-form-card-meta" style="margin: 0.4rem 0 0">$0 / mo</span>
      </span>
    </label>
  </div>
  <div>
    <label class="pl-form-card">
      <input class="pl-radio" type="radio" name="demo-plan" checked>
      <span class="pl-form-card-body">
        <span class="pl-form-card-title">Team <span class="pl-badge pl-badge-primary">Recommended</span></span>
        <span class="pl-form-card-text">Unlimited projects, 15 people, 100 GB.</span>
        <span class="pl-form-card-meta" style="margin: 0.4rem 0 0">$12 / mo</span>
      </span>
    </label>
  </div>
  <div>
    <label class="pl-form-card">
      <input class="pl-radio" type="radio" name="demo-plan">
      <span class="pl-form-card-body">
        <span class="pl-form-card-title">Business</span>
        <span class="pl-form-card-text">SSO, audit log, 24/7 support.</span>
        <span class="pl-form-card-meta" style="margin: 0.4rem 0 0">$49 / mo</span>
      </span>
    </label>
  </div>
</div>
```

## Cards: variants

`.pl-form-card-flip` moves the control to the right, and `.pl-form-card-plain` hides it visually (the card itself shows the checked state). Cards work with checkboxes too.

```html example column narrow
<label class="pl-width-1-1 pl-form-card pl-form-card-flip">
  <input class="pl-checkbox" type="checkbox" checked>
  <span class="pl-form-card-body">
    <span class="pl-form-card-title"><span data-pl-icon="shield-check"></span> Shipping insurance</span>
    <span class="pl-form-card-text">Coverage up to $1,000 for $0.99.</span>
  </span>
</label>
<label class="pl-width-1-1 pl-form-card pl-form-card-flip">
  <input class="pl-checkbox" type="checkbox">
  <span class="pl-form-card-body">
    <span class="pl-form-card-title"><span data-pl-icon="gift"></span> Gift wrap</span>
    <span class="pl-form-card-text">Paper, ribbon and a card with your message.</span>
  </span>
</label>
<div class="pl-width-1-1 pl-flex" style="gap: 0.6rem" role="radiogroup" aria-label="Theme">
  <label class="pl-form-card pl-form-card-plain">
    <input class="pl-radio" type="radio" name="demo-theme" checked>
    <span class="pl-form-card-title"><span data-pl-icon="sun"></span> Light</span>
  </label>
  <label class="pl-form-card pl-form-card-plain">
    <input class="pl-radio" type="radio" name="demo-theme">
    <span class="pl-form-card-title"><span data-pl-icon="moon"></span> Dark</span>
  </label>
  <label class="pl-form-card pl-form-card-plain">
    <input class="pl-radio" type="radio" name="demo-theme">
    <span class="pl-form-card-title"><span data-pl-icon="monitor"></span> System</span>
  </label>
</div>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-checkbox` | Checkbox (`<input type="checkbox">`). Supports `:indeterminate`. |
| `.pl-radio` | Radio button (`<input type="radio">`). |
| `.pl-form-check` | Label with a control and text. `.pl-form-check-reverse` puts the control on the right. |
| `.pl-form-check-body` `.pl-form-check-text` | Title with a description underneath. |
| `.pl-form-checks` | Group in a column; `.pl-form-checks-inline` puts it in a row. |
| `.pl-form-small` `.pl-form-large` | Control sizes. |
| `.pl-form-primary` … `.pl-form-info` | Tone of the checked state. |
| `.pl-form-card` | Choice card; `-flip` (control on the right), `-plain` (control hidden). |
| `.pl-form-card-body` `-title` `-text` `-meta` | Card parts. |

### CSS variables

| Variable | Description |
| --- | --- |
| `--pl-check-size` | Control size (default `1.125rem`). |
| `--pl-form-accent` | Color of the checked state. |
