---
title: Offcanvas
description: A panel that slides in from the edge of the screen — for mobile navigation, a cart or filters. Built on the native dialog element, with a springy entrance and a floating variant.
---

## Basic usage

An offcanvas is a `<dialog class="pl-offcanvas">` element with the `data-pl-offcanvas` attribute and a `.pl-offcanvas-bar` panel inside. Any element with `data-pl-offcanvas-open="#id"` opens it; it closes via an element with `data-pl-offcanvas-close`, the <kbd>Esc</kbd> key, a click on the backdrop, or — on touch screens — a swipe of the panel toward its edge.

```html example center
<button class="pl-button pl-button-primary" type="button" data-pl-offcanvas-open="#demo-offcanvas">Open panel</button>

<dialog class="pl-offcanvas" id="demo-offcanvas" data-pl-offcanvas>
  <div class="pl-offcanvas-bar">
    <button class="pl-close pl-offcanvas-close" type="button" aria-label="Close" data-pl-offcanvas-close></button>
    <h3 class="pl-offcanvas-title">Pine Workshop</h3>
    <p>We design and build solid wood furniture — made to measure, in small batches, in our workshop just outside Portland.</p>
    <p>Come visit Monday to Friday, 9 AM–5 PM.</p>
    <button class="pl-button" type="button" data-pl-offcanvas-close>Close panel</button>
  </div>
</dialog>
```

The panel also works with the Toggle component: `<button data-pl-toggle="#demo-offcanvas">`.

## Side

The `side` option picks the edge: `left` (default), `right`, `top` or `bottom`. You can pass just the value as a shorthand: `data-pl-offcanvas="right"`.

```html example center
<button class="pl-button" type="button" data-pl-offcanvas-open="#demo-offcanvas-left">From the left</button>
<button class="pl-button" type="button" data-pl-offcanvas-open="#demo-offcanvas-right">From the right</button>
<button class="pl-button" type="button" data-pl-offcanvas-open="#demo-offcanvas-top">From the top</button>
<button class="pl-button" type="button" data-pl-offcanvas-open="#demo-offcanvas-bottom">From the bottom</button>

<dialog class="pl-offcanvas" id="demo-offcanvas-left" data-pl-offcanvas="side: left">
  <div class="pl-offcanvas-bar">
    <button class="pl-close pl-offcanvas-close" type="button" aria-label="Close" data-pl-offcanvas-close></button>
    <h3 class="pl-offcanvas-title">Left edge</h3>
    <p>The classic spot for the main navigation on mobile.</p>
  </div>
</dialog>

<dialog class="pl-offcanvas" id="demo-offcanvas-right" data-pl-offcanvas="side: right">
  <div class="pl-offcanvas-bar">
    <button class="pl-close pl-offcanvas-close" type="button" aria-label="Close" data-pl-offcanvas-close></button>
    <h3 class="pl-offcanvas-title">Right edge</h3>
    <p>A good spot for a cart, record details or settings.</p>
  </div>
</dialog>

<dialog class="pl-offcanvas" id="demo-offcanvas-top" data-pl-offcanvas="side: top">
  <div class="pl-offcanvas-bar">
    <button class="pl-close pl-offcanvas-close" type="button" aria-label="Close" data-pl-offcanvas-close></button>
    <h3 class="pl-offcanvas-title">Top edge</h3>
    <p>A panel from the top is as tall as its content — it works well as a search bar or an announcement.</p>
  </div>
</dialog>

<dialog class="pl-offcanvas" id="demo-offcanvas-bottom" data-pl-offcanvas="side: bottom">
  <div class="pl-offcanvas-bar">
    <button class="pl-close pl-offcanvas-close" type="button" aria-label="Close" data-pl-offcanvas-close></button>
    <h3 class="pl-offcanvas-title">Bottom edge</h3>
    <p>A panel from the bottom is comfortable on phones — it sits within thumb's reach. Set its height with the <code>--pl-offcanvas-height</code> variable.</p>
  </div>
</dialog>
```

## Sections

For more complex panels, use the `.pl-offcanvas-header`, `.pl-offcanvas-body` and `.pl-offcanvas-footer` sections. The header and footer stay put, and only the content scrolls.

```html example center
<button class="pl-button" type="button" data-pl-offcanvas-open="#demo-offcanvas-cart">Cart (3)</button>

<dialog class="pl-offcanvas" id="demo-offcanvas-cart" data-pl-offcanvas="side: right">
  <div class="pl-offcanvas-bar">
    <div class="pl-offcanvas-header">
      <h3 class="pl-offcanvas-title">Your cart</h3>
      <button class="pl-close" type="button" aria-label="Close" data-pl-offcanvas-close></button>
    </div>
    <div class="pl-offcanvas-body">
      <div class="pl-flex pl-flex-middle" style="gap: .85rem; margin-bottom: 1.1rem">
        <img src="/img/photo-2.svg" alt="" width="64" height="64" style="width: 64px; height: 64px; border-radius: var(--pl-radius-md); object-fit: cover">
        <div style="flex: 1">
          <strong>Mist table lamp</strong><br>
          <small style="color: var(--pl-text-muted)">1 × $89.00</small>
        </div>
      </div>
      <div class="pl-flex pl-flex-middle" style="gap: .85rem; margin-bottom: 1.1rem">
        <img src="/img/photo-5.svg" alt="" width="64" height="64" style="width: 64px; height: 64px; border-radius: var(--pl-radius-md); object-fit: cover">
        <div style="flex: 1">
          <strong>Pebble ceramic vase</strong><br>
          <small style="color: var(--pl-text-muted)">2 × $34.00</small>
        </div>
      </div>
      <div class="pl-flex pl-flex-middle" style="gap: .85rem">
        <img src="/img/photo-7.svg" alt="" width="64" height="64" style="width: 64px; height: 64px; border-radius: var(--pl-radius-md); object-fit: cover">
        <div style="flex: 1">
          <strong>Frost wool blanket</strong><br>
          <small style="color: var(--pl-text-muted)">1 × $119.00</small>
        </div>
      </div>
    </div>
    <div class="pl-offcanvas-footer">
      <div class="pl-flex pl-flex-between" style="flex-basis: 100%; margin-bottom: .35rem">
        <span style="color: var(--pl-text-muted)">Total</span>
        <strong>$276.00</strong>
      </div>
      <button class="pl-button" type="button" data-pl-offcanvas-close>Continue shopping</button>
      <button class="pl-button pl-button-primary" type="button" data-pl-offcanvas-close>Checkout</button>
    </div>
  </div>
</dialog>
```

## Floating variant

The `.pl-offcanvas-floating` class lifts the panel off the edge: it gets a margin, rounded corners and a soft shadow. It's a Plossy signature — this is where the springy entrance shows best.

```html example center
<button class="pl-button pl-button-primary" type="button" data-pl-offcanvas-open="#demo-offcanvas-floating">Floating from the left</button>
<button class="pl-button" type="button" data-pl-offcanvas-open="#demo-offcanvas-floating-right">Floating from the right</button>
<button class="pl-button" type="button" data-pl-offcanvas-open="#demo-offcanvas-floating-bottom">Floating from the bottom</button>

<dialog class="pl-offcanvas pl-offcanvas-floating" id="demo-offcanvas-floating" data-pl-offcanvas>
  <div class="pl-offcanvas-bar">
    <button class="pl-close pl-offcanvas-close" type="button" aria-label="Close" data-pl-offcanvas-close></button>
    <ul class="pl-nav pl-nav-primary">
      <li class="pl-active"><a href="#">Home</a></li>
      <li><a href="#">Collections</a></li>
      <li><a href="#">Workshop</a></li>
      <li><a href="#">Journal</a></li>
      <li><a href="#">Contact</a></li>
    </ul>
    <p style="margin-top: auto; color: var(--pl-text-muted); font-size: var(--pl-text-sm)">12 Joiner Street, Portland<br>Mon–Fri 9 AM–5 PM</p>
  </div>
</dialog>

<dialog class="pl-offcanvas pl-offcanvas-floating" id="demo-offcanvas-floating-right" data-pl-offcanvas="side: right">
  <div class="pl-offcanvas-bar">
    <div class="pl-offcanvas-header">
      <h3 class="pl-offcanvas-title">Notifications</h3>
      <button class="pl-close" type="button" aria-label="Close" data-pl-offcanvas-close></button>
    </div>
    <div class="pl-offcanvas-body">
      <p><strong>Grażyna Nowak</strong> commented on the "Catalog 2027" project.<br><small style="color: var(--pl-text-muted)">5 minutes ago</small></p>
      <p><strong>Export finished.</strong> The PDF file is ready to download.<br><small style="color: var(--pl-text-muted)">an hour ago</small></p>
      <p><strong>Janusz Kowalski</strong> invited you to the "Marketing" team.<br><small style="color: var(--pl-text-muted)">yesterday</small></p>
    </div>
    <div class="pl-offcanvas-footer">
      <button class="pl-button" type="button" data-pl-offcanvas-close>Mark as read</button>
    </div>
  </div>
</dialog>

<dialog class="pl-offcanvas pl-offcanvas-floating" id="demo-offcanvas-floating-bottom" data-pl-offcanvas="side: bottom">
  <div class="pl-offcanvas-bar">
    <div class="pl-offcanvas-handle"></div>
    <div class="pl-offcanvas-body">
      <h3 class="pl-offcanvas-title">This site uses cookies</h3>
      <p style="color: var(--pl-text-muted)">Essential cookies keep the site running. With your consent, we'll also use analytics cookies to improve our content.</p>
      <div class="pl-flex" style="gap: .5rem; flex-wrap: wrap">
        <button class="pl-button pl-button-primary" type="button" data-pl-offcanvas-close>Accept all</button>
        <button class="pl-button" type="button" data-pl-offcanvas-close>Essential only</button>
      </div>
    </div>
  </div>
</dialog>
```

## Width

The `.pl-offcanvas-small` and `.pl-offcanvas-large` classes on the `<dialog>` element (or `.pl-offcanvas-bar-small` / `.pl-offcanvas-bar-large` on the panel) change the width. Set any value with the `--pl-offcanvas-width` variable.

```html example center
<button class="pl-button" type="button" data-pl-offcanvas-open="#demo-offcanvas-small">Narrow</button>
<button class="pl-button" type="button" data-pl-offcanvas-open="#demo-offcanvas-large">Wide</button>

<dialog class="pl-offcanvas pl-offcanvas-small" id="demo-offcanvas-small" data-pl-offcanvas>
  <div class="pl-offcanvas-bar">
    <button class="pl-close pl-offcanvas-close" type="button" aria-label="Close" data-pl-offcanvas-close></button>
    <h3 class="pl-offcanvas-title">Narrow panel</h3>
    <p>16rem — just right for a short menu.</p>
  </div>
</dialog>

<dialog class="pl-offcanvas pl-offcanvas-large" id="demo-offcanvas-large" data-pl-offcanvas="side: right">
  <div class="pl-offcanvas-bar">
    <button class="pl-close pl-offcanvas-close" type="button" aria-label="Close" data-pl-offcanvas-close></button>
    <h3 class="pl-offcanvas-title">Wide panel</h3>
    <p>28rem — fits a form, a document preview or order details.</p>
  </div>
</dialog>
```

## Mobile navigation

A typical use: a site menu built from the Nav component. Clicking a link to an anchor on the same page (`href="#section"`) closes the panel automatically.

```html example center
<button class="pl-button" type="button" data-pl-offcanvas-open="#demo-offcanvas-nav" aria-label="Open menu">
  <span data-pl-icon="menu"></span> Menu
</button>

<dialog class="pl-offcanvas" id="demo-offcanvas-nav" data-pl-offcanvas aria-label="Main menu">
  <div class="pl-offcanvas-bar">
    <div class="pl-offcanvas-header">
      <h3 class="pl-offcanvas-title">Menu</h3>
      <button class="pl-close" type="button" aria-label="Close" data-pl-offcanvas-close></button>
    </div>
    <div class="pl-offcanvas-body">
      <ul class="pl-nav pl-nav-default">
        <li class="pl-nav-header">Shop</li>
        <li class="pl-active"><a href="#">New arrivals</a></li>
        <li><a href="#">Furniture</a></li>
        <li><a href="#">Lighting</a></li>
        <li><a href="#">Textiles</a></li>
        <li class="pl-nav-divider"></li>
        <li class="pl-nav-header">Help</li>
        <li><a href="#">Shipping and returns</a></li>
        <li><a href="#">Contact</a></li>
      </ul>
    </div>
    <div class="pl-offcanvas-footer">
      <button class="pl-button pl-button-primary" type="button" data-pl-offcanvas-close>Log in</button>
    </div>
  </div>
</dialog>
```

## Filter panel

On narrow screens, an offcanvas makes a great replacement for a sidebar column of filters.

```html example center
<button class="pl-button" type="button" data-pl-offcanvas-open="#demo-offcanvas-filters">Filters</button>

<dialog class="pl-offcanvas" id="demo-offcanvas-filters" data-pl-offcanvas="side: right">
  <div class="pl-offcanvas-bar">
    <div class="pl-offcanvas-header">
      <h3 class="pl-offcanvas-title">Filters</h3>
      <button class="pl-close" type="button" aria-label="Close" data-pl-offcanvas-close></button>
    </div>
    <div class="pl-offcanvas-body">
      <fieldset style="border: 0; padding: 0; margin: 0 0 1.5rem">
        <legend style="font-weight: 600; margin-bottom: .6rem">Category</legend>
        <label style="display: block; margin-bottom: .4rem"><input class="pl-checkbox" type="checkbox" checked> Chairs</label>
        <label style="display: block; margin-bottom: .4rem"><input class="pl-checkbox" type="checkbox"> Tables</label>
        <label style="display: block; margin-bottom: .4rem"><input class="pl-checkbox" type="checkbox"> Bookcases</label>
        <label style="display: block"><input class="pl-checkbox" type="checkbox"> Dressers</label>
      </fieldset>
      <fieldset style="border: 0; padding: 0; margin: 0">
        <legend style="font-weight: 600; margin-bottom: .6rem">Material</legend>
        <label style="display: block; margin-bottom: .4rem"><input class="pl-radio" type="radio" name="demo-material" checked> Oak</label>
        <label style="display: block; margin-bottom: .4rem"><input class="pl-radio" type="radio" name="demo-material"> Ash</label>
        <label style="display: block"><input class="pl-radio" type="radio" name="demo-material"> Walnut</label>
      </fieldset>
    </div>
    <div class="pl-offcanvas-footer">
      <button class="pl-button" type="button" data-pl-offcanvas-close>Clear</button>
      <button class="pl-button pl-button-primary" type="button" data-pl-offcanvas-close>Show 48 products</button>
    </div>
  </div>
</dialog>
```

## No overlay

The `overlay: false` option turns off the backdrop dimming and blur. The panel is still modal — a click outside it closes it. With `backdrop-close: false`, only the close button or the <kbd>Esc</kbd> key will close it.

```html example center
<button class="pl-button" type="button" data-pl-offcanvas-open="#demo-offcanvas-plain">No overlay</button>
<button class="pl-button" type="button" data-pl-offcanvas-open="#demo-offcanvas-locked">Backdrop doesn't close</button>

<dialog class="pl-offcanvas pl-offcanvas-floating" id="demo-offcanvas-plain" data-pl-offcanvas="side: right; overlay: false">
  <div class="pl-offcanvas-bar">
    <button class="pl-close pl-offcanvas-close" type="button" aria-label="Close" data-pl-offcanvas-close></button>
    <h3 class="pl-offcanvas-title">Help</h3>
    <p>The page stays fully visible, so you can compare it with the panel's content.</p>
  </div>
</dialog>

<dialog class="pl-offcanvas" id="demo-offcanvas-locked" data-pl-offcanvas="backdrop-close: false">
  <div class="pl-offcanvas-bar">
    <button class="pl-close pl-offcanvas-close" type="button" aria-label="Close" data-pl-offcanvas-close></button>
    <h3 class="pl-offcanvas-title">Setup wizard</h3>
    <p>Clicking the backdrop does nothing — use the close button or the Esc key.</p>
  </div>
</dialog>
```

## Controlling from JavaScript

Get an instance with `Plossy.offcanvas(element)`. The events are the same as for the modal.

```html example center
<button class="pl-button" id="demo-offcanvas-js-open" type="button">Open from JavaScript</button>
<small id="demo-offcanvas-js-log" style="color: var(--pl-text-muted)">—</small>

<dialog class="pl-offcanvas pl-offcanvas-floating" id="demo-offcanvas-js" data-pl-offcanvas="side: right">
  <div class="pl-offcanvas-bar">
    <button class="pl-close pl-offcanvas-close" type="button" aria-label="Close" data-pl-offcanvas-close></button>
    <h3 class="pl-offcanvas-title">Code-driven panel</h3>
    <p>The <code>show()</code> method opened it.</p>
  </div>
</dialog>
```

```js example-js
const panel = Plossy.offcanvas('#demo-offcanvas-js');
const log = document.querySelector('#demo-offcanvas-js-log');

document.querySelector('#demo-offcanvas-js-open').addEventListener('click', () => panel.show());

['show', 'shown', 'hide', 'hidden'].forEach((type) => {
  panel.el.addEventListener(`pl:${type}`, () => (log.textContent = `Event: pl:${type}`));
});
```

## API

### Options

Pass options in the attribute: `data-pl-offcanvas="side: right; overlay: false"`.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `side` | string | `left` | Edge: `left`, `right`, `top` or `bottom`. |
| `overlay` | boolean | `true` | Backdrop dimming and blur. |
| `backdrop-close` | boolean | `true` | A click on the backdrop closes the panel. |
| `esc-close` | boolean | `true` | The Esc key closes the panel. |
| `swipe` | boolean | `true` | Close with a swipe gesture (side panels, touch screens). |
| `anchor-close` | boolean | `true` | A click on an anchor link (`#section`) closes the panel. |
| `stack` | boolean | `false` | Lets the panel open on top of another overlay instead of replacing it. |

### Attributes

| Attribute | Description |
| --- | --- |
| `data-pl-offcanvas` | Initializes the panel on a `<dialog>` element. |
| `data-pl-offcanvas-open="#id"` | Opens the given panel on click. |
| `data-pl-offcanvas-close` | Closes the panel it's inside. |
| `data-pl-toggle="#id"` | Toggles the panel through the Toggle component. |

### Methods

| Method | Description |
| --- | --- |
| `show()` | Opens the panel. Returns a Promise that resolves after the animation. |
| `hide()` | Closes the panel. Returns a Promise that resolves after the animation. |
| `toggle()` | Toggles the panel. |

### Events

| Event | Description |
| --- | --- |
| `pl:beforeshow` | Before opening. Can be canceled with `preventDefault()`. |
| `pl:show` | The panel has opened; the animation starts. |
| `pl:shown` | After the opening animation finishes. |
| `pl:beforehide` | Before closing. Can be canceled. |
| `pl:hide` | The closing animation starts. |
| `pl:hidden` | The layer has closed and focus restoration is complete. |

On close, Modal and Offcanvas preserve valid focus placed by the application. Otherwise they try the original opener, then an available replacement with its `id` or `data-pl-focus-key`. If neither is available, they use the first tabbable control in the active dialog or the opener’s saved workflow context. When that context has no available control, the browser’s focus is left as it is.

### Classes

| Class | Description |
| --- | --- |
| `.pl-offcanvas` | The `<dialog>` element — a transparent full-screen layer. |
| `.pl-offcanvas-bar` | The visible panel. |
| `.pl-offcanvas-header` | Header with the title and the close button. |
| `.pl-offcanvas-title` | Panel title. |
| `.pl-offcanvas-body` | Scrollable content. |
| `.pl-offcanvas-footer` | Footer with buttons. |
| `.pl-offcanvas-close` | Close button in the corner of the panel (without a header). |
| `.pl-offcanvas-handle` | Drag handle for panels sliding in from the bottom. |
| `.pl-offcanvas-floating` | Floating variant — margin, rounded corners, shadow. |
| `.pl-offcanvas-small` `.pl-offcanvas-large` | Panel width. |
| `.pl-offcanvas-left` `.pl-offcanvas-right` `.pl-offcanvas-top` `.pl-offcanvas-bottom` | Side — set automatically from the `side` option. |
| `.pl-offcanvas-no-overlay` | No dimming — set from the `overlay` option. |
