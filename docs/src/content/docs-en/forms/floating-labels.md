---
title: Floating labels
description: The label sits inside the field like a placeholder, then springs up above the text on focus or once there's a value. Pure CSS, no JavaScript.
---

## Basic usage

Wrap the field in `.pl-form-floating` and put the `<label>` **after** the control. The field needs a `placeholder` attribute (a single space is fine), because that's how the CSS tells whether the field is empty.

```html example column narrow
<div class="pl-form-floating">
  <input class="pl-input" id="demo-fl-email" type="email" placeholder="grazyna@example.com" autocomplete="email">
  <label for="demo-fl-email">Email address</label>
</div>
<div class="pl-form-floating">
  <input class="pl-input" id="demo-fl-pass" type="password" placeholder=" " autocomplete="current-password">
  <label for="demo-fl-pass">Password</label>
</div>
<div class="pl-form-floating">
  <input class="pl-input" id="demo-fl-city" type="text" placeholder=" " value="Boston">
  <label for="demo-fl-city">City</label>
</div>
```

The real placeholder (e.g. a sample value) only shows up on focus, once the label has moved to the top.

## Textarea

```html example narrow
<div class="pl-form-floating">
  <textarea class="pl-textarea" id="demo-fl-msg" placeholder="Briefly describe how we can help" rows="3"></textarea>
  <label for="demo-fl-msg">Message</label>
</div>
```

## Select

With a select, the label is always raised.

```html example narrow
<div class="pl-form-floating">
  <select class="pl-select" id="demo-fl-role">
    <option>Designer</option>
    <option>Developer</option>
    <option>Product manager</option>
    <option>Analyst</option>
  </select>
  <label for="demo-fl-role">Team role</label>
</div>
```

## States

State classes and the `disabled` attribute work just like in regular fields, and the label picks up the state color.

```html example column narrow
<div class="pl-width-1-1">
  <div class="pl-form-floating">
    <input class="pl-input pl-form-danger" id="demo-fl-nip" type="text" placeholder=" " value="123-45" aria-invalid="true">
    <label for="demo-fl-nip">Tax ID</label>
  </div>
  <p class="pl-form-help pl-form-help-danger">The tax ID should have 10 digits.</p>
</div>
<div class="pl-form-floating">
  <input class="pl-input pl-form-success" id="demo-fl-phone" type="tel" placeholder=" " value="+1 555 010 0800">
  <label for="demo-fl-phone">Phone</label>
</div>
<div class="pl-form-floating">
  <input class="pl-input" id="demo-fl-id" type="text" placeholder=" " value="KL-20418" disabled>
  <label for="demo-fl-id">Customer number</label>
</div>
```

## With an icon and in a group

A floating field can be combined with a button in a `.pl-input-group`.

```html example narrow
<div class="pl-input-group">
  <div class="pl-form-floating">
    <input class="pl-input" id="demo-fl-code" type="text" placeholder=" ">
    <label for="demo-fl-code">Discount code</label>
  </div>
  <button class="pl-button pl-button-secondary" type="button">Apply</button>
</div>
```

## Login form

```html example narrow
<form class="pl-card pl-card-body pl-form-stacked">
  <h3 class="pl-card-title">Sign in</h3>
  <div class="pl-form-floating">
    <input class="pl-input" id="demo-fl-login" type="email" placeholder=" " autocomplete="username">
    <label for="demo-fl-login">Email</label>
  </div>
  <div class="pl-form-floating">
    <input class="pl-input" id="demo-fl-login-pass" type="password" placeholder=" " autocomplete="current-password">
    <label for="demo-fl-login-pass">Password</label>
  </div>
  <label class="pl-form-check"><input class="pl-checkbox" type="checkbox" checked> Keep me signed in</label>
  <button class="pl-button pl-button-primary pl-button-large pl-button-block" type="submit">Sign in</button>
</form>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-form-floating` | Wrapper: a control (`.pl-input`, `.pl-textarea`, `.pl-select`) + a `<label>` after it. |

### CSS variables

| Variable | Description |
| --- | --- |
| `--pl-floating-h` | Field height (default `3.5rem`). |
| `--pl-floating-px` | Horizontal padding inside the field. |
