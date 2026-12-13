---
title: Modal
description: Dialog windows built on the native dialog element — with a focus trap, a springy animation, size variants, and ready-made alert, confirm and prompt dialogs.
---

## Basic usage

A modal is a `<dialog class="pl-modal">` element with the `data-pl-modal` attribute. Inside sits the visible `.pl-modal-dialog` panel with `.pl-modal-header`, `.pl-modal-body` and `.pl-modal-footer` sections. Any element with `data-pl-modal-open="#id"` opens the window; it closes via an element with `data-pl-modal-close`, the <kbd>Esc</kbd> key, or a click on the backdrop.

The native `showModal()` keeps focus inside the open window and makes the rest of the page inert.

```html example center
<button class="pl-button pl-button-primary" type="button" data-pl-modal-open="#demo-modal">Open modal</button>

<dialog class="pl-modal" id="demo-modal" data-pl-modal>
  <div class="pl-modal-dialog">
    <div class="pl-modal-header">
      <h2 class="pl-modal-title">Invite to team</h2>
      <button class="pl-close" type="button" aria-label="Close" data-pl-modal-close></button>
    </div>
    <div class="pl-modal-body">
      <p>The invited person will get an email with an activation link. The link is valid for 7 days, and you can change their role anytime in the team settings.</p>
    </div>
    <div class="pl-modal-footer">
      <button class="pl-button" type="button" data-pl-modal-close>Cancel</button>
      <button class="pl-button pl-button-primary" type="button" data-pl-modal-close>Send invitation</button>
    </div>
  </div>
</dialog>
```

### Opening with Toggle

The modal also works with the Toggle component — `data-pl-toggle="#id"` calls its `toggle()` method.

```html
<button class="pl-button" type="button" data-pl-toggle="#demo-modal">Open with toggle</button>
```

## Sizes

The panel width is set by the `.pl-modal-small`, `.pl-modal-large` and `.pl-modal-xlarge` classes added to the `<dialog>` element. Fine-tune it with the `--pl-modal-width` variable.

```html example center
<button class="pl-button" type="button" data-pl-modal-open="#demo-modal-small">Small</button>
<button class="pl-button" type="button" data-pl-modal-open="#demo-modal-large">Large</button>
<button class="pl-button" type="button" data-pl-modal-open="#demo-modal-xlarge">Extra large</button>

<dialog class="pl-modal pl-modal-small" id="demo-modal-small" data-pl-modal>
  <div class="pl-modal-dialog">
    <div class="pl-modal-header">
      <h2 class="pl-modal-title">Rename</h2>
      <button class="pl-close" type="button" aria-label="Close" data-pl-modal-close></button>
    </div>
    <div class="pl-modal-body">
      <p>A small modal works well for short questions and single fields.</p>
    </div>
    <div class="pl-modal-footer">
      <button class="pl-button pl-button-primary" type="button" data-pl-modal-close>Done</button>
    </div>
  </div>
</dialog>

<dialog class="pl-modal pl-modal-large" id="demo-modal-large" data-pl-modal>
  <div class="pl-modal-dialog">
    <div class="pl-modal-header">
      <h2 class="pl-modal-title">Order summary</h2>
      <button class="pl-close" type="button" aria-label="Close" data-pl-modal-close></button>
    </div>
    <div class="pl-modal-body">
      <p>A large modal fits tables, two-column forms and longer descriptions. On narrow screens it takes up the full available width anyway.</p>
    </div>
    <div class="pl-modal-footer">
      <button class="pl-button" type="button" data-pl-modal-close>Back</button>
      <button class="pl-button pl-button-primary" type="button" data-pl-modal-close>Place order and pay</button>
    </div>
  </div>
</dialog>

<dialog class="pl-modal pl-modal-xlarge" id="demo-modal-xlarge" data-pl-modal>
  <div class="pl-modal-dialog">
    <div class="pl-modal-header">
      <h2 class="pl-modal-title">Compare plans</h2>
      <button class="pl-close" type="button" aria-label="Close" data-pl-modal-close></button>
    </div>
    <div class="pl-modal-body">
      <p>The widest variant — up to 72rem. Good for comparisons, document previews and advanced wizards.</p>
    </div>
  </div>
</dialog>
```

## Vertical centering

By default the panel sits closer to the top edge. The `.pl-modal-center` class places it right in the middle of the screen.

```html example center
<button class="pl-button" type="button" data-pl-modal-open="#demo-modal-center">Centered modal</button>

<dialog class="pl-modal pl-modal-small pl-modal-center" id="demo-modal-center" data-pl-modal>
  <div class="pl-modal-dialog">
    <div class="pl-modal-header">
      <div>
        <span class="pl-modal-eyebrow">Session</span>
        <h2 class="pl-modal-title">Log out?</h2>
      </div>
    </div>
    <div class="pl-modal-body">
      <p>Unsaved changes in your draft will be kept on this device.</p>
    </div>
    <div class="pl-modal-footer pl-modal-footer-plain">
      <button class="pl-button" type="button" data-pl-modal-close>Stay</button>
      <button class="pl-button pl-button-primary" type="button" data-pl-modal-close>Log out</button>
    </div>
  </div>
</dialog>
```

## Scrolling

When the content is taller than the screen, the whole modal layer scrolls by default. The `.pl-modal-scroll` class pins the header and footer in place — only `.pl-modal-body` scrolls.

```html example center
<button class="pl-button" type="button" data-pl-modal-open="#demo-modal-page">Scrolling page</button>
<button class="pl-button" type="button" data-pl-modal-open="#demo-modal-scroll">Scrolling content</button>

<dialog class="pl-modal" id="demo-modal-page" data-pl-modal>
  <div class="pl-modal-dialog">
    <div class="pl-modal-header">
      <h2 class="pl-modal-title">Terms of service</h2>
      <button class="pl-close" type="button" aria-label="Close" data-pl-modal-close></button>
    </div>
    <div class="pl-modal-body">
      <p><strong>§1. General provisions.</strong> These terms set out the rules for using the service, the scope of liability, and the complaints procedure.</p>
      <p><strong>§2. User account.</strong> Registration is free. Users agree to provide accurate information and to protect their password from third parties.</p>
      <p><strong>§3. Payments.</strong> Fees for paid plans are charged in advance, monthly or yearly. Invoices are sent to the account owner's email address.</p>
      <p><strong>§4. Cancellation.</strong> You can cancel your subscription at any time. Access remains active until the end of the paid period.</p>
      <p><strong>§5. Personal data.</strong> The service provider is the data controller. Data is processed solely to provide the service.</p>
      <p><strong>§6. User content.</strong> Users retain full rights to the materials they publish and are responsible for their lawfulness.</p>
      <p><strong>§7. Availability.</strong> The service provider makes every effort to keep the service running without interruption and announces maintenance in advance.</p>
      <p><strong>§8. Complaints.</strong> Complaints are handled within 14 days of submission. The response is sent to the account's email address.</p>
      <p><strong>§9. Changes to the terms.</strong> We announce changes 14 days in advance. Continued use of the service means you accept them.</p>
      <p><strong>§10. Final provisions.</strong> Matters not covered here are governed by applicable law.</p>
    </div>
    <div class="pl-modal-footer">
      <button class="pl-button" type="button" data-pl-modal-close>Decline</button>
      <button class="pl-button pl-button-primary" type="button" data-pl-modal-close>Accept</button>
    </div>
  </div>
</dialog>

<dialog class="pl-modal pl-modal-scroll" id="demo-modal-scroll" data-pl-modal>
  <div class="pl-modal-dialog">
    <div class="pl-modal-header">
      <h2 class="pl-modal-title">Terms of service</h2>
      <button class="pl-close" type="button" aria-label="Close" data-pl-modal-close></button>
    </div>
    <div class="pl-modal-body">
      <p><strong>§1. General provisions.</strong> These terms set out the rules for using the service, the scope of liability, and the complaints procedure.</p>
      <p><strong>§2. User account.</strong> Registration is free. Users agree to provide accurate information and to protect their password from third parties.</p>
      <p><strong>§3. Payments.</strong> Fees for paid plans are charged in advance, monthly or yearly. Invoices are sent to the account owner's email address.</p>
      <p><strong>§4. Cancellation.</strong> You can cancel your subscription at any time. Access remains active until the end of the paid period.</p>
      <p><strong>§5. Personal data.</strong> The service provider is the data controller. Data is processed solely to provide the service.</p>
      <p><strong>§6. User content.</strong> Users retain full rights to the materials they publish and are responsible for their lawfulness.</p>
      <p><strong>§7. Availability.</strong> The service provider makes every effort to keep the service running without interruption and announces maintenance in advance.</p>
      <p><strong>§8. Complaints.</strong> Complaints are handled within 14 days of submission. The response is sent to the account's email address.</p>
      <p><strong>§9. Changes to the terms.</strong> We announce changes 14 days in advance. Continued use of the service means you accept them.</p>
      <p><strong>§10. Final provisions.</strong> Matters not covered here are governed by applicable law.</p>
    </div>
    <div class="pl-modal-footer">
      <button class="pl-button" type="button" data-pl-modal-close>Decline</button>
      <button class="pl-button pl-button-primary" type="button" data-pl-modal-close>Accept</button>
    </div>
  </div>
</dialog>
```

## Full screen

The `.pl-modal-full` class stretches the panel across the whole screen — no margins, no rounded corners. It pairs nicely with `.pl-modal-scroll`.

```html example center
<button class="pl-button" type="button" data-pl-modal-open="#demo-modal-full">Full-screen modal</button>

<dialog class="pl-modal pl-modal-full pl-modal-scroll" id="demo-modal-full" data-pl-modal>
  <div class="pl-modal-dialog">
    <div class="pl-modal-header">
      <div>
        <span class="pl-modal-eyebrow">Editor</span>
        <h2 class="pl-modal-title">New blog post</h2>
      </div>
      <button class="pl-close" type="button" aria-label="Close" data-pl-modal-close></button>
    </div>
    <div class="pl-modal-body">
      <p>Full-screen mode lets you focus on a single task: writing, configuring, or browsing a large data set.</p>
      <p>The header and footer stay in place, and the content scrolls between them.</p>
    </div>
    <div class="pl-modal-footer">
      <button class="pl-button" type="button" data-pl-modal-close>Save draft</button>
      <button class="pl-button pl-button-primary" type="button" data-pl-modal-close>Publish</button>
    </div>
  </div>
</dialog>
```

## Bottom sheet

On phones (below 640px), the `.pl-modal-sheet` class turns the modal into a sheet that slides up from the bottom — with a rounded top and a handle. On larger screens it stays a regular window. The `.pl-modal-sheet-always` variant keeps the sheet look at every width.

```html example center
<button class="pl-button" type="button" data-pl-modal-open="#demo-modal-sheet">Sheet on phones</button>
<button class="pl-button" type="button" data-pl-modal-open="#demo-modal-sheet-always">Always a sheet</button>

<dialog class="pl-modal pl-modal-sheet" id="demo-modal-sheet" data-pl-modal>
  <div class="pl-modal-dialog">
    <div class="pl-modal-header">
      <h2 class="pl-modal-title">Share</h2>
      <button class="pl-close" type="button" aria-label="Close" data-pl-modal-close></button>
    </div>
    <div class="pl-modal-body">
      <p>Shrink your browser window below 640px to see this modal as a bottom sheet.</p>
    </div>
    <div class="pl-modal-footer">
      <button class="pl-button pl-button-primary pl-button-block" type="button" data-pl-modal-close>Copy link</button>
    </div>
  </div>
</dialog>

<dialog class="pl-modal pl-modal-sheet-always" id="demo-modal-sheet-always" data-pl-modal>
  <div class="pl-modal-dialog">
    <div class="pl-modal-header">
      <h2 class="pl-modal-title">Sort by</h2>
      <button class="pl-close" type="button" aria-label="Close" data-pl-modal-close></button>
    </div>
    <div class="pl-modal-body">
      <ul class="pl-nav pl-nav-default">
        <li class="pl-active"><a href="#" data-pl-modal-close>Recommended</a></li>
        <li><a href="#" data-pl-modal-close>Price: low to high</a></li>
        <li><a href="#" data-pl-modal-close>Price: high to low</a></li>
        <li><a href="#" data-pl-modal-close>Newest</a></li>
        <li><a href="#" data-pl-modal-close>Top rated</a></li>
      </ul>
    </div>
  </div>
</dialog>
```

## Media

The `.pl-modal-media` class removes the panel's padding and background — an image, video or `iframe` fills the whole window. A close button with the `.pl-modal-close-outside` class lands outside the panel, and one with `.pl-modal-close-default` in its corner.

```html example center
<button class="pl-button" type="button" data-pl-modal-open="#demo-modal-media">Photo preview</button>
<button class="pl-button" type="button" data-pl-modal-open="#demo-modal-corner">Close in the corner</button>

<dialog class="pl-modal pl-modal-media pl-modal-center" id="demo-modal-media" data-pl-modal>
  <div class="pl-modal-dialog">
    <button class="pl-close pl-modal-close-outside" type="button" aria-label="Close" data-pl-modal-close></button>
    <img src="/img/photo-3.svg" alt="Landscape at sunset" width="1200" height="800">
    <p class="pl-modal-caption">Sunset over a valley — photo by Grażyna Nowak</p>
  </div>
</dialog>

<dialog class="pl-modal pl-modal-center" id="demo-modal-corner" data-pl-modal>
  <div class="pl-modal-dialog">
    <button class="pl-close pl-modal-close-default" type="button" aria-label="Close" data-pl-modal-close></button>
    <div class="pl-modal-body">
      <h2 class="pl-modal-title">New: focus mode</h2>
      <p style="margin-top: .75rem">Hide side panels and notifications with a single shortcut. Turn on focus mode with <kbd>Ctrl</kbd> + <kbd>.</kbd></p>
      <button class="pl-button pl-button-primary" type="button" data-pl-modal-close>Try it</button>
    </div>
  </div>
</dialog>
```

## Static modal

The `static: true` option means a click on the backdrop won't close the window — instead the panel gives a quick "head shake" to signal it's waiting for a decision. Turn off closing with the <kbd>Esc</kbd> key separately, with `esc-close: false`.

One press of <kbd>Esc</kbd> closes one thing — the one the press belongs to. When a drop, a popover or a visible tooltip is open inside the window, the first press closes that element (a tooltip first, without moving focus) and the window only on the next one. A held key counts as one press. If the element refuses to close (`esc-close: false`, a cancelled `beforehide` event), the window under it stays open too.

The shared Escape handler runs during bubbling on `window`. To keep the window open, call `preventDefault()` from a handler that runs earlier, for example on `document` or during capture on `window`. Window bubble listeners run in registration order. The shared listener is installed when the first dismissible element opens and removed when the last one leaves the registry.

```html example center
<button class="pl-button" type="button" data-pl-modal-open="#demo-modal-static">Static modal</button>

<dialog class="pl-modal pl-modal-small pl-modal-center" id="demo-modal-static" data-pl-modal="static: true; esc-close: false">
  <div class="pl-modal-dialog">
    <div class="pl-modal-header">
      <h2 class="pl-modal-title">Delete project?</h2>
    </div>
    <div class="pl-modal-body">
      <p>The "Fall campaign" project and 24 related files will be permanently deleted. This can't be undone.</p>
    </div>
    <div class="pl-modal-footer">
      <button class="pl-button" type="button" data-pl-modal-close>Cancel</button>
      <button class="pl-button pl-button-danger" type="button" data-pl-modal-close>Delete project</button>
    </div>
  </div>
</dialog>
```

## Modal over a modal

By default, opening a modal closes the one that's already visible. With the `stack: true` option, the new window appears on top of the previous one.

```html example center
<button class="pl-button" type="button" data-pl-modal-open="#demo-modal-stack-1">Open the first one</button>

<dialog class="pl-modal" id="demo-modal-stack-1" data-pl-modal>
  <div class="pl-modal-dialog">
    <div class="pl-modal-header">
      <h2 class="pl-modal-title">Payment settings</h2>
      <button class="pl-close" type="button" aria-label="Close" data-pl-modal-close></button>
    </div>
    <div class="pl-modal-body">
      <p>Current method: card ending in 4242. You can add another one without closing this window, or go to your invoice history.</p>
    </div>
    <div class="pl-modal-footer">
      <button class="pl-button" type="button" data-pl-modal-open="#demo-modal-stack-3">Invoice history (replaces)</button>
      <button class="pl-button pl-button-primary" type="button" data-pl-modal-open="#demo-modal-stack-2">Add card (on top)</button>
    </div>
  </div>
</dialog>

<dialog class="pl-modal pl-modal-small pl-modal-center" id="demo-modal-stack-2" data-pl-modal="stack: true">
  <div class="pl-modal-dialog">
    <div class="pl-modal-header">
      <h2 class="pl-modal-title">New card</h2>
      <button class="pl-close" type="button" aria-label="Close" data-pl-modal-close></button>
    </div>
    <div class="pl-modal-body">
      <p>This window sits on top of the previous one. When you close it, you'll be back in payment settings.</p>
    </div>
    <div class="pl-modal-footer">
      <button class="pl-button pl-button-primary" type="button" data-pl-modal-close>Save card</button>
    </div>
  </div>
</dialog>

<dialog class="pl-modal" id="demo-modal-stack-3" data-pl-modal>
  <div class="pl-modal-dialog">
    <div class="pl-modal-header">
      <h2 class="pl-modal-title">Invoice history</h2>
      <button class="pl-close" type="button" aria-label="Close" data-pl-modal-close></button>
    </div>
    <div class="pl-modal-body">
      <p>This window replaced the previous one — without the <code>stack</code> option, only one modal is ever visible.</p>
    </div>
  </div>
</dialog>
```

## System dialogs

The `alert()`, `confirm()` and `prompt()` replacements return Promises; their button labels follow the page language. `Plossy.modal.dialog(html)` creates a modal from any content, shows it, and removes it from the document after closing.

Confirm resolves to `true` and Prompt resolves to the submitted string after an accepted confirmation closes the window. An empty string is a valid result. A veto keeps the Promise pending. Cancelling or externally ending the dialog before accepted confirmation completes resolves to `false` or `null`, respectively.

> **Careful with `dialog()`:** it inserts the HTML as it is. Never pass text typed by users or loaded from outside without escaping it — that's how scripts could get into your page. For plain messages use `alert()`, `confirm()` or `prompt()`: they always treat the message as text.

```html example center
<button class="pl-button" id="demo-modal-alert" type="button">Alert</button>
<button class="pl-button" id="demo-modal-confirm" type="button">Confirm</button>
<button class="pl-button" id="demo-modal-prompt" type="button">Prompt</button>
<button class="pl-button" id="demo-modal-dialog" type="button">Dialog</button>
<small id="demo-modal-result" style="flex-basis: 100%; text-align: center; color: var(--pl-text-muted)">The result will show up here.</small>
```

```js example-js
const result = document.querySelector('#demo-modal-result');

document.querySelector('#demo-modal-alert').addEventListener('click', async () => {
  await Plossy.modal.alert('Your changes have been saved.', { title: 'Done' });
  result.textContent = 'Alert closed.';
});

document.querySelector('#demo-modal-confirm').addEventListener('click', async () => {
  const ok = await Plossy.modal.confirm('Are you sure you want to delete the 3 selected files?', {
    title: 'Delete files',
    ok: 'Delete',
    tone: 'danger',
  });
  result.textContent = ok ? 'Deletion confirmed.' : 'Canceled.';
});

document.querySelector('#demo-modal-prompt').addEventListener('click', async () => {
  const name = await Plossy.modal.prompt('What should the new folder be called?', 'Untitled', { ok: 'Create' });
  result.textContent = name === null ? 'Canceled.' : `Created folder "${name}".`;
});

document.querySelector('#demo-modal-dialog').addEventListener('click', () => {
  Plossy.modal.dialog(
    `<button class="pl-close pl-modal-close-default" type="button" aria-label="Close" data-pl-modal-close></button>
     <div class="pl-modal-body">
       <h2 class="pl-modal-title">Any content</h2>
       <p style="margin-top: .75rem">This modal was created in JavaScript and will disappear from the document once closed.</p>
     </div>`,
    { cls: 'pl-modal-small pl-modal-center' },
  );
});
```

System dialog options: `title`, `ok` and `cancel` (button labels), `tone` (color of the main button), `cls` (modal classes), `html: true` (content as HTML — by default the text is safely escaped), and for `prompt` also `placeholder` and `type`. Change the default labels globally: `Plossy.modal.labels.cancel = 'Back'`.

## Controlling from JavaScript

Get an instance with `Plossy.modal(element)`. Events have the `pl:` prefix and bubble; `pl:beforeshow` and `pl:beforehide` can be canceled.

```html example center
<button class="pl-button" id="demo-modal-js-open" type="button">Show for 3 seconds</button>
<small id="demo-modal-js-log" style="color: var(--pl-text-muted)">—</small>

<dialog class="pl-modal pl-modal-small pl-modal-center" id="demo-modal-js" data-pl-modal>
  <div class="pl-modal-dialog">
    <div class="pl-modal-body">
      <h2 class="pl-modal-title">Syncing…</h2>
      <p style="margin-top: .75rem">This window will close by itself after three seconds.</p>
    </div>
  </div>
</dialog>
```

```js example-js
const modal = Plossy.modal('#demo-modal-js');
const log = document.querySelector('#demo-modal-js-log');

document.querySelector('#demo-modal-js-open').addEventListener('click', () => {
  modal.show();
  setTimeout(() => modal.hide(), 3000);
});

['show', 'shown', 'hide', 'hidden'].forEach((type) => {
  modal.el.addEventListener(`pl:${type}`, () => (log.textContent = `Event: pl:${type}`));
});
```

## API

### Options

Pass options in the attribute: `data-pl-modal="static: true; esc-close: false"`.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `backdrop-close` | boolean | `true` | A click on the backdrop closes the window. |
| `esc-close` | boolean | `true` | The Esc key closes the window. |
| `static` | boolean | `false` | A click on the backdrop doesn't close the window — the panel shakes in response. |
| `stack` | boolean | `false` | Lets the window open on top of another one instead of replacing it. |

### Attributes

| Attribute | Description |
| --- | --- |
| `data-pl-modal` | Initializes the modal on a `<dialog>` element. |
| `data-pl-modal-open="#id"` | Opens the given modal on click (also works on links — then the target can be in `href`). |
| `data-pl-modal-close` | Closes the modal it's inside. |
| `data-pl-toggle="#id"` | Toggles the modal through the Toggle component. |

### Methods

| Method | Description |
| --- | --- |
| `show()` | Opens the window. Returns a Promise that resolves after the animation. |
| `hide()` | Closes the window. Returns a Promise that resolves after the animation. |
| `toggle()` | Toggles the window. |
| `Plossy.modal.alert(text, options)` | A message with an OK button → `Promise<void>`. |
| `Plossy.modal.confirm(text, options)` | A yes / no question → `Promise<boolean>`. |
| `Plossy.modal.prompt(text, value, options)` | A question with a text field → `Promise<string \| null>`. |
| `Plossy.modal.dialog(html, options)` | Creates and shows a modal from the given content; returns the instance. |

### Events

| Event | Description |
| --- | --- |
| `pl:beforeshow` | Before opening. Can be canceled with `preventDefault()`. |
| `pl:show` | The window has opened; the animation starts. |
| `pl:shown` | After the opening animation finishes. |
| `pl:beforehide` | Before closing. Can be canceled. |
| `pl:hide` | The closing animation starts. |
| `pl:hidden` | The layer has closed and focus restoration is complete. |

On close, Modal and Offcanvas preserve valid focus placed by the application. Otherwise they try the original opener, then an available replacement with its `id` or `data-pl-focus-key`. If neither is available, they use the first tabbable control in the active dialog or the opener’s saved workflow context. When that context has no available control, the browser’s focus is left as it is.

### Classes

| Class | Description |
| --- | --- |
| `.pl-modal` | The `<dialog>` element — a transparent full-screen layer. |
| `.pl-modal-dialog` | The visible window panel. |
| `.pl-modal-header` | Header with the title and the close button. |
| `.pl-modal-title` | Window title. |
| `.pl-modal-eyebrow` | A small label above the title. |
| `.pl-modal-body` | Content. |
| `.pl-modal-footer` | Footer with buttons; `.pl-modal-footer-plain` — no background or divider line. |
| `.pl-modal-small` `.pl-modal-large` `.pl-modal-xlarge` | Panel width. |
| `.pl-modal-full` | Full screen. |
| `.pl-modal-center` | Vertical centering. |
| `.pl-modal-scroll` | Only the content scrolls — the header and footer stay put. |
| `.pl-modal-sheet` | Bottom sheet on phones; `.pl-modal-sheet-always` — always. |
| `.pl-modal-media` | A window for an image / video, without padding or background. |
| `.pl-modal-caption` | Caption under the media. |
| `.pl-modal-close-default` | Close button in the corner of the panel. |
| `.pl-modal-close-outside` | Close button outside the panel. |
