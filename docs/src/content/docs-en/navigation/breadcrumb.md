---
title: Breadcrumb
description: Breadcrumbs show users where they are in your site's structure. CSS draws the separators, so the markup stays a clean list of links.
---

## Basic usage

Add the `.pl-breadcrumb` class to a `<ul>` list. The last item — the current page — is a plain `<span>` with `aria-current="page"`. Wrap the whole thing in `<nav aria-label="…">`.

```html example
<nav aria-label="Breadcrumb">
  <ul class="pl-breadcrumb">
    <li><a href="#">Shop</a></li>
    <li><a href="#">Furniture</a></li>
    <li><a href="#">Armchairs</a></li>
    <li><span aria-current="page">Lund armchair, natural linen</span></li>
  </ul>
</nav>
```

## Separators

The default separator is a slash. The `.pl-breadcrumb-chevron`, `.pl-breadcrumb-dot` and `.pl-breadcrumb-arrow` modifiers swap it for a chevron, a dot or a text arrow.

```html example column
<ul class="pl-breadcrumb pl-breadcrumb-chevron">
  <li><a href="#">Docs</a></li>
  <li><a href="#">Navigation</a></li>
  <li><span aria-current="page">Breadcrumb</span></li>
</ul>
<ul class="pl-breadcrumb pl-breadcrumb-dot">
  <li><a href="#">Magazine</a></li>
  <li><a href="#">Interviews</a></li>
  <li><span aria-current="page">A talk with the designer</span></li>
</ul>
<ul class="pl-breadcrumb pl-breadcrumb-arrow">
  <li><a href="#">Cart</a></li>
  <li><a href="#">Shipping</a></li>
  <li><span aria-current="page">Payment</span></li>
</ul>
```

## With icons

An icon can replace the first item's label or sit next to the text. Remember `aria-label` when a link has no text.

```html example column
<ul class="pl-breadcrumb pl-breadcrumb-chevron">
  <li><a href="#" aria-label="Home"><span data-pl-icon="home"></span></a></li>
  <li><a href="#">Projects</a></li>
  <li><a href="#">Mobile app</a></li>
  <li><span aria-current="page">Settings</span></li>
</ul>
<ul class="pl-breadcrumb">
  <li><a href="#"><span data-pl-icon="folder"></span> Drive</a></li>
  <li><a href="#"><span data-pl-icon="folder"></span> Invoices</a></li>
  <li><span aria-current="page"><span data-pl-icon="file-text"></span> 2026-11.pdf</span></li>
</ul>
```

## Pill

`.pl-breadcrumb-pill` wraps the breadcrumbs in a rounded frame and highlights the current item with the accent color. It looks great above a page header or on top of a photo.

```html example
<ul class="pl-breadcrumb pl-breadcrumb-pill pl-breadcrumb-chevron">
  <li><a href="#" aria-label="Home"><span data-pl-icon="home"></span></a></li>
  <li><a href="#">Team</a></li>
  <li><a href="#">Permissions</a></li>
  <li><span aria-current="page">Roles</span></li>
</ul>
```

## Shortening long paths

With `.pl-breadcrumb-truncate` the breadcrumbs don't wrap: middle items get cut off with an ellipsis, while the first and last stay readable. The `--pl-breadcrumb-truncate` variable sets the max width of the middle items.

```html example narrow
<ul class="pl-breadcrumb pl-breadcrumb-chevron pl-breadcrumb-truncate">
  <li><a href="#">Shop</a></li>
  <li><a href="#">Home furnishings and decor</a></li>
  <li><a href="#">Ceiling lights and pendant lamps</a></li>
  <li><span aria-current="page">Aalto lamp, brushed brass</span></li>
</ul>
```

When the path is really deep, you can tuck the middle levels into a menu (the Drop contract).

```html example
<ul class="pl-breadcrumb pl-breadcrumb-chevron">
  <li><a href="#">Drive</a></li>
  <li>
    <a href="#" aria-label="Show hidden levels"><span data-pl-icon="ellipsis"></span></a>
    <div class="pl-drop pl-dropdown" data-pl-drop="mode: click; pos: bottom-start">
      <ul class="pl-dropdown-nav">
        <li><a href="#">Clients</a></li>
        <li><a href="#">Studio Forma</a></li>
        <li><a href="#">Rebranding 2026</a></li>
      </ul>
    </div>
  </li>
  <li><a href="#">Mockups</a></li>
  <li><span aria-current="page">Home page v3</span></li>
</ul>
```

## Sizes

```html example column
<ul class="pl-breadcrumb pl-breadcrumb-small">
  <li><a href="#">Account</a></li>
  <li><a href="#">Billing</a></li>
  <li><span aria-current="page">Invoices</span></li>
</ul>
<ul class="pl-breadcrumb">
  <li><a href="#">Account</a></li>
  <li><a href="#">Billing</a></li>
  <li><span aria-current="page">Invoices</span></li>
</ul>
<ul class="pl-breadcrumb pl-breadcrumb-large">
  <li><a href="#">Account</a></li>
  <li><a href="#">Billing</a></li>
  <li><span aria-current="page">Invoices</span></li>
</ul>
```

## Disabled item

The `.pl-disabled` class on an `<li>` grays out the item and blocks clicks — handy when a level has no page of its own.

```html example
<ul class="pl-breadcrumb">
  <li><a href="#">Dashboard</a></li>
  <li class="pl-disabled"><a href="#">Archive</a></li>
  <li><span aria-current="page">Quarterly report</span></li>
</ul>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-breadcrumb` | The breadcrumb list (`<ul>` or `<ol>`). |
| `.pl-breadcrumb-chevron` | Chevron separator. |
| `.pl-breadcrumb-dot` | Dot separator. |
| `.pl-breadcrumb-arrow` | "→" separator. |
| `.pl-breadcrumb-pill` | Breadcrumbs in a rounded frame. |
| `.pl-breadcrumb-truncate` | Single line, middle items truncated. |
| `.pl-breadcrumb-small` / `.pl-breadcrumb-large` | Text size. |
| `.pl-active` | Current item (an alternative to `aria-current`). |
| `.pl-disabled` | Non-clickable item. |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-breadcrumb-gap` | `0.3rem` | Spacing around the separator. |
| `--pl-breadcrumb-truncate` | `8rem` | Max width of a truncated item. |
