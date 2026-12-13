---
title: Tooltip
description: A short hint in an "ink" bubble — it shows up on hover or focus, with a springy feel and no needless delay.
---

## Basic usage

Add a `data-pl-tooltip` attribute with the hint text. The tooltip appears on mouse hover and on keyboard focus. Move the pointer across the gap onto the hint to keep it open. It stays open while the pointer is over the trigger or hint, or while keyboard focus stays on the trigger. <kbd>Esc</kbd> dismisses it without moving focus.

```html example center
<button class="pl-button" type="button" data-pl-tooltip="Save changes to the document">Hover over me</button>
<button class="pl-button pl-button-icon" type="button" data-pl-tooltip="Copy link"><span data-pl-icon="link"></span></button>
<button class="pl-button pl-button-icon" type="button" data-pl-tooltip="Add to favorites"><span data-pl-icon="star"></span></button>
<button class="pl-button pl-button-icon" type="button" data-pl-tooltip="Delete"><span data-pl-icon="trash-2"></span></button>
```

Move the pointer across neighboring buttons: once one tooltip is visible, the next ones appear instantly, with no delay.

## On touch screens

Phones and tablets have no hover, so the tooltip shows differently there:

- **Buttons, links, form fields** — after holding a finger on them for half a second. A normal tap runs the action as before, without the tooltip; after a hold the action doesn't run, and the tooltip hides on its own shortly after.
- **Elements without an action** (an abbreviation in text, a help icon) — on tap. It hides on a second tap, a tap elsewhere or on scroll.

Few people know about long-pressing, so don't make the tooltip the only place for important information — icon-only buttons get its text as their accessible name anyway.

## The title attribute

An empty `data-pl-tooltip` uses the text of the `title` attribute. The browser's native tooltip is turned off, and elements without their own text (e.g. icon-only buttons) get an `aria-label` from it.

```html example center
<button class="pl-button" type="button" title="Text taken from the title attribute" data-pl-tooltip>Button with title</button>
<a href="#" title="Opens in a new tab" data-pl-tooltip data-pl-tooltip-options="pos: bottom">API documentation</a>
```

## Position

The `pos` option sets the side (`top`, `bottom`, `left`, `right`) and an optional alignment (`-start`, `-end`). When there isn't enough room, the tooltip flips to the opposite side, and the arrow always points at the center of the element.

```html example center
<button class="pl-button" type="button" data-pl-tooltip="On top" data-pl-tooltip-options="pos: top">top</button>
<button class="pl-button" type="button" data-pl-tooltip="On the right" data-pl-tooltip-options="pos: right">right</button>
<button class="pl-button" type="button" data-pl-tooltip="At the bottom" data-pl-tooltip-options="pos: bottom">bottom</button>
<button class="pl-button" type="button" data-pl-tooltip="On the left" data-pl-tooltip-options="pos: left">left</button>
<button class="pl-button" type="button" data-pl-tooltip="Aligned to the start of the button" data-pl-tooltip-options="pos: top-start">top-start</button>
<button class="pl-button" type="button" data-pl-tooltip="Aligned to the end of the button" data-pl-tooltip-options="pos: bottom-end">bottom-end</button>
```

## Delay and offset

`delay` sets the time (ms) before showing, `offset` the distance between the bubble and the element.

```html example center
<button class="pl-button" type="button" data-pl-tooltip="Right away" data-pl-tooltip-options="delay: 0">No delay</button>
<button class="pl-button" type="button" data-pl-tooltip="After half a second" data-pl-tooltip-options="delay: 500">500 ms delay</button>
<button class="pl-button" type="button" data-pl-tooltip="Keeping my distance" data-pl-tooltip-options="offset: 20">20 px offset</button>
```

## Variants

The `cls` option adds classes to the bubble. `.pl-tooltip-light` gives a light surface with a border, and the tone classes add a semantic color.

```html example center
<button class="pl-button" type="button" data-pl-tooltip="Default, ink-colored">Default</button>
<button class="pl-button" type="button" data-pl-tooltip="Light surface with a border" data-pl-tooltip-options="cls: pl-tooltip-light">Light</button>
<button class="pl-button pl-button-primary" type="button" data-pl-tooltip="New in this version" data-pl-tooltip-options="cls: pl-tooltip-primary">Primary</button>
<button class="pl-button pl-button-success" type="button" data-pl-tooltip="Saved successfully" data-pl-tooltip-options="cls: pl-tooltip-success">Success</button>
<button class="pl-button pl-button-warning" type="button" data-pl-tooltip="Needs attention" data-pl-tooltip-options="cls: pl-tooltip-warning">Warning</button>
<button class="pl-button pl-button-danger" type="button" data-pl-tooltip="This can't be undone" data-pl-tooltip-options="cls: pl-tooltip-danger">Danger</button>
<button class="pl-button pl-button-info" type="button" data-pl-tooltip="Extra information" data-pl-tooltip-options="cls: pl-tooltip-info">Info</button>
```

### Sizes

```html example center
<button class="pl-button pl-button-small" type="button" data-pl-tooltip="Small" data-pl-tooltip-options="cls: pl-tooltip-small">Small</button>
<button class="pl-button" type="button" data-pl-tooltip="Standard size">Default</button>
<button class="pl-button pl-button-large" type="button" data-pl-tooltip="A bigger bubble fits a longer explanation — the text is left-aligned and wraps at 22 rem." data-pl-tooltip-options="cls: pl-tooltip-large">Large</button>
```

## Longer content and HTML

Long text wraps automatically (max. `17.5rem`). Set `html: true` in JavaScript to render trusted titles passed in options or through `setTitle()`. The native `title` and content from `data-pl-tooltip` always render as text.

```html example center
<button class="pl-button" type="button" data-pl-tooltip="Your password should be at least 12 characters long, including a digit and a special character.">Longer text</button>
<button class="pl-button" id="demo-tooltip-shortcut" type="button">With a shortcut</button>
<button class="pl-button" id="demo-tooltip-format" type="button">With formatting</button>
```

```js example-js
Plossy.tooltip('#demo-tooltip-shortcut', { title: 'Save <kbd>Ctrl S</kbd>', html: true });
Plossy.tooltip('#demo-tooltip-format', {
  title: '<strong>Pro plan</strong><br>Unlimited projects',
  html: true,
  cls: 'pl-tooltip-light pl-tooltip-left',
});
```

Semicolons, quotes and text that resembles an option are preserved in `data-pl-tooltip`. HTML-escape the value when placing it in markup. Keep author-controlled configuration in `data-pl-tooltip-options`.

## In text and on icons

Tooltips work on any element. Non-interactive elements should have `tabindex="0"` so they're reachable from the keyboard; the `.pl-tooltip-hint` class adds a dotted underline.

```html example
<p>Billing runs on an <span class="pl-tooltip-hint" tabindex="0" data-pl-tooltip="Monthly Recurring Revenue">MRR</span> cycle, and invoices are issued with <span class="pl-tooltip-hint" tabindex="0" data-pl-tooltip="Payment due within 14 days of the issue date" data-pl-tooltip-options="pos: bottom">NET 14</span> terms.</p>
<p class="pl-flex pl-flex-middle" style="gap: .375rem">
  API key <span tabindex="0" style="display: inline-flex; color: var(--pl-text-subtle)" data-pl-tooltip="You'll find the key in Settings, on the Integrations tab" data-pl-tooltip-options="pos: right"><span data-pl-icon="circle-help"></span></span>
</p>
```

## Controlling from JavaScript

`Plossy.tooltip(element, options)` creates or returns an instance. The `setTitle()` method swaps the content — even while the tooltip is visible.

```html example center
<button class="pl-button" id="demo-tooltip-copy" type="button" data-pl-tooltip="Copy address"><span data-pl-icon="copy"></span> contact@example.com</button>
<button class="pl-button pl-button-ghost" id="demo-tooltip-api" type="button">Show for 2 seconds</button>
```

```js example-js
const button = document.querySelector('#demo-tooltip-copy');
const tooltip = Plossy.tooltip(button);

button.addEventListener('click', () => {
  tooltip.setTitle('Copied!');
  tooltip.show();
  setTimeout(() => {
    tooltip.hide();
    tooltip.setTitle('Copy address');
  }, 1500);
});

document.querySelector('#demo-tooltip-api').addEventListener('click', () => {
  tooltip.show();
  setTimeout(() => tooltip.hide(), 2000);
});
```

Clicks reach controls beneath the hint. A hint closes when its trigger is hidden, disabled or scrolled completely out of view. Tooltips provide supplementary text. Use a Popover for actions or form controls. [WCAG 1.4.13](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html)

Moving an open tooltip’s trigger to an active dialog keeps the same hint open. It picks up the destination’s theme, direction and local CSS tokens and follows the trigger’s position. Moving the trigger to an inactive dialog or detaching it closes the hint.

## API

### Options

Content only: `data-pl-tooltip="Text"`. With options: `data-pl-tooltip="Text" data-pl-tooltip-options="pos: bottom; delay: 300"`.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | string | `''` | The hint text (defaults to the `title` attribute). |
| `pos` | string | `top` | Side and alignment: `top\|bottom\|left\|right` + `-start\|-end`. |
| `offset` | number | `10` | Distance from the element in px. |
| `delay` | number | `120` | Delay before showing, in ms (skipped when another tooltip was visible a moment ago). |
| `cls` | string | `''` | Extra classes for the bubble. |
| `html` | boolean | `false` | Inserts the content as HTML. JavaScript only — ignored in the attribute. |

### Methods

| Method | Description |
| --- | --- |
| `show()` | Shows the tooltip independently of mouse hover and keyboard focus. Call `hide()` to dismiss it from code. |
| `hide()` | Hides the tooltip. |
| `setTitle(text)` | Changes the content. |

### Events

| Event | Description |
| --- | --- |
| `pl:beforeshow` | Before showing. Can be canceled with `preventDefault()`. |
| `pl:show` | The tooltip has been shown. |
| `pl:hide` | Hiding has started. |
| `pl:hidden` | The tooltip has been hidden. |

### Classes

| Class | Description |
| --- | --- |
| `.pl-tooltip` | The bubble (a single shared element, created by JS). |
| `.pl-tooltip-light` | Light surface with a border. |
| `.pl-tooltip-primary` … `.pl-tooltip-info` | Tones. |
| `.pl-tooltip-small`, `.pl-tooltip-large` | Sizes. |
| `.pl-tooltip-left` | Left-aligned text. |
| `.pl-tooltip-hint` | Dotted underline for terms in running text. |

Variables: `--pl-tooltip-bg`, `--pl-tooltip-color`, `--pl-tooltip-max`, `--pl-tooltip-arrow`.
