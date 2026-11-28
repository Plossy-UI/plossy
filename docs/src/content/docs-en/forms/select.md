---
title: Select
description: A native select with a custom arrow, styled like the other fields. Accessible, fast, and fully usable from the keyboard and on mobile devices.
---

## Basic usage

Add `.pl-select` to a `<select>` element. The option list stays native, so on phones it opens the system picker.

```html example narrow
<div class="pl-form-field">
  <label class="pl-form-label" for="demo-country">Shipping country</label>
  <select class="pl-select" id="demo-country">
    <option>United States</option>
    <option>Canada</option>
    <option>United Kingdom</option>
    <option>Ireland</option>
    <option>Australia</option>
  </select>
</div>
```

## Placeholder

An empty option (`value=""`) with the `disabled selected` attributes works as a placeholder; while it's selected, the text has a muted color.

```html example narrow
<select class="pl-select" aria-label="Request category" required>
  <option value="" disabled selected>Choose a category…</option>
  <option value="billing">Payments and invoices</option>
  <option value="tech">Technical issue</option>
  <option value="account">Account and sign-in</option>
  <option value="other">Something else</option>
</select>
```

## Option groups

`<optgroup>` keeps long lists tidy.

```html example narrow
<select class="pl-select" aria-label="Time zone">
  <optgroup label="Europe">
    <option>Warsaw (UTC+1)</option>
    <option>London (UTC+0)</option>
    <option>Helsinki (UTC+2)</option>
  </optgroup>
  <optgroup label="Americas">
    <option>New York (UTC−5)</option>
    <option>San Francisco (UTC−8)</option>
  </optgroup>
  <optgroup label="Asia">
    <option>Tokyo (UTC+9)</option>
    <option>Singapore (UTC+8)</option>
  </optgroup>
</select>
```

## Sizes

`.pl-form-small` and `.pl-form-large`, same as for text fields.

```html example column narrow
<select class="pl-select pl-form-small" aria-label="Small">
  <option>Sort: newest</option>
  <option>Sort: lowest price</option>
</select>
<select class="pl-select" aria-label="Default">
  <option>Sort: newest</option>
  <option>Sort: lowest price</option>
</select>
<select class="pl-select pl-form-large" aria-label="Large">
  <option>Sort: newest</option>
  <option>Sort: lowest price</option>
</select>
```

## States

```html example column narrow
<select class="pl-select" disabled aria-label="Disabled">
  <option>No available dates</option>
</select>
<div class="pl-width-1-1">
  <select class="pl-select pl-form-danger" aria-label="Error" aria-invalid="true">
    <option value="" selected disabled>Choose a payment method…</option>
    <option>PayPal</option>
    <option>Card</option>
  </select>
  <p class="pl-form-help pl-form-help-danger">Choose a payment method to continue.</p>
</div>
<select class="pl-select pl-form-success" aria-label="Valid">
  <option>Bank transfer</option>
</select>
```

## Width and borderless field

A select accepts the `.pl-form-width-*` classes. The `.pl-form-blank` variant works well in toolbars and filters.

```html example row
<select class="pl-select pl-form-width-small" aria-label="Language">
  <option>Polski</option>
  <option>English</option>
  <option>Deutsch</option>
</select>
<select class="pl-select pl-form-width-xsmall" aria-label="Items per page">
  <option>10</option>
  <option>25</option>
  <option>50</option>
</select>
<select class="pl-select pl-form-blank pl-form-width-medium" aria-label="Period">
  <option>Last 7 days</option>
  <option>Last 30 days</option>
  <option>This year</option>
</select>
```

## With an icon

You can put a select in `.pl-form-icon`, just like a text field.

```html example narrow
<div class="pl-form-icon">
  <span data-pl-icon="globe"></span>
  <select class="pl-select" aria-label="Region">
    <option>Central Europe</option>
    <option>Western Europe</option>
    <option>Scandinavia</option>
  </select>
</div>
```

## Multiple selection

With the `multiple` (or `size`) attribute, a select becomes a scrollable list.

```html example narrow
<div class="pl-form-field">
  <label class="pl-form-label" for="demo-tags">Areas of interest</label>
  <select class="pl-select" id="demo-tags" multiple size="5">
    <option selected>Interface design</option>
    <option>Frontend</option>
    <option selected>Accessibility</option>
    <option>User research</option>
    <option>Analytics</option>
    <option>Content marketing</option>
  </select>
  <p class="pl-form-help">Hold Ctrl (⌘ on a Mac) to select several items.</p>
</div>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-select` | Select list (`<select>`). |
| `.pl-form-small` `.pl-form-large` | Sizes. |
| `.pl-form-danger` `.pl-form-success` | Validation states. |
| `.pl-form-blank` | No border or background. |
| `.pl-form-width-xsmall` … `-large` | Fixed widths. |

### CSS variables

| Variable | Description |
| --- | --- |
| `--pl-select-chevron` | Arrow color. |
| `--pl-form-h` `--pl-form-px` `--pl-form-radius` | Height, inner horizontal padding and corner radius. |
