---
title: Search
description: A search field with an icon, a clear button and a keyboard shortcut hint, in bordered, navbar and large versions. Pure CSS.
---

## Basic usage

`.pl-search` is a form with a `.pl-search-icon` icon and a `.pl-search-input` field. The `.pl-search-default` variant draws a border like a regular field. Add `role="search"` so screen readers recognize the search area.

```html example
<form class="pl-search pl-search-default" role="search">
  <span class="pl-search-icon" data-pl-icon="search"></span>
  <input class="pl-search-input" type="search" placeholder="Search the docs…" aria-label="Search">
</form>
```

## Clearing and keyboard shortcut

A `.pl-search-clear` button of type `reset` clears the field without JavaScript and is only visible when the field has content. The `.pl-search-kbd` element hints at a shortcut and disappears on focus or once something is typed. Both need a `placeholder` attribute on the field and must come **after** it.

```html example column
<form class="pl-search pl-search-default" role="search">
  <span class="pl-search-icon" data-pl-icon="search"></span>
  <input class="pl-search-input" type="search" placeholder="Search…" aria-label="Search">
  <button class="pl-search-clear" type="reset" aria-label="Clear"></button>
  <kbd class="pl-search-kbd">Ctrl K</kbd>
</form>
<form class="pl-search pl-search-default" role="search">
  <span class="pl-search-icon" data-pl-icon="search"></span>
  <input class="pl-search-input" type="search" placeholder="Search…" value="invoice 03/2027" aria-label="Search">
  <button class="pl-search-clear" type="reset" aria-label="Clear"></button>
  <kbd class="pl-search-kbd">/</kbd>
</form>
```

Wiring up the shortcut itself takes a few lines:

```js
document.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
    event.preventDefault();
    document.querySelector('.pl-search-input').focus();
  }
});
```

## Navbar variant

`.pl-search-navbar` is subtle (no border, on a muted background) and springs wider on focus. The `--pl-search-w` and `--pl-search-w-focus` variables set the widths.

```html example
<div class="pl-flex pl-flex-between pl-flex-middle" style="gap: 1rem">
  <strong>Dashboard</strong>
  <form class="pl-search pl-search-navbar" role="search">
    <span class="pl-search-icon" data-pl-icon="search"></span>
    <input class="pl-search-input" type="search" placeholder="Search" aria-label="Search">
    <button class="pl-search-clear" type="reset" aria-label="Clear"></button>
    <kbd class="pl-search-kbd">⌘K</kbd>
  </form>
</div>
```

## Large search

`.pl-search-large` is a search box for a hero section or a results page. It can include a submit button.

```html example center
<form class="pl-search pl-search-large" role="search">
  <span class="pl-search-icon" data-pl-icon="search"></span>
  <input class="pl-search-input" type="search" placeholder="What are you looking for?" aria-label="Search">
  <button class="pl-search-clear" type="reset" aria-label="Clear"></button>
  <button class="pl-button pl-button-primary" type="submit">Search</button>
</form>
```

```html example center
<form class="pl-search pl-search-large pl-search-pill" role="search">
  <span class="pl-search-icon" data-pl-icon="sparkles"></span>
  <input class="pl-search-input" type="search" placeholder="Ask anything…" aria-label="Ask">
  <kbd class="pl-search-kbd">Enter</kbd>
</form>
```

## Sizes and shape

`.pl-search-small` makes the field smaller, `.pl-search-pill` fully rounds the corners, and `.pl-search-block` stretches the form to full width.

```html example column
<form class="pl-search pl-search-default pl-search-small" role="search">
  <span class="pl-search-icon" data-pl-icon="search"></span>
  <input class="pl-search-input" type="search" placeholder="Filter the list" aria-label="Filter">
</form>
<form class="pl-search pl-search-default pl-search-pill" role="search">
  <span class="pl-search-icon" data-pl-icon="search"></span>
  <input class="pl-search-input" type="search" placeholder="Search people" aria-label="Search people">
</form>
<form class="pl-search pl-search-default pl-search-block" role="search">
  <span class="pl-search-icon" data-pl-icon="search"></span>
  <input class="pl-search-input" type="search" placeholder="Full width" aria-label="Search">
  <button class="pl-search-clear" type="reset" aria-label="Clear"></button>
</form>
```

## Icon as a button

The icon can be a button that submits the form; in that case use `<button class="pl-search-icon">`. It can also sit on the right side of the field.

```html example column
<form class="pl-search pl-search-default" role="search">
  <button class="pl-search-icon" type="submit" aria-label="Search"><span data-pl-icon="search"></span></button>
  <input class="pl-search-input" type="search" placeholder="Order number" aria-label="Order number">
</form>
<form class="pl-search pl-search-default" role="search">
  <input class="pl-search-input" type="search" placeholder="Search products" aria-label="Search products">
  <button class="pl-search-icon" type="submit" aria-label="Search"><span data-pl-icon="arrow-right"></span></button>
</form>
```

## In a modal

A large field works great as a command palette.

```html example center
<button class="pl-button" type="button" data-pl-toggle="#demo-search-modal"><span data-pl-icon="search"></span> Open search</button>
<dialog class="pl-modal" id="demo-search-modal" data-pl-modal>
  <div class="pl-modal-dialog">
    <div class="pl-modal-body">
      <form class="pl-search pl-search-large pl-search-block" role="search" style="box-shadow: none">
        <span class="pl-search-icon" data-pl-icon="search"></span>
        <input class="pl-search-input" type="search" placeholder="Search pages, people and commands…" aria-label="Search" autofocus>
        <button class="pl-search-clear" type="reset" aria-label="Clear"></button>
        <kbd class="pl-search-kbd">Esc</kbd>
      </form>
      <p class="pl-form-help">Tip: type "/" before a command name.</p>
    </div>
  </div>
</dialog>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-search` | Search form. |
| `.pl-search-input` | Text field. |
| `.pl-search-icon` | Icon (`<span>`) or icon button (`<button>`). |
| `.pl-search-clear` | Clear button (`<button type="reset">`). |
| `.pl-search-kbd` | Keyboard shortcut hint. |
| `.pl-search-default` | Bordered variant. |
| `.pl-search-navbar` | Subtle variant that widens on focus. |
| `.pl-search-large` | Large search. |
| `.pl-search-small` `.pl-search-pill` `.pl-search-block` | Small size, fully rounded, full width. |

### CSS variables

| Variable | Description |
| --- | --- |
| `--pl-search-w` | Form width. |
| `--pl-search-w-focus` | Width on focus (`navbar` variant). |
| `--pl-search-h` `--pl-search-px` `--pl-search-radius` | Height, horizontal padding, corner radius. |
