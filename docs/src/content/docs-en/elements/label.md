---
title: Label
description: A small status label — technical, in uppercase. Marks an order status, a version, a category or something new.
---

## Basic usage

Add the `.pl-label` class to a `<span>` element. The default label is neutral.

```html example row
<span class="pl-label">Draft</span>
<span class="pl-label">v2.4.0</span>
<span class="pl-label">Archive</span>
```

## Tones

The `.pl-label-{tone}` classes add color. The default style is "soft" — a tinted background with readable text.

```html example row
<span class="pl-label pl-label-primary">New</span>
<span class="pl-label pl-label-secondary">Beta version</span>
<span class="pl-label pl-label-success">Paid</span>
<span class="pl-label pl-label-warning">Pending</span>
<span class="pl-label pl-label-danger">Rejected</span>
<span class="pl-label pl-label-info">Shipped</span>
```

## Styles

`.pl-label-solid` fills the label with solid color, `.pl-label-outline` leaves just the border.

```html example column
<div class="pl-flex pl-flex-wrap" style="gap: 0.75rem">
  <span class="pl-label pl-label-solid">Draft</span>
  <span class="pl-label pl-label-solid pl-label-primary">New</span>
  <span class="pl-label pl-label-solid pl-label-secondary">Beta</span>
  <span class="pl-label pl-label-solid pl-label-success">Paid</span>
  <span class="pl-label pl-label-solid pl-label-warning">Pending</span>
  <span class="pl-label pl-label-solid pl-label-danger">Rejected</span>
  <span class="pl-label pl-label-solid pl-label-info">Shipped</span>
</div>
<div class="pl-flex pl-flex-wrap" style="gap: 0.75rem">
  <span class="pl-label pl-label-outline">Draft</span>
  <span class="pl-label pl-label-outline pl-label-primary">New</span>
  <span class="pl-label pl-label-outline pl-label-secondary">Beta</span>
  <span class="pl-label pl-label-outline pl-label-success">Paid</span>
  <span class="pl-label pl-label-outline pl-label-warning">Pending</span>
  <span class="pl-label pl-label-outline pl-label-danger">Rejected</span>
  <span class="pl-label pl-label-outline pl-label-info">Shipped</span>
</div>
```

## Spark

`.pl-label-spark` is a lime highlight — use it sparingly, e.g. for new things.

```html example row
<span class="pl-label pl-label-spark">New</span>
<span class="pl-label pl-label-spark pl-label-pill">−20% until Sunday</span>
<span class="pl-label pl-label-spark pl-label-outline">Featured</span>
```

## Status dot

`.pl-label-dot` adds a dot before the text. With `.pl-label-pulse` the dot pulses — great for "live" states.

```html example row
<span class="pl-label pl-label-dot pl-label-success">Online</span>
<span class="pl-label pl-label-dot pl-label-warning">Be right back</span>
<span class="pl-label pl-label-dot">Offline</span>
<span class="pl-label pl-label-dot pl-label-pulse pl-label-danger">Live</span>
<span class="pl-label pl-label-dot pl-label-pulse pl-label-outline pl-label-success">Deploying</span>
<span class="pl-label pl-label-dot pl-label-solid pl-label-primary">Active</span>
```

## With an icon

An icon inside a label matches the text size.

```html example row
<span class="pl-label pl-label-success"><span data-pl-icon="check"></span> Verified</span>
<span class="pl-label pl-label-warning"><span data-pl-icon="clock"></span> 2 days left</span>
<span class="pl-label pl-label-primary"><span data-pl-icon="sparkles"></span> Pro</span>
<span class="pl-label pl-label-outline"><span data-pl-icon="lock"></span> Private</span>
```

## Shape and sizes

`.pl-label-pill` rounds the label into a pill. Sizes: `.pl-label-small` and `.pl-label-large`.

```html example row
<span class="pl-label pl-label-primary pl-label-small">Small</span>
<span class="pl-label pl-label-primary">Default</span>
<span class="pl-label pl-label-primary pl-label-large">Large</span>
<span class="pl-label pl-label-success pl-label-pill pl-label-small">Pill</span>
<span class="pl-label pl-label-success pl-label-pill">Pill</span>
<span class="pl-label pl-label-success pl-label-pill pl-label-large pl-label-dot">Pill</span>
```

## Label as a link

On an `<a>` or `<button>` element, the label reacts to hover and focus.

```html example row
<a class="pl-label" href="#">#design</a>
<a class="pl-label pl-label-primary" href="#">#css</a>
<a class="pl-label pl-label-outline pl-label-info" href="#">#accessibility</a>
<a class="pl-label pl-label-solid pl-label-secondary pl-label-pill" href="#">All topics</a>
```

## In context

Labels feel at home next to headings, in tables and in cards.

```html example
<div class="pl-card" style="max-width: 28rem">
  <div class="pl-card-body">
    <p class="pl-flex pl-flex-middle" style="gap: 0.5rem; margin-bottom: 0.75rem">
      <span class="pl-label pl-label-dot pl-label-success">Published</span>
      <span class="pl-label">v1.8</span>
    </p>
    <h3 class="pl-card-title">Changelog — October <span class="pl-label pl-label-spark pl-label-small">New</span></h3>
    <p class="pl-card-text">A new invoice editor, CSV export and faster client search.</p>
  </div>
</div>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-label` | Base label (neutral, soft). |
| `.pl-label-primary` `-secondary` `-success` `-warning` `-danger` `-info` | Label tone. |
| `.pl-label-spark` | Lime highlight. |
| `.pl-label-solid` | Solid fill in the tone's color. |
| `.pl-label-outline` | Border only, transparent background. |
| `.pl-label-dot` | Status dot before the text. |
| `.pl-label-pulse` | Pulsing dot (together with `.pl-label-dot`). |
| `.pl-label-pill` | Pill shape. |
| `.pl-label-small` `.pl-label-large` | Sizes. |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-label-h` | `1.5rem` | Minimum height. |
| `--pl-label-px` | `0.55rem` | Horizontal padding. |
