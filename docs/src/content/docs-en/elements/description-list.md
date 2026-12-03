---
title: Description list
description: Term–description lists on a dl element — for specs, order details, metadata and summaries.
---

## Basic usage

Add the `.pl-description-list` class to a `<dl>` element. Terms (`<dt>`) become small uppercase labels, while descriptions (`<dd>`) keep the regular text style.

```html example
<dl class="pl-description-list">
  <dt>Client</dt>
  <dd>"Clay" Ceramics Studio, Portland</dd>
  <dt>Scope of work</dt>
  <dd>Visual identity, an online store and a product photo shoot.</dd>
  <dt>Timeline</dt>
  <dd>March–June 2026</dd>
</dl>
```

## Dividers

`.pl-description-list-divider` separates each pair with a hairline.

```html example
<dl class="pl-description-list pl-description-list-divider">
  <dt>Shipping</dt>
  <dd>Courier, 1–2 business days. Free on orders over $50.</dd>
  <dt>Returns</dt>
  <dd>30 days to return, no questions asked.</dd>
  <dt>Warranty</dt>
  <dd>24 months, repairs at an authorized service center.</dd>
</dl>
```

## Horizontal layout

`.pl-description-list-horizontal` puts terms and descriptions in two columns. On narrow screens (below 640 px), the list goes back to a vertical layout. The `--pl-dl-term-w` variable sets the width of the terms column.

```html example
<dl class="pl-description-list pl-description-list-horizontal">
  <dt>Full name</dt>
  <dd>Grażyna Kowalska</dd>
  <dt>Position</dt>
  <dd>Project manager</dd>
  <dt>Email</dt>
  <dd><a href="#">grazyna@studio.example</a></dd>
  <dt>Office</dt>
  <dd>12 Garden Street, Portland, OR 97205<br>Monday–Friday, 9:00 AM–5:00 PM</dd>
</dl>
```

### Horizontal with dividers

```html example
<dl class="pl-description-list pl-description-list-horizontal pl-description-list-divider">
  <dt>Order number</dt>
  <dd>#48213</dd>
  <dt>Status</dt>
  <dd><span class="pl-chip pl-chip-small pl-chip-success"><span class="pl-chip-dot"></span> Shipped</span></dd>
  <dt>Payment</dt>
  <dd>Card •••• 4421</dd>
  <dt>Shipping address</dt>
  <dd>Grażyna Kowalska, 7 Linden Avenue, Apt 3, Portland, OR 97210</dd>
</dl>
```

## Stripes

`.pl-description-list-striped` highlights every other pair with a subtle background — handy for long spec sheets. It works in both layouts.

```html example
<dl class="pl-description-list pl-description-list-horizontal pl-description-list-striped">
  <dt>Display</dt>
  <dd>14.2″, 3024 × 1964 px, 120 Hz</dd>
  <dt>Processor</dt>
  <dd>10 cores, 16-core graphics</dd>
  <dt>Memory</dt>
  <dd>32 GB RAM, 1 TB storage</dd>
  <dt>Battery</dt>
  <dd>Up to 18 hours</dd>
  <dt>Weight</dt>
  <dd>1.55 kg</dd>
</dl>
```

```html example narrow
<dl class="pl-description-list pl-description-list-striped">
  <dt>Material</dt>
  <dd>100% organic cotton</dd>
  <dt>Care</dt>
  <dd>Machine wash at 30°C, do not tumble dry</dd>
  <dt>Made in</dt>
  <dd>Portugal</dd>
</dl>
```

## Right alignment

`.pl-description-list-justify` (together with `-horizontal`) pushes descriptions to the right edge and aligns the digits — for summaries and receipts. Below, combined with `.pl-description-list-card`.

```html example narrow
<dl class="pl-description-list pl-description-list-horizontal pl-description-list-justify pl-description-list-divider pl-description-list-plain pl-description-list-card">
  <dt>Items (3)</dt>
  <dd>$107.00</dd>
  <dt>Shipping</dt>
  <dd>$4.99</dd>
  <dt>Discount −10%</dt>
  <dd>−$10.70</dd>
  <dt><strong>Total</strong></dt>
  <dd><strong>$101.29</strong></dd>
</dl>
```

## Plain terms

`.pl-description-list-plain` drops the uppercase — terms use the regular text style in a muted color.

```html example
<dl class="pl-description-list pl-description-list-horizontal pl-description-list-plain">
  <dt>Created</dt>
  <dd>November 12, 2026, 2:08 PM</dd>
  <dt>Last modified</dt>
  <dd>today, 9:41 AM — Janusz Nowak</dd>
  <dt>Size</dt>
  <dd>4.2 MB</dd>
</dl>
```

## Sizes

```html example
<div class="pl-grid pl-child-width-1-2@m">
  <div>
    <dl class="pl-description-list pl-description-list-small pl-description-list-horizontal">
      <dt>Version</dt>
      <dd>4.2.1</dd>
      <dt>License</dt>
      <dd>MIT</dd>
      <dt>Size</dt>
      <dd>18 kB (gzip)</dd>
    </dl>
  </div>
  <div>
    <dl class="pl-description-list pl-description-list-large">
      <dt>Revenue this month</dt>
      <dd>$32,100</dd>
      <dt>New customers</dt>
      <dd>312</dd>
    </dl>
  </div>
</div>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-description-list` | Description list on a `<dl>` element. |
| `.pl-description-list-divider` | Lines between pairs. |
| `.pl-description-list-horizontal` | Two-column layout: term \| description (from 640 px). |
| `.pl-description-list-striped` | Background on every other pair. |
| `.pl-description-list-justify` | Right-aligned descriptions (with `-horizontal`). |
| `.pl-description-list-plain` | Terms without uppercase. |
| `.pl-description-list-card` | List on a card. |
| `.pl-description-list-small`, `.pl-description-list-large` | Sizes. |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-dl-gap` | `1.1rem` | Spacing between pairs. |
| `--pl-dl-term-w` | `12rem` | Width of the terms column in the horizontal layout. |
