---
title: Validation
description: Error and success states, messages under fields, native validation in pure CSS, and a JavaScript helper with built-in messages that shakes invalid fields.
---

## States and messages

The `.pl-form-danger` or `.pl-form-success` class on a control changes the color of its border and focus glow. The message under a field is a `.pl-form-help` with a `-danger`, `-success` or `-warning` modifier. For screen readers, add `aria-invalid` and link the message with `aria-describedby`.

```html example column narrow
<div class="pl-width-1-1 pl-form-field">
  <label class="pl-form-label" for="demo-v-email">Email</label>
  <input class="pl-input pl-form-danger" id="demo-v-email" type="email" value="grazyna@example" aria-invalid="true" aria-describedby="demo-v-email-msg">
  <p class="pl-form-help pl-form-help-danger" id="demo-v-email-msg"><span data-pl-icon="circle-alert"></span>Enter a full address, e.g. grazyna@example.com.</p>
</div>
<div class="pl-width-1-1 pl-form-field">
  <label class="pl-form-label" for="demo-v-user">Username</label>
  <input class="pl-input pl-form-success" id="demo-v-user" type="text" value="anna.smith">
  <p class="pl-form-help pl-form-help-success"><span data-pl-icon="circle-check"></span>This username is available.</p>
</div>
<div class="pl-width-1-1 pl-form-field">
  <label class="pl-form-label" for="demo-v-pass">Password</label>
  <input class="pl-input pl-form-warning" id="demo-v-pass" type="password" value="password123">
  <p class="pl-form-help pl-form-help-warning"><span data-pl-icon="triangle-alert"></span>This password is easy to guess.</p>
</div>
```

## Other controls

States work on every control: select, textarea, checkbox, radio, and the `.pl-form-affix` wrapper too.

```html example column narrow
<select class="pl-select pl-form-danger" aria-label="State" aria-invalid="true">
  <option value="" selected disabled>Choose a state…</option>
  <option>California</option>
  <option>New York</option>
</select>
<textarea class="pl-textarea pl-form-danger" rows="2" aria-label="Description" aria-invalid="true">Too short</textarea>
<div class="pl-width-1-1">
  <label class="pl-form-check">
    <input class="pl-checkbox pl-form-danger" type="checkbox" aria-invalid="true">
    I accept the store's terms and conditions
  </label>
  <p class="pl-form-help pl-form-help-danger">You need to agree before placing an order.</p>
</div>
<div class="pl-form-affix pl-form-danger">
  <input class="pl-input" type="text" value="150" aria-label="Discount" aria-invalid="true">
  <span class="pl-form-suffix">%</span>
</div>
```

## Native validation (CSS only)

The `.pl-form-validate` class on a form turns on styles based on the `:user-invalid` / `:user-valid` pseudo-classes, so a field is only judged after the user has interacted with it. A `.pl-form-feedback` message stays hidden until the field in the same `.pl-form-field` is invalid. The browser also shows its own bubbles when you try to submit.

```html example narrow
<form class="pl-form-validate" id="demo-native">
  <div class="pl-form-field">
    <label class="pl-form-label pl-form-required" for="demo-n-email">Email</label>
    <input class="pl-input" id="demo-n-email" type="email" placeholder="grazyna@example.com" required>
    <p class="pl-form-feedback">Enter a valid email address.</p>
  </div>
  <div class="pl-form-field">
    <label class="pl-form-label pl-form-required" for="demo-n-zip">ZIP code</label>
    <input class="pl-input pl-form-width-small" id="demo-n-zip" type="text" placeholder="00000" pattern="[0-9]{5}" required>
    <p class="pl-form-feedback">Enter a 5-digit ZIP code.</p>
  </div>
  <div class="pl-form-actions">
    <button class="pl-button pl-button-primary" type="submit">Check</button>
  </div>
</form>
```

```js example-js
document.querySelector('#demo-native').addEventListener('submit', (event) => {
  event.preventDefault();
  Plossy.notification({ message: 'The form is valid.', status: 'success' });
});
```

## Validation with JavaScript

The `data-pl-form-validate` attribute on a form turns off the browser's bubbles and replaces them with messages under the fields, based on the native attributes (`required`, `type`, `minlength`, `pattern`, `min`, `max`…). The built-in messages follow the page language (see [Localization](/docs/start/jezyki/)); override any of them with the `data-pl-message-*` attributes, as the ZIP code and consent fields below do. A field is checked when you leave it, and the error disappears as soon as it's fixed. When you try to submit, the invalid fields shake and focus moves to the first one.

```html example narrow
<form data-pl-form-validate id="demo-js-form">
  <div class="pl-form-field">
    <label class="pl-form-label pl-form-required" for="demo-j-name">Full name</label>
    <input class="pl-input" id="demo-j-name" type="text" required minlength="3" autocomplete="name">
  </div>
  <div class="pl-form-field">
    <label class="pl-form-label pl-form-required" for="demo-j-email">Email</label>
    <div class="pl-form-icon">
      <span data-pl-icon="mail"></span>
      <input class="pl-input" id="demo-j-email" type="email" required autocomplete="email">
    </div>
  </div>
  <div class="pl-form-field">
    <label class="pl-form-label pl-form-required" for="demo-j-zip">ZIP code</label>
    <input class="pl-input pl-form-width-small" id="demo-j-zip" type="text" required pattern="[0-9]{5}" placeholder="00000" data-pl-message-pattern="Enter a 5-digit ZIP code.">
  </div>
  <div class="pl-form-field">
    <label class="pl-form-label pl-form-required" for="demo-j-topic">Topic</label>
    <select class="pl-select" id="demo-j-topic" required>
      <option value="" selected disabled>Choose a topic…</option>
      <option>Project quote</option>
      <option>Partnership</option>
      <option>Technical support</option>
    </select>
  </div>
  <div class="pl-form-field">
    <label class="pl-form-label" for="demo-j-seats">Team size</label>
    <input class="pl-input pl-form-width-small" id="demo-j-seats" type="number" min="1" max="50" value="5">
  </div>
  <div class="pl-form-field">
    <span class="pl-form-label pl-form-required" id="demo-j-contact">Preferred contact</span>
    <div class="pl-form-checks pl-form-checks-inline" role="radiogroup" aria-labelledby="demo-j-contact">
      <label class="pl-form-check"><input class="pl-radio" type="radio" name="demo-j-contact" value="mail" required> Email</label>
      <label class="pl-form-check"><input class="pl-radio" type="radio" name="demo-j-contact" value="phone"> Phone</label>
    </div>
  </div>
  <div class="pl-form-field">
    <label class="pl-form-check">
      <input class="pl-checkbox" type="checkbox" required data-pl-message-required="We can't reply without your consent.">
      I agree to be contacted about my inquiry
    </label>
  </div>
  <div class="pl-form-actions">
    <button class="pl-button pl-button-primary" type="submit">Send inquiry</button>
    <button class="pl-button pl-button-ghost" type="reset">Clear</button>
  </div>
</form>
```

```js example-js
const form = document.querySelector('#demo-js-form');
form.addEventListener('pl:valid', (event) => {
  event.detail.originalEvent.preventDefault(); // the demo doesn't send anything
  Plossy.notification({ message: 'Thanks! Your inquiry has been sent.', status: 'success' });
});
form.addEventListener('pl:invalid', (event) => {
  Plossy.notification({ message: `Please fix the highlighted fields (${event.detail.fields.length}).`, status: 'danger' });
});
```

## Marking valid fields

The `success: true` option adds `.pl-form-success` to fields that pass validation.

```html example narrow
<form data-pl-form-validate="success: true">
  <div class="pl-form-field">
    <label class="pl-form-label" for="demo-s-login">Username</label>
    <input class="pl-input" id="demo-s-login" type="text" required minlength="4" value="anna">
    <p class="pl-form-help">At least 4 characters. Click into the field and then out of it.</p>
  </div>
  <div class="pl-form-field">
    <label class="pl-form-label" for="demo-s-www">Website</label>
    <input class="pl-input" id="demo-s-www" type="url" value="example.com">
  </div>
  <div class="pl-form-actions">
    <button class="pl-button pl-button-primary" type="submit">Save</button>
  </div>
</form>
```

## Custom rules

Add custom rules with the native `setCustomValidity()`, and the message is shown just like the others. Call `validateField()` after a change.

```html example narrow
<form data-pl-form-validate id="demo-custom">
  <div class="pl-form-field">
    <label class="pl-form-label" for="demo-c-pass">New password</label>
    <input class="pl-input" id="demo-c-pass" type="password" required minlength="8" autocomplete="new-password">
  </div>
  <div class="pl-form-field">
    <label class="pl-form-label" for="demo-c-repeat">Repeat password</label>
    <input class="pl-input" id="demo-c-repeat" type="password" required autocomplete="new-password">
  </div>
  <div class="pl-form-actions">
    <button class="pl-button pl-button-primary" type="submit">Change password</button>
  </div>
</form>
```

```js example-js
const customForm = document.querySelector('#demo-custom');
const pass = customForm.querySelector('#demo-c-pass');
const repeat = customForm.querySelector('#demo-c-repeat');
const check = () => {
  repeat.setCustomValidity(repeat.value && repeat.value !== pass.value ? 'The passwords don\'t match.' : '');
  if (repeat.value) Plossy.formValidate(customForm).validateField(repeat);
};
pass.addEventListener('input', check);
repeat.addEventListener('input', check);
customForm.addEventListener('pl:valid', (event) => event.detail.originalEvent.preventDefault());
```

## Shake

The `.pl-form-shake` class plays a short shake animation. You can use it on its own, e.g. after a failed sign-in.

```html example row
<input class="pl-input pl-form-width-medium" id="demo-shake" type="password" value="wrongpass" aria-label="Password">
<button class="pl-button" type="button" id="demo-shake-btn">Shake</button>
```

```js example-js
document.querySelector('#demo-shake-btn').addEventListener('click', () => {
  const input = document.querySelector('#demo-shake');
  input.classList.remove('pl-form-shake');
  void input.offsetWidth;
  input.classList.add('pl-form-shake', 'pl-form-danger');
});
```

## API

### Options

`data-pl-form-validate`

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `live` | boolean | `true` | Checks a field when you leave it and when its value changes. |
| `success` | boolean | `false` | Marks valid fields with the `.pl-form-success` class. |
| `shake` | boolean | `true` | Shakes invalid fields when you try to submit. |
| `focus` | boolean | `true` | Moves focus to the first invalid field. |

Field attributes:

| Attribute | Description |
| --- | --- |
| `data-pl-message-required` | Custom message for an empty required field. |
| `data-pl-message-type` | …for a wrong format (`email`, `url`, number). |
| `data-pl-message-pattern` | …for a `pattern` mismatch (`title` works instead, too). |
| `data-pl-message-minlength` / `-maxlength` | …for a value that's too short / too long. |
| `data-pl-message-min` / `-max` / `-step` | …for a value out of range or off-step. |
| `data-pl-novalidate` | Skips the field. |

### Methods

| Method | Description |
| --- | --- |
| `validate()` | Checks the whole form; returns `true` when it's valid. |
| `validateField(field)` | Checks a single field (an element or a selector). |
| `reset()` | Removes the markings and messages. |

### Events

| Event | Description |
| --- | --- |
| `pl:valid` | The form is valid and will be submitted. `detail.originalEvent` is the `submit` event (you can cancel it). |
| `pl:invalid` | Submission stopped; `detail.fields` holds the invalid fields. |

### Classes

| Class | Description |
| --- | --- |
| `.pl-form-danger` `.pl-form-success` | Control state (also `.pl-form-warning`, `-info`). |
| `.pl-form-help-danger` `-success` `-warning` | Color of the message under a field. |
| `.pl-form-validate` | On a `<form>`: native validation styles (`:user-invalid`, `:user-valid`). |
| `.pl-form-feedback` | Message shown only when the field is invalid. |
| `.pl-form-shake` | Shake animation. |
| `.pl-form-required` | Asterisk next to a required field's label. |
