---
title: Form layouts
description: Stacked forms, horizontal forms with a label column, field grids, fieldset sections with a legend, and a button row, all responsive.
---

## Stacked layout

`.pl-form-stacked` puts even spacing between the form's direct children. The label sits above the control. The `.pl-form-required` class on a label adds an asterisk.

```html example narrow
<form class="pl-form-stacked">
  <div class="pl-form-field">
    <label class="pl-form-label pl-form-required" for="demo-l-name">Project name</label>
    <input class="pl-input" id="demo-l-name" type="text" placeholder="E.g. New store website">
  </div>
  <div class="pl-form-field">
    <label class="pl-form-label" for="demo-l-owner">Owner</label>
    <select class="pl-select" id="demo-l-owner">
      <option>Grażyna Kowalska</option>
      <option>Janusz Nowak</option>
      <option>Grażyna Nowak</option>
    </select>
  </div>
  <div class="pl-form-field">
    <label class="pl-form-label" for="demo-l-desc">Description <span class="pl-form-optional">optional</span></label>
    <textarea class="pl-textarea" id="demo-l-desc" rows="3" placeholder="Goal, scope and key deadlines"></textarea>
  </div>
  <div class="pl-form-actions">
    <button class="pl-button pl-button-primary" type="submit">Create project</button>
    <button class="pl-button pl-button-ghost" type="button">Cancel</button>
  </div>
</form>
```

## Horizontal layout

In `.pl-form-horizontal` the labels form a column on the left and the controls sit on the right (from the `m` breakpoint up; on narrower screens it goes back to stacked). Wrap text or checkboxes that stand in for a control in `.pl-form-controls-text` so they line up with the label. The `--pl-form-label-w` variable sets the label column width.

```html example
<form class="pl-form-horizontal">
  <div class="pl-form-field">
    <label class="pl-form-label" for="demo-h-name">Company name</label>
    <input class="pl-input" id="demo-h-name" type="text" value="Line Studio LLC">
  </div>
  <div class="pl-form-field">
    <label class="pl-form-label" for="demo-h-nip">Tax ID</label>
    <input class="pl-input pl-form-width-medium" id="demo-h-nip" type="text" placeholder="00-0000000">
    <p class="pl-form-help">Needed to issue an invoice.</p>
  </div>
  <div class="pl-form-field">
    <span class="pl-form-label">Email address</span>
    <div class="pl-form-controls-text">hello@linestudio.com <a href="#">Change</a></div>
  </div>
  <div class="pl-form-field">
    <span class="pl-form-label" id="demo-h-invoice">Invoices</span>
    <div class="pl-form-checks" role="group" aria-labelledby="demo-h-invoice">
      <label class="pl-form-check"><input class="pl-checkbox" type="checkbox" checked> Email invoices to me</label>
      <label class="pl-form-check"><input class="pl-checkbox" type="checkbox"> Attach a timesheet</label>
    </div>
  </div>
  <div class="pl-form-field">
    <label class="pl-form-label" for="demo-h-notes">Notes</label>
    <textarea class="pl-textarea" id="demo-h-notes" rows="3"></textarea>
  </div>
  <div class="pl-form-actions">
    <button class="pl-button pl-button-primary" type="submit">Save changes</button>
    <button class="pl-button" type="button">Cancel</button>
  </div>
</form>
```

## Field grid

`.pl-form-grid` lays out fields in two columns (from the `s` breakpoint up). `.pl-form-grid-3`, `-4` and `-6` change the number of columns, and `.pl-form-span-2`, `-3` and `.pl-form-span-full` change how many a field spans.

```html example
<form class="pl-form-grid pl-form-grid-6">
  <div class="pl-form-field pl-form-span-3">
    <label class="pl-form-label" for="demo-g-first">First name</label>
    <input class="pl-input" id="demo-g-first" type="text" autocomplete="given-name">
  </div>
  <div class="pl-form-field pl-form-span-3">
    <label class="pl-form-label" for="demo-g-last">Last name</label>
    <input class="pl-input" id="demo-g-last" type="text" autocomplete="family-name">
  </div>
  <div class="pl-form-field pl-form-span-full">
    <label class="pl-form-label" for="demo-g-street">Street address</label>
    <input class="pl-input" id="demo-g-street" type="text" autocomplete="street-address">
  </div>
  <div class="pl-form-field pl-form-span-2">
    <label class="pl-form-label" for="demo-g-zip">ZIP code</label>
    <input class="pl-input" id="demo-g-zip" type="text" placeholder="00000" autocomplete="postal-code">
  </div>
  <div class="pl-form-field pl-form-span-2">
    <label class="pl-form-label" for="demo-g-city">City</label>
    <input class="pl-input" id="demo-g-city" type="text" autocomplete="address-level2">
  </div>
  <div class="pl-form-field pl-form-span-2">
    <label class="pl-form-label" for="demo-g-country">Country</label>
    <select class="pl-select" id="demo-g-country">
      <option>United States</option>
      <option>Canada</option>
      <option>United Kingdom</option>
    </select>
  </div>
</form>
```

## Fieldset and legend

Group form sections in a `<fieldset class="pl-fieldset">` with a `.pl-legend` heading. A hairline separates consecutive sections. The `disabled` attribute on a fieldset disables every field inside it.

```html example narrow
<form>
  <fieldset class="pl-fieldset">
    <legend class="pl-legend">Contact details <span class="pl-legend-text">We'll only use them for this order.</span></legend>
    <div class="pl-form-field">
      <label class="pl-form-label" for="demo-f-mail">Email</label>
      <input class="pl-input" id="demo-f-mail" type="email" placeholder="grazyna@example.com">
    </div>
    <div class="pl-form-field">
      <label class="pl-form-label" for="demo-f-phone">Phone</label>
      <input class="pl-input" id="demo-f-phone" type="tel" placeholder="555 010 0800">
    </div>
  </fieldset>
  <fieldset class="pl-fieldset">
    <legend class="pl-legend">Delivery</legend>
    <div class="pl-form-checks">
      <label class="pl-form-check"><input class="pl-radio" type="radio" name="demo-f-ship" checked> Courier, 1–2 business days</label>
      <label class="pl-form-check"><input class="pl-radio" type="radio" name="demo-f-ship"> Parcel locker, 2–3 business days</label>
    </div>
  </fieldset>
  <fieldset class="pl-fieldset" disabled>
    <legend class="pl-legend">Invoice <span class="pl-legend-text">Disabled section, available for business accounts.</span></legend>
    <div class="pl-form-field">
      <label class="pl-form-label" for="demo-f-nip">Tax ID</label>
      <input class="pl-input" id="demo-f-nip" type="text">
    </div>
  </fieldset>
  <div class="pl-form-actions">
    <button class="pl-button pl-button-primary" type="submit">Place order and pay</button>
  </div>
</form>
```

## Single-row form

For short forms (filters, newsletter sign-up) the flex utilities are all you need.

```html example
<form class="pl-flex pl-flex-middle pl-flex-wrap" style="gap: 0.6rem">
  <div class="pl-form-icon pl-form-width-medium">
    <span data-pl-icon="search"></span>
    <input class="pl-input" type="search" placeholder="Search orders" aria-label="Search">
  </div>
  <select class="pl-select pl-form-width-small" aria-label="Status">
    <option>All</option>
    <option>Paid</option>
    <option>In transit</option>
  </select>
  <input class="pl-input pl-form-width-small" type="date" aria-label="From date" value="2027-01-01">
  <label class="pl-form-check"><input class="pl-switch" type="checkbox" role="switch"> Urgent only</label>
  <button class="pl-button pl-button-secondary" type="submit">Filter</button>
</form>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-form-field` | Form field: label + control + hint. |
| `.pl-form-stacked` | Stacked layout with even spacing. |
| `.pl-form-horizontal` | Labels in a column next to the controls (from `m` up). |
| `.pl-form-controls-text` | Text in place of a control, aligned with the label. |
| `.pl-form-grid` | Field grid; `.pl-form-grid-3`, `-4`, `-6` set the number of columns. |
| `.pl-form-span-2` `-3` `-full` | How many grid columns a field spans. |
| `.pl-fieldset` `.pl-legend` `.pl-legend-text` | Form section with a heading and description. |
| `.pl-form-actions` | Button row. |
| `.pl-form-required` `.pl-form-optional` | Asterisk / note next to a label. |

### CSS variables

| Variable | Description |
| --- | --- |
| `--pl-form-label-w` | Label column width in the horizontal layout (default `12rem`). |
| `--pl-form-cols` | Number of grid columns. |
