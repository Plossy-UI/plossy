---
title: Iconnav
description: Navigation made of icons only — toolbars, inline content actions and app side menus.
---

## Basic usage

Add the `.pl-iconnav` class to a `<ul>` list. Each item is a link or a button with an icon. Since icons have no text, every item needs an `aria-label`.

```html example center
<ul class="pl-iconnav">
  <li><a href="#" aria-label="Edit"><span data-pl-icon="pencil"></span></a></li>
  <li><a href="#" aria-label="Copy"><span data-pl-icon="copy"></span></a></li>
  <li><a href="#" aria-label="Share"><span data-pl-icon="share-2"></span></a></li>
  <li><a href="#" aria-label="Delete"><span data-pl-icon="trash-2"></span></a></li>
</ul>
```

## Active item

The `.pl-active` class on an `<li>` highlights the current item with an accent background. `.pl-disabled` disables an item. Add `aria-current="page"` (navigation) or `aria-pressed="true"` (toggle).

```html example center
<ul class="pl-iconnav">
  <li class="pl-active"><a href="#" aria-label="Grid" aria-current="page"><span data-pl-icon="layout-grid"></span></a></li>
  <li><a href="#" aria-label="List"><span data-pl-icon="layout-list"></span></a></li>
  <li><a href="#" aria-label="Table"><span data-pl-icon="table"></span></a></li>
  <li class="pl-disabled"><a href="#" aria-label="Map" aria-disabled="true" tabindex="-1"><span data-pl-icon="map"></span></a></li>
</ul>
```

## Vertical

`.pl-iconnav-vertical` stacks the items in a column — perfect for an app sidebar.

```html example center
<ul class="pl-iconnav pl-iconnav-vertical">
  <li class="pl-active"><a href="#" aria-label="Dashboard" aria-current="page"><span data-pl-icon="home"></span></a></li>
  <li><a href="#" aria-label="Projects"><span data-pl-icon="folder"></span></a></li>
  <li><a href="#" aria-label="Calendar"><span data-pl-icon="calendar"></span></a></li>
  <li><a href="#" aria-label="Team"><span data-pl-icon="users"></span></a></li>
  <li class="pl-iconnav-divider" aria-hidden="true"></li>
  <li><a href="#" aria-label="Settings"><span data-pl-icon="settings"></span></a></li>
</ul>
```

## Toolbar

`.pl-iconnav-bar` wraps the icons in a capsule with a border and shadow. Separate groups with `.pl-iconnav-divider`. Add `.pl-iconnav-pill` to make the capsule and the items fully rounded.

```html example center
<ul class="pl-iconnav pl-iconnav-bar" role="toolbar" aria-label="Formatting">
  <li class="pl-active" role="presentation"><button type="button" aria-label="Bold" aria-pressed="true"><span data-pl-icon="bold"></span></button></li>
  <li role="presentation"><button type="button" aria-label="Italic" aria-pressed="false"><span data-pl-icon="italic"></span></button></li>
  <li role="presentation"><button type="button" aria-label="Underline" aria-pressed="false"><span data-pl-icon="underline"></span></button></li>
  <li class="pl-iconnav-divider" role="separator"></li>
  <li class="pl-active" role="presentation"><button type="button" aria-label="Align left" aria-pressed="true"><span data-pl-icon="align-left"></span></button></li>
  <li role="presentation"><button type="button" aria-label="Align center" aria-pressed="false"><span data-pl-icon="align-center"></span></button></li>
  <li role="presentation"><button type="button" aria-label="Align right" aria-pressed="false"><span data-pl-icon="align-right"></span></button></li>
  <li class="pl-iconnav-divider" role="separator"></li>
  <li role="presentation"><button type="button" aria-label="Insert link"><span data-pl-icon="link"></span></button></li>
  <li role="presentation"><button type="button" aria-label="Insert image"><span data-pl-icon="image"></span></button></li>
</ul>

<ul class="pl-iconnav pl-iconnav-bar pl-iconnav-pill pl-iconnav-solid" aria-label="Theme">
  <li><button type="button" aria-label="Light"><span data-pl-icon="sun"></span></button></li>
  <li class="pl-active"><button type="button" aria-label="Dark" aria-pressed="true"><span data-pl-icon="moon"></span></button></li>
  <li><button type="button" aria-label="System"><span data-pl-icon="monitor"></span></button></li>
</ul>
```

## Active item style

By default the active item gets a soft background. `.pl-iconnav-solid` gives it a full ink fill, and `.pl-iconnav-line` draws a line under the icon (on the side in the vertical variant).

```html example center
<ul class="pl-iconnav pl-iconnav-solid">
  <li><a href="#" aria-label="Dashboard"><span data-pl-icon="home"></span></a></li>
  <li class="pl-active"><a href="#" aria-label="Statistics"><span data-pl-icon="chart-bar"></span></a></li>
  <li><a href="#" aria-label="Wallet"><span data-pl-icon="wallet"></span></a></li>
</ul>

<ul class="pl-iconnav pl-iconnav-line">
  <li><a href="#" aria-label="Dashboard"><span data-pl-icon="home"></span></a></li>
  <li class="pl-active"><a href="#" aria-label="Search"><span data-pl-icon="search"></span></a></li>
  <li><a href="#" aria-label="Favorites"><span data-pl-icon="heart"></span></a></li>
  <li><a href="#" aria-label="Profile"><span data-pl-icon="user"></span></a></li>
</ul>

<ul class="pl-iconnav pl-iconnav-vertical pl-iconnav-line">
  <li class="pl-active"><a href="#" aria-label="Inbox"><span data-pl-icon="mail"></span></a></li>
  <li><a href="#" aria-label="Sent"><span data-pl-icon="send"></span></a></li>
  <li><a href="#" aria-label="Trash"><span data-pl-icon="trash"></span></a></li>
</ul>
```

## With a badge and text

You can put a `.pl-badge` inside an item — a counter or dot sticks to the icon's corner. A short text next to the icon is fine too.

```html example center
<ul class="pl-iconnav pl-iconnav-large">
  <li><a href="#" aria-label="Notifications: 3 new"><span data-pl-icon="bell"></span><span class="pl-badge pl-badge-danger">3</span></a></li>
  <li><a href="#" aria-label="Messages: new"><span data-pl-icon="message-square"></span><span class="pl-badge pl-badge-dot pl-badge-spark"></span></a></li>
  <li><a href="#" aria-label="Cart: 2 items"><span data-pl-icon="shopping-bag"></span><span class="pl-badge">2</span></a></li>
</ul>

<ul class="pl-iconnav">
  <li><a href="#"><span data-pl-icon="thumbs-up"></span> 128</a></li>
  <li><a href="#"><span data-pl-icon="message-circle"></span> 24</a></li>
  <li><a href="#"><span data-pl-icon="bookmark"></span> Save</a></li>
</ul>
```

## Sizes

```html example center
<ul class="pl-iconnav pl-iconnav-small">
  <li><a href="#" aria-label="Download"><span data-pl-icon="download"></span></a></li>
  <li><a href="#" aria-label="Print"><span data-pl-icon="file-text"></span></a></li>
  <li><a href="#" aria-label="More"><span data-pl-icon="ellipsis"></span></a></li>
</ul>
<ul class="pl-iconnav">
  <li><a href="#" aria-label="Download"><span data-pl-icon="download"></span></a></li>
  <li><a href="#" aria-label="Print"><span data-pl-icon="file-text"></span></a></li>
  <li><a href="#" aria-label="More"><span data-pl-icon="ellipsis"></span></a></li>
</ul>
<ul class="pl-iconnav pl-iconnav-large">
  <li><a href="#" aria-label="Download"><span data-pl-icon="download"></span></a></li>
  <li><a href="#" aria-label="Print"><span data-pl-icon="file-text"></span></a></li>
  <li><a href="#" aria-label="More"><span data-pl-icon="ellipsis"></span></a></li>
</ul>
```

## In practice

An iconnav often sits next to content — for example as actions in a card header. Add tooltips with the `data-pl-tooltip` attribute.

```html example
<div class="pl-card" style="max-width: 28rem">
  <div class="pl-card-header pl-flex-between">
    <h3 class="pl-card-title">Sales report.pdf</h3>
    <ul class="pl-iconnav pl-iconnav-small">
      <li><a href="#" aria-label="Preview" data-pl-tooltip="Preview"><span data-pl-icon="eye"></span></a></li>
      <li><a href="#" aria-label="Download" data-pl-tooltip="Download"><span data-pl-icon="download"></span></a></li>
      <li><a href="#" aria-label="Delete" data-pl-tooltip="Delete"><span data-pl-icon="trash-2"></span></a></li>
    </ul>
  </div>
  <div class="pl-card-body">
    <p class="pl-card-text">October 2026 summary — 14 pages, 2.1 MB. Last opened yesterday.</p>
  </div>
</div>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-iconnav` | A row of icons. |
| `.pl-iconnav-vertical` | Vertical layout. |
| `.pl-active` | Active item (on the `<li>`). |
| `.pl-disabled` | Disabled item (on the `<li>`). |
| `.pl-iconnav-divider` | A line separating groups (on the `<li>`). |
| `.pl-iconnav-bar` | Toolbar in a bordered capsule. |
| `.pl-iconnav-pill` | Fully rounded items (and capsule). |
| `.pl-iconnav-solid` | Active item with a full fill. |
| `.pl-iconnav-line` | Active item marked with a line. |
| `.pl-iconnav-small`, `.pl-iconnav-large` | Sizes. |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-iconnav-size` | `2.25rem` | Size of an item's box. |
| `--pl-iconnav-gap` | `0.125rem` | Gap between items. |
| `--pl-iconnav-radius` | `var(--pl-radius-sm)` | Item corner radius. |
