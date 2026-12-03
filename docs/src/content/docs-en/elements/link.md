---
title: Link
description: Link variants — muted, text, heading — plus three animated "signature" links with a growing underline, an arrow and a lime highlighter.
---

## Basic usage

A plain `<a>` element gets the accent color and a thin underline that gets bolder on hover. The `.pl-link-*` classes change that look.

```html example
<p>Orders placed before 2:00 PM ship the same day. You'll find the details in our <a href="#">shipping policy</a>, and you can track your package in your <a href="#">customer account</a>.</p>
```

## Muted

`.pl-link-muted` — a secondary link, e.g. in a footer or metadata.

```html example row
<a class="pl-link-muted" href="#">Privacy policy</a>
<a class="pl-link-muted" href="#">Terms</a>
<a class="pl-link-muted" href="#">Contact</a>
```

## Text

`.pl-link-text` uses the regular text color; the accent shows up only on hover.

```html example
<p>By <a class="pl-link-text" href="#">Grażyna Kowalska</a> · 6 min read</p>
```

## Heading

`.pl-link-heading` inherits its color and has no underline — for article and card titles.

```html example
<h3><a class="pl-link-heading" href="#">How to design a pricing page that doesn't age</a></h3>
<p class="pl-text-muted">Three rules that keep your plans table readable even after a year of product growth.</p>
```

## Reset

`.pl-link-reset` removes all link styling — color and underline are inherited.

```html example
<p>Call us: <a class="pl-link-reset" href="tel:+48221234567">+48 22 123 45 67</a> (unstyled link)</p>
```

## On a button

`.pl-link-reset`, `.pl-link-muted` and `.pl-link-text` also work on a `<button>` — they remove its background, border and padding, so it looks like the same link.

```html example
<button class="pl-link-muted" type="button">Show more</button>
```

## Whole card as a link

`.pl-link-cover` stretches the link's clickable area over the nearest positioned ancestor (a `.pl-card` is one; elsewhere add `.pl-position-relative`). The link text stays where it is, and the heading keeps its meaning for screen readers. Other links inside need `position: relative; z-index: 2` to stay clickable.

```html example
<div class="pl-card pl-card-body" style="max-width: 22rem">
  <h3 class="pl-card-title"><a class="pl-link-heading pl-link-cover" href="#">Linen shirt</a></h3>
  <p>Click anywhere on the card.</p>
</div>
```

## Toggle

`.pl-link-toggle` on a parent element makes hovering the whole block trigger the hover state of the `.pl-link-*` links inside. Handy when an entire card is a link.

```html example
<a class="pl-link-toggle pl-flex pl-flex-middle" href="#" style="gap: 1rem; max-width: 30rem">
  <img src="/img/photo-3.svg" alt="" width="96" height="64" style="border-radius: var(--pl-radius-sm); flex: none">
  <span>
    <span class="pl-h5 pl-link-heading" style="display: block; margin: 0 0 0.2em">A guide to design tokens</span>
    <span class="pl-link-arrow">Read more</span>
  </span>
</a>
```

## Animated underline

`.pl-link-underline` — the line grows from the left and, when the cursor leaves, retracts to the right. The `.pl-active` class keeps the underline visible (e.g. for the current page).

```html example row
<a class="pl-link-underline" href="#">Work</a>
<a class="pl-link-underline pl-active" href="#">Services</a>
<a class="pl-link-underline" href="#">Team</a>
<a class="pl-link-underline" href="#">Contact</a>
```

It also works in multi-line text and with any color — the line uses `currentColor`.

```html example
<h3 style="max-width: 24rem"><a class="pl-link-underline" href="#" style="--pl-link-line: 2px">A longer title that wraps onto two lines and still underlines nicely</a></h3>
```

## Arrow link

`.pl-link-arrow` adds an arrow that springs away on hover. `.pl-link-arrow-left` flips the direction — for "back" links.

```html example row
<a class="pl-link-arrow" href="#">See all projects</a>
<a class="pl-link-arrow pl-link-text" href="#">Documentation</a>
<a class="pl-link-arrow pl-link-arrow-left pl-link-muted" href="#">Back to the list</a>
```

## Highlighter

`.pl-link-highlight` — a lime marker under the text that covers the whole word on hover.

```html example
<p style="font-size: var(--pl-text-lg)">We design <a class="pl-link-highlight" href="#">visual systems</a>, build <a class="pl-link-highlight" href="#">online stores</a> and make sure one fits the other.</p>
```

## Combining

Color variants can be combined with the animated ones.

```html example row
<a class="pl-link-underline pl-link-muted" href="#">Muted with underline</a>
<a class="pl-link-underline" href="#" style="color: var(--pl-primary-text)">Accent with underline</a>
<a class="pl-link-arrow pl-link-heading pl-h5" href="#" style="margin: 0">Heading with arrow</a>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-link-muted` | Muted color, darkens on hover. |
| `.pl-link-text` | Text color, accent on hover. |
| `.pl-link-heading` | Inherits color, no underline, accent on hover. |
| `.pl-link-reset` | No link styling. |
| `.pl-link-cover` | Stretches the clickable area over the nearest positioned ancestor. |
| `.pl-link-toggle` | On a parent: hovering the parent triggers hover on the `.pl-link-*` links inside. |
| `.pl-link-underline` | Underline growing from the left. `.pl-active` keeps it on permanently. |
| `.pl-link-arrow` | Arrow at the end, pushed away on hover. |
| `.pl-link-arrow-left` | Together with `.pl-link-arrow`: a back arrow, before the text. |
| `.pl-link-highlight` | Lime highlighter that covers the text on hover. |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-link-line` | `1.5px` | Line thickness in `.pl-link-underline`. |
| `--pl-link-gap` | `0.25em` | Distance of the line below the text in `.pl-link-underline`. |
