---
title: Password Strength
description: A segmented password strength meter with a word label and a list of requirements that tick off live as you type.
---

## Basic usage

Wrap a password field in an element with `data-pl-strength`. The component adds a four-segment meter and a label under the field: **Słabe** (weak), **Średnie** (fair), **Dobre** (good) or **Silne** (strong). The color goes from red through amber to green.

```html example narrow
<div class="pl-form-field">
  <label class="pl-form-label" for="demo-strength-basic">New password</label>
  <div data-pl-strength>
    <input class="pl-input" type="password" id="demo-strength-basic" placeholder="Enter a password" autocomplete="new-password">
  </div>
</div>
```

## Requirements list

`rules: true` adds a list of four rules: length, lowercase and uppercase letters, a digit, and a special character. Each rule that's met gets an animated checkmark.

```html example narrow
<div class="pl-form-field">
  <label class="pl-form-label" for="demo-strength-rules">Account password</label>
  <div data-pl-strength="rules: true">
    <input class="pl-input" type="text" id="demo-strength-rules" value="Greenly7" autocomplete="off">
  </div>
</div>
```

## Minimum length

`min-length` changes the length threshold (8 by default). A password shorter than the threshold is always "weak"; long passphrases get a bonus point even without special characters.

```html example narrow
<div class="pl-form-field">
  <label class="pl-form-label" for="demo-strength-min">Admin password</label>
  <div data-pl-strength="min-length: 12; rules: true">
    <input class="pl-input" type="text" id="demo-strength-min" value="Coffee-at-7am" autocomplete="off">
  </div>
  <span class="pl-form-help">Admin accounts need at least 12 characters.</span>
</div>
```

## Strength levels

The rating (`score`) is a number from 0 to 4, also written to the `data-score` attribute, so you can hang your own styles on it.

```html example
<div class="pl-grid pl-child-width-1-2@s">
  <div><div data-pl-strength><input class="pl-input" type="text" value="cat" aria-label="Weak password"></div></div>
  <div><div data-pl-strength><input class="pl-input" type="text" value="anchors2" aria-label="Fair password"></div></div>
  <div><div data-pl-strength><input class="pl-input" type="text" value="Anchors22" aria-label="Good password"></div></div>
  <div><div data-pl-strength><input class="pl-input" type="text" value="Anchors#22!" aria-label="Strong password"></div></div>
</div>
```

## Variants

`.pl-strength-stacked` moves the label under the meter, `.pl-strength-large` makes the segments thicker, and `.pl-strength-rules-columns` lays the rules out in columns. `label: false` hides the label.

```html example
<div class="pl-grid pl-child-width-1-2@m">
  <div>
    <div class="pl-strength-stacked pl-strength-large" data-pl-strength>
      <input class="pl-input" type="text" value="Autumn2026" aria-label="Password">
    </div>
  </div>
  <div>
    <div data-pl-strength="label: false">
      <input class="pl-input" type="text" value="gull!Miami" aria-label="Password">
    </div>
  </div>
</div>
<div class="pl-margin-top" data-pl-strength>
  <input class="pl-input" type="text" value="Bike-3-speeds" aria-label="Password">
  <div class="pl-strength-bar">
    <div class="pl-strength-meter"></div>
    <span class="pl-strength-label"></span>
  </div>
  <ul class="pl-strength-rules pl-strength-rules-columns"></ul>
</div>
```

As the last example shows, you can place the `.pl-strength-bar`, `.pl-strength-meter`, `.pl-strength-label` and `.pl-strength-rules` elements yourself, and the component will use them instead of creating its own.

## Custom rules and labels

The requirements list can have your own wording: `.pl-strength-rule` items with a `data-rule` attribute (`length`, `case`, `digit`, `symbol`). Change the level labels with the `labels` option.

```html example narrow
<div class="pl-form-field">
  <label class="pl-form-label" for="demo-strength-custom">Vault password</label>
  <div data-pl-strength="min-length: 10; labels: Flimsy, Passable, Solid, Armored">
    <input class="pl-input" type="text" id="demo-strength-custom" value="Sesame!!" autocomplete="off">
    <ul class="pl-strength-rules">
      <li class="pl-strength-rule" data-rule="length">Ten characters or more</li>
      <li class="pl-strength-rule" data-rule="symbol">At least one symbol</li>
      <li class="pl-strength-rule" data-rule="digit">A digit, just to be safe</li>
    </ul>
  </div>
</div>
```

## Change event

`pl:change` carries the score and the state of the rules, which makes it easy to keep a button disabled until the password is good enough.

```html example narrow
<form id="demo-strength-form">
  <div class="pl-form-field">
    <label class="pl-form-label" for="demo-strength-event">Set a password</label>
    <div data-pl-strength="rules: true">
      <input class="pl-input" type="password" id="demo-strength-event" placeholder="At least “Dobre” (good)" autocomplete="new-password">
    </div>
  </div>
  <button class="pl-button pl-button-primary pl-margin-top" type="submit" disabled>Save password</button>
</form>
```

```js example-js
const form = document.querySelector('#demo-strength-form');
const button = form.querySelector('button');

form.addEventListener('pl:change', (event) => {
  button.disabled = event.detail.score < 3;
});
form.addEventListener('submit', (event) => {
  event.preventDefault();
  Plossy.notification?.({ message: 'Password saved.', status: 'success' });
});
```

## API

### Options

Pass options in the attribute: `data-pl-strength="min-length: 10; rules: true"`.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `min-length` | number | `8` | Minimum password length. |
| `rules` | boolean | `false` | Creates a requirements list that ticks off live. |
| `label` | boolean | `true` | Shows the word label. |
| `labels` | string / array | `Słabe, Średnie, Dobre, Silne` | Labels for the four levels, comma-separated ("Weak, Fair, Good, Strong"). |
| `empty-label` | string | `''` | Label for an empty field. |
| `input` | string | `''` | Selector of the password field, if it lives outside the component. |

### Methods

| Method | Description |
| --- | --- |
| `check(password)` | Returns `{ score, rules }` for the given text (without changing the view). |
| `update()` | Recalculates the score from the field's current value. |
| `score` | Property: the current score, 0–4. |
| `rules` | Property: the state of the rules, `{ length, case, digit, symbol }`. |

### Events

| Event | Description |
| --- | --- |
| `pl:change` | After every change to the field. `detail.score` (0–4), `detail.label`, `detail.rules`, `detail.value`, `detail.changed` (whether the score changed). |

### Classes

| Class | Description |
| --- | --- |
| `.pl-strength` | Container (added automatically); `data-score="0…4"` attribute. |
| `.pl-strength-bar` | Row with the meter and the label. |
| `.pl-strength-meter` | The meter; `.pl-strength-segment` segments, filled ones have `.pl-active`. |
| `.pl-strength-label` | Word label. |
| `.pl-strength-rules` | Requirements list; `.pl-strength-rules-columns` puts it in columns. |
| `.pl-strength-rule` | A requirement (`data-rule`); met ones have `.pl-active`. |
| `.pl-strength-stacked` | Label under the meter. |
| `.pl-strength-large` | Thicker segments. |
