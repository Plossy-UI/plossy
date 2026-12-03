---
title: Accordion
description: A list of collapsible sections with smooth height animation, keyboard support, and a full set of ARIA attributes.
---

## Basic usage

Add the `data-pl-accordion` attribute to a container with the `.pl-accordion` class. Each item is a `.pl-accordion-item` with a `.pl-accordion-title` and a `.pl-accordion-content`. An item with the `.pl-open` class starts open.

```html example
<div class="pl-accordion" data-pl-accordion>
  <div class="pl-accordion-item pl-open">
    <button class="pl-accordion-title" type="button">What is Plossy?</button>
    <div class="pl-accordion-content">
      <p>Plossy is a runtime-themable design system: ten complete styles, an OKLCH token engine and dependency-free JavaScript with managed lifecycle.</p>
    </div>
  </div>
  <div class="pl-accordion-item">
    <button class="pl-accordion-title" type="button">Do I need a framework?</button>
    <div class="pl-accordion-content">
      <p>Nope. Components set themselves up from <code>data-pl-*</code> attributes and work in any project.</p>
    </div>
  </div>
  <div class="pl-accordion-item">
    <button class="pl-accordion-title" type="button">How do I change the colors?</button>
    <div class="pl-accordion-content">
      <p>The whole look is built on CSS variables. Override a few tokens and the library matches your brand.</p>
    </div>
  </div>
</div>
```

## Multiple open items

By default, opening one item closes the others. The `multiple: true` option lets you keep several open at once.

```html example
<div class="pl-accordion" data-pl-accordion="multiple: true">
  <div class="pl-accordion-item pl-open">
    <button class="pl-accordion-title" type="button">First item</button>
    <div class="pl-accordion-content">This item stays open when you expand another one.</div>
  </div>
  <div class="pl-accordion-item pl-open">
    <button class="pl-accordion-title" type="button">Second item</button>
    <div class="pl-accordion-content">Both can be visible at the same time.</div>
  </div>
  <div class="pl-accordion-item">
    <button class="pl-accordion-title" type="button">Third item</button>
    <div class="pl-accordion-content">You close each one independently.</div>
  </div>
</div>
```

## Always one open

The `collapsible: false` option won't let you close the last open item.

```html example
<div class="pl-accordion" data-pl-accordion="collapsible: false">
  <div class="pl-accordion-item pl-open">
    <button class="pl-accordion-title" type="button">Shipping</button>
    <div class="pl-accordion-content">We ship orders within 24 hours.</div>
  </div>
  <div class="pl-accordion-item">
    <button class="pl-accordion-title" type="button">Returns</button>
    <div class="pl-accordion-content">You have 30 days to return an item, no questions asked.</div>
  </div>
</div>
```

## Only below a width

The `media` option makes the accordion work only while the condition is met — a number of pixels or a breakpoint shortcut (`@s`, `@m`, `@l`, `@xl`) means "from this width up", a full media query covers the rest. Outside of it every item is shown, the titles stop reacting and lose their icon; the container gets the `.pl-accordion-off` class. Typical use: footer columns that collapse on phones. Titles that are headings (not buttons) read as plain headings then.

```html example
<div class="pl-accordion" data-pl-accordion="media: (max-width: 959px)">
  <div class="pl-accordion-item">
    <h3 class="pl-accordion-title">Products</h3>
    <div class="pl-accordion-content">New arrivals, bestsellers, sale.</div>
  </div>
  <div class="pl-accordion-item">
    <h3 class="pl-accordion-title">Company</h3>
    <div class="pl-accordion-content">About us, contact, terms.</div>
  </div>
</div>
```

When the window crosses the threshold, the accordion switches by itself and remembers which items were open.

## Variants

### Cards

The `.pl-accordion-card` class turns items into separate cards with a shadow.

```html example
<div class="pl-accordion pl-accordion-card" data-pl-accordion>
  <div class="pl-accordion-item pl-open">
    <button class="pl-accordion-title" type="button">Starter plan</button>
    <div class="pl-accordion-content">Everything you need to get started, with unlimited projects.</div>
  </div>
  <div class="pl-accordion-item">
    <button class="pl-accordion-title" type="button">Pro plan</button>
    <div class="pl-accordion-content">Advanced features and priority support.</div>
  </div>
  <div class="pl-accordion-item">
    <button class="pl-accordion-title" type="button">Team plan</button>
    <div class="pl-accordion-content">Shared workspaces and user roles.</div>
  </div>
</div>
```

### Filled

The `.pl-accordion-muted` class gives items a subtle background; the open item takes on the accent color.

```html example
<div class="pl-accordion pl-accordion-muted" data-pl-accordion>
  <div class="pl-accordion-item">
    <button class="pl-accordion-title" type="button">Design</button>
    <div class="pl-accordion-content">Wireframes, prototypes, and the visual system.</div>
  </div>
  <div class="pl-accordion-item pl-open">
    <button class="pl-accordion-title" type="button">Development</button>
    <div class="pl-accordion-content">Building components and integrating with the backend.</div>
  </div>
  <div class="pl-accordion-item">
    <button class="pl-accordion-title" type="button">Maintenance</button>
    <div class="pl-accordion-content">Updates, monitoring, and ongoing improvements.</div>
  </div>
</div>
```

### Small, with icon on the left

The `.pl-accordion-small` and `.pl-accordion-icon-left` modifiers combine with any variant.

```html example
<div class="pl-accordion pl-accordion-small pl-accordion-icon-left" data-pl-accordion>
  <div class="pl-accordion-item">
    <button class="pl-accordion-title" type="button">Account settings</button>
    <div class="pl-accordion-content">Change your email address, password, and notification preferences.</div>
  </div>
  <div class="pl-accordion-item">
    <button class="pl-accordion-title" type="button">Payments</button>
    <div class="pl-accordion-content">Manage payment methods and invoices.</div>
  </div>
</div>
```

## Items added later

The accordion watches its own items: an item added or replaced after the start (for example by an AJAX update of one section) works straight away, without calling anything. An item that replaces an open one stays open.

## Controlling from JavaScript

Get the instance with `Plossy.accordion(element)`. Events are prefixed with `pl:` and bubble.

```html example
<div class="pl-accordion pl-accordion-card" id="demo-accordion" data-pl-accordion>
  <div class="pl-accordion-item">
    <button class="pl-accordion-title" type="button">Item A</button>
    <div class="pl-accordion-content">Content of item A.</div>
  </div>
  <div class="pl-accordion-item">
    <button class="pl-accordion-title" type="button">Item B</button>
    <div class="pl-accordion-content">Content of item B.</div>
  </div>
</div>
<p style="margin-top: 1rem">
  <button class="pl-button pl-button-small" id="demo-accordion-a" type="button">Toggle A</button>
  <button class="pl-button pl-button-small" id="demo-accordion-b" type="button">Show B</button>
  <small id="demo-accordion-log" style="margin-left: .5rem; color: var(--pl-text-muted)"></small>
</p>
```

```js example-js
const accordion = Plossy.accordion('#demo-accordion');

document.querySelector('#demo-accordion-a').addEventListener('click', () => accordion.toggle(0));
document.querySelector('#demo-accordion-b').addEventListener('click', () => accordion.show(1));

accordion.el.addEventListener('pl:shown', (event) => {
  const title = event.detail.item.querySelector('.pl-accordion-title').textContent;
  document.querySelector('#demo-accordion-log').textContent = `Opened: ${title}`;
});
```

## API

### Options

Pass options in the attribute: `data-pl-accordion="multiple: true; duration: 200"`.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `multiple` | boolean | `false` | Lets multiple items be open at once. |
| `collapsible` | boolean | `true` | Lets all items be closed. |
| `active` | number | `null` | Index of the item open on start. |
| `media` | number \| string \| false | `false` | Works as an accordion only while this matches (px, `@m` or a media query); otherwise everything is shown. |
| `duration` | number | `380` | Animation duration in milliseconds. |

### Methods

| Method | Description |
| --- | --- |
| `toggle(item)` | Toggles an item (index or element). |
| `show(item)` | Opens an item. |
| `hide(item)` | Closes an item. |

### Events

| Event | Description |
| --- | --- |
| `pl:beforeshow` | Before opening. Can be canceled with `preventDefault()`. |
| `pl:show` | Opening animation starts. |
| `pl:shown` | Opening animation has finished. |
| `pl:beforehide` | Before closing. Can be canceled. |
| `pl:hide` | Closing animation starts. |
| `pl:hidden` | Closing animation has finished. |

### Classes

| Class | Description |
| --- | --- |
| `.pl-accordion` | Container. |
| `.pl-accordion-item` | A single item; `.pl-open` marks it as open. |
| `.pl-accordion-title` | Clickable title. |
| `.pl-accordion-content` | Collapsible content. |
| `.pl-accordion-off` | Added by JS while the `media` option does not match. |
| `.pl-accordion-card` | Card variant. |
| `.pl-accordion-muted` | Filled variant. |
| `.pl-accordion-small` | Smaller size. |
| `.pl-accordion-icon-left` | Icon on the left side. |
