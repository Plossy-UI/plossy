---
title: Scroll
description: Smooth scrolling to anchors with control over duration, easing, and offset from the edge. Updates the URL and moves focus to the target.
---

## Basic usage

Add `data-pl-scroll` to an anchor link. Scrolling happens in the target's closest scrollable container, or in the window if there isn't one.

```html example
<p>
  <a class="pl-button pl-button-primary" href="#demo-scroll-end" data-pl-scroll>Scroll to the end of the list</a>
</p>
<div class="pl-card" style="height: 16rem; overflow: auto" tabindex="0" role="region" aria-label="Scrollable content">
  <div class="pl-card-body">
    <h4 id="demo-scroll-start">Changelog</h4>
    <p><strong>3.4</strong>: new message template editor and PDF export.</p>
    <p><strong>3.3</strong>: keyboard shortcuts in the task list, faster search.</p>
    <p><strong>3.2</strong>: calendar integration, deadline reminders.</p>
    <p><strong>3.1</strong>: dark theme and accessibility settings.</p>
    <p><strong>3.0</strong>: completely rebuilt project dashboard.</p>
    <p><strong>2.9</strong>: data import from spreadsheets.</p>
    <p><strong>2.8</strong>: roles and permissions in teams.</p>
    <p id="demo-scroll-end"><strong>2.7</strong>: first public release. <a href="#demo-scroll-start" data-pl-scroll>Back to top</a></p>
  </div>
</div>
```

## Offset from the edge

`offset` leaves space above the target, which helps when a sticky header covers the page. The button below scrolls the whole page to the API section, stopping 96 px before it.

```html example center
<a class="pl-button" href="#api" data-pl-scroll="offset: 96">Go to API</a>
```

A bare number in the attribute (`data-pl-scroll="96"`) also sets `offset`.

## Duration and easing

`duration` is the time in milliseconds (`auto` by default, based on distance), and `easing` picks the motion curve.

```html example
<p class="pl-flex" style="flex-wrap: wrap; gap: .5rem">
  <a class="pl-button pl-button-small" href="#demo-scroll-b" data-pl-scroll="duration: 1500; easing: linear">linear · 1500 ms</a>
  <a class="pl-button pl-button-small" href="#demo-scroll-b" data-pl-scroll="duration: 900; easing: ease-out">ease-out · 900 ms</a>
  <a class="pl-button pl-button-small" href="#demo-scroll-b" data-pl-scroll="duration: 900; easing: spring">spring · 900 ms</a>
  <a class="pl-button pl-button-small" href="#demo-scroll-a" data-pl-scroll="duration: 300">Back · 300 ms</a>
</p>
<div class="pl-card" style="height: 14rem; overflow: auto" tabindex="0" role="region" aria-label="Scrollable content">
  <div class="pl-card-body">
    <p id="demo-scroll-a"><strong>Start.</strong> Pick one of the buttons above and compare how the motion feels.</p>
    <div style="height: 40rem; border-left: 2px dashed var(--pl-border-strong); margin-left: .5rem"></div>
    <p id="demo-scroll-b"><strong>End.</strong> We made it.</p>
  </div>
</div>
```

The user can interrupt the animation at any time with the mouse wheel, touch, or scroll keys. When reduced motion is on in the system, the page jumps to the target without animating.

## URL and focus

After scrolling, the component adds the anchor to the URL and moves focus to the target, so further keyboard navigation starts in the right place. Both behaviors can be turned off.

```html
<a href="#kontakt" data-pl-scroll="hash: false; focus: false">Contact</a>
```

## From JavaScript

`Plossy.scroll.to(target, options)` scrolls without any markup. It returns a `Promise` that resolves to `true` once the target is reached, or `false` if the user interrupted the motion.

```html example
<p>
  <button class="pl-button" id="demo-scroll-js" type="button">Scroll to the last row</button>
  <small id="demo-scroll-log" style="margin-left: .5rem; color: var(--pl-text-muted)"></small>
</p>
<div class="pl-card" id="demo-scroll-box" style="height: 12rem; overflow: auto" tabindex="0" role="region" aria-label="Invoice list">
  <div class="pl-card-body">
    <p>Invoice 03/2025: paid</p>
    <p>Invoice 04/2025: paid</p>
    <p>Invoice 05/2025: paid</p>
    <p>Invoice 06/2025: paid</p>
    <p>Invoice 07/2025: paid</p>
    <p>Invoice 08/2025: paid</p>
    <p id="demo-scroll-last">Invoice 09/2025: awaiting payment</p>
  </div>
</div>
```

```js example-js
const log = document.querySelector('#demo-scroll-log');

document.querySelector('#demo-scroll-js').addEventListener('click', async () => {
  log.textContent = 'Scrolling…';
  const done = await Plossy.scroll.to('#demo-scroll-last', { duration: 800, easing: 'ease-out' });
  log.textContent = done ? 'Done.' : 'Interrupted.';
});
```

For a button or another non-link trigger, set `data-pl-scroll-target` to a CSS selector or an anchor. CSS selectors such as `.contact` scroll without changing the address.

## API

### Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `offset` | number | `0` | Space above the target, px. |
| `duration` | number \| string | `auto` | Animation duration in ms; `auto` picks it based on distance (280–1100 ms). |
| `easing` | string | `ease-in-out` | `linear`, `ease-in`, `ease-out`, `ease-in-out`, `spring`. |
| `hash` | boolean | `true` | Updates the page URL after a completed scroll to an anchor. |
| `focus` | boolean | `true` | Moves focus to the target after scrolling. |

### Methods

| Method | Description |
| --- | --- |
| `scrollTo(target?)` | Scrolls to the instance's target, or to the given selector / element. |
| `Plossy.scroll.to(target, options)` | Static function. `target` is a selector, element, or position in px; options: `offset`, `duration`, `easing` (a name or a `t => number` function), `container`. |

### Events

| Event | Description |
| --- | --- |
| `pl:beforescroll` | Before scrolling; `detail.target`. Can be canceled with `preventDefault()`. |
| `pl:scrolled` | When finished; `detail.target`, `detail.completed` (`false` if interrupted). |
