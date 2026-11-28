---
title: Toggle
description: A do-it-all toggle. Shows and hides any element, toggles classes, opens modals and offcanvas panels. Takes care of ARIA attributes for you.
---

## Basic usage

Add `data-pl-toggle` with a target selector. Without any other options, it toggles the `hidden` attribute. The toggle gets `aria-expanded`, `aria-controls`, and the `.pl-active` class while the target is visible.

```html example
<button class="pl-button pl-button-primary" type="button" data-pl-toggle="#demo-toggle-basic">Show order details</button>

<div class="pl-card pl-margin-top" id="demo-toggle-basic" hidden>
  <div class="pl-card-body">
    <h3 class="pl-card-title">Order #2025/1184</h3>
    <p>The package shipped on March 12 and is on its way to the pickup point in Seattle.</p>
  </div>
</div>
```

A link with `href="#id"` doesn't need an attribute value; the target comes from the URL.

```html example
<a href="#demo-toggle-href" data-pl-toggle>Why do we ask for your phone number?</a>

<p id="demo-toggle-href" hidden>The courier will only call if nobody's home at the given address. We never use your number for marketing.</p>
```

## Smooth animation

The `animation: true` option expands and collapses the target with a height animation.

```html example
<button class="pl-button" type="button" data-pl-toggle="target: #demo-toggle-height; animation: true">Promotion terms</button>

<div class="pl-card pl-card-muted pl-margin-top" id="demo-toggle-height" hidden>
  <div class="pl-card-body">
    <p>The promotion runs from April 1 to April 30. The 15% discount is applied automatically in the cart on orders over $50 and can't be combined with other codes.</p>
    <p>Items bought on promotion can be returned on the usual terms: you have 30 days.</p>
  </div>
</div>
```

Instead of `true`, you can give an animation class; it plays in reverse when hiding. Two comma-separated classes set the entrance and exit separately.

```html example row
<button class="pl-button" type="button" data-pl-toggle="target: #demo-toggle-fade; animation: pl-animation-fade">Fade</button>
<button class="pl-button" type="button" data-pl-toggle="target: #demo-toggle-scale; animation: pl-animation-scale-up">Scale</button>
<button class="pl-button" type="button" data-pl-toggle="target: #demo-toggle-slide; animation: pl-animation-slide-up, pl-animation-fade pl-animation-reverse">Slide in / fade out</button>

<span class="pl-label" id="demo-toggle-fade" hidden>Saved</span>
<span class="pl-label" id="demo-toggle-scale" hidden>New</span>
<span class="pl-label" id="demo-toggle-slide" hidden>On its way</span>
```

## Toggling a class

With the `cls` option, the toggle doesn't hide the target; it adds and removes the given class (or classes) instead.

```html example
<div class="pl-card" id="demo-toggle-cls" style="max-width: 24rem">
  <div class="pl-card-body">
    <h3 class="pl-card-title">Pro plan</h3>
    <p>Unlimited projects, a custom domain, and priority support.</p>
    <button class="pl-button pl-button-small" type="button" data-pl-toggle="target: #demo-toggle-cls; cls: pl-card-primary">Highlight card</button>
  </div>
</div>
```

## Relative targets

The target doesn't need an `id`. The values `next`, `prev`, `parent`, and a selector starting with `>` are resolved relative to the toggle.

```html example
<div class="pl-card" style="max-width: 26rem">
  <div class="pl-card-body">
    <button class="pl-button pl-button-small" type="button" data-pl-toggle="target: next; animation: true">Show note</button>
    <p class="pl-margin-small-top" hidden>The customer asks for delivery after 4:00 PM.</p>
  </div>
</div>
```

## Multiple targets

The selector can match many elements, and each one is toggled independently, which lets you swap one piece of content for another.

```html example
<button class="pl-button" type="button" data-pl-toggle="target: .demo-toggle-swap">Switch price view</button>

<p class="demo-toggle-swap pl-margin-top"><strong>$12</strong> per month, billed monthly.</p>
<p class="demo-toggle-swap pl-margin-top" hidden><strong>$120</strong> per year: two months free.</p>
```

### Queue

The `queued: true` option shows targets one at a time: each click hides the current one and reveals the next.

```html example
<button class="pl-button" type="button" data-pl-toggle="target: .demo-toggle-tip; queued: true; animation: pl-animation-fade pl-animation-fast">Next tip</button>

<div class="pl-margin-top">
  <p class="demo-toggle-tip">1. The <kbd>Ctrl</kbd> + <kbd>K</kbd> shortcut opens search from anywhere.</p>
  <p class="demo-toggle-tip" hidden>2. Drag a file onto the list to add it as an attachment.</p>
  <p class="demo-toggle-tip" hidden>3. Double-click a project name to rename it.</p>
</div>
```

## Hover mode

`mode: hover` shows the target when the cursor hovers over the toggle and hides it when the cursor leaves. On touch screens and with the keyboard, clicking still works.

```html example
<button class="pl-button" type="button" data-pl-toggle="target: #demo-toggle-hover; mode: hover; animation: pl-animation-fade">Hover to see your quota</button>

<p id="demo-toggle-hover" class="pl-margin-top" hidden>You've used 7.2 GB of the 10 GB available on your plan.</p>
```

## Modal and offcanvas

If the target is a modal or an offcanvas panel, the toggle calls its `toggle()` method, with no extra options needed.

```html example row
<button class="pl-button pl-button-primary" type="button" data-pl-toggle="#demo-toggle-modal">Open modal</button>
<button class="pl-button" type="button" data-pl-toggle="#demo-toggle-offcanvas">Open panel</button>

<dialog class="pl-modal" id="demo-toggle-modal" data-pl-modal>
  <div class="pl-modal-dialog">
    <div class="pl-modal-header">
      <h2 class="pl-modal-title">Delete project?</h2>
      <button class="pl-close" type="button" aria-label="Close" data-pl-modal-close></button>
    </div>
    <div class="pl-modal-body">
      <p>The "Spring campaign" project will be moved to the trash. You can restore it within 30 days.</p>
    </div>
    <div class="pl-modal-footer">
      <button class="pl-button" type="button" data-pl-modal-close>Cancel</button>
      <button class="pl-button pl-button-danger" type="button" data-pl-modal-close>Delete</button>
    </div>
  </div>
</dialog>

<dialog class="pl-offcanvas" id="demo-toggle-offcanvas" data-pl-offcanvas="side: right">
  <div class="pl-offcanvas-bar">
    <button class="pl-close" type="button" aria-label="Close" data-pl-offcanvas-close></button>
    <h3>Filters</h3>
    <p>List filtering options go here.</p>
  </div>
</dialog>
```

## From a given width

The `media` option turns the toggle on only from a given window width: a number in pixels, a breakpoint shorthand (`@s`, `@m`, `@l`, `@xl`), or a full media query. Below the threshold, clicking does nothing.

```html example
<button class="pl-button" type="button" data-pl-toggle="target: #demo-toggle-media; media: @m; animation: true">I work from 960 px</button>

<p id="demo-toggle-media" class="pl-margin-top" hidden>This paragraph can only be toggled on wide screens.</p>
```

## Controlling from JavaScript

Get the instance with `Plossy.toggle(element)`. Events are fired on the target element and bubble.

```html example
<button class="pl-button" id="demo-toggle-js" type="button" data-pl-toggle="target: #demo-toggle-js-target; animation: true">Toggle</button>
<button class="pl-button pl-button-text" id="demo-toggle-js-remote" type="button">Toggle from code</button>

<div class="pl-card pl-margin-top" id="demo-toggle-js-target" hidden>
  <div class="pl-card-body">This card's state is reported below.</div>
</div>
<p class="pl-margin-small-top"><small id="demo-toggle-js-log" style="color: var(--pl-text-muted)">Waiting for an event…</small></p>
```

```js example-js
const toggle = Plossy.toggle('#demo-toggle-js');
const target = document.querySelector('#demo-toggle-js-target');
const log = document.querySelector('#demo-toggle-js-log');

document.querySelector('#demo-toggle-js-remote').addEventListener('click', () => toggle.toggle());

target.addEventListener('pl:shown', () => (log.textContent = 'pl:shown: the card is visible'));
target.addEventListener('pl:hidden', () => (log.textContent = 'pl:hidden: the card is hidden'));
```

## API

### Options

A bare attribute value (`data-pl-toggle="#target"`) goes to the `target` option.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `target` | string | `href` or `next` | A CSS selector, `next`, `prev`, `parent`, or `> .child`. Can match multiple elements. |
| `cls` | string | — | Class (or classes) toggled on the target. Without it, the `hidden` attribute is toggled. |
| `animation` | boolean \| string | `false` | `true`: height animation; a class name: entrance animation (the exit plays it in reverse); `enter, exit`: two separate classes. |
| `mode` | string | `click` | `click`, `hover`, or both, comma-separated. |
| `queued` | boolean | `false` | With multiple targets, shows them one at a time, in order. |
| `media` | number \| string | `false` | Minimum window width (px), a breakpoint (`@m`), or a media query. |
| `duration` | number | `300` | Height animation duration in milliseconds. |

### Methods

| Method | Description |
| --- | --- |
| `toggle()` | Toggles the target(s). Returns a `Promise` that resolves when the animation finishes. |
| `isToggled()` | Returns `true` if any target is visible / has the class. |

### Events

Fired on the target element; `event.detail.toggle` points to the toggle.

| Event | Description |
| --- | --- |
| `pl:beforeshow` | Before showing. Can be canceled with `preventDefault()`. |
| `pl:show` | Showing starts. |
| `pl:shown` | Showing animation has finished. |
| `pl:beforehide` | Before hiding. Can be canceled. |
| `pl:hide` | Hiding starts. |
| `pl:hidden` | Hiding animation has finished. |

### Classes

| Class | Description |
| --- | --- |
| `.pl-active` | Added to the toggle while the target is visible. |
