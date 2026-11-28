---
title: Pagination
description: Paging for lists and results — page numbers, CSS-drawn arrows, an ellipsis, several styles and a simple "previous / next" pager.
---

## Basic usage

Add the `.pl-pagination` class to a list and wrap it in `<nav aria-label="…">`. Mark the current page with `.pl-active` on its `<li>` (plus `aria-current="page"` on the link), and unavailable items with `.pl-disabled`. The ellipsis is a plain `<span>`.

```html example
<nav aria-label="Results pagination">
  <ul class="pl-pagination">
    <li class="pl-disabled"><a href="#" aria-label="Previous page"><span class="pl-pagination-previous"></span></a></li>
    <li class="pl-active"><a href="#" aria-current="page">1</a></li>
    <li><a href="#">2</a></li>
    <li><a href="#">3</a></li>
    <li><span>…</span></li>
    <li><a href="#">24</a></li>
    <li><a href="#" aria-label="Next page"><span class="pl-pagination-next"></span></a></li>
  </ul>
</nav>
```

## Arrows with labels

The `.pl-pagination-previous` and `.pl-pagination-next` elements are CSS-drawn arrows — on hover they nudge slightly in their direction. You can pair them with text.

```html example
<ul class="pl-pagination">
  <li><a href="#"><span class="pl-pagination-previous"></span> Previous</a></li>
  <li><a href="#">4</a></li>
  <li class="pl-active"><a href="#" aria-current="page">5</a></li>
  <li><a href="#">6</a></li>
  <li><a href="#">Next <span class="pl-pagination-next"></span></a></li>
</ul>
```

## Styles

### Pills

`.pl-pagination-pill` rounds the items into full circles.

```html example
<ul class="pl-pagination pl-pagination-pill">
  <li><a href="#" aria-label="Previous page"><span class="pl-pagination-previous"></span></a></li>
  <li><a href="#">1</a></li>
  <li class="pl-active"><a href="#" aria-current="page">2</a></li>
  <li><a href="#">3</a></li>
  <li><a href="#">4</a></li>
  <li><a href="#" aria-label="Next page"><span class="pl-pagination-next"></span></a></li>
</ul>
```

### Outline

`.pl-pagination-outline` gives each item a border; the active one gets a soft ring in the accent color.

```html example
<ul class="pl-pagination pl-pagination-outline">
  <li><a href="#" aria-label="Previous page"><span class="pl-pagination-previous"></span></a></li>
  <li><a href="#">1</a></li>
  <li><a href="#">2</a></li>
  <li class="pl-active"><a href="#" aria-current="page">3</a></li>
  <li><span>…</span></li>
  <li><a href="#">12</a></li>
  <li><a href="#" aria-label="Next page"><span class="pl-pagination-next"></span></a></li>
</ul>
```

### Group

`.pl-pagination-group` wraps the pagination in a shared frame. You can combine it with `.pl-pagination-pill`.

```html example row
<ul class="pl-pagination pl-pagination-group">
  <li><a href="#" aria-label="Previous page"><span class="pl-pagination-previous"></span></a></li>
  <li><a href="#">1</a></li>
  <li class="pl-active"><a href="#" aria-current="page">2</a></li>
  <li><a href="#">3</a></li>
  <li><a href="#" aria-label="Next page"><span class="pl-pagination-next"></span></a></li>
</ul>
<ul class="pl-pagination pl-pagination-group pl-pagination-pill">
  <li><a href="#" aria-label="Previous page"><span class="pl-pagination-previous"></span></a></li>
  <li><a href="#">1</a></li>
  <li class="pl-active"><a href="#" aria-current="page">2</a></li>
  <li><a href="#">3</a></li>
  <li><a href="#" aria-label="Next page"><span class="pl-pagination-next"></span></a></li>
</ul>
```

## Sizes

```html example column
<ul class="pl-pagination pl-pagination-small">
  <li><a href="#" aria-label="Previous page"><span class="pl-pagination-previous"></span></a></li>
  <li class="pl-active"><a href="#">1</a></li>
  <li><a href="#">2</a></li>
  <li><a href="#">3</a></li>
  <li><a href="#" aria-label="Next page"><span class="pl-pagination-next"></span></a></li>
</ul>
<ul class="pl-pagination">
  <li><a href="#" aria-label="Previous page"><span class="pl-pagination-previous"></span></a></li>
  <li class="pl-active"><a href="#">1</a></li>
  <li><a href="#">2</a></li>
  <li><a href="#">3</a></li>
  <li><a href="#" aria-label="Next page"><span class="pl-pagination-next"></span></a></li>
</ul>
<ul class="pl-pagination pl-pagination-large">
  <li><a href="#" aria-label="Previous page"><span class="pl-pagination-previous"></span></a></li>
  <li class="pl-active"><a href="#">1</a></li>
  <li><a href="#">2</a></li>
  <li><a href="#">3</a></li>
  <li><a href="#" aria-label="Next page"><span class="pl-pagination-next"></span></a></li>
</ul>
```

## Alignment

`.pl-pagination-center` and `.pl-pagination-right` align the whole thing. The `.pl-pagination-push` class on an `<li>` pushes that item (and the ones after it) to the right — that's how you build a "previous on the left, next on the right" layout.

```html example
<ul class="pl-pagination pl-pagination-center">
  <li><a href="#" aria-label="Previous page"><span class="pl-pagination-previous"></span></a></li>
  <li><a href="#">1</a></li>
  <li class="pl-active"><a href="#">2</a></li>
  <li><a href="#">3</a></li>
  <li><a href="#" aria-label="Next page"><span class="pl-pagination-next"></span></a></li>
</ul>
<ul class="pl-pagination pl-pagination-right pl-margin-small-top">
  <li><a href="#" aria-label="Previous page"><span class="pl-pagination-previous"></span></a></li>
  <li><a href="#">1</a></li>
  <li class="pl-active"><a href="#">2</a></li>
  <li><a href="#">3</a></li>
  <li><a href="#" aria-label="Next page"><span class="pl-pagination-next"></span></a></li>
</ul>
<ul class="pl-pagination pl-margin-small-top">
  <li><a href="#"><span class="pl-pagination-previous"></span> Newer posts</a></li>
  <li class="pl-pagination-push"><a href="#">Older posts <span class="pl-pagination-next"></span></a></li>
</ul>
```

## With a table footer

A typical layout: the range info on the left, pagination on the right.

```html example
<div class="pl-flex pl-flex-middle pl-flex-between" style="gap: 1rem; flex-wrap: wrap">
  <small style="color: var(--pl-text-muted)">Items <strong>21–30</strong> of 248</small>
  <ul class="pl-pagination pl-pagination-small pl-pagination-outline">
    <li><a href="#" aria-label="Previous page"><span class="pl-pagination-previous"></span></a></li>
    <li><a href="#">2</a></li>
    <li class="pl-active"><a href="#" aria-current="page">3</a></li>
    <li><a href="#">4</a></li>
    <li><a href="#" aria-label="Next page"><span class="pl-pagination-next"></span></a></li>
  </ul>
</div>
```

## Pager

`.pl-pager` is a pair of large "previous / next" cards — for articles and docs. The `.pl-pager-label` label and `.pl-pager-title` title are optional. If there's only a next page, add the `.pl-pager-next` class to the `<li>`.

```html example
<nav aria-label="Adjacent articles">
  <ul class="pl-pager">
    <li>
      <a href="#">
        <span class="pl-pager-label">Previous</span>
        <span class="pl-pager-title">Design tokens</span>
      </a>
    </li>
    <li>
      <a href="#">
        <span class="pl-pager-label">Next</span>
        <span class="pl-pager-title">Dark theme, step by step</span>
      </a>
    </li>
  </ul>
</nav>
```

```html example
<ul class="pl-pager">
  <li class="pl-pager-next">
    <a href="#">
      <span class="pl-pager-label">Start here</span>
      <span class="pl-pager-title">Installation</span>
    </a>
  </li>
</ul>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-pagination` | The list of pages. |
| `.pl-pagination-previous` / `.pl-pagination-next` | CSS-drawn arrows (an element inside the link). |
| `.pl-pagination-pill` | Round items. |
| `.pl-pagination-outline` | Items with a border. |
| `.pl-pagination-group` | Shared frame around the whole thing. |
| `.pl-pagination-small` / `.pl-pagination-large` | Size. |
| `.pl-pagination-center` / `-right` / `-between` | Alignment. |
| `.pl-pagination-push` | Pushes an item to the right (on the `<li>`). |
| `.pl-active` / `.pl-disabled` | Item states (on the `<li>`). |
| `.pl-pager` | "Previous / next" pager. |
| `.pl-pager-next` | Forces the right column for a single item. |
| `.pl-pager-label` / `.pl-pager-title` | Label and title in the pager. |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-pagination-size` | `2.25rem` | Item height and min width. |
| `--pl-pagination-radius` | `--pl-radius-sm` | Item corner radius. |
| `--pl-pagination-gap` | `0.25rem` | Spacing between items. |
