---
title: Subnav
description: Horizontal second-level navigation — filters, views, profile sections. In the "pill" variant it works as a segmented control with a sliding indicator.
---

## Basic usage

Add the `.pl-subnav` class to a list. Mark the active item with `.pl-active` on its `<li>` — an accent-colored underline appears beneath it. On hover, the underline slides in from the left.

```html example
<ul class="pl-subnav">
  <li class="pl-active"><a href="#">All</a></li>
  <li><a href="#">Open</a></li>
  <li><a href="#">Closed</a></li>
  <li><a href="#">Archived</a></li>
  <li class="pl-disabled"><a href="#">Deleted</a></li>
</ul>
```

## With dividers

`.pl-subnav-divider` puts vertical lines between items — nice for footers and metadata.

```html example
<ul class="pl-subnav pl-subnav-divider">
  <li><a href="#">Terms</a></li>
  <li><a href="#">Privacy</a></li>
  <li><a href="#">Cookies</a></li>
  <li><span>© 2026 Lorem</span></li>
</ul>
```

## Pills

`.pl-subnav-pill` turns the subnav into a segmented control. Without JavaScript, the active item simply gets its own background.

```html example
<ul class="pl-subnav pl-subnav-pill">
  <li class="pl-active"><a href="#">Day</a></li>
  <li><a href="#">Week</a></li>
  <li><a href="#">Month</a></li>
  <li><a href="#">Year</a></li>
</ul>
```

### Sliding indicator

Add `data-pl-switcher` and Switcher toggles the panels and exposes the `--pl-indicator-*` variables, which the subnav uses to draw a single pill that springs between items.

```html example
<ul class="pl-subnav pl-subnav-pill" data-pl-switcher="connect: #demo-subnav-panels">
  <li class="pl-active"><a href="#">Monthly</a></li>
  <li><a href="#">Yearly</a></li>
  <li><a href="#">Lifetime</a></li>
</ul>
<div class="pl-switcher pl-margin-top" id="demo-subnav-panels">
  <div class="pl-active">
    <h3 style="margin-bottom: .2em">$12 <small style="color: var(--pl-text-muted)">/ month</small></h3>
    <p>Total flexibility — cancel whenever you like.</p>
  </div>
  <div>
    <h3 style="margin-bottom: .2em">$10 <small style="color: var(--pl-text-muted)">/ month</small></h3>
    <p>Two months free when you pay for a year up front.</p>
  </div>
  <div>
    <h3 style="margin-bottom: .2em">$249 <small style="color: var(--pl-text-muted)">one-time</small></h3>
    <p>One payment, all future updates.</p>
  </div>
</div>
```

### Accent color and shape

`.pl-subnav-primary` fills the indicator with the accent color, and `.pl-subnav-rounded` turns the pill into a rounded rectangle.

```html example column
<div>
  <ul class="pl-subnav pl-subnav-pill pl-subnav-primary" data-pl-switcher>
    <li class="pl-active"><a href="#">List</a></li>
    <li><a href="#">Board</a></li>
    <li><a href="#">Calendar</a></li>
  </ul>
  <div class="pl-switcher" hidden><div></div><div></div><div></div></div>
</div>
<div>
  <ul class="pl-subnav pl-subnav-pill pl-subnav-rounded" data-pl-switcher>
    <li class="pl-active"><a href="#"><span data-pl-icon="layout-list"></span> List</a></li>
    <li><a href="#"><span data-pl-icon="layout-grid"></span> Grid</a></li>
    <li><a href="#"><span data-pl-icon="map"></span> Map</a></li>
  </ul>
  <div class="pl-switcher" hidden><div></div><div></div><div></div></div>
</div>
```

### Full width

`.pl-subnav-fill` stretches the control and gives the items equal widths.

```html example narrow
<div>
  <ul class="pl-subnav pl-subnav-pill pl-subnav-fill" data-pl-switcher>
    <li class="pl-active"><a href="#">Log in</a></li>
    <li><a href="#">Sign up</a></li>
  </ul>
  <div class="pl-switcher pl-margin-top">
    <div class="pl-active"><p>Enter your email and password to get into your account.</p></div>
    <div><p>Create an account in a minute — no credit card needed.</p></div>
  </div>
</div>
```

## Icons and badges

```html example
<ul class="pl-subnav">
  <li class="pl-active"><a href="#"><span data-pl-icon="message-square"></span> Comments <span class="pl-badge pl-badge-small">18</span></a></li>
  <li><a href="#"><span data-pl-icon="history"></span> History</a></li>
  <li><a href="#"><span data-pl-icon="paperclip"></span> Attachments <span class="pl-badge pl-badge-small">3</span></a></li>
</ul>
```

## With a dropdown

A subnav item can open a Drop — for example, to pick a sort order.

```html example
<ul class="pl-subnav">
  <li class="pl-active"><a href="#">Latest</a></li>
  <li><a href="#">Popular</a></li>
  <li>
    <a href="#">Sort <span data-pl-icon="chevron-down"></span></a>
    <div class="pl-drop pl-dropdown" data-pl-drop="mode: click">
      <ul class="pl-dropdown-nav">
        <li class="pl-active"><a href="#">Newest first</a></li>
        <li><a href="#">Oldest first</a></li>
        <li><a href="#">Alphabetical</a></li>
      </ul>
    </div>
  </li>
</ul>
```

## Sizes

```html example column
<ul class="pl-subnav pl-subnav-pill pl-subnav-small">
  <li class="pl-active"><a href="#">1D</a></li>
  <li><a href="#">1W</a></li>
  <li><a href="#">1M</a></li>
  <li><a href="#">1Y</a></li>
</ul>
<ul class="pl-subnav pl-subnav-pill">
  <li class="pl-active"><a href="#">1D</a></li>
  <li><a href="#">1W</a></li>
  <li><a href="#">1M</a></li>
  <li><a href="#">1Y</a></li>
</ul>
<ul class="pl-subnav pl-subnav-pill pl-subnav-large">
  <li class="pl-active"><a href="#">1D</a></li>
  <li><a href="#">1W</a></li>
  <li><a href="#">1M</a></li>
  <li><a href="#">1Y</a></li>
</ul>
```

## API

Subnav has no script of its own. Panel switching and the sliding indicator come from [Switcher](/docs/interactive/switcher/) — it sets the `.pl-switcher-ready` class on the list along with the `--pl-indicator-x`, `--pl-indicator-y`, `--pl-indicator-w` and `--pl-indicator-h` variables.

### Classes

| Class | Description |
| --- | --- |
| `.pl-subnav` | The list of items. |
| `.pl-subnav-divider` | Vertical dividers between items. |
| `.pl-subnav-pill` | Segmented control. |
| `.pl-subnav-primary` | Accent-colored indicator (with `.pl-subnav-pill`). |
| `.pl-subnav-rounded` | Rounded rectangle instead of a pill. |
| `.pl-subnav-fill` | Full width, equal items. |
| `.pl-subnav-small` / `.pl-subnav-large` | Size. |
| `.pl-active` / `.pl-disabled` | Item states (on the `<li>`). |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-subnav-gap` | `1.5rem` | Spacing between items. |
| `--pl-subnav-radius` | `--pl-radius-pill` | Pill corner radius. |
| `--pl-subnav-pad` | `3px` | Inner padding of the segmented control. |
