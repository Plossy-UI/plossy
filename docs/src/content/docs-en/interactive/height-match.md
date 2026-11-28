---
title: Height
description: Two height helpers. Match the height of several elements, or set a minimum height based on the browser window.
---

## Matching heights

`data-pl-height-match` gives the targeted elements the height of the tallest one. It's useful where CSS grid isn't enough: when the elements you need to align are nested deeper or sit in different containers.

```html example
<div class="pl-grid pl-child-width-1-3@s" style="align-items: start" data-pl-height-match="target: > * > .pl-card">
  <div>
    <div class="pl-card"><div class="pl-card-body">
      <h4 class="pl-card-title">Starter</h4>
      <p>One project and basic stats.</p>
    </div></div>
  </div>
  <div>
    <div class="pl-card"><div class="pl-card-body">
      <h4 class="pl-card-title">Pro</h4>
      <p>Unlimited projects, a custom domain, data export, priority support, and early access to new features.</p>
    </div></div>
  </div>
  <div>
    <div class="pl-card"><div class="pl-card-body">
      <h4 class="pl-card-title">Team</h4>
      <p>Roles, permissions, and shared workspaces.</p>
    </div></div>
  </div>
</div>
```

## Elements inside cards

The `target` selector can reach as deep as you like. Here only the titles are matched, so the descriptions start on the same line even though the headings differ in length.

```html example
<div class="pl-grid pl-child-width-1-3@s" data-pl-height-match="target: .pl-card-title">
  <div>
    <div class="pl-card"><div class="pl-card-body">
      <h4 class="pl-card-title">Analytics</h4>
      <p>Reports refreshed every hour.</p>
    </div></div>
  </div>
  <div>
    <div class="pl-card"><div class="pl-card-body">
      <h4 class="pl-card-title">Automatic reminders about upcoming payment deadlines</h4>
      <p>Sent by email and text message.</p>
    </div></div>
  </div>
  <div>
    <div class="pl-card"><div class="pl-card-body">
      <h4 class="pl-card-title">Accounting integrations</h4>
      <p>Export to popular apps.</p>
    </div></div>
  </div>
</div>
```

## Rows

By default (`row: true`), heights are matched separately in each visual row, so after the grid wraps, the second row doesn't inherit the first row's height. With `row: false`, all elements get one height.

```html example
<div class="pl-grid pl-child-width-1-2" style="align-items: start" data-pl-height-match="target: > * > .pl-card; row: false">
  <div><div class="pl-card pl-card-muted"><div class="pl-card-body">Short content.</div></div></div>
  <div><div class="pl-card pl-card-muted"><div class="pl-card-body">The longest card in the whole group. It sets the height for all the others, including those in the next row.</div></div></div>
  <div><div class="pl-card pl-card-muted"><div class="pl-card-body">Second row.</div></div></div>
  <div><div class="pl-card pl-card-muted"><div class="pl-card-body">Same height as above.</div></div></div>
</div>
```

## Reacting to changes

The component watches the elements' size and content, so matching updates after the window is resized, fonts load, or content is added.

```html example
<div class="pl-grid pl-child-width-1-2" style="align-items: start" data-pl-height-match="target: > * > .pl-card">
  <div><div class="pl-card"><div class="pl-card-body" id="demo-height-grow">Click the button to add content to this card.</div></div></div>
  <div><div class="pl-card"><div class="pl-card-body">This card will adjust on its own.</div></div></div>
</div>
<p class="pl-margin-top"><button class="pl-button pl-button-small" id="demo-height-add" type="button">Add a paragraph</button></p>
```

```js example-js
document.querySelector('#demo-height-add').addEventListener('click', () => {
  const paragraph = document.createElement('p');
  paragraph.textContent = 'Another paragraph with more details about the order.';
  document.querySelector('#demo-height-grow').append(paragraph);
});
```

## Viewport height

`data-pl-height-viewport` sets the element's `min-height` to the window height, perfect for a page's opening section. Content taller than the window still fits, because it's only a minimum height.

```html
<section class="pl-section pl-flex pl-flex-middle" data-pl-height-viewport>
  <div class="pl-container">…</div>
</section>
```

### Subtracting the header and footer

`offset-top: true` subtracts the element's distance from the top of the page (e.g. the height of a navbar above it). `offset-bottom` subtracts space at the bottom: `true` means the height of the next element, a number up to 100 means a percentage of the window height, a larger number or a value with a unit means pixels, and a selector means the height of that element.

```html
<header class="pl-navbar">…</header>
<section data-pl-height-viewport="offset-top: true; offset-bottom: 20">
  I fill the window below the header, leaving 20% at the bottom as a teaser for the next section.
</section>
```

In the preview below, the section takes up half the window height (`offset-bottom: 50`), but no less than 240 px (`min`).

```html example flush
<div class="pl-flex pl-flex-center pl-flex-middle" style="background: var(--pl-primary-soft); text-align: center" data-pl-height-viewport="offset-bottom: 50; min: 240">
  <div>
    <h3 style="margin: 0">Half the window</h3>
    <p style="margin: .25rem 0 0">Resize the browser window to see it react.</p>
  </div>
</div>
```

### Filling the page

`expand: true` stretches the element by however much the page is short of the full window height, so the footer stays at the bottom edge even on nearly empty pages.

```html
<header>…</header>
<main data-pl-height-viewport="expand: true">…</main>
<footer>…</footer>
```

## API

### Options — height-match

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `target` | string | `> *` | Selector of the elements to match. |
| `row` | boolean | `true` | Match separately in each visual row. |

### Options — height-viewport

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `offset-top` | boolean \| number | `false` | `true`: subtract the element's position from the top of the page; number: pixels. |
| `offset-bottom` | boolean \| number \| string | `false` | `true`: height of the next element; 1–100: percentage of the window; above 100 or with a unit: a length; selector: that element's height. |
| `expand` | boolean | `false` | Stretch the element so the page fills the window. |
| `min` | number | `0` | Minimum height in pixels. |

### Events

| Event | Component | Description |
| --- | --- | --- |
| `pl:match` | height-match | After each match; `detail.targets`. |
| `pl:resize` | height-viewport | After the height is recalculated; `detail.height`. |

Both components set `min-height` as an inline style, so don't override it with your own `!important`.
