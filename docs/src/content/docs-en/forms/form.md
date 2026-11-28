---
title: Form
description: Text inputs, textareas and native input types in one consistent style, with a soft focus glow, sizes, states, icons and small JavaScript helpers.
---

## Basic usage

Each control gets its own class: `.pl-input`, `.pl-textarea`, `.pl-select`. Wrap a field with its label and hint in `.pl-form-field`; the label is `.pl-form-label` and the helper text is `.pl-form-help`.

```html example narrow
<form>
  <div class="pl-form-field">
    <label class="pl-form-label" for="demo-name">Full name</label>
    <input class="pl-input" id="demo-name" type="text" placeholder="Anna Smith" autocomplete="name">
  </div>
  <div class="pl-form-field">
    <label class="pl-form-label" for="demo-email">Email address</label>
    <input class="pl-input" id="demo-email" type="email" placeholder="anna@example.com" autocomplete="email">
    <p class="pl-form-help">We'll send your order confirmation here.</p>
  </div>
  <div class="pl-form-field">
    <label class="pl-form-label" for="demo-note">Order notes <span class="pl-form-optional">optional</span></label>
    <textarea class="pl-textarea" id="demo-note" rows="3" placeholder="E.g. a door code or a preferred delivery time"></textarea>
  </div>
  <div class="pl-form-actions">
    <button class="pl-button pl-button-primary" type="submit">Save</button>
    <button class="pl-button pl-button-ghost" type="reset">Clear</button>
  </div>
</form>
```

Other controls have their own pages: [Select](/docs/forms/select/), [Checkbox and radio](/docs/forms/checkbox-radio/), [Switch](/docs/forms/switch/), [Range](/docs/forms/range/), plus [floating labels](/docs/forms/floating-labels/), [input groups](/docs/forms/input-group/), [validation](/docs/forms/validation/) and [layouts](/docs/forms/layout/).

## Sizes

The `.pl-form-small` and `.pl-form-large` classes on a control change its height, corner radius and text size. They match the button sizes.

```html example column narrow
<input class="pl-input pl-form-small" type="text" placeholder="Small" aria-label="Small field">
<input class="pl-input" type="text" placeholder="Default" aria-label="Default field">
<input class="pl-input pl-form-large" type="text" placeholder="Large" aria-label="Large field">
```

## Widths

By default a field takes the full width of its parent. The `.pl-form-width-xsmall`, `-small`, `-medium` and `-large` classes give it a fixed width; you can also use the `.pl-width-*` utilities.

```html example column
<input class="pl-input pl-form-width-xsmall" type="text" placeholder="00000" aria-label="ZIP code">
<input class="pl-input pl-form-width-small" type="text" placeholder="City" aria-label="City">
<input class="pl-input pl-form-width-medium" type="text" placeholder="Street address" aria-label="Street">
<input class="pl-input pl-form-width-large" type="text" placeholder="Company name" aria-label="Company">
```

## States

The `disabled` and `readonly` attributes work natively. The `.pl-form-danger` and `.pl-form-success` classes on a control mark an error or a valid value; there's more on the [Validation](/docs/forms/validation/) page.

```html example column narrow
<input class="pl-input" type="text" value="Disabled field" disabled aria-label="Disabled">
<input class="pl-input" type="text" value="PL-2026-00418 (read-only)" readonly aria-label="Read-only">
<div class="pl-width-1-1">
  <input class="pl-input pl-form-danger" type="email" value="anna@example" aria-label="Invalid email" aria-invalid="true">
  <p class="pl-form-help pl-form-help-danger">The email address is incomplete.</p>
</div>
<div class="pl-width-1-1">
  <input class="pl-input pl-form-success" type="text" value="anna.smith" aria-label="Username">
  <p class="pl-form-help pl-form-help-success">This username is available.</p>
</div>
```

## Borderless field

`.pl-form-blank` hides the border and background until hover or focus. Handy for in-place editing, such as a document title.

```html example column narrow
<input class="pl-input pl-form-blank pl-form-large" type="text" value="Campaign plan — spring 2027" aria-label="Document title">
<textarea class="pl-textarea pl-form-blank" rows="2" aria-label="Description">Click to edit the document description.</textarea>
```

## Icons

Wrap the field in `.pl-form-icon` and put an icon before it. The `.pl-form-icon-flip` class (on the wrapper or on the icon itself) moves it to the right. An icon that's a button or a link is clickable.

```html example column narrow
<div class="pl-form-icon">
  <span data-pl-icon="user"></span>
  <input class="pl-input" type="text" placeholder="Username" aria-label="Username">
</div>
<div class="pl-form-icon pl-form-icon-flip">
  <span data-pl-icon="calendar"></span>
  <input class="pl-input" type="text" placeholder="Due date" aria-label="Due date">
</div>
<div class="pl-form-icon">
  <span data-pl-icon="link"></span>
  <input class="pl-input" type="url" placeholder="https://your-site.com" aria-label="Website address">
  <button class="pl-form-icon-flip" type="button" aria-label="Copy address" data-pl-tooltip="Copy"><span data-pl-icon="copy"></span></button>
</div>
<div class="pl-form-icon">
  <span data-pl-icon="mail"></span>
  <input class="pl-input pl-form-large" type="email" placeholder="Large field with an icon" aria-label="Email">
</div>
```

## Native types

Date, time, number, color and file inputs use the browser's native controls, but look consistent with the rest of the form.

```html example
<div class="pl-form-grid">
  <div class="pl-form-field">
    <label class="pl-form-label" for="demo-date">Pickup date</label>
    <input class="pl-input" id="demo-date" type="date" value="2027-03-14">
  </div>
  <div class="pl-form-field">
    <label class="pl-form-label" for="demo-time">Time</label>
    <input class="pl-input" id="demo-time" type="time" value="09:30">
  </div>
  <div class="pl-form-field">
    <label class="pl-form-label" for="demo-number">Quantity</label>
    <input class="pl-input" id="demo-number" type="number" min="1" max="99" value="2">
  </div>
  <div class="pl-form-field">
    <label class="pl-form-label" for="demo-color">Accent color</label>
    <input class="pl-input" id="demo-color" type="color" value="#5b4be0">
  </div>
  <div class="pl-form-field pl-form-span-full">
    <label class="pl-form-label" for="demo-file">Attachment</label>
    <input class="pl-input" id="demo-file" type="file" accept=".pdf,.jpg,.png">
    <p class="pl-form-help">PDF, JPG or PNG, up to 10 MB.</p>
  </div>
</div>
```

## Auto-growing textarea

The `data-pl-autosize` attribute makes a `<textarea>` grow with its content. The `max-rows` option caps the height, and past that it scrolls.

```html example column narrow
<textarea class="pl-textarea" rows="2" data-pl-autosize placeholder="Keep typing and the field will grow…" aria-label="Message"></textarea>
<textarea class="pl-textarea" rows="2" data-pl-autosize="max-rows: 5" placeholder="Up to 5 rows, then it scrolls" aria-label="Comment"></textarea>
```

## Show / hide password

A button with `data-pl-password-toggle` toggles the visibility of the password in the same wrapper and swaps the `eye` / `eye-off` icon. It also sets `aria-pressed` and a label for screen readers.

```html example narrow
<div class="pl-form-field">
  <label class="pl-form-label" for="demo-password">Password</label>
  <div class="pl-form-icon">
    <span data-pl-icon="lock"></span>
    <input class="pl-input" id="demo-password" type="password" value="very-secret-password" autocomplete="new-password">
    <button class="pl-form-icon-flip" type="button" data-pl-password-toggle><span data-pl-icon="eye"></span></button>
  </div>
  <p class="pl-form-help">At least 12 characters, including a digit.</p>
</div>
```

## Character counter

`data-pl-char-count` adds a live counter. It takes the limit from the `maxlength` attribute or the `max` option. Close to the limit, the counter switches to a warning color. If the `.pl-form-field` already contains a `.pl-form-count` element, it's used instead of creating a new one.

```html example column narrow
<div class="pl-width-1-1 pl-form-field">
  <label class="pl-form-label" for="demo-bio">About me</label>
  <textarea class="pl-textarea" id="demo-bio" rows="3" maxlength="120" data-pl-char-count data-pl-autosize>I design interfaces and I like good coffee.</textarea>
  <div class="pl-form-help pl-form-help-split">
    <span>A short bio shown on your profile.</span>
    <span class="pl-form-count"></span>
  </div>
</div>
<div class="pl-width-1-1 pl-form-field">
  <label class="pl-form-label" for="demo-title">Listing title</label>
  <input class="pl-input" id="demo-title" type="text" value="City bike, mint condition" data-pl-char-count="max: 40; template: {left} left">
</div>
```

## Clearing a field

A `.pl-form-clear` button with `data-pl-form-clear` clears the field in the same wrapper and returns focus to it. It's only visible when the field has content (the field needs a `placeholder`).

```html example narrow
<div class="pl-form-affix">
  <span data-pl-icon="tag"></span>
  <input class="pl-input" type="text" value="SPRING27" placeholder="Discount code" aria-label="Discount code">
  <button class="pl-form-clear" type="button" data-pl-form-clear aria-label="Clear"></button>
</div>
```

## API

### Options

`data-pl-autosize`

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `min-rows` | number | `0` | Minimum number of rows (0 = from the `rows` attribute). |
| `max-rows` | number | `0` | Maximum number of rows; it scrolls past that (0 = no limit). |

`data-pl-password-toggle`

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `target` | string | `''` | Selector of the password field. Defaults to the field in the same wrapper. |
| `icon-show` / `icon-hide` | string | `eye` / `eye-off` | Icon names for both states. |
| `label-show` / `label-hide` | string | `Pokaż hasło` / `Ukryj hasło` | `aria-label` texts ("Show password" / "Hide password"). |

`data-pl-char-count`

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `max` | number | `0` | Character limit. Defaults to the `maxlength` attribute. |
| `target` | string | `''` | Selector of the counter element. |
| `warn` | number | `0.9` | Fraction of the limit at which the counter starts warning. |
| `template` | string | `{count} / {max}` | Text template; `{count}`, `{max}` and `{left}` are available. |

`data-pl-form-clear`

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `target` | string | `''` | Selector of the field to clear. Defaults to the field in the same wrapper. |

### Methods

| Method | Description |
| --- | --- |
| `Plossy.autosize(el).update()` | Recalculates the height (e.g. after a script changes the value). |
| `Plossy.passwordToggle(el).show()` / `hide()` / `toggle()` | Controls password visibility. |
| `Plossy.charCount(el).update()` | Refreshes the counter. |
| `Plossy.formClear(el).clear()` | Clears the field. |

### Events

| Event | Description |
| --- | --- |
| `pl:show` / `pl:hide` | The password was shown / hidden (`password-toggle`). |
| `pl:exceed` / `pl:within` | The character count went over the limit / came back within it (`char-count`). |
| `pl:clear` | The field was cleared (`form-clear`). |

### Classes

| Class | Description |
| --- | --- |
| `.pl-input` `.pl-textarea` `.pl-select` | Text controls. |
| `.pl-form-field` | Wrapper: label + control + hint. |
| `.pl-form-label` | Label. `.pl-form-required` adds an asterisk, `.pl-form-optional` adds a note. |
| `.pl-form-help` | Helper text; `.pl-form-help-danger`, `-success`, `-warning`, `-split`. |
| `.pl-form-small` `.pl-form-large` | Control sizes. |
| `.pl-form-danger` `.pl-form-success` | Control states (the other tones work too: `-primary`, `-warning`, `-info`). |
| `.pl-form-blank` | Borderless field. |
| `.pl-form-width-xsmall` … `-large` | Fixed widths. |
| `.pl-form-icon` | Wrapper for a field with an icon; `.pl-form-icon-flip` puts the icon on the right. |
| `.pl-form-affix` | Field with elements inside (prefix, suffix, buttons). |
| `.pl-form-clear` `.pl-form-action` | Small buttons inside a field. |
| `.pl-form-count` | Character counter. |
| `.pl-form-actions` | Row of form buttons. |
