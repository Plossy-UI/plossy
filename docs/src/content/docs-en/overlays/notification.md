---
title: Notification
description: Stacked notifications (toasts) — with a status, an action, a time-left bar, pause on hover, and swipe to dismiss.
---

## Basic usage

Call `Plossy.notification()` with a string or an options object. The notification appears in the top-right corner and disappears after 4 seconds; hovering pauses the countdown, and swiping it sideways closes it right away.

```html example center
<button class="pl-button pl-button-primary" id="demo-notification-basic" type="button">Show notification</button>
<button class="pl-button" id="demo-notification-title" type="button">With a title</button>
```

```js example-js
document.querySelector('#demo-notification-basic').addEventListener('click', () => {
  Plossy.notification('Changes have been saved');
});

document.querySelector('#demo-notification-title').addEventListener('click', () => {
  Plossy.notification({
    title: 'New message',
    message: 'Grażyna Kowalska commented on your "Homepage" project.',
    icon: 'message-circle',
  });
});
```

## Declarative trigger

No code needed: a `data-pl-notification` attribute on a button shows a notification on click.

```html example center
<button class="pl-button" type="button" data-pl-notification="Copied to clipboard">Text only</button>
<button class="pl-button" type="button" data-pl-notification="Saved" data-pl-notification-options="status: success">With a status</button>
<button class="pl-button" type="button" data-pl-notification data-pl-notification-options="title: No connection; message: Check your network and try again.; status: danger; pos: bottom-center">With a title, at the bottom</button>
```

## Statuses

The `status` option adds a semantic color and a default icon. The `warning` and `danger` statuses are announced by screen readers immediately (`role="alert"`), the rest politely (`role="status"`).

```html example center
<button class="pl-button" type="button" data-pl-notification="A neutral notification">Neutral</button>
<button class="pl-button pl-button-primary" type="button" data-pl-notification="A new version of the app is available" data-pl-notification-options="status: primary">Primary</button>
<button class="pl-button pl-button-success" type="button" data-pl-notification="Payment received" data-pl-notification-options="status: success">Success</button>
<button class="pl-button pl-button-warning" type="button" data-pl-notification="You're running out of disk space" data-pl-notification-options="status: warning">Warning</button>
<button class="pl-button pl-button-danger" type="button" data-pl-notification="The file couldn't be uploaded" data-pl-notification-options="status: danger">Danger</button>
<button class="pl-button pl-button-info" type="button" data-pl-notification="Scheduled maintenance on Saturday at 10 PM" data-pl-notification-options="status: info">Info</button>
```

### Solid variant

The `pl-notification-solid` class (via the `cls` option) fills the notification with the status color; without a status it gives a dark, "ink" card.

```html example center
<button class="pl-button" type="button" data-pl-notification="3 invitations sent" data-pl-notification-options="cls: pl-notification-solid; icon: send">Ink</button>
<button class="pl-button pl-button-success pl-button-soft" type="button" data-pl-notification data-pl-notification-options="title: Done; message: The backup has been created.; status: success; cls: pl-notification-solid">Solid success</button>
<button class="pl-button pl-button-danger pl-button-soft" type="button" data-pl-notification data-pl-notification-options="title: Server error; message: Please try again in a moment.; status: danger; cls: pl-notification-solid">Solid danger</button>
```

Open notifications follow the active Modal, blocking Offcanvas, or Lightbox, including blocking Bootstrap adapter layers. Showing a notification preserves the current focus. Closing it from the keyboard returns focus to an available element in the active context. The `plossy/notification` ESM entry imports Icon directly, and the resolver and Builder include it in the JavaScript graph.


## Positions

There are six positions, each with its own stack. At the top, the newest notification lands on top; at the bottom, on the bottom — always closest to the edge of the screen.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-3" style="max-width: 34rem; margin-inline: auto">
  <div><button class="pl-button pl-button-small pl-button-block" type="button" data-pl-notification="Top-left corner" data-pl-notification-options="pos: top-left">top-left</button></div>
  <div><button class="pl-button pl-button-small pl-button-block" type="button" data-pl-notification="Top, centered" data-pl-notification-options="pos: top-center">top-center</button></div>
  <div><button class="pl-button pl-button-small pl-button-block" type="button" data-pl-notification="Top-right corner" data-pl-notification-options="pos: top-right">top-right</button></div>
  <div><button class="pl-button pl-button-small pl-button-block" type="button" data-pl-notification="Bottom-left corner" data-pl-notification-options="pos: bottom-left">bottom-left</button></div>
  <div><button class="pl-button pl-button-small pl-button-block" type="button" data-pl-notification="Bottom, centered" data-pl-notification-options="pos: bottom-center">bottom-center</button></div>
  <div><button class="pl-button pl-button-small pl-button-block" type="button" data-pl-notification="Bottom-right corner" data-pl-notification-options="pos: bottom-right">bottom-right</button></div>
</div>
```

## Display time

`timeout` is the time in milliseconds; a thin bar shows how much is left. A value of `0` creates a "sticky" notification that only the user or your code can close. `progress: false` hides the bar.

```html example center
<button class="pl-button" type="button" data-pl-notification="I'll disappear after 1.5 seconds" data-pl-notification-options="timeout: 1500">1.5 seconds</button>
<button class="pl-button" type="button" data-pl-notification="I've got time — 10 seconds. Hover to pause the countdown." data-pl-notification-options="timeout: 10000; status: info">10 seconds</button>
<button class="pl-button" type="button" data-pl-notification data-pl-notification-options="title: Update required; message: Close me with the button or a swipe.; timeout: 0; status: warning">Sticky</button>
<button class="pl-button" type="button" data-pl-notification="No progress bar" data-pl-notification-options="progress: false">No bar</button>
```

## Action

The `action` option adds a button, e.g. "Undo". The `onClick` function receives the notification object; after the click the notification closes (unless the function returns `false`).

```html example center
<button class="pl-button" id="demo-notification-undo" type="button"><span data-pl-icon="trash-2"></span> Delete message</button>
<button class="pl-button" id="demo-notification-update" type="button"><span data-pl-icon="upload"></span> Upload file</button>
```

```js example-js
document.querySelector('#demo-notification-undo').addEventListener('click', () => {
  Plossy.notification({
    message: 'Message moved to trash',
    icon: 'trash-2',
    timeout: 6000,
    action: {
      label: 'Undo',
      onClick: () => Plossy.notification({ message: 'Message restored', status: 'success' }),
    },
  });
});

// A sticky notification, updated and closed from code.
document.querySelector('#demo-notification-update').addEventListener('click', () => {
  const upload = Plossy.notification({
    title: 'Uploading file',
    message: 'quarterly-report.pdf — 0%',
    icon: 'cloud-upload',
    status: 'primary',
    timeout: 0,
    close: false,
  });
  let percent = 0;
  const timer = setInterval(() => {
    percent += 20;
    upload.update(`quarterly-report.pdf — ${percent}%`);
    if (percent >= 100) {
      clearInterval(timer);
      upload.close();
      Plossy.notification({ message: 'The file has been uploaded', status: 'success' });
    }
  }, 500);
});
```

## Groups and closing

Every call returns an object with a `close()` method. `Plossy.notification.closeAll()` closes all notifications, and with an argument, only those in the given `group`.

```html example center
<button class="pl-button" id="demo-notification-chat" type="button">Add to the "chat" group</button>
<button class="pl-button" id="demo-notification-system" type="button">Add to the "system" group</button>
<button class="pl-button pl-button-ghost" id="demo-notification-close-chat" type="button">Close the "chat" group</button>
<button class="pl-button pl-button-ghost" id="demo-notification-close-all" type="button">Close all</button>
```

```js example-js
const people = ['Grażyna', 'Janusz'];
let index = 0;

document.querySelector('#demo-notification-chat').addEventListener('click', () => {
  Plossy.notification({
    message: `${people[index++ % people.length]} is writing to you`,
    icon: 'message-circle',
    group: 'chat',
    timeout: 0,
  });
});

document.querySelector('#demo-notification-system').addEventListener('click', () => {
  Plossy.notification({ message: 'Backup completed', status: 'info', group: 'system', timeout: 0 });
});

document.querySelector('#demo-notification-close-chat').addEventListener('click', () => Plossy.notification.closeAll('chat'));
document.querySelector('#demo-notification-close-all').addEventListener('click', () => Plossy.notification.closeAll());
```

## Icon and close button

`icon` takes the name of an icon from the Plossy set, or `false` to hide it. `close: false` removes the close button — the notification can still be dismissed with a swipe.

```html example center
<button class="pl-button" type="button" data-pl-notification="Added to favorites" data-pl-notification-options="icon: heart; status: danger">Custom icon</button>
<button class="pl-button" type="button" data-pl-notification="Draft saved" data-pl-notification-options="status: success; icon: false">No icon</button>
<button class="pl-button" type="button" data-pl-notification="No close button" data-pl-notification-options="close: false; icon: bell-off">No close button</button>
```

## Accessibility

- Notifications have `role="status"` / `aria-live="polite"`, while warnings and errors get `role="alert"` / `aria-live="assertive"`.
- The countdown pauses on hover and while focus is inside the notification; <kbd>Esc</kbd> closes the focused notification.
- The stack is hosted in the native modal that contains focus. Without focus in a modal, it uses the only open native modal, if there is exactly one, or the document body. The stack uses the same rule again when its host closes or when Plossy’s automatic DOM cleanup detects that the host was removed. Pending notifications keep their state. With several open native modals and focus in none of them, a stack on the body can be inert until the dialogs close.
- Don't put critical information the user must read into notifications — that's what a modal or an inline alert on the page is for.

## API

### Plossy.notification(options)

`Plossy.notification('Text')`, `Plossy.notification('Text', { status: 'success' })` or `Plossy.notification({ message: 'Text', … })`.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `message` | string | `''` | The notification text. |
| `title` | string | `''` | A title above the text. |
| `status` | string | `''` | `primary`, `success`, `warning`, `danger` or `info`. |
| `pos` | string | `top-right` | `top-left`, `top-center`, `top-right`, `bottom-left`, `bottom-center`, `bottom-right`. |
| `timeout` | number | `4000` | Display time in ms; `0` — until closed manually. |
| `icon` | string \| false | by status | Icon name; `false` hides the icon. |
| `close` | boolean | `true` | Close button. |
| `action` | object | `null` | `{ label, onClick(notification) }` — an action button. |
| `group` | string | `''` | Group label for `closeAll(group)`. |
| `cls` | string | `''` | Extra classes, e.g. `pl-notification-solid`. |
| `progress` | boolean | `true` | Time-left bar. |
| `html` | boolean | `false` | Inserts `message` as HTML (trusted data only). |
| `onClose` | function | `null` | Called after closing. |

Set the message as literal text in `data-pl-notification`. Put authored settings in `data-pl-notification-options`. The `action`, `html` and `onClose` options are available through JavaScript. Global factory defaults for HTML do not turn attribute messages into HTML.

### Methods

| Method | Description |
| --- | --- |
| `notification.close()` | Closes the notification (the object returned by `Plossy.notification()`). |
| `notification.update(message)` | Replaces the text. |
| `notification.el` | The notification element. |
| `Plossy.notification.closeAll(group?)` | Closes all notifications, or only those in the given group. |

### Events

| Event | Description |
| --- | --- |
| `pl:beforeshow` | On the declarative trigger, before showing. Can be canceled. |
| `pl:notificationclose` | On `document`, after a notification closes (`event.detail.notification`). |

### Classes

| Class | Description |
| --- | --- |
| `.pl-notification` | The stack container; `.pl-notification-top-right` etc. set the position. |
| `.pl-notification-message` | A single notification. |
| `.pl-notification-primary` … `.pl-notification-info` | Tones. |
| `.pl-notification-solid` | Solid variant. |
| `.pl-notification-icon`, `-title`, `-text`, `-action`, `-close`, `-progress` | Parts of a notification. |

Container variables: `--pl-notification-width` (default `23rem`), `--pl-notification-edge`, `--pl-notification-gap`.
