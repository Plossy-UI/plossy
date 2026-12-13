---
title: Popover
description: A card with an arrow pinned to an element — for longer explanations, mini profiles and quick confirmations. Opens on click, hover or focus.
---

## Basic usage

Put the text in `data-pl-popover` and any authored options in `data-pl-popover-options`. The popover opens on click and closes on a second click, a click outside it, or the <kbd>Esc</kbd> key.

```html example center
<button class="pl-button pl-button-primary" type="button" data-pl-popover data-pl-popover-options="title: Autosave; content: We save your changes every 30 seconds. You'll find the version history in the document menu.">Click me</button>
<button class="pl-button" type="button" data-pl-popover="Just content, no title — simply put it in the attribute value.">Content only</button>
```

## Position

The `pos` option works just like in the other overlays: a side (`top`, `bottom`, `left`, `right`) and an optional alignment (`-start`, `-end`). When there isn't enough room, the popover flips to the opposite side; the arrow always aims at the center of the element.

```html example center
<button class="pl-button" type="button" data-pl-popover data-pl-popover-options="title: On top; content: The popover's default position.; pos: top">top</button>
<button class="pl-button" type="button" data-pl-popover data-pl-popover-options="title: On the right; content: A good spot next to lists and tables.; pos: right">right</button>
<button class="pl-button" type="button" data-pl-popover data-pl-popover-options="title: At the bottom; content: Works well under headings and toolbars.; pos: bottom">bottom</button>
<button class="pl-button" type="button" data-pl-popover data-pl-popover-options="title: On the left; content: Handy near the right edge of the screen.; pos: left">left</button>
<button class="pl-button" type="button" data-pl-popover data-pl-popover-options="title: To the start; content: The popover's edge lines up with the start of the button.; pos: bottom-start">bottom-start</button>
<button class="pl-button" type="button" data-pl-popover data-pl-popover-options="title: To the end; content: The popover's edge lines up with the end of the button.; pos: top-end">top-end</button>
```

## Trigger modes

`mode: hover` opens the popover on hover (you can move the pointer onto the card), `mode: focus` on focus, which works nicely for form fields.

```html example center
<button class="pl-button" type="button" data-pl-popover data-pl-popover-options="title: Click mode; content: The default — opens and closes on click.">Click</button>
<button class="pl-button" type="button" data-pl-popover data-pl-popover-options="title: Hover mode; content: Opens on hover and on keyboard focus.; mode: hover">Hover</button>
<input class="pl-input" type="password" placeholder="New password" style="width: 14rem" aria-label="New password"
  data-pl-popover data-pl-popover-options="title: Requirements; content: At least 12 characters, one digit and one special character.; mode: focus; pos: bottom-start">
```

## Close button

The `close: true` option adds a close button. With `dismiss: false` the popover doesn't close when you click outside it — it stays until it's closed on purpose.

```html example center
<button class="pl-button" type="button" data-pl-popover data-pl-popover-options="title: Tip; content: Drag a card to reorder tasks on the board.; close: true">With a close button</button>
<button class="pl-button" type="button" data-pl-popover data-pl-popover-options="title: I'm staying put; content: Only the button, the Esc key or another click will close me.; close: true; dismiss: false; pos: bottom">No closing on outside click</button>
```

## Content from an element

For a declarative `target`, mark the intended content with `data-pl-popover-content` and use `hidden` to hide it while the Popover is closed. An explicit target from JavaScript needs no marker, and both paths reject the host, its ancestors and document roots. Elements with `data-pl-popover-close` close the popover.

### Mini profile

```html example center
<a href="#" data-pl-popover data-pl-popover-options="target: #demo-popover-profile; pos: bottom; mode: hover">@martha.wilson</a>

<div id="demo-popover-profile" data-pl-popover-content hidden>
  <div class="pl-flex pl-flex-middle" style="gap: .75rem">
    <span class="pl-avatar pl-avatar-large"><img src="/img/avatar-2.svg" alt=""></span>
    <div>
      <div class="pl-popover-title">Grażyna Kowalska</div>
      <div>Product designer · Portland</div>
    </div>
  </div>
  <p class="pl-margin-small-top">Runs the design system and makes sure every component has its place.</p>
  <p style="color: var(--pl-text)"><strong>128</strong> projects · <strong>2.4K</strong> followers</p>
  <div class="pl-popover-footer">
    <button class="pl-button pl-button-small" type="button">Message</button>
    <button class="pl-button pl-button-small pl-button-primary" type="button">Follow</button>
  </div>
</div>
```

### Action confirmation

When the popover contains interactive elements, focus moves into it when it opens and returns to the button when it closes.

```html example center
<button class="pl-button pl-button-danger pl-button-soft" type="button" data-pl-popover data-pl-popover-options="target: #demo-popover-confirm; title: Delete project?; pos: top">
  <span data-pl-icon="trash-2"></span> Delete project
</button>

<div id="demo-popover-confirm" data-pl-popover-content hidden>
  <p>The "Homepage 2026" project and all its files will be permanently deleted.</p>
  <div class="pl-popover-footer">
    <button class="pl-button pl-button-small pl-button-ghost" type="button" data-pl-popover-close>Cancel</button>
    <button class="pl-button pl-button-small pl-button-danger" id="demo-popover-confirm-yes" type="button" data-pl-popover-close>Delete</button>
  </div>
</div>
```

```js example-js
document.querySelector('#demo-popover-confirm-yes').addEventListener('click', () => {
  Plossy.notification({ message: 'The project has been deleted', status: 'danger' });
});
```

### Form

```html example center
<button class="pl-button" type="button" data-pl-popover data-pl-popover-options="target: #demo-popover-form; title: Share document; pos: bottom; close: true; cls: pl-popover-large">
  <span data-pl-icon="share-2"></span> Share
</button>

<div id="demo-popover-form" data-pl-popover-content hidden>
  <label class="pl-form-label" for="demo-popover-email">Email address</label>
  <div class="pl-flex" style="gap: .5rem">
    <input class="pl-input" id="demo-popover-email" type="email" placeholder="janusz@company.com">
    <button class="pl-button pl-button-primary" type="button" data-pl-popover-close>Invite</button>
  </div>
  <p class="pl-margin-small-top">The invited person gets read-only access.</p>
</div>
```

## Variants

The `cls` option adds classes to the popover: sizes `.pl-popover-small` / `.pl-popover-large`, fit-to-content width `.pl-popover-auto`, and an inverted surface `.pl-popover-ink`.

```html example center
<button class="pl-button" type="button" data-pl-popover="A short hint in a small card." data-pl-popover-options="cls: pl-popover-small">Small</button>
<button class="pl-button" type="button" data-pl-popover data-pl-popover-options="title: Large popover; content: A wider card with more spacing fits a few sentences of explanation, a list or a simple form — without feeling cramped.; cls: pl-popover-large">Large</button>
<button class="pl-button" type="button" data-pl-popover="Just as wide as needed" data-pl-popover-options="cls: pl-popover-auto">Auto</button>
<button class="pl-button pl-button-secondary" type="button" data-pl-popover data-pl-popover-options="title: New; content: Boards can now be shared with a public link.; cls: pl-popover-ink; pos: bottom">Ink</button>
```

## HTML in content

For formatted content in HTML, use `target` (see above) — the popover shows an element you wrote yourself.

Set `html: true` in JavaScript to render trusted `title` and `content` passed in options or through `update()`. Each field keeps its own source. Content from `data-pl-popover` and the native `title` always render as text.

```html example center
<button class="pl-button" id="demo-popover-html" type="button">Shortcuts</button>
```

```js example-js
Plossy.popover('#demo-popover-html', {
  title: 'Keyboard shortcuts',
  content: '<kbd>Ctrl K</kbd> — command palette<br><kbd>Ctrl /</kbd> — shortcut list',
  html: true,
  pos: 'right',
});
```

## Controlling from JavaScript

Get an instance with `Plossy.popover(element, options)`. The `update()` method changes options and refreshes an open popover.

```html example center
<button class="pl-button" id="demo-popover-api" type="button">Sync status</button>
<button class="pl-button pl-button-ghost" id="demo-popover-api-update" type="button">Change content</button>
```

```js example-js
const popover = Plossy.popover('#demo-popover-api', {
  title: 'Sync',
  content: 'All changes are saved.',
  pos: 'bottom',
  dismiss: false,
});

let count = 0;
document.querySelector('#demo-popover-api-update').addEventListener('click', () => {
  count += 1;
  popover.update({ content: `Synced ${count} ${count === 1 ? 'time' : 'times'}.` });
  popover.show();
});
```

## API

### Options

Content only: `data-pl-popover="Text"`. With options: `data-pl-popover data-pl-popover-options="title: Title; content: Content; pos: right"`.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | string | `''` | Title in the header. |
| `content` | string | `''` | The popover's content. |
| `target` | string | `null` | Selector of an element used as the content. |
| `pos` | string | `top` | Side and alignment: `top\|bottom\|left\|right` + `-start\|-end`. |
| `mode` | string | `click` | `click`, `hover` or `focus`. |
| `offset` | number | `12` | Distance from the element in px. |
| `close` | boolean | `false` | Adds a close button. |
| `dismiss` | boolean | `true` | Closes on a click outside the popover. |
| `html` | boolean | `false` | Inserts `title` and `content` as HTML. JavaScript only — ignored in the attribute. |
| `cls` | string | `''` | Extra classes for the popover. |
| `delay-show` | number | `80` | Opening delay in hover mode (ms). |
| `delay-hide` | number | `200` | Closing delay in hover mode (ms). |
| `focus` | boolean | `true` | Moves focus into a popover that has interactive elements. |

### Methods

| Method | Description |
| --- | --- |
| `show()` | Opens the popover. |
| `hide()` | Closes the popover. |
| `toggle()` | Toggles the state. |
| `update(options)` | Changes options and refreshes the content. |

### Events

| Event | Description |
| --- | --- |
| `pl:beforeshow` | Before opening. Can be canceled with `preventDefault()`. |
| `pl:show` | The popover has been shown; the animation starts. |
| `pl:shown` | After the enter animation finishes. |
| `pl:beforehide` | Before closing. Can be canceled. |
| `pl:hide` | The exit animation starts. |
| `pl:hidden` | The popover has been hidden. |

Events are dispatched on the trigger element.

### Classes

| Class | Description |
| --- | --- |
| `.pl-popover` | The popover card (created by JS). |
| `.pl-popover-header`, `.pl-popover-title` | Header and title. |
| `.pl-popover-body` | Content. |
| `.pl-popover-footer` | A right-aligned row of buttons. |
| `.pl-popover-small`, `.pl-popover-large` | Sizes (`13rem` / `24rem`; default `18rem`). |
| `.pl-popover-auto` | Width fitted to the content. |
| `.pl-popover-flush` | Content without inner padding. |
| `.pl-popover-ink` | Inverted, "ink" surface. |
| `.pl-open` | Set on the trigger element while the popover is open. |

The `data-pl-popover-close` attribute on an element inside the content closes the popover on click.
