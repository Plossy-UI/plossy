---
title: Sticky
description: Sticks an element to the top of the window once you scroll past it. Comes with an end boundary, animation, show-on-scroll-up, and state classes.
---

## Basic usage

Add `data-pl-sticky`. When the element reaches the top edge of the window, it switches to `position: fixed`, and an invisible placeholder takes its spot in the layout, so the page doesn't jump. The examples use `offset: 80` so the element stops below the docs header, and `end: parent` so it doesn't slide out of the preview frame.

```html example
<div style="height: 34rem">
  <div class="pl-card pl-card-primary" data-pl-sticky="offset: 80; end: parent">
    <div class="pl-card-body">Scroll the page. I'll stay below the header until the end of this area.</div>
  </div>
  <p class="pl-margin-top">The content below scrolls as usual. The card above sticks to the window for as long as its container is visible.</p>
</div>
```

## End boundary

The `end` option sets where sticking stops: `parent` (or `true`) is the parent, `!.selector` the closest ancestor matching the selector, and a plain selector any element on the page. A typical use is a sidebar that travels along with an article.

```html example
<div class="pl-grid demo-sticky-article">
  <div class="pl-width-2-3">
    <h4>How to prepare your team for a rollout</h4>
    <p>Start by naming one person responsible for the whole process. They collect questions, keep an eye on deadlines, and decide the order of work.</p>
    <p>In the first week, move just one small project. That lets you catch gaps in the setup before they affect everyone.</p>
    <p>Spend the second week on training. Short, half-hour sessions work better than one long meeting.</p>
    <p>In the third week, move the remaining projects and switch the old tool to read-only mode.</p>
    <p>After a month, gather feedback and fix whatever slows down everyday work. The rollout is only over once the team stops thinking about it.</p>
    <p>Finally, write down what you learned. It'll come in handy for the next tool.</p>
  </div>
  <div class="pl-width-1-3">
    <div class="pl-card" data-pl-sticky="offset: 88; end: !.demo-sticky-article">
      <div class="pl-card-body">
        <h4 class="pl-card-title">In this article</h4>
        <p>A four-week plan and a downloadable checklist.</p>
        <button class="pl-button pl-button-primary pl-button-small" type="button">Download checklist</button>
      </div>
    </div>
  </div>
</div>
```

## State classes

Once stuck, the element gets the class from `cls-active` (`.pl-active` by default), and once unstuck, the one from `cls-inactive`. The ready-made `.pl-sticky-raised` modifier gives a stuck bar a translucent blurred background and a shadow.

```html example
<div style="height: 30rem">
  <div class="pl-sticky-raised demo-sticky-bar" data-pl-sticky="offset: 72; end: parent; cls-active: demo-sticky-stuck">
    <strong>Cart · 3 items</strong>
    <button class="pl-button pl-button-primary pl-button-small" type="button">Checkout: $107</button>
  </div>
  <p class="pl-margin-top">The summary bar changes its look the moment it sticks: it gets a background, a shadow, and rounded corners.</p>
</div>
```

```css example-css
.demo-sticky-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.75rem 0;
  border-radius: var(--pl-radius-md);
  transition: padding var(--pl-dur-3) var(--pl-ease);
}
.demo-sticky-stuck {
  padding: 0.75rem 1rem;
}
```

## Delayed sticking with animation

The `top` option delays the moment it sticks: a number is extra scroll distance in pixels, `100vh` the window height, and a selector the moment that element disappears above the edge. Since the element then appears "out of nowhere," it's worth adding an `animation`.

```html example
<div style="height: 44rem">
  <div class="pl-card pl-card-secondary" data-pl-sticky="offset: 80; top: 200; end: parent; animation: pl-animation-slide-down">
    <div class="pl-card-body">I'll slide in from the top after 200 px of scrolling.</div>
  </div>
  <p class="pl-margin-top">Keep scrolling. The card first scrolls away with the page, then slides in from under the header a moment later. On the way back, it hides with the same animation played in reverse.</p>
</div>
```

## Showing on scroll up

With `show-on-up: true`, the element hides when you scroll down and comes back as soon as you move up. A popular pattern for headers that shouldn't take up space while you read.

```html example
<div style="height: 60rem">
  <div class="pl-card pl-sticky-raised" data-pl-sticky="offset: 80; end: parent; show-on-up: true; animation: pl-animation-slide-down">
    <div class="pl-card-body"><strong>Section header</strong>: scroll down, then a little bit up.</div>
  </div>
  <p class="pl-margin-top">While you read, the header doesn't cover the content. A small move up is all it takes to bring it back.</p>
</div>
```

## Navbar

Sticky pairs well with `.pl-navbar`: once stuck, the bar can get a shadow and a background. A site-wide header usually doesn't need an `end` boundary.

```html
<nav class="pl-navbar pl-sticky-raised" data-pl-sticky="cls-active: pl-navbar-scrolled">
  …
</nav>
```

## From a given width

The `media` option turns sticking on only from a given window width. On phones, the element stays in the normal layout.

```html
<aside data-pl-sticky="offset: 24; end: parent; media: @m">…</aside>
```

## Events

```html example
<div style="height: 26rem">
  <div class="pl-card" id="demo-sticky-events" data-pl-sticky="offset: 80; end: parent">
    <div class="pl-card-body">State: <strong id="demo-sticky-state">in the page layout</strong></div>
  </div>
</div>
```

```js example-js
const sticky = document.querySelector('#demo-sticky-events');
const state = document.querySelector('#demo-sticky-state');

sticky.addEventListener('pl:active', () => (state.textContent = 'stuck (pl:active)'));
sticky.addEventListener('pl:inactive', () => (state.textContent = 'in the page layout (pl:inactive)'));
```

## API

### Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `offset` | number \| string | `0` | Distance from the top edge of the window once stuck (px or `vh`). |
| `top` | number \| string | `0` | Sticking delay: px, `vh`, `%` of the element's height, or a selector of an element that has to be scrolled past first. |
| `end` | boolean \| string | `false` | Bottom boundary: `parent` / `true`, `!.selector` (closest ancestor), or a selector. |
| `bottom` | boolean \| string | `false` | Alias for `end`. |
| `cls-active` | string | `pl-active` | Class added once stuck. |
| `cls-inactive` | string | — | Class added while the element isn't stuck. |
| `animation` | string | `false` | Animation class played when sticking (and in reverse when unsticking), when the element doesn't stick "in place." |
| `show-on-up` | boolean | `false` | Hide when scrolling down, show when scrolling up. |
| `media` | number \| string | `false` | Minimum window width (px), a breakpoint (`@m`), or a media query. |
| `z-index` | number | `--pl-z-sticky` | Custom `z-index` for the stuck element. |

### Events

| Event | Description |
| --- | --- |
| `pl:active` | The element got stuck. |
| `pl:inactive` | The element returned to the page layout (or was hidden). |

### Classes

| Class | Description |
| --- | --- |
| `.pl-sticky` | Added to every element with the component. |
| `.pl-sticky-fixed` | The element is stuck (`position: fixed`). |
| `.pl-sticky-below` | Scrolling has passed the element's original position. |
| `.pl-sticky-end` | The element reached the `end` boundary and moves along with it. |
| `.pl-sticky-placeholder` | Invisible element that holds the stuck element's place. |
| `.pl-sticky-raised` | Modifier: blurred background and shadow once stuck. |

The component sticks relative to the browser window. An ancestor with `transform`, `filter`, or `contain` changes the reference point for `position: fixed`, so avoid them on containers of sticky elements.
