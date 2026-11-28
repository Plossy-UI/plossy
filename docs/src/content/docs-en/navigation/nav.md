---
title: Nav
description: Vertical navigation for sidebars, menus and tables of contents — with headers, icons, counters and collapsible submenus.
---

## Basic usage

A `.pl-nav` list needs one of the styles: `.pl-nav-default`, `.pl-nav-primary` or `.pl-nav-pill`. Mark the active item with `.pl-active` on its `<li>` — in the default style, an animated bar appears next to it.

```html example narrow
<ul class="pl-nav pl-nav-default">
  <li class="pl-active"><a href="#">Overview</a></li>
  <li><a href="#">Orders</a></li>
  <li><a href="#">Customers</a></li>
  <li><a href="#">Reports</a></li>
  <li class="pl-disabled"><a href="#">Integrations (coming soon)</a></li>
</ul>
```

## Headers and dividers

`.pl-nav-header` groups items under a small label, and `.pl-nav-divider` draws a line. Both go on an `<li>` — and they work inside a `.pl-dropdown-nav` dropdown menu too.

```html example narrow
<ul class="pl-nav pl-nav-default">
  <li class="pl-nav-header">Sales</li>
  <li class="pl-active"><a href="#">Orders</a></li>
  <li><a href="#">Returns</a></li>
  <li><a href="#">Discount codes</a></li>
  <li class="pl-nav-header">Catalog</li>
  <li><a href="#">Products</a></li>
  <li><a href="#">Collections</a></li>
  <li class="pl-nav-divider"></li>
  <li><a href="#">Store settings</a></li>
</ul>
```

## Icons and counters

An icon at the start of a link gets the right size and spacing. A `.pl-badge` or any element with `.pl-nav-meta` at the end of the link is pushed to the right edge.

```html example narrow
<ul class="pl-nav pl-nav-default">
  <li class="pl-active">
    <a href="#"><span data-pl-icon="mail"></span> Inbox <span class="pl-badge pl-badge-primary">12</span></a>
  </li>
  <li>
    <a href="#"><span data-pl-icon="star"></span> Starred <span class="pl-nav-meta">4</span></a>
  </li>
  <li>
    <a href="#"><span data-pl-icon="send"></span> Sent</a>
  </li>
  <li>
    <a href="#"><span data-pl-icon="file-text"></span> Drafts <span class="pl-nav-meta">2</span></a>
  </li>
  <li class="pl-nav-divider"></li>
  <li>
    <a href="#"><span data-pl-icon="trash-2"></span> Trash</a>
  </li>
</ul>
```

## Submenus

A nested `.pl-nav-sub` list creates a second level with a guide line. A parent with `.pl-parent` gets an arrow. Add the `data-pl-nav` attribute and submenus collapse and expand with an animation; the one with `.pl-open` starts open, along with the one that contains the active item.

```html example narrow
<ul class="pl-nav pl-nav-default" data-pl-nav>
  <li><a href="#"><span data-pl-icon="layout-dashboard"></span> Dashboard</a></li>
  <li class="pl-parent">
    <a href="#"><span data-pl-icon="package"></span> Products</a>
    <ul class="pl-nav-sub">
      <li><a href="#">All products</a></li>
      <li class="pl-active"><a href="#">Inventory</a></li>
      <li><a href="#">Categories</a></li>
    </ul>
  </li>
  <li class="pl-parent">
    <a href="#"><span data-pl-icon="chart-bar"></span> Analytics <span class="pl-badge pl-badge-spark">New</span></a>
    <ul class="pl-nav-sub">
      <li><a href="#">Sales</a></li>
      <li><a href="#">Site traffic</a></li>
      <li><a href="#">Conversions</a></li>
    </ul>
  </li>
  <li class="pl-parent">
    <a href="#"><span data-pl-icon="settings"></span> Settings</a>
    <ul class="pl-nav-sub">
      <li><a href="#">General</a></li>
      <li><a href="#">Payments</a></li>
      <li><a href="#">Shipping</a></li>
    </ul>
  </li>
</ul>
```

The `multiple: true` option lets several submenus stay open at once. Without the `data-pl-nav` attribute, submenus are simply always visible.

```html example narrow
<ul class="pl-nav pl-nav-default" data-pl-nav="multiple: true">
  <li class="pl-parent pl-open">
    <a href="#">Getting started</a>
    <ul class="pl-nav-sub">
      <li><a href="#">Installation</a></li>
      <li><a href="#">Project structure</a></li>
    </ul>
  </li>
  <li class="pl-parent pl-open">
    <a href="#">Customizing</a>
    <ul class="pl-nav-sub">
      <li><a href="#">Tokens</a></li>
      <li><a href="#">Dark theme</a></li>
    </ul>
  </li>
</ul>
```

## "Pill" style

`.pl-nav-pill` rounds the items and fills the active one with "ink".

```html example narrow
<ul class="pl-nav pl-nav-pill">
  <li class="pl-active"><a href="#"><span data-pl-icon="home"></span> Home</a></li>
  <li><a href="#"><span data-pl-icon="compass"></span> Explore <span class="pl-nav-meta">128</span></a></li>
  <li><a href="#"><span data-pl-icon="bookmark"></span> Saved</a></li>
  <li><a href="#"><span data-pl-icon="user"></span> Profile</a></li>
</ul>
```

## "Primary" style

`.pl-nav-primary` uses large heading typography — for full-screen menus, offcanvas panels and footers. The active item gets a lime spark in front, and hovering nudges the text slightly.

```html example
<ul class="pl-nav pl-nav-primary">
  <li class="pl-active"><a href="#">Work</a></li>
  <li><a href="#">Studio</a></li>
  <li><a href="#">Journal</a></li>
  <li><a href="#">Contact</a></li>
</ul>
```

## Centering

`.pl-nav-center` centers the items — handy in mobile menus and modals.

```html example
<ul class="pl-nav pl-nav-primary pl-nav-center">
  <li><a href="#">Collection</a></li>
  <li class="pl-active"><a href="#">New in</a></li>
  <li><a href="#">Sale</a></li>
</ul>
```

## Sizes

```html example row
<ul class="pl-nav pl-nav-default pl-nav-small" style="width: 12rem">
  <li class="pl-nav-header">Small</li>
  <li class="pl-active"><a href="#">Profile</a></li>
  <li><a href="#">Security</a></li>
  <li><a href="#">Notifications</a></li>
</ul>
<ul class="pl-nav pl-nav-default" style="width: 13rem">
  <li class="pl-nav-header">Default</li>
  <li class="pl-active"><a href="#">Profile</a></li>
  <li><a href="#">Security</a></li>
  <li><a href="#">Notifications</a></li>
</ul>
<ul class="pl-nav pl-nav-default pl-nav-large" style="width: 14rem">
  <li class="pl-nav-header">Large</li>
  <li class="pl-active"><a href="#">Profile</a></li>
  <li><a href="#">Security</a></li>
  <li><a href="#">Notifications</a></li>
</ul>
```

## In a card and in a dropdown

Nav feels right at home in a sidebar card. Headers and dividers look the same in a Drop menu.

```html example row
<div class="pl-card" style="width: 16rem">
  <div class="pl-card-body">
    <ul class="pl-nav pl-nav-default">
      <li class="pl-nav-header">Account</li>
      <li class="pl-active"><a href="#"><span data-pl-icon="user"></span> Personal details</a></li>
      <li><a href="#"><span data-pl-icon="credit-card"></span> Payments</a></li>
      <li><a href="#"><span data-pl-icon="bell"></span> Notifications</a></li>
      <li class="pl-nav-divider"></li>
      <li><a href="#"><span data-pl-icon="log-out"></span> Log out</a></li>
    </ul>
  </div>
</div>
<div>
  <button class="pl-button" type="button">Account menu</button>
  <div class="pl-drop pl-dropdown" data-pl-drop="mode: click; pos: bottom-start">
    <ul class="pl-dropdown-nav">
      <li class="pl-nav-header">Account</li>
      <li><a href="#">Personal details</a></li>
      <li><a href="#">Payments</a></li>
      <li class="pl-nav-divider"></li>
      <li><a href="#">Log out</a></li>
    </ul>
  </div>
</div>
```

## API

### Options

Pass options in the attribute: `data-pl-nav="multiple: true"`.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `multiple` | boolean | `false` | Lets several submenus be open at once. |
| `collapsible` | boolean | `true` | Lets an open submenu be closed with a click. |
| `duration` | number | `280` | Animation duration in milliseconds. |

### Methods

Get the instance with `Plossy.nav(element)`.

| Method | Description |
| --- | --- |
| `toggle(item)` | Toggles a submenu (index of a `.pl-parent` item, or the element). |
| `show(item)` | Expands a submenu. |
| `hide(item)` | Collapses a submenu. |

### Events

| Event | Description |
| --- | --- |
| `pl:beforeshow` | Before expanding. Can be canceled with `preventDefault()`. |
| `pl:show` / `pl:shown` | Start and end of the expand animation. |
| `pl:beforehide` | Before collapsing. Can be canceled. |
| `pl:hide` / `pl:hidden` | Start and end of the collapse animation. |

### Classes

| Class | Description |
| --- | --- |
| `.pl-nav` | The navigation list. |
| `.pl-nav-default` | Default style with a bar next to the active item. |
| `.pl-nav-pill` | Rounded items, active one filled. |
| `.pl-nav-primary` | Large heading typography. |
| `.pl-nav-header` | Group label (on an `<li>`). |
| `.pl-nav-divider` | Dividing line (on an `<li>`). |
| `.pl-nav-sub` | Second-level list. |
| `.pl-parent` | Item with a submenu; `.pl-open` marks it as expanded. |
| `.pl-nav-meta` | Small detail pushed to the right (e.g. a counter). |
| `.pl-nav-center` | Centers the items. |
| `.pl-nav-small` / `.pl-nav-large` | Size. |
| `.pl-active` / `.pl-disabled` | Item states (on the `<li>`). |
