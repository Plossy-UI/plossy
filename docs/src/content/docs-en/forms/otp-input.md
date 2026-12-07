---
title: OTP Input
description: A one-time code field made of separate boxes, with auto-advance, pasting the whole code, SMS autofill and a springy animation for every character.
---

## Basic usage

Add `data-pl-otp` to a `.pl-otp` container and put a regular `<input>` inside it; that's the field that goes into the form with the full code. JS creates the boxes; the first one has `autocomplete="one-time-code"`, so phones will suggest the code from an SMS.

```html example center
<div class="pl-otp" data-pl-otp="length: 6">
  <input type="text" name="kod">
</div>
```

Typing a character moves to the next box, <kbd>Backspace</kbd> goes back, and the arrow keys plus <kbd>Home</kbd> / <kbd>End</kbd> move between boxes. A pasted code (e.g. `123 456`) spreads across all the boxes.

## Length and separator

`length` sets the number of characters, and `separator` adds a dash every N boxes.

```html example column center
<div class="pl-otp" data-pl-otp="length: 4" aria-label="PIN code"></div>
<div class="pl-otp" data-pl-otp="length: 6; separator: 3"></div>
<div class="pl-otp" data-pl-otp="length: 8; separator: 4"></div>
```

## Alphanumeric code

By default only digits are accepted. `type: alphanumeric` also accepts ASCII letters. The default `letter-case: upper` makes them uppercase. Use `lower` for lowercase or `preserve` for case-sensitive codes.

```html example center
<div class="pl-otp" data-pl-otp="length: 8; type: alphanumeric; separator: 4" aria-label="Backup code">
  <input type="text" name="kod_zapasowy" value="K7PM">
</div>
```

## Masking

`masked: true` hides the typed characters, which is handy for PIN codes.

```html example center
<div class="pl-otp" data-pl-otp="length: 4; masked: true" aria-label="Card PIN">
  <input type="text" name="pin" value="2741">
</div>
```

## Sizes

```html example column center
<div class="pl-otp pl-otp-small" data-pl-otp="length: 6"></div>
<div class="pl-otp" data-pl-otp="length: 6"></div>
<div class="pl-otp pl-otp-large" data-pl-otp="length: 6"></div>
```

## Variants

`.pl-otp-joined` merges the boxes into one control, and `.pl-otp-line` leaves just the underlines.

```html example column center
<div class="pl-otp pl-otp-joined" data-pl-otp="length: 6; separator: 3"></div>
<div class="pl-otp pl-otp-line" data-pl-otp="length: 6"></div>
```

## Verification: error and success

The `pl:complete` event fires once every box is filled. The `error()` and `success()` methods set the state: an error shakes the boxes, and success runs a wave across them. In this example the correct code is **246810**.

```html example column center
<div class="pl-text-center">
  <p class="pl-form-label" id="demo-otp-label">Enter the code from the text message</p>
  <div class="pl-otp pl-otp-large" id="demo-otp-verify" data-pl-otp="length: 6; separator: 3" aria-labelledby="demo-otp-label"></div>
  <p class="pl-form-help" id="demo-otp-status">We sent the code to the number ending in 482.</p>
</div>
```

```js example-js
const el = document.querySelector('#demo-otp-verify');
const status = document.querySelector('#demo-otp-status');

el.addEventListener('pl:complete', (event) => {
  const otp = event.detail.component;
  status.textContent = 'Checking the code…';
  otp.disable();

  setTimeout(() => {
    otp.disable(false);
    if (event.detail.value === '246810') {
      otp.success();
      status.textContent = 'Code correct, your number is confirmed.';
    } else {
      otp.error({ clear: true });
      status.textContent = 'Wrong code. Try again (hint: 246810).';
    }
  }, 700);
});
```

## Static states and disabled field

You can also add the `.pl-otp-danger` and `.pl-otp-success` classes yourself, e.g. after server-side validation. The `disabled` attribute on the source field disables every box.

```html example column center
<div class="pl-otp pl-otp-danger" data-pl-otp="length: 6"><input type="text" value="135790"></div>
<div class="pl-otp pl-otp-success" data-pl-otp="length: 6"><input type="text" value="246810"></div>
<div class="pl-otp" data-pl-otp="length: 6"><input type="text" value="123" disabled></div>
```

## In a form

The `submit: true` option submits the form as soon as the code is complete. Without its own `<input>`, the component creates a hidden field named after the `name` option.

```html example center
<form class="pl-card pl-card-body" id="demo-otp-form" style="max-width: 24rem">
  <h3 class="pl-card-title">Confirm sign-in</h3>
  <p class="pl-text-muted">Open your authenticator app and type in the six-digit code.</p>
  <div class="pl-otp pl-margin-small-top" data-pl-otp="length: 6; name: totp; submit: true"></div>
  <p class="pl-form-help" id="demo-otp-form-out">The form submits itself once you enter the code.</p>
  <button class="pl-button pl-button-primary pl-margin-small-top" type="submit">Sign in</button>
</form>
```

```js example-js
const form = document.querySelector('#demo-otp-form');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const code = new FormData(form).get('totp');
  document.querySelector('#demo-otp-form-out').textContent = code
    ? `Form submitted with totp=${code}.`
    : 'Enter the code first.';
});
```

## API

### Options

Pass options in the attribute: `data-pl-otp="length: 6; separator: 3"`. A number on its own (`data-pl-otp="4"`) sets the length.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `length` | number | `6` | Number of characters in the code. |
| `type` | string | `'numeric'` | `numeric` = digits only, `alphanumeric` = digits and letters. |
| `letter-case` | string | `'upper'` | `upper`, `lower` or `preserve` for alphanumeric codes. |
| `separator` | number | `0` | Dash every N boxes (`0` = none). |
| `masked` | boolean | `false` | Hides the typed characters. |
| `name` | string | `''` | Name of the hidden field when the container has no `<input>` of its own. |
| `autofocus` | boolean | `false` | Focuses the first empty box after initialization. |
| `submit` | boolean | `false` | Submits the form once the whole code is entered. |
| `label` | string | page language: `'One-time code'` | ARIA label for the group when there's no `aria-label` / `aria-labelledby`. |

### Methods

```js
const otp = Plossy.otp('#kod');
otp.value;          // "246810"
otp.error({ clear: true });
```

| Method | Description |
| --- | --- |
| `value` | Getter / setter for the current code. |
| `complete` | Getter: `true` when every box is filled. |
| `setValue(code)` | Sets the code. |
| `clear(focus)` | Clears the boxes and the state; `clear(true)` also sets focus. |
| `focus()` | Focuses the first empty box. |
| `error({ clear })` | Sets the error state and shakes the boxes. With `clear: true`, clearing a nonempty code triggers `input`, `change` and `pl:change`. |
| `success()` | Success state with a wave animation. |
| `reset()` | Removes the error / success state. |
| `disable(state)` | Disables (`true`) or enables (`false`) the boxes. |

### Events

When the submitted value changes, its input emits bubbling `input` and `change` events before `pl:change`.

| Event | Description |
| --- | --- |
| `pl:change` | Code changed. `detail.value`, `detail.complete`. |
| `pl:complete` | Every box is filled. `detail.value` is the full code. |

### Classes

| Class | Description |
| --- | --- |
| `.pl-otp` | Container. |
| `.pl-otp-box` | A single box (created by JS); `.pl-otp-filled` when filled. |
| `.pl-otp-group` | Group of boxes between separators. |
| `.pl-otp-separator` | Dash between groups. |
| `.pl-otp-small`, `.pl-otp-large` | Sizes. |
| `.pl-otp-joined` | Boxes merged into one control. |
| `.pl-otp-line` | Underlines only. |
| `.pl-otp-danger`, `.pl-otp-success` | Validation states. |
