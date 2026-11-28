---
title: Sortable
description: Reorder items by dragging, in lists and wrapping grids, between groups, on touch screens, and with the keyboard.
---

## Basic usage

Add `data-pl-sortable` to a container and its direct children become draggable. A lifted clone follows the pointer, a dashed outline shows where the item will land, and the other items smoothly make room.

```html example narrow
<ul class="pl-sortable" data-pl-sortable style="display: grid; gap: 0.5rem; margin: 0; padding: 0; list-style: none">
  <li class="pl-card pl-card-small"><div class="pl-card-body pl-flex pl-flex-middle" style="gap: 0.75rem"><span>Book a night at the mountain hut</span></div></li>
  <li class="pl-card pl-card-small"><div class="pl-card-body pl-flex pl-flex-middle" style="gap: 0.75rem"><span>Check the weather forecast</span></div></li>
  <li class="pl-card pl-card-small"><div class="pl-card-body pl-flex pl-flex-middle" style="gap: 0.75rem"><span>Sharpen the crampons</span></div></li>
  <li class="pl-card pl-card-small"><div class="pl-card-body pl-flex pl-flex-middle" style="gap: 0.75rem"><span>Buy a trail map</span></div></li>
  <li class="pl-card pl-card-small"><div class="pl-card-body pl-flex pl-flex-middle" style="gap: 0.75rem"><span>Pack the first-aid kit</span></div></li>
</ul>
```

## Grid

Sorting works in two dimensions: in flex and grid layouts, even with items of different sizes.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-2 pl-child-width-1-4@m" data-pl-sortable>
  <div><div class="pl-card"><div class="pl-card-media"><img src="/img/photo-1.svg" alt="" width="1200" height="800"></div><div class="pl-card-body" style="padding: 0.75rem 1rem"><strong>Alpine Meadow</strong></div></div></div><div><div class="pl-card"><div class="pl-card-media"><img src="/img/photo-2.svg" alt="" width="1200" height="800"></div><div class="pl-card-body" style="padding: 0.75rem 1rem"><strong>Crystal Lake</strong></div></div></div><div><div class="pl-card"><div class="pl-card-media"><img src="/img/photo-3.svg" alt="" width="1200" height="800"></div><div class="pl-card-body" style="padding: 0.75rem 1rem"><strong>Sandy Spit</strong></div></div></div><div><div class="pl-card"><div class="pl-card-media"><img src="/img/photo-4.svg" alt="" width="1200" height="800"></div><div class="pl-card-body" style="padding: 0.75rem 1rem"><strong>Table Rock</strong></div></div></div><div><div class="pl-card"><div class="pl-card-media"><img src="/img/photo-5.svg" alt="" width="1200" height="800"></div><div class="pl-card-body" style="padding: 0.75rem 1rem"><strong>Marsh Trail</strong></div></div></div><div><div class="pl-card"><div class="pl-card-media"><img src="/img/photo-6.svg" alt="" width="1200" height="800"></div><div class="pl-card-body" style="padding: 0.75rem 1rem"><strong>Pine Valley</strong></div></div></div><div><div class="pl-card"><div class="pl-card-media"><img src="/img/photo-7.svg" alt="" width="1200" height="800"></div><div class="pl-card-body" style="padding: 0.75rem 1rem"><strong>Blue Lake</strong></div></div></div><div><div class="pl-card"><div class="pl-card-media"><img src="/img/photo-8.svg" alt="" width="1200" height="800"></div><div class="pl-card-body" style="padding: 0.75rem 1rem"><strong>Oak Gorge</strong></div></div></div>
</div>
```

## Handle

The `handle` option limits grabbing to the given element. The `.pl-sortable-handle` class styles it (an empty button draws six dots) and sets `touch-action: none`, so dragging starts immediately on touch screens.

```html example narrow
<ul class="pl-sortable" data-pl-sortable="handle: .pl-sortable-handle" style="display: grid; gap: 0.5rem; margin: 0; padding: 0; list-style: none">
  <li class="pl-card pl-card-small"><div class="pl-card-body pl-flex pl-flex-middle" style="gap: 0.75rem"><button class="pl-sortable-handle" type="button" aria-label="Move"></button><span>Breakfast at the hut</span></div></li>
  <li class="pl-card pl-card-small"><div class="pl-card-body pl-flex pl-flex-middle" style="gap: 0.75rem"><button class="pl-sortable-handle" type="button" aria-label="Move"></button><span>Hit the trail at 6:30</span></div></li>
  <li class="pl-card pl-card-small"><div class="pl-card-body pl-flex pl-flex-middle" style="gap: 0.75rem"><button class="pl-sortable-handle" type="button" aria-label="Move"></button><span>Break by the lake</span></div></li>
  <li class="pl-card pl-card-small"><div class="pl-card-body pl-flex pl-flex-middle" style="gap: 0.75rem"><button class="pl-sortable-handle" type="button" aria-label="Move"></button><span>Return through the meadow</span></div></li>
</ul>
```

## Groups

Lists with the same `group` value swap items with each other. An empty list gets the `.pl-sortable-empty` class and stays a drop target; the hint text comes from the `data-pl-empty` attribute.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-3@s">
  <div>
    <p class="pl-filter-label pl-margin-small-bottom" id="demo-todo-label">To do</p>
    <ul class="pl-sortable" data-pl-sortable="group: demo-zadania" aria-labelledby="demo-todo-label" data-pl-empty="Drop a task here" style="display: grid; align-content: start; gap: 0.5rem; margin: 0; padding: 0; list-style: none; min-height: 4.5rem">
      <li class="pl-card pl-card-small"><div class="pl-card-body pl-flex pl-flex-middle" style="gap: 0.75rem"><span>Buy train tickets</span></div></li>
      <li class="pl-card pl-card-small"><div class="pl-card-body pl-flex pl-flex-middle" style="gap: 0.75rem"><span>Book accommodation</span></div></li>
      <li class="pl-card pl-card-small"><div class="pl-card-body pl-flex pl-flex-middle" style="gap: 0.75rem"><span>Borrow a headlamp</span></div></li>
    </ul>
  </div>
  <div>
    <p class="pl-filter-label pl-margin-small-bottom" id="demo-doing-label">In progress</p>
    <ul class="pl-sortable" data-pl-sortable="group: demo-zadania" aria-labelledby="demo-doing-label" data-pl-empty="Drop a task here" style="display: grid; align-content: start; gap: 0.5rem; margin: 0; padding: 0; list-style: none; min-height: 4.5rem">
      <li class="pl-card pl-card-small"><div class="pl-card-body pl-flex pl-flex-middle" style="gap: 0.75rem"><span>Plan the route</span></div></li>
    </ul>
  </div>
  <div>
    <p class="pl-filter-label pl-margin-small-bottom" id="demo-done-label">Done</p>
    <ul class="pl-sortable" data-pl-sortable="group: demo-zadania" aria-labelledby="demo-done-label" data-pl-empty="Drop a task here" style="display: grid; align-content: start; gap: 0.5rem; margin: 0; padding: 0; list-style: none; min-height: 4.5rem">
      
    </ul>
  </div>
</div>
```

## Touch screens

Sortable uses pointer events, so it works with a mouse, a pen, and a finger. To avoid blocking scrolling in long lists:

- **without a handle**, swiping scrolls the page as usual, and the item lifts after a short press (about ¼ second);
- **with a handle** `.pl-sortable-handle` (it has `touch-action: none`), dragging starts right away.

If you want the whole item to respond instantly to touch as well, give the items `touch-action: none` and set them as the handle. Keep in mind you then can't scroll the page by swiping on them. While dragging near the edge of the window or a scrollable container, the content scrolls on its own.

## Keyboard

Items are focusable (one <kbd>Tab</kbd> stop per list; arrow keys move focus). <kbd>Space</kbd> picks an item up, arrow keys move it (in a grid, vertically too), <kbd>Space</kbd> or <kbd>Enter</kbd> drops it, and <kbd>Esc</kbd> cancels and puts it back where it was. Each step is announced to screen readers in Polish, e.g. "Podniesiono: Sharpen the crampons. Pozycja 3 z 5." ("Picked up: … Position 3 of 5.")

## Events and reading the order

The `toArray('data-id')` method returns the order as a list of attribute values, ready to send to the server.

```html example narrow
<ul class="pl-sortable" id="demo-sortable-order" data-pl-sortable style="display: grid; gap: 0.5rem; margin: 0; padding: 0; list-style: none">
  <li class="pl-card pl-card-small" data-id="coffee"><div class="pl-card-body pl-flex pl-flex-middle" style="gap: 0.75rem"><span>Coffee</span></div></li>
  <li class="pl-card pl-card-small" data-id="tea"><div class="pl-card-body pl-flex pl-flex-middle" style="gap: 0.75rem"><span>Tea</span></div></li>
  <li class="pl-card pl-card-small" data-id="cocoa"><div class="pl-card-body pl-flex pl-flex-middle" style="gap: 0.75rem"><span>Cocoa</span></div></li>
  <li class="pl-card pl-card-small" data-id="lemonade"><div class="pl-card-body pl-flex pl-flex-middle" style="gap: 0.75rem"><span>Lemonade</span></div></li>
</ul>
<p class="pl-text-muted pl-margin-small-top">Order: <code id="demo-sortable-output">coffee, tea, cocoa, lemonade</code></p>
```

```js example-js
const list = document.querySelector('#demo-sortable-order');
const output = document.querySelector('#demo-sortable-output');

list.addEventListener('pl:moved', (event) => {
  const sortable = event.detail.component;
  output.textContent = sortable.toArray('data-id').join(', ');
});
```

## API

### Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `group` | string | — | Group name; lists in the same group swap items. |
| `handle` | string | — | Handle selector. Empty = the whole item. |
| `animation` | number | `200` | Duration of the shifting animation (ms); `0` turns it off. |
| `cls-drag` | string | `pl-sortable-drag` | Class of the lifted clone. |
| `cls-placeholder` | string | `pl-sortable-placeholder` | Class of the drop placeholder. |
| `cls-empty` | string | `pl-sortable-empty` | Class of an empty list. |
| `threshold` | number | `5` | Distance (px) after which mouse dragging starts. |

### Methods

| Method | Description |
| --- | --- |
| `toArray(attribute?)` | Current order: attribute values or, without an argument, the elements themselves. |
| `refresh()` | Refreshes the state after you change the content by hand (also called automatically). |

### Events

| Event | Description |
| --- | --- |
| `pl:start` | Dragging starts (`detail.item`, `detail.from`); can be canceled. |
| `pl:stop` | Dragging ends (`detail.item`, `detail.from`, `detail.to`, `detail.cancelled`). |
| `pl:moved` | An item changed position within the list (`detail.from`, `detail.to`). |
| `pl:added` | An item arrived in this list from another one (`detail.source`). |
| `pl:removed` | An item left this list (`detail.target`). |

### Classes

| Class | Description |
| --- | --- |
| `.pl-sortable` | Container (added automatically). |
| `.pl-sortable-handle` | Grab handle. |
| `.pl-sortable-nodrag` | Part of an item that doesn't start dragging. |
| `.pl-sortable-drag` | Lifted clone. |
| `.pl-sortable-placeholder` | Drop placeholder. |
| `.pl-sortable-empty` | Empty list. |
| `.pl-sortable-grabbed` | Item picked up with the keyboard. |
