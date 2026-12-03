---
title: List
description: Lists without the browser's default look — with bullets, dividers and stripes — plus list groups, i.e. bordered, interactive rows.
---

## Basic usage

The `.pl-list` class removes bullets and indentation, leaving even spacing between items.

```html example
<ul class="pl-list">
  <li>Free shipping on orders over $50</li>
  <li>30-day returns</li>
  <li>Two-year manufacturer's warranty</li>
</ul>
```

## Bullets

The `.pl-list-disc`, `-circle`, `-square`, `-decimal` and `-hyphen` modifiers bring the bullets back in the shape you choose.

```html example
<div class="pl-grid pl-child-width-1-2 pl-child-width-1-3@m">
  <div>
    <ul class="pl-list pl-list-disc">
      <li>Wheat flour</li>
      <li>Fresh yeast</li>
      <li>Sea salt</li>
    </ul>
  </div>
  <div>
    <ul class="pl-list pl-list-circle">
      <li>Wheat flour</li>
      <li>Fresh yeast</li>
      <li>Sea salt</li>
    </ul>
  </div>
  <div>
    <ul class="pl-list pl-list-square">
      <li>Wheat flour</li>
      <li>Fresh yeast</li>
      <li>Sea salt</li>
    </ul>
  </div>
  <div>
    <ol class="pl-list pl-list-decimal">
      <li>Mix the ingredients</li>
      <li>Let rest for an hour</li>
      <li>Bake for 25 minutes</li>
    </ol>
  </div>
  <div>
    <ul class="pl-list pl-list-hyphen">
      <li>Wheat flour</li>
      <li>Fresh yeast</li>
      <li>Sea salt</li>
    </ul>
  </div>
  <div>
    <ul class="pl-list pl-list-check">
      <li>Wheat flour</li>
      <li>Fresh yeast</li>
      <li>Sea salt</li>
    </ul>
  </div>
</div>
```

## Checkmark list

`.pl-list-check` draws a checkmark in a soft circle — the classic feature list on a pricing page.

```html example narrow
<ul class="pl-list pl-list-check">
  <li>Unlimited projects</li>
  <li>Custom domain and SSL certificate</li>
  <li>Backups every 24 hours</li>
  <li>Chat support on business days</li>
</ul>
```

## Bullet color

`.pl-list-muted` tones the bullets down, `.pl-list-primary` gives them the accent color, `.pl-list-spark` the spark color. Works with every bullet type.

```html example
<div class="pl-grid pl-child-width-1-2 pl-child-width-1-4@m">
  <div>
    <ul class="pl-list pl-list-disc pl-list-muted">
      <li>Muted</li>
      <li>Muted</li>
      <li>Muted</li>
    </ul>
  </div>
  <div>
    <ul class="pl-list pl-list-disc pl-list-primary">
      <li>Accent</li>
      <li>Accent</li>
      <li>Accent</li>
    </ul>
  </div>
  <div>
    <ol class="pl-list pl-list-decimal pl-list-primary">
      <li>Accent</li>
      <li>Accent</li>
      <li>Accent</li>
    </ol>
  </div>
  <div>
    <ul class="pl-list pl-list-check pl-list-primary">
      <li>Accent</li>
      <li>Accent</li>
      <li>Accent</li>
    </ul>
  </div>
</div>
```

## Divider

`.pl-list-divider` separates items with a hairline.

```html example narrow
<ul class="pl-list pl-list-divider">
  <li>Monday – Friday: 8:00 AM–6:00 PM</li>
  <li>Saturday: 9:00 AM–2:00 PM</li>
  <li>Sunday: closed</li>
</ul>
```

## Stripes

`.pl-list-striped` gives every other item a subtle background.

```html example narrow
<ul class="pl-list pl-list-striped">
  <li>Warszawa Centralna — 06:12</li>
  <li>Łódź Fabryczna — 07:31</li>
  <li>Wrocław Główny — 09:48</li>
  <li>Jelenia Góra — 11:55</li>
</ul>
```

## Spacing

`.pl-list-large` increases the spacing, `.pl-list-collapse` removes it completely.

```html example
<div class="pl-grid pl-child-width-1-3@s">
  <div>
    <p class="pl-text-meta">Default</p>
    <ul class="pl-list pl-list-divider">
      <li>Invoices</li>
      <li>Payments</li>
      <li>Reports</li>
    </ul>
  </div>
  <div>
    <p class="pl-text-meta">Large</p>
    <ul class="pl-list pl-list-divider pl-list-large">
      <li>Invoices</li>
      <li>Payments</li>
      <li>Reports</li>
    </ul>
  </div>
  <div>
    <p class="pl-text-meta">Collapse</p>
    <ul class="pl-list pl-list-collapse">
      <li>Invoices</li>
      <li>Payments</li>
      <li>Reports</li>
    </ul>
  </div>
</div>
```

## Nesting

Lists can be nested — each level gets its own modifiers.

```html example narrow
<ul class="pl-list pl-list-disc pl-list-primary">
  <li>Frontend
    <ul class="pl-list pl-list-hyphen pl-list-muted">
      <li>UI components</li>
      <li>Accessibility tests</li>
    </ul>
  </li>
  <li>Backend
    <ul class="pl-list pl-list-hyphen pl-list-muted">
      <li>Orders API</li>
      <li>Payment integration</li>
    </ul>
  </li>
  <li>Deployment</li>
</ul>
```

## List with content

An item can hold any layout, e.g. an avatar with a description.

```html example narrow
<ul class="pl-list pl-list-divider pl-list-large">
  <li class="pl-flex pl-flex-middle" style="gap: 0.75rem">
    <img src="/img/avatar-1.svg" alt="" width="40" height="40" style="border-radius: 50%">
    <div><strong>Grażyna Kowalska</strong><br><small class="pl-text-muted">Product designer</small></div>
  </li>
  <li class="pl-flex pl-flex-middle" style="gap: 0.75rem">
    <img src="/img/avatar-2.svg" alt="" width="40" height="40" style="border-radius: 50%">
    <div><strong>Janusz Kowalski</strong><br><small class="pl-text-muted">Frontend engineer</small></div>
  </li>
  <li class="pl-flex pl-flex-middle" style="gap: 0.75rem">
    <img src="/img/avatar-3.svg" alt="" width="40" height="40" style="border-radius: 50%">
    <div><strong>Grażyna Nowak</strong><br><small class="pl-text-muted">UX researcher</small></div>
  </li>
</ul>
```

## List group

`.pl-list-group` is a bordered list of `.pl-list-group-item` rows on a shared surface.

```html example narrow
<ul class="pl-list-group">
  <li class="pl-list-group-item">Account details</li>
  <li class="pl-list-group-item">Shipping addresses</li>
  <li class="pl-list-group-item">Payment methods</li>
  <li class="pl-list-group-item">Notifications</li>
</ul>
```

### Interactive rows

Rows that are links or buttons react to hover. `.pl-active` marks the current item (with an accent bar sliding in on the left), `.pl-disabled` an unavailable one.

```html example narrow
<div class="pl-list-group">
  <a class="pl-list-group-item pl-active" href="#" aria-current="true"><span data-pl-icon="user"></span> Profile</a>
  <a class="pl-list-group-item" href="#"><span data-pl-icon="credit-card"></span> Payments</a>
  <a class="pl-list-group-item" href="#"><span data-pl-icon="bell"></span> Notifications</a>
  <a class="pl-list-group-item pl-disabled" href="#" aria-disabled="true" tabindex="-1"><span data-pl-icon="users"></span> Team (Pro plan)</a>
</div>
```

### Badges and metadata

A trailing `.pl-badge`, `.pl-label` or `.pl-list-group-meta` element is pushed to the right edge.

```html example narrow
<div class="pl-list-group">
  <a class="pl-list-group-item" href="#"><span data-pl-icon="mail"></span> Inbox <span class="pl-badge pl-badge-primary">12</span></a>
  <a class="pl-list-group-item" href="#"><span data-pl-icon="send"></span> Sent <span class="pl-list-group-meta">248</span></a>
  <a class="pl-list-group-item" href="#"><span data-pl-icon="file-text"></span> Drafts <span class="pl-label pl-label-warning">3 unfinished</span></a>
  <a class="pl-list-group-item" href="#"><span data-pl-icon="trash-2"></span> Trash <span class="pl-list-group-meta">empty</span></a>
</div>
```

### Title and description

Wrap richer content in `.pl-list-group-content` with `.pl-list-group-title` and `.pl-list-group-text`.

```html example narrow
<div class="pl-list-group pl-list-group-large">
  <a class="pl-list-group-item" href="#">
    <span class="pl-icon-box pl-icon-primary" data-pl-icon="rocket"></span>
    <span class="pl-list-group-content">
      <span class="pl-list-group-title">Quick start</span>
      <span class="pl-list-group-text">Installation and your first component in five minutes</span>
    </span>
    <span class="pl-list-group-meta" data-pl-icon="chevron-right"></span>
  </a>
  <a class="pl-list-group-item" href="#">
    <span class="pl-icon-box pl-icon-success" data-pl-icon="palette"></span>
    <span class="pl-list-group-content">
      <span class="pl-list-group-title">Themes</span>
      <span class="pl-list-group-text">Colors, accent and dark mode</span>
    </span>
    <span class="pl-list-group-meta" data-pl-icon="chevron-right"></span>
  </a>
  <a class="pl-list-group-item" href="#">
    <span class="pl-icon-box pl-icon-warning" data-pl-icon="puzzle"></span>
    <span class="pl-list-group-content">
      <span class="pl-list-group-title">Components</span>
      <span class="pl-list-group-text">The full catalog with examples</span>
    </span>
    <span class="pl-list-group-meta" data-pl-icon="chevron-right"></span>
  </a>
</div>
```

### Checkboxes

A row can be a `<label>` with a checkbox — then the whole row is clickable.

```html example narrow
<div class="pl-list-group">
  <label class="pl-list-group-item"><input type="checkbox" checked> Weekly summary</label>
  <label class="pl-list-group-item"><input type="checkbox"> New features and updates</label>
  <label class="pl-list-group-item"><input type="checkbox" checked> Security alerts</label>
</div>
```

### Variants

`.pl-list-group-flush` removes the outer border (e.g. inside a card), `.pl-list-group-numbered` numbers the rows, `.pl-list-group-small` and `-large` change the density.

```html example
<div class="pl-grid pl-child-width-1-2@m">
  <div>
    <div class="pl-card">
      <div class="pl-card-header"><h3 class="pl-card-title">Recent orders</h3></div>
      <ul class="pl-list-group pl-list-group-flush">
        <li class="pl-list-group-item">#10482 — Arko lamp <span class="pl-list-group-meta">$89</span></li>
        <li class="pl-list-group-item">#10481 — Nord chair <span class="pl-list-group-meta">$135</span></li>
        <li class="pl-list-group-item">#10479 — Fala table <span class="pl-list-group-meta">$229</span></li>
      </ul>
    </div>
  </div>
  <div>
    <ol class="pl-list-group pl-list-group-numbered pl-list-group-small">
      <li class="pl-list-group-item">Create an account</li>
      <li class="pl-list-group-item">Confirm your email address</li>
      <li class="pl-list-group-item">Add your first product</li>
      <li class="pl-list-group-item">Publish your store</li>
    </ol>
  </div>
</div>
```

### Horizontal

`.pl-list-group-horizontal` lays the rows side by side from the `s` breakpoint up.

```html example
<div class="pl-list-group pl-list-group-horizontal">
  <a class="pl-list-group-item pl-active" href="#">Day</a>
  <a class="pl-list-group-item" href="#">Week</a>
  <a class="pl-list-group-item" href="#">Month</a>
  <a class="pl-list-group-item" href="#">Year</a>
</div>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-list` | List without bullets or indentation. |
| `.pl-list-disc` `-circle` `-square` `-decimal` `-hyphen` | Bullet type. |
| `.pl-list-check` | Checkmarks in circles. |
| `.pl-list-muted` `.pl-list-primary` `.pl-list-spark` | Bullet color. |
| `.pl-list-divider` | Lines between items. |
| `.pl-list-striped` | Background on every other item. |
| `.pl-list-large` `.pl-list-collapse` | Larger / zero spacing. |
| `.pl-list-group` | Bordered group of rows. |
| `.pl-list-group-item` | Group row (`li`, `a`, `button`, `label`). States: `.pl-active`, `.pl-disabled`. |
| `.pl-list-group-content` `-title` `-text` | Multi-line row content. |
| `.pl-list-group-meta` | Secondary element pushed to the right. |
| `.pl-list-group-flush` | No outer border or background. |
| `.pl-list-group-numbered` | Automatic numbering. |
| `.pl-list-group-horizontal` | Horizontal layout from `s` up. |
| `.pl-list-group-small` `.pl-list-group-large` | Row density. |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-list-gap` | `0.55rem` | Gap between items. |
| `--pl-list-marker` | `var(--pl-text)` | Bullet color. |
| `--pl-list-group-px` / `-py` | `1rem` / `0.75rem` | Row padding. |
| `--pl-list-group-radius` | `var(--pl-radius-md)` | Group corner radius. |
