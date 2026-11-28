---
title: Input groups
description: Join fields with add-ons (text, icons, buttons and selects) inside a shared frame, or put prefixes and suffixes inside the field itself.
---

## Basic usage

`.pl-input-group` glues its children into one element with shared rounded corners. A text add-on is `.pl-input-group-text`.

```html example column narrow
<div class="pl-input-group">
  <span class="pl-input-group-text">@</span>
  <input class="pl-input" type="text" placeholder="username" aria-label="Username">
</div>
<div class="pl-input-group">
  <input class="pl-input" type="text" placeholder="your-company" aria-label="Subdomain">
  <span class="pl-input-group-text">.example.com</span>
</div>
<div class="pl-input-group">
  <span class="pl-input-group-text">https://</span>
  <input class="pl-input" type="text" placeholder="example.com" aria-label="Domain">
  <span class="pl-input-group-text">/blog</span>
</div>
```

## With an icon

An add-on can hold an icon.

```html example column narrow
<div class="pl-input-group">
  <span class="pl-input-group-text"><span data-pl-icon="phone"></span> +1</span>
  <input class="pl-input" type="tel" placeholder="555 010 0800" aria-label="Phone number">
</div>
<div class="pl-input-group">
  <span class="pl-input-group-text"><span data-pl-icon="credit-card"></span></span>
  <input class="pl-input" type="text" inputmode="numeric" placeholder="0000 0000 0000 0000" aria-label="Card number">
  <input class="pl-input pl-input-group-addon pl-form-width-xsmall" type="text" placeholder="MM/YY" aria-label="Expiration date">
</div>
```

## With a button

Buttons in a group match the height and lose their inner rounded corners.

```html example column narrow
<div class="pl-input-group">
  <input class="pl-input" type="email" placeholder="Your email address" aria-label="Email">
  <button class="pl-button pl-button-primary" type="button">Subscribe</button>
</div>
<div class="pl-input-group">
  <input class="pl-input" type="text" value="https://example.com/invite/k3f9" readonly aria-label="Invite link">
  <button class="pl-button" type="button"><span data-pl-icon="copy"></span> Copy</button>
</div>
<div class="pl-input-group">
  <button class="pl-button pl-button-icon" type="button" aria-label="Less"><span data-pl-icon="minus"></span></button>
  <input class="pl-input pl-text-center" type="text" inputmode="numeric" value="2" aria-label="Quantity">
  <button class="pl-button pl-button-icon" type="button" aria-label="More"><span data-pl-icon="plus"></span></button>
</div>
```

## With a select

A select with the `.pl-input-group-addon` class only takes as much room as it needs.

```html example column narrow
<div class="pl-input-group">
  <input class="pl-input" type="text" inputmode="decimal" placeholder="0.00" aria-label="Amount">
  <select class="pl-select pl-input-group-addon" aria-label="Currency">
    <option>USD</option>
    <option>EUR</option>
    <option>GBP</option>
  </select>
</div>
<div class="pl-input-group">
  <select class="pl-select pl-input-group-addon" aria-label="Search in">
    <option>Everywhere</option>
    <option>Projects</option>
    <option>People</option>
  </select>
  <input class="pl-input" type="search" placeholder="What are you looking for?" aria-label="Search term">
  <button class="pl-button pl-button-secondary pl-button-icon" type="button" aria-label="Search"><span data-pl-icon="search"></span></button>
</div>
```

## Sizes

Controls get `.pl-form-small` / `.pl-form-large`, buttons get `.pl-button-small` / `.pl-button-large`, and the group gets `.pl-input-group-small` / `.pl-input-group-large` (which sizes the text add-ons to match).

```html example column narrow
<div class="pl-input-group pl-input-group-small">
  <span class="pl-input-group-text">$</span>
  <input class="pl-input pl-form-small" type="text" placeholder="Small group" aria-label="Amount">
  <button class="pl-button pl-button-small" type="button">OK</button>
</div>
<div class="pl-input-group pl-input-group-large">
  <span class="pl-input-group-text">$</span>
  <input class="pl-input pl-form-large" type="text" placeholder="Large group" aria-label="Amount">
  <button class="pl-button pl-button-primary pl-button-large" type="button">Pay</button>
</div>
```

## Prefix and suffix inside the field

`.pl-form-affix` looks like a single field but holds extra elements: `.pl-form-prefix`, `.pl-form-suffix`, icons and small `.pl-form-action` buttons. Focus inside lights up the whole frame.

```html example column narrow
<div class="pl-form-affix">
  <span class="pl-form-prefix">example.com/</span>
  <input class="pl-input" type="text" value="line-studio" aria-label="Profile address">
</div>
<div class="pl-form-affix">
  <input class="pl-input" type="text" inputmode="decimal" value="249.00" aria-label="Price">
  <span class="pl-form-suffix">USD incl. tax</span>
</div>
<div class="pl-form-affix">
  <span data-pl-icon="search"></span>
  <input class="pl-input" type="text" value="office chair" placeholder="Search products" aria-label="Search">
  <button class="pl-form-clear" type="button" data-pl-form-clear aria-label="Clear"></button>
</div>
<div class="pl-form-affix">
  <span data-pl-icon="key"></span>
  <input class="pl-input" type="password" value="sk_live_8f2k19x0" aria-label="API key">
  <button class="pl-form-action" type="button" data-pl-password-toggle><span data-pl-icon="eye"></span></button>
  <button class="pl-form-action" type="button" aria-label="Copy"><span data-pl-icon="copy"></span></button>
</div>
```

## Sizes and states of a field with add-ons

Put the size and state classes on the `.pl-form-affix` wrapper.

```html example column narrow
<div class="pl-form-affix pl-form-small">
  <span class="pl-form-prefix">#</span>
  <input class="pl-input" type="text" value="20418" aria-label="Order number">
</div>
<div class="pl-form-affix pl-form-large pl-form-danger">
  <input class="pl-input" type="text" value="12" aria-label="Discount" aria-invalid="true">
  <span class="pl-form-suffix">%</span>
</div>
<div class="pl-form-affix">
  <span class="pl-form-prefix">kg</span>
  <input class="pl-input" type="text" value="Disabled field" disabled aria-label="Weight">
</div>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-input-group` | Group of glued elements. |
| `.pl-input-group-text` | Text / icon add-on. |
| `.pl-input-group-addon` | On a `.pl-select` or `.pl-input`: sized to its content instead of stretching. |
| `.pl-input-group-small` `.pl-input-group-large` | Size of the text add-ons. |
| `.pl-form-affix` | Field with elements inside. |
| `.pl-form-prefix` `.pl-form-suffix` | Text before / after the value. |
| `.pl-form-action` | Small icon button inside the field. |
| `.pl-form-clear` | Clear button (with `data-pl-form-clear`). |
