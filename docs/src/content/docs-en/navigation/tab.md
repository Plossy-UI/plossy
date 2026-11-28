---
title: Tab
description: Tabs with a line that glides smoothly under the active item. Horizontal and vertical variants, pills and segments — all powered by Switcher.
---

## Basic usage

Add the `.pl-tab` class to a list and mark the active item with `.pl-active` on its `<li>`. The `data-pl-switcher` attribute connects the tabs to panels in a `.pl-switcher` container (the next element by default) and turns on the sliding indicator.

```html example
<ul class="pl-tab" data-pl-switcher>
  <li class="pl-active"><a href="#">Description</a></li>
  <li><a href="#">Specs</a></li>
  <li><a href="#">Reviews</a></li>
  <li class="pl-disabled"><a href="#">Questions</a></li>
</ul>
<div class="pl-switcher pl-margin-top">
  <div class="pl-active">
    <p>The Lund armchair pairs an oak frame with natural linen upholstery. The deep seat and slightly reclined back make it hard to get up from.</p>
  </div>
  <div>
    <p>Width 78 cm, depth 84 cm, height 76 cm. Frame: oiled oak. Fabric: 100% linen, 420 g/m².</p>
  </div>
  <div>
    <p>Average rating 4.8 from 126 reviews. Buyers praise the comfort and build quality.</p>
  </div>
  <div></div>
</div>
```

Without JavaScript (or before it loads), the active tab has its own static line:

```html example
<ul class="pl-tab">
  <li><a href="#">Overview</a></li>
  <li class="pl-active"><a href="#">Activity</a></li>
  <li><a href="#">Settings</a></li>
</ul>
```

## Icons and badges

```html example
<ul class="pl-tab" data-pl-switcher>
  <li class="pl-active"><a href="#"><span data-pl-icon="mail"></span> Inbox <span class="pl-badge pl-badge-primary pl-badge-small">8</span></a></li>
  <li><a href="#"><span data-pl-icon="send"></span> Sent</a></li>
  <li><a href="#"><span data-pl-icon="file-text"></span> Drafts <span class="pl-badge pl-badge-small">2</span></a></li>
</ul>
<div class="pl-switcher pl-margin-top">
  <div class="pl-active"><p>You have 8 unread messages.</p></div>
  <div><p>Last sent: "Quote — November", yesterday at 4:20 PM.</p></div>
  <div><p>Two drafts are waiting to be finished.</p></div>
</div>
```

## Equal widths and alignment

`.pl-tab-fill` stretches the tabs across the full width. `.pl-tab-center` and `.pl-tab-right-align` align them to the center or the right.

```html example
<div>
  <ul class="pl-tab pl-tab-fill" data-pl-switcher>
    <li class="pl-active"><a href="#">Card</a></li>
    <li><a href="#">PayPal</a></li>
    <li><a href="#">Bank transfer</a></li>
  </ul>
  <div class="pl-switcher pl-margin-top">
    <div class="pl-active"><p>Pay with Visa or Mastercard — we'll only charge it when your order ships.</p></div>
    <div><p>You'll be redirected to PayPal to confirm the payment.</p></div>
    <div><p>We'll email you the transfer details after you place your order.</p></div>
  </div>
</div>
<div class="pl-margin-top">
  <ul class="pl-tab pl-tab-center" data-pl-switcher>
    <li class="pl-active"><a href="#">For you</a></li>
    <li><a href="#">Following</a></li>
    <li><a href="#">Trending</a></li>
  </ul>
  <div class="pl-switcher" hidden><div></div><div></div><div></div></div>
</div>
```

## Tabs below the content

`.pl-tab-bottom` moves the line to the top edge — for tabs placed below the panels.

```html example
<div class="pl-switcher pl-margin-bottom" id="demo-tab-bottom">
  <div class="pl-active"><p><strong>Monday.</strong> Sprint planning and backlog review.</p></div>
  <div><p><strong>Wednesday.</strong> Client demo at 2:00 PM.</p></div>
  <div><p><strong>Friday.</strong> Retro and production deploy.</p></div>
</div>
<ul class="pl-tab pl-tab-bottom" data-pl-switcher="connect: #demo-tab-bottom">
  <li class="pl-active"><a href="#">Monday</a></li>
  <li><a href="#">Wednesday</a></li>
  <li><a href="#">Friday</a></li>
</ul>
```

## Vertical tabs

`.pl-tab-left` stacks the tabs in a column with the line on the right (the tabs sit to the left of the content), and `.pl-tab-right` does the opposite. The indicator then slides vertically.

```html example
<div style="display: flex; gap: 1.5rem">
  <ul class="pl-tab pl-tab-left" data-pl-switcher="connect: #demo-tab-left" style="flex: none">
    <li class="pl-active"><a href="#">Profile</a></li>
    <li><a href="#">Security</a></li>
    <li><a href="#">Notifications</a></li>
    <li><a href="#">Billing</a></li>
  </ul>
  <div class="pl-switcher" id="demo-tab-left" style="flex: 1">
    <div class="pl-active"><h4>Profile</h4><p>Your name, photo and a short bio visible to your teammates.</p></div>
    <div><h4>Security</h4><p>Password, two-factor authentication and active sessions.</p></div>
    <div><h4>Notifications</h4><p>Choose what you want to get emails and push notifications about.</p></div>
    <div><h4>Billing</h4><p>Plan, payment method and invoice history.</p></div>
  </div>
</div>
```

```html example
<div style="display: flex; gap: 1.5rem">
  <div class="pl-switcher" id="demo-tab-right" style="flex: 1">
    <div class="pl-active"><h4>Version 3.2</h4><p>A new automation rules editor and report export to CSV.</p></div>
    <div><h4>Version 3.1</h4><p>Dark theme and keyboard shortcuts across the whole app.</p></div>
    <div><h4>Version 3.0</h4><p>A redesigned dashboard and search that's twice as fast.</p></div>
  </div>
  <ul class="pl-tab pl-tab-right" data-pl-switcher="connect: #demo-tab-right" style="flex: none">
    <li class="pl-active"><a href="#">3.2</a></li>
    <li><a href="#">3.1</a></li>
    <li><a href="#">3.0</a></li>
  </ul>
</div>
```

## Pills

In the `.pl-tab-pill` variant the indicator is a tinted background that slides under the active tab.

```html example
<ul class="pl-tab pl-tab-pill" data-pl-switcher>
  <li class="pl-active"><a href="#">All</a></li>
  <li><a href="#">Design</a></li>
  <li><a href="#">Development</a></li>
  <li><a href="#">Marketing</a></li>
</ul>
<div class="pl-switcher pl-margin-top">
  <div class="pl-active"><p>42 courses across all categories.</p></div>
  <div><p>14 courses: typography, design systems, prototyping.</p></div>
  <div><p>19 courses: JavaScript, CSS, accessibility, performance.</p></div>
  <div><p>9 courses: SEO, campaigns, analytics.</p></div>
</div>
```

Pills work vertically too:

```html example
<div style="display: flex; gap: 1.5rem">
  <ul class="pl-tab pl-tab-pill pl-tab-left" data-pl-switcher="connect: #demo-tab-pill-left" style="flex: none">
    <li class="pl-active"><a href="#"><span data-pl-icon="palette"></span> Appearance</a></li>
    <li><a href="#"><span data-pl-icon="globe"></span> Language and region</a></li>
    <li><a href="#"><span data-pl-icon="shield"></span> Privacy</a></li>
  </ul>
  <div class="pl-switcher" id="demo-tab-pill-left" style="flex: 1">
    <div class="pl-active"><p>Pick a light theme, a dark theme or match your system.</p></div>
    <div><p>English (US), time zone America/New_York, date format MM/DD/YYYY.</p></div>
    <div><p>Manage your consents and download a copy of your data.</p></div>
  </div>
</div>
```

## Segments

`.pl-tab-segment` is a compact segmented control: a shared background and a "tile" that slides under the active item. With `.pl-tab-fill` it takes the full width.

```html example
<ul class="pl-tab pl-tab-segment" data-pl-switcher>
  <li class="pl-active"><a href="#"><span data-pl-icon="code"></span> Code</a></li>
  <li><a href="#"><span data-pl-icon="eye"></span> Preview</a></li>
  <li><a href="#"><span data-pl-icon="columns-2"></span> Side by side</a></li>
</ul>
<div class="pl-switcher pl-margin-top">
  <div class="pl-active"><p>You're editing the document source.</p></div>
  <div><p>You see the document the way readers will.</p></div>
  <div><p>Source on the left, live preview on the right.</p></div>
</div>
```

```html example narrow
<div>
  <ul class="pl-tab pl-tab-segment pl-tab-fill" data-pl-switcher>
    <li class="pl-active"><a href="#">Buy</a></li>
    <li><a href="#">Sell</a></li>
    <li><a href="#">Exchange</a></li>
  </ul>
  <div class="pl-switcher pl-margin-top">
    <div class="pl-active"><p>Buy rate: $1.0815</p></div>
    <div><p>Sell rate: $1.0962</p></div>
    <div><p>Commission-free exchange between your own accounts.</p></div>
  </div>
</div>
```

## Sizes

```html example
<ul class="pl-tab pl-tab-small">
  <li class="pl-active"><a href="#">Small</a></li>
  <li><a href="#">Tabs</a></li>
  <li><a href="#">Compact</a></li>
</ul>
<ul class="pl-tab pl-tab-large pl-margin-top">
  <li class="pl-active"><a href="#">Large</a></li>
  <li><a href="#">Tabs</a></li>
  <li><a href="#">Roomy</a></li>
</ul>
```

## API

Tab has no script of its own — switching, keyboard support and ARIA attributes are handled by [Switcher](/docs/interactive/switcher/). It sets the `.pl-switcher-ready` class on the list along with the `--pl-indicator-x`, `--pl-indicator-y`, `--pl-indicator-w` and `--pl-indicator-h` variables, which the tabs use to draw the indicator.

### Classes

| Class | Description |
| --- | --- |
| `.pl-tab` | The list of tabs (`ul > li > a`). |
| `.pl-tab-bottom` | Line on the top edge (tabs below the content). |
| `.pl-tab-left` | Vertical layout, tabs to the left of the content. |
| `.pl-tab-right` | Vertical layout, tabs to the right of the content. |
| `.pl-tab-pill` | Indicator as a tinted background. |
| `.pl-tab-segment` | Segmented control. |
| `.pl-tab-fill` | Equal widths filling all available space. |
| `.pl-tab-center` / `.pl-tab-right-align` | Tab alignment. |
| `.pl-tab-small` / `.pl-tab-large` | Size. |
| `.pl-active` / `.pl-disabled` | Item states (on the `<li>`). |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-tab-px` / `--pl-tab-py` | `0.9rem` / `0.7rem` | Tab padding. |
| `--pl-tab-line` | `2px` | Indicator line thickness. |
| `--pl-tab-color` | `--pl-primary` | Indicator color. |
| `--pl-tab-radius` | `--pl-radius-pill` | Pill / segment corner radius. |
