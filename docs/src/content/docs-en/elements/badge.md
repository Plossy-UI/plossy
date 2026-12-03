---
title: Badge
description: A small counter or notification dot. It can sit in text, inside a button, or pin itself to the corner of an icon or avatar.
---

## Basic usage

The `.pl-badge` class creates a pill with a number. It uses the accent color by default; a single-digit value makes a perfect circle.

```html example center
<span class="pl-badge">1</span>
<span class="pl-badge">24</span>
<span class="pl-badge">99+</span>
<span class="pl-badge">New</span>
```

## Tones

All of the library's tones are available, plus a lime `.pl-badge-spark`.

```html example center
<span class="pl-badge pl-badge-primary">8</span>
<span class="pl-badge pl-badge-secondary">8</span>
<span class="pl-badge pl-badge-success">8</span>
<span class="pl-badge pl-badge-warning">8</span>
<span class="pl-badge pl-badge-danger">8</span>
<span class="pl-badge pl-badge-info">8</span>
<span class="pl-badge pl-badge-spark">8</span>
```

## Styles

`.pl-badge-soft` gives a gentle, tinted background, and `.pl-badge-outline` just an outline. Change the shape with `.pl-badge-rounded` (the default is a pill, `.pl-badge-pill`).

```html example center
<span class="pl-badge pl-badge-soft">12</span>
<span class="pl-badge pl-badge-soft pl-badge-success">12</span>
<span class="pl-badge pl-badge-soft pl-badge-warning">12</span>
<span class="pl-badge pl-badge-soft pl-badge-danger">12</span>
<span class="pl-badge pl-badge-soft pl-badge-info">12</span>
<span class="pl-badge pl-badge-soft pl-badge-secondary">12</span>
```

```html example center
<span class="pl-badge pl-badge-outline">12</span>
<span class="pl-badge pl-badge-outline pl-badge-success">12</span>
<span class="pl-badge pl-badge-outline pl-badge-danger">12</span>
<span class="pl-badge pl-badge-outline pl-badge-secondary">12</span>
<span class="pl-badge pl-badge-rounded">12</span>
<span class="pl-badge pl-badge-rounded pl-badge-soft pl-badge-info">v2.4</span>
```

## Sizes

```html example center
<span class="pl-badge pl-badge-small">3</span>
<span class="pl-badge">3</span>
<span class="pl-badge pl-badge-large">3</span>
<span class="pl-badge pl-badge-large pl-badge-soft pl-badge-success"><span data-pl-icon="trending-up"></span> 12%</span>
```

## Dot

`.pl-badge-dot` is just a dot with no content — a "there's something new" signal. The `.pl-badge-pulse` class adds a spreading ripple.

```html example center
<span class="pl-badge pl-badge-dot"></span>
<span class="pl-badge pl-badge-dot pl-badge-success"></span>
<span class="pl-badge pl-badge-dot pl-badge-danger"></span>
<span class="pl-badge pl-badge-dot pl-badge-spark"></span>
<span class="pl-badge pl-badge-dot pl-badge-large pl-badge-warning"></span>
<span class="pl-badge pl-badge-dot pl-badge-pulse pl-badge-danger"></span>
<span class="pl-badge pl-badge-dot pl-badge-pulse pl-badge-spark"></span>
<span class="pl-badge pl-badge-pulse pl-badge-danger">3</span>
```

A dot works nicely as a status marker in text.

```html example column
<span><span class="pl-badge pl-badge-dot pl-badge-pulse pl-badge-success"></span>&nbsp; All systems operational</span>
<span><span class="pl-badge pl-badge-dot pl-badge-warning"></span>&nbsp; Email delivery delays</span>
<span><span class="pl-badge pl-badge-dot pl-badge-danger"></span>&nbsp; API outage</span>
```

## On an element

Wrap an element in `.pl-badge-anchor` and the badge pins itself to its top-right corner. Change the position with `.pl-badge-bottom-right`, `.pl-badge-top-left` or `.pl-badge-bottom-left`.

```html example center
<span class="pl-badge-anchor">
  <button class="pl-button pl-button-icon" type="button" aria-label="Notifications: 4 new"><span data-pl-icon="bell"></span></button>
  <span class="pl-badge pl-badge-danger">4</span>
</span>
<span class="pl-badge-anchor">
  <button class="pl-button pl-button-icon" type="button" aria-label="Messages"><span data-pl-icon="mail"></span></button>
  <span class="pl-badge pl-badge-dot pl-badge-pulse pl-badge-spark"></span>
</span>
<span class="pl-badge-anchor">
  <button class="pl-button" type="button"><span data-pl-icon="shopping-cart"></span> Cart</button>
  <span class="pl-badge">2</span>
</span>
<span class="pl-badge-anchor">
  <button class="pl-button pl-button-icon" type="button" aria-label="Tasks"><span data-pl-icon="clipboard-check"></span></button>
  <span class="pl-badge pl-badge-success pl-badge-bottom-right">7</span>
</span>
<span class="pl-badge-anchor">
  <button class="pl-button pl-button-icon" type="button" aria-label="Chat"><span data-pl-icon="message-circle"></span></button>
  <span class="pl-badge pl-badge-secondary pl-badge-top-left">12</span>
</span>
```

For round elements (avatars), add `.pl-badge-anchor-circle` — the badge will sit right on the edge of the circle.

```html example center
<span class="pl-badge-anchor pl-badge-anchor-circle">
  <span class="pl-avatar pl-avatar-large"><img src="/img/avatar-1.svg" alt="Grażyna Kowalska"></span>
  <span class="pl-badge pl-badge-danger">3</span>
</span>
<span class="pl-badge-anchor pl-badge-anchor-circle">
  <span class="pl-avatar pl-avatar-large"><img src="/img/avatar-4.svg" alt="Grażyna Nowak"></span>
  <span class="pl-badge pl-badge-dot pl-badge-large pl-badge-spark pl-badge-bottom-right"></span>
</span>
<span class="pl-badge-anchor pl-badge-anchor-circle">
  <span class="pl-avatar pl-avatar-large pl-avatar-primary">MK</span>
  <span class="pl-badge pl-badge-secondary pl-badge-bottom-right"><span data-pl-icon="check"></span></span>
</span>
```

The badge has an outline in the page background color. On a different background, set `--pl-badge-ring`.

## In buttons and lists

Inside a `.pl-button`, the badge adjusts its own spacing; on a solid button it becomes semi-transparent.

```html example center
<button class="pl-button" type="button">Inbox <span class="pl-badge">12</span></button>
<button class="pl-button pl-button-primary" type="button">To review <span class="pl-badge">5</span></button>
<button class="pl-button pl-button-soft" type="button">Filters <span class="pl-badge pl-badge-secondary">3</span></button>
```

```html example narrow
<ul class="pl-list pl-list-divider">
  <li class="pl-flex pl-flex-between pl-flex-middle">Inbox <span class="pl-badge">18</span></li>
  <li class="pl-flex pl-flex-between pl-flex-middle">Drafts <span class="pl-badge pl-badge-soft pl-badge-secondary">2</span></li>
  <li class="pl-flex pl-flex-between pl-flex-middle">Spam <span class="pl-badge pl-badge-soft pl-badge-danger">41</span></li>
</ul>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-badge` | Badge with a number or short text. |
| `.pl-badge-primary` … `.pl-badge-info`, `-secondary`, `-spark` | Tone. |
| `.pl-badge-soft` | Gentle, tinted background. |
| `.pl-badge-outline` | Outline only. |
| `.pl-badge-pill`, `.pl-badge-rounded` | Shape: pill (default) or rounded rectangle. |
| `.pl-badge-small`, `.pl-badge-large` | Sizes. |
| `.pl-badge-dot` | Dot with no content. |
| `.pl-badge-pulse` | Pulsing ripple around the badge. |
| `.pl-badge-anchor` | Wrapper that positions the badge in the element's corner. |
| `.pl-badge-anchor-circle` | Positions it on the edge of a round element. |
| `.pl-badge-bottom-right`, `-top-left`, `-bottom-left` | Corner the badge pins to. |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-badge-size` | `1.25rem` | Badge height (and minimum width). |
| `--pl-badge-ring` | `var(--pl-bg)` | Outline color of a badge pinned to an element. |
| `--pl-badge-offset` | `40%` | On `.pl-badge-anchor`: how far the badge sticks out of the corner (a share of its own size). On a rectangular button try `25%`. |
