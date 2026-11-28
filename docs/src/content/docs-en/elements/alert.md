---
title: Alert
description: Contextual messages with an icon, title and actions. They close smoothly — first fading out, then collapsing their height while neighboring elements glide into place.
---

## Basic usage

The `.pl-alert` class creates a neutral message. Put the content in `.pl-alert-body`. To make the alert dismissible, add the `data-pl-alert` attribute and a `.pl-close` button with the `.pl-alert-close` class.

```html example
<div class="pl-alert" data-pl-alert>
  <div class="pl-alert-body">Changes to the document are saved automatically every 30 seconds.</div>
  <button class="pl-close pl-alert-close" type="button" aria-label="Close"></button>
</div>
```

## Tones

By default, an alert has a soft, tinted background. Pick a tone with the `.pl-alert-primary`, `-secondary`, `-success`, `-warning`, `-danger` or `-info` modifier.

```html example
<div class="pl-alert pl-alert-primary">
  <div class="pl-alert-body">You can now share boards with people outside your team.</div>
</div>
<div class="pl-alert pl-alert-secondary">
  <div class="pl-alert-body">You're working offline — we'll sync your changes once you're back online.</div>
</div>
<div class="pl-alert pl-alert-success">
  <div class="pl-alert-body">Your payment went through. We've emailed the invoice to you.</div>
</div>
<div class="pl-alert pl-alert-warning">
  <div class="pl-alert-body">Your trial ends in 3 days. <a href="#">Choose a plan</a> to keep access.</div>
</div>
<div class="pl-alert pl-alert-danger">
  <div class="pl-alert-body">Couldn't connect to the server. Check your connection and try again.</div>
</div>
<div class="pl-alert pl-alert-info">
  <div class="pl-alert-body">Scheduled maintenance is planned for Saturday between 2:00 and 4:00 AM.</div>
</div>
```

## Icon and title

Place an icon in `.pl-alert-icon` before the content, and mark the heading with `.pl-alert-title`. The extra `.pl-alert-icon-box` class puts the icon on a tinted tile.

```html example
<div class="pl-alert pl-alert-success" data-pl-alert>
  <span class="pl-alert-icon"><span data-pl-icon="circle-check"></span></span>
  <div class="pl-alert-body">
    <h4 class="pl-alert-title">Order received</h4>
    <p>Package #48213 will be on its way to you tomorrow morning.</p>
  </div>
  <button class="pl-close pl-alert-close" type="button" aria-label="Close"></button>
</div>

<div class="pl-alert pl-alert-danger" data-pl-alert>
  <span class="pl-alert-icon pl-alert-icon-box"><span data-pl-icon="triangle-alert"></span></span>
  <div class="pl-alert-body">
    <h4 class="pl-alert-title">Card declined</h4>
    <p>Your bank didn't approve the transaction. Use a different card or contact your bank.</p>
  </div>
  <button class="pl-close pl-alert-close" type="button" aria-label="Close"></button>
</div>
```

## Actions

Put buttons in `.pl-alert-actions`. Inside `.pl-alert-body` they sit below the content; as a direct child of the alert, they go on the right, in line with the text.

```html example
<div class="pl-alert pl-alert-warning">
  <span class="pl-alert-icon"><span data-pl-icon="cloud-upload"></span></span>
  <div class="pl-alert-body">
    <h4 class="pl-alert-title">Running out of storage</h4>
    <p>You're using 9.2 GB of 10 GB. Once you hit the limit, new files won't be saved.</p>
    <div class="pl-alert-actions">
      <button class="pl-button pl-button-small pl-button-warning" type="button">Increase limit</button>
      <button class="pl-button pl-button-small pl-button-ghost pl-button-warning" type="button">Clean up files</button>
    </div>
  </div>
</div>

<div class="pl-alert pl-alert-primary">
  <span class="pl-alert-icon"><span data-pl-icon="sparkles"></span></span>
  <div class="pl-alert-body">Version 4.2 is available.</div>
  <div class="pl-alert-actions">
    <button class="pl-button pl-button-small pl-button-primary" type="button">Install</button>
  </div>
</div>
```

## Styles

### Solid

`.pl-alert-solid` fills the alert with the tone color — for messages nobody should miss.

```html example
<div class="pl-alert pl-alert-solid pl-alert-primary" data-pl-alert>
  <span class="pl-alert-icon"><span data-pl-icon="rocket"></span></span>
  <div class="pl-alert-body">The production deployment succeeded.</div>
  <button class="pl-close pl-alert-close" type="button" aria-label="Close"></button>
</div>
<div class="pl-alert pl-alert-solid pl-alert-secondary" data-pl-alert>
  <span class="pl-alert-icon"><span data-pl-icon="moon"></span></span>
  <div class="pl-alert-body">Focus mode is on — notifications are muted until 4:00 PM.</div>
  <button class="pl-close pl-alert-close" type="button" aria-label="Close"></button>
</div>
<div class="pl-alert pl-alert-solid pl-alert-danger" data-pl-alert>
  <span class="pl-alert-icon"><span data-pl-icon="octagon-alert"></span></span>
  <div class="pl-alert-body">Deleting a project can't be undone. <a href="#">Learn more</a></div>
  <button class="pl-close pl-alert-close" type="button" aria-label="Close"></button>
</div>
```

### Outline

`.pl-alert-outline` keeps just the border in the tone color.

```html example
<div class="pl-alert pl-alert-outline pl-alert-success">
  <span class="pl-alert-icon"><span data-pl-icon="shield-check"></span></span>
  <div class="pl-alert-body">Two-step verification is active on this account.</div>
</div>
<div class="pl-alert pl-alert-outline pl-alert-info">
  <span class="pl-alert-icon"><span data-pl-icon="info"></span></span>
  <div class="pl-alert-body">Exporting larger data sets may take a few minutes.</div>
</div>
```

### Accent bar

`.pl-alert-accent` is a light card with a colored bar on the left — calmer, and a good fit inside forms and panels.

```html example
<div class="pl-alert pl-alert-accent pl-alert-primary" data-pl-alert>
  <div class="pl-alert-body">
    <h4 class="pl-alert-title">Tip</h4>
    <p>Press <kbd>Ctrl</kbd> + <kbd>K</kbd> to jump to any project.</p>
  </div>
  <button class="pl-close pl-alert-close" type="button" aria-label="Close"></button>
</div>
<div class="pl-alert pl-alert-accent pl-alert-warning">
  <span class="pl-alert-icon"><span data-pl-icon="clock"></span></span>
  <div class="pl-alert-body">Your session will expire in 5 minutes due to inactivity.</div>
</div>
```

### Spark

`.pl-alert-spark` adds a pulsing lime dot in the corner — a small hint that something is new.

```html example
<div class="pl-alert pl-alert-accent pl-alert-spark" data-pl-alert>
  <span class="pl-alert-icon pl-alert-icon-box"><span data-pl-icon="wand-sparkles"></span></span>
  <div class="pl-alert-body">
    <h4 class="pl-alert-title">New: automatic summaries</h4>
    <p>Long threads can now be summarized in one click. Try it in any discussion.</p>
  </div>
  <button class="pl-close pl-alert-close" type="button" aria-label="Close"></button>
</div>
```

## Sizes

`.pl-alert-small` works well in tight panels, `.pl-alert-large` as a prominent block on the page.

```html example
<div class="pl-alert pl-alert-small pl-alert-info" data-pl-alert>
  <span class="pl-alert-icon"><span data-pl-icon="info"></span></span>
  <div class="pl-alert-body">This field is optional.</div>
  <button class="pl-close pl-alert-close" type="button" aria-label="Close"></button>
</div>
<div class="pl-alert pl-alert-large pl-alert-primary">
  <span class="pl-alert-icon pl-alert-icon-box"><span data-pl-icon="gift"></span></span>
  <div class="pl-alert-body">
    <h4 class="pl-alert-title">Two months on us</h4>
    <p>Switch to annual billing by the end of the month and get two months free.</p>
  </div>
</div>
```

## Banner

`.pl-alert-banner` stretches the message across the full width with no rounded corners — for the top of a page or section.

```html example flush
<div class="pl-alert pl-alert-banner pl-alert-solid pl-alert-secondary" data-pl-alert>
  <div class="pl-alert-body">Free shipping on orders over $50 — this weekend only. <a href="#">See the offer</a></div>
  <button class="pl-close pl-alert-close" type="button" aria-label="Close"></button>
</div>
```

## Auto-dismiss

The `timeout` option closes the alert after the given time. Hovering or focusing it pauses the countdown. The `.pl-alert-enter` class gives newly inserted alerts a springy entrance.

```html example
<button class="pl-button" id="demo-alert-add" type="button">
  <span data-pl-icon="plus"></span> Show message
</button>
<div id="demo-alert-stack" style="margin-top: 1rem"></div>
```

```js example-js
const stack = document.querySelector('#demo-alert-stack');

document.querySelector('#demo-alert-add').addEventListener('click', () => {
  stack.insertAdjacentHTML(
    'afterbegin',
    `<div class="pl-alert pl-alert-success pl-alert-enter" data-pl-alert="timeout: 4000">
      <span class="pl-alert-icon"><span data-pl-icon="check"></span></span>
      <div class="pl-alert-body">Saved at ${new Date().toLocaleTimeString('en-US')}. I'll disappear in 4 seconds.</div>
      <button class="pl-close pl-alert-close" type="button" aria-label="Close"></button>
    </div>`,
  );
});
```

## Controlling from JavaScript

Get an instance with `Plossy.alert(element)`. The `pl:beforehide` event can be canceled — for example, to ask for confirmation. With `remove: false`, the alert stays in the DOM as `hidden` and can be brought back.

```html example
<div class="pl-alert pl-alert-accent pl-alert-danger" id="demo-alert" data-pl-alert="remove: false">
  <span class="pl-alert-icon"><span data-pl-icon="trash-2"></span></span>
  <div class="pl-alert-body">You have 3 unsaved drafts. Closing this message requires confirmation.</div>
  <button class="pl-close pl-alert-close" type="button" aria-label="Close"></button>
</div>
<p style="margin-top: 1rem">
  <button class="pl-button pl-button-small" id="demo-alert-close" type="button">Close from code</button>
  <button class="pl-button pl-button-small" id="demo-alert-restore" type="button">Restore</button>
  <small id="demo-alert-log" style="margin-left: .5rem; color: var(--pl-text-muted)"></small>
</p>
```

```js example-js
const alert = Plossy.alert('#demo-alert');
const log = document.querySelector('#demo-alert-log');

alert.el.addEventListener('pl:beforehide', (event) => {
  if (!confirm('Close this message?')) event.preventDefault();
});
alert.el.addEventListener('pl:hidden', () => (log.textContent = 'Event: pl:hidden'));

document.querySelector('#demo-alert-close').addEventListener('click', () => alert.close());
document.querySelector('#demo-alert-restore').addEventListener('click', () => {
  alert.el.hidden = false;
  log.textContent = '';
});
```

## Accessibility

The component sets the `role` attribute itself: `alert` for the `danger` and `warning` tones (screen readers announce them right away) and `status` for the rest. If you set `role` yourself, it won't be overwritten. Alerts without `data-pl-alert` are plain HTML — add `role` manually when the message appears dynamically.

## API

### Options

Pass options in the attribute: `data-pl-alert="timeout: 5000; duration: 200"`.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `duration` | number | `320` | Close animation duration in milliseconds. |
| `timeout` | number | `0` | Close automatically after this time (ms). `0` turns it off. |
| `remove` | boolean | `true` | Removes the element from the DOM after closing; `false` only sets `hidden`. |
| `sel-close` | string | `.pl-alert-close` | Selector for the close button. |

### Methods

| Method | Description |
| --- | --- |
| `close()` | Closes the alert with an animation. Returns a `Promise`. |
| `hide()` | Alias for `close()`. |

### Events

| Event | Description |
| --- | --- |
| `pl:beforehide` | Before closing. Can be canceled with `preventDefault()`. |
| `pl:hide` | The close animation starts. |
| `pl:hidden` | After the animation ends, right before removal from the DOM. |

### Classes

| Class | Description |
| --- | --- |
| `.pl-alert` | Message container. |
| `.pl-alert-primary` … `.pl-alert-info` | Tone: `primary`, `secondary`, `success`, `warning`, `danger`, `info`. |
| `.pl-alert-solid` | Solid fill in the tone color. |
| `.pl-alert-outline` | Border only. |
| `.pl-alert-accent` | Light card with an accent bar. |
| `.pl-alert-spark` | Pulsing lime dot in the corner. |
| `.pl-alert-icon` | Icon slot; with `.pl-alert-icon-box`, on a tile. |
| `.pl-alert-body` | Content. |
| `.pl-alert-title` | Title. |
| `.pl-alert-actions` | Action buttons. |
| `.pl-alert-close` | Close button (together with `.pl-close`). |
| `.pl-alert-small`, `.pl-alert-large` | Sizes. |
| `.pl-alert-banner` | Full-width banner. |
| `.pl-alert-enter` | Entrance animation. |
