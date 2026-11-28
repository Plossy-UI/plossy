---
title: Totop
description: A back-to-top button with smooth scrolling. The sticky variant springs into view once you scroll and can show reading progress.
---

## Basic usage

Add the `.pl-totop` class and the `data-pl-totop` attribute to an empty link. CSS draws the arrow, and a click smoothly scrolls the page back to the top.

```html example center
<a href="#" class="pl-totop" data-pl-totop></a>
```

## Tones

The default button is neutral. The `.pl-totop-{tone}` classes fill it with color.

```html example center
<a href="#" class="pl-totop" data-pl-totop></a>
<a href="#" class="pl-totop pl-totop-primary" data-pl-totop></a>
<a href="#" class="pl-totop pl-totop-secondary" data-pl-totop></a>
<a href="#" class="pl-totop pl-totop-success" data-pl-totop></a>
```

## Sizes and shape

`.pl-totop-small`, `.pl-totop-large` and `.pl-totop-square` (a rounded square).

```html example center
<a href="#" class="pl-totop pl-totop-small" data-pl-totop></a>
<a href="#" class="pl-totop" data-pl-totop></a>
<a href="#" class="pl-totop pl-totop-large" data-pl-totop></a>
<a href="#" class="pl-totop pl-totop-square" data-pl-totop></a>
<a href="#" class="pl-totop pl-totop-square pl-totop-primary pl-totop-large" data-pl-totop></a>
```

## Custom icon

When the element has content, the CSS arrow disappears — put in any icon you like.

```html example center
<a href="#" class="pl-totop" data-pl-totop aria-label="Back to top"><span data-pl-icon="chevron-up"></span></a>
<a href="#" class="pl-totop pl-totop-secondary" data-pl-totop aria-label="Back to top"><span data-pl-icon="rocket"></span></a>
```

## Progress ring

With the `.pl-totop-progress` class, a ring around the button shows how far the page has been scrolled. Scroll this page to watch it fill up.

```html example center
<a href="#" class="pl-totop pl-totop-progress" data-pl-totop></a>
<a href="#" class="pl-totop pl-totop-progress pl-totop-large" data-pl-totop></a>
<a href="#" class="pl-totop pl-totop-progress pl-totop-primary" data-pl-totop></a>
<a href="#" class="pl-totop pl-totop-progress pl-totop-secondary pl-totop-large" data-pl-totop></a>
```

## Sticky

`.pl-totop-fixed` pins the button to the bottom-right corner of the window. It stays hidden until the page is scrolled by `offset` pixels (400 by default) — then it springs into view. This page has one: scroll down and look at the bottom-right corner.

```html example center
<p class="pl-text-muted">The button from this example appears in the corner of the window after scrolling 300 px.</p>
<a href="#" class="pl-totop pl-totop-fixed pl-totop-progress" data-pl-totop="offset: 300"></a>
```

`.pl-totop-left` moves it to the left corner. Set the distance from the edge with the `--pl-totop-x` and `--pl-totop-y` variables.

```html
<a href="#" class="pl-totop pl-totop-fixed pl-totop-left pl-totop-primary"
   style="--pl-totop-x: 2rem; --pl-totop-y: 2rem" data-pl-totop="offset: 800"></a>
```

## Scrolling to an element

If `href` points to an anchor (`#id`) or you set the `target` option, the button scrolls to that element instead of the very top.

```html example center
<a href="#basic-usage" class="pl-button pl-button-soft" data-pl-totop><span data-pl-icon="arrow-up"></span> Back to "Basic usage"</a>
```

## Events and JavaScript

Get the instance with `Plossy.totop(element)`. The `pl:beforescroll` event can be canceled.

```html example center
<a href="#" class="pl-totop pl-totop-primary" id="demo-totop" data-pl-totop></a>
<span class="pl-text-muted" id="demo-totop-log">Click it — the scroll will be canceled.</span>
```

```js example-js
const totop = document.getElementById('demo-totop');
const log = document.getElementById('demo-totop-log');
let count = 0;
totop.addEventListener('pl:beforescroll', (event) => {
  event.preventDefault();
  log.textContent = `Scroll canceled (${++count}×). Page progress: ${Math.round(
    parseFloat(totop.style.getPropertyValue('--pl-totop-progress')) * 100,
  )}%`;
});
```

## API

### Options

Options go in the attribute: `data-pl-totop="offset: 600; focus: false"`. A bare number (`data-pl-totop="600"`) sets `offset`.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `offset` | number | `400` | After how many scrolled pixels the element gets the `cls` class (the `.pl-totop-fixed` variant appears). |
| `target` | selector | `''` | The element to scroll to. Defaults to the top of the page or the anchor from `href`. |
| `focus` | boolean | `true` | After scrolling, moves focus to the target (or the start of the document), so the Tab key starts from the top. |
| `cls` | string | `pl-active` | Class added once `offset` is passed. |

### Methods

| Method | Description |
| --- | --- |
| `scroll()` | Scrolls to the target (smoothly; instantly with `prefers-reduced-motion`). |
| `refresh()` | Recalculates visibility and scroll progress. |
| `destroy()` | Removes the event listeners. |

### Events

| Event | Description |
| --- | --- |
| `pl:beforescroll` | Before scrolling; `preventDefault()` cancels it. |
| `pl:scroll` | After scrolling starts; `detail.target` is the target element or `null`. |
| `pl:show` | The page was scrolled past `offset` (`.pl-active` added). |
| `pl:hide` | Back above `offset`. |

### Classes

| Class | Description |
| --- | --- |
| `.pl-totop` | The button; empty, it draws an arrow in CSS. |
| `.pl-totop-primary` … `.pl-totop-info` | Tones (solid fill). |
| `.pl-totop-small` `.pl-totop-large` | Sizes. |
| `.pl-totop-square` | Rounded square. |
| `.pl-totop-fixed` | Pinned to the window corner; visible with `.pl-active`. |
| `.pl-totop-left` | Left corner (with `.pl-totop-fixed`). |
| `.pl-totop-progress` | Scroll progress ring (for the round button). |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-totop-size` | `2.75rem` | Button size. |
| `--pl-totop-x` / `--pl-totop-y` | `1.5rem` | Distance from the window edge (fixed variant). |
| `--pl-totop-progress` | set by JS | Page scroll progress, 0…1. |
| `--pl-totop-ring` | `2px` | Ring thickness. |
| `--pl-totop-ring-color` | `var(--pl-primary)` | Ring color. |

### Accessibility

An empty button automatically gets `aria-label="Wróć na górę strony"` ("Back to top of page") — your own attribute takes precedence. The hidden sticky variant can't be reached with the keyboard until it appears.
