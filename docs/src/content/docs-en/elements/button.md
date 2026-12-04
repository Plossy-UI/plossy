---
title: Button
description: Buttons in six tones and five styles — with icons, a loading state, groups and a springy response to clicks.
---

## Basic usage

Add the `.pl-button` class to a `<button>`, `<a>` or `<input>` element. The default button is neutral: a white surface with a hairline border.

```html example row
<button class="pl-button" type="button">Button</button>
<a class="pl-button" href="#">Link</a>
<button class="pl-button" type="button" disabled>Disabled</button>
```

## Tones

The `.pl-button-{tone}` classes fill the button with color. On hover, the button lifts slightly and casts a colored shadow; on click, it springs inward.

```html example row
<button class="pl-button pl-button-primary" type="button">Primary</button>
<button class="pl-button pl-button-secondary" type="button">Secondary</button>
<button class="pl-button pl-button-success" type="button">Success</button>
<button class="pl-button pl-button-warning" type="button">Warning</button>
<button class="pl-button pl-button-danger" type="button">Danger</button>
<button class="pl-button pl-button-info" type="button">Info</button>
```

## Styles

Any tone can be combined with a style. Without a tone class, the style is neutral.

### Soft

`.pl-button-soft` — a gentle, tinted background.

```html example row
<button class="pl-button pl-button-soft" type="button">Neutral</button>
<button class="pl-button pl-button-soft pl-button-primary" type="button">Primary</button>
<button class="pl-button pl-button-soft pl-button-secondary" type="button">Secondary</button>
<button class="pl-button pl-button-soft pl-button-success" type="button">Success</button>
<button class="pl-button pl-button-soft pl-button-warning" type="button">Warning</button>
<button class="pl-button pl-button-soft pl-button-danger" type="button">Danger</button>
<button class="pl-button pl-button-soft pl-button-info" type="button">Info</button>
```

### Outline

`.pl-button-outline` — just a border in the tone color.

```html example row
<button class="pl-button pl-button-outline" type="button">Neutral</button>
<button class="pl-button pl-button-outline pl-button-primary" type="button">Primary</button>
<button class="pl-button pl-button-outline pl-button-secondary" type="button">Secondary</button>
<button class="pl-button pl-button-outline pl-button-success" type="button">Success</button>
<button class="pl-button pl-button-outline pl-button-warning" type="button">Warning</button>
<button class="pl-button pl-button-outline pl-button-danger" type="button">Danger</button>
<button class="pl-button pl-button-outline pl-button-info" type="button">Info</button>
```

### Ghost

`.pl-button-ghost` — no background or border; the background shows up on hover. Good for secondary actions and toolbars.

```html example row
<button class="pl-button pl-button-ghost" type="button">Neutral</button>
<button class="pl-button pl-button-ghost pl-button-primary" type="button">Primary</button>
<button class="pl-button pl-button-ghost pl-button-secondary" type="button">Secondary</button>
<button class="pl-button pl-button-ghost pl-button-success" type="button">Success</button>
<button class="pl-button pl-button-ghost pl-button-warning" type="button">Warning</button>
<button class="pl-button pl-button-ghost pl-button-danger" type="button">Danger</button>
<button class="pl-button pl-button-ghost pl-button-info" type="button">Info</button>
```

### Text and link

`.pl-button-text` is a text button with an underline that slides in from the left. `.pl-button-link` looks like a regular link.

```html example row
<button class="pl-button pl-button-text" type="button">Text button</button>
<button class="pl-button pl-button-text" type="button">Learn more <span class="pl-button-arrow" data-pl-icon="arrow-right"></span></button>
<button class="pl-button pl-button-link" type="button">Link button</button>
```

## Sizes

`.pl-button-small` and `.pl-button-large`. Their heights match the form controls.

```html example row
<button class="pl-button pl-button-primary pl-button-small" type="button">Small</button>
<button class="pl-button pl-button-primary" type="button">Default</button>
<button class="pl-button pl-button-primary pl-button-large" type="button">Large</button>
```

```html example row
<button class="pl-button pl-button-small" type="button">Small</button>
<button class="pl-button" type="button">Default</button>
<button class="pl-button pl-button-large" type="button">Large</button>
```

## Pill

`.pl-button-pill` fully rounds the button.

```html example row
<button class="pl-button pl-button-pill" type="button">Follow</button>
<button class="pl-button pl-button-primary pl-button-pill" type="button">Try it for free</button>
<button class="pl-button pl-button-soft pl-button-success pl-button-pill pl-button-small" type="button">Available</button>
<button class="pl-button pl-button-outline pl-button-pill pl-button-large" type="button">Book a call</button>
```

## With icons

An icon inside a button adjusts its size and spacing. It can go before or after the text.

```html example row
<button class="pl-button pl-button-primary" type="button"><span data-pl-icon="plus"></span> New project</button>
<button class="pl-button" type="button"><span data-pl-icon="download"></span> Download PDF</button>
<button class="pl-button pl-button-soft pl-button-danger" type="button"><span data-pl-icon="trash-2"></span> Delete</button>
<button class="pl-button pl-button-ghost" type="button">Filters <span data-pl-icon="chevron-down"></span></button>
```

### Arrow

An icon with the `.pl-button-arrow` class springs off to the right when you hover the button.

```html example row
<a class="pl-button pl-button-primary pl-button-large" href="#">Get started <span class="pl-button-arrow" data-pl-icon="arrow-right"></span></a>
<a class="pl-button pl-button-secondary pl-button-pill" href="#">See our work <span class="pl-button-arrow" data-pl-icon="arrow-up-right"></span></a>
<a class="pl-button pl-button-ghost" href="#">Next <span class="pl-button-arrow" data-pl-icon="chevron-right"></span></a>
```

## Icon buttons

`.pl-button-icon` turns a button into a square (or a circle with `.pl-button-pill`). Don't forget `aria-label`.

```html example row
<button class="pl-button pl-button-icon pl-button-small" type="button" aria-label="Edit"><span data-pl-icon="pencil"></span></button>
<button class="pl-button pl-button-icon" type="button" aria-label="Settings"><span data-pl-icon="settings"></span></button>
<button class="pl-button pl-button-icon pl-button-large" type="button" aria-label="Share"><span data-pl-icon="share-2"></span></button>
<button class="pl-button pl-button-icon pl-button-primary" type="button" aria-label="Add"><span data-pl-icon="plus"></span></button>
<button class="pl-button pl-button-icon pl-button-primary pl-button-pill" type="button" aria-label="Send"><span data-pl-icon="send"></span></button>
<button class="pl-button pl-button-icon pl-button-soft pl-button-danger pl-button-pill" type="button" aria-label="Like"><span data-pl-icon="heart"></span></button>
<button class="pl-button pl-button-icon pl-button-ghost" type="button" aria-label="More"><span data-pl-icon="ellipsis"></span></button>
<button class="pl-button pl-button-icon pl-button-outline pl-button-pill pl-button-large" type="button" aria-label="Play"><span data-pl-icon="play"></span></button>
```

## Full width

`.pl-button-block` stretches the button across the full width of its container.

```html example narrow
<button class="pl-button pl-button-primary pl-button-block pl-button-large" type="button">Sign in</button>
<button class="pl-button pl-button-block" type="button" style="margin-top: 0.75rem"><span data-pl-icon="mail"></span> Continue with email</button>
```

## Loading state

`.pl-button-loading` hides the content and shows a spinner while keeping the button's width. Clicks are blocked in the meantime.

```html example row
<button class="pl-button pl-button-primary pl-button-loading" type="button" aria-busy="true">Save changes</button>
<button class="pl-button pl-button-loading" type="button" aria-busy="true">Load more</button>
<button class="pl-button pl-button-soft pl-button-success pl-button-loading" type="button" aria-busy="true">Sync</button>
<button class="pl-button pl-button-outline pl-button-danger pl-button-loading" type="button" aria-busy="true">Delete account</button>
<button class="pl-button pl-button-icon pl-button-secondary pl-button-loading" type="button" aria-busy="true" aria-label="Refreshing"><span data-pl-icon="refresh-cw"></span></button>
```

Toggle the class from JavaScript for the duration of the operation:

```html example row
<button class="pl-button pl-button-primary" id="demo-button-save" type="button"><span data-pl-icon="save"></span> Save changes</button>
```

```js example-js
const save = document.getElementById('demo-button-save');
save.addEventListener('click', () => {
  save.classList.add('pl-button-loading');
  save.setAttribute('aria-busy', 'true');
  setTimeout(() => {
    save.classList.remove('pl-button-loading');
    save.removeAttribute('aria-busy');
    Plossy.notification({ message: 'Changes saved', status: 'success' });
  }, 1600);
});
```

## Disabled

The `disabled` attribute (for `<button>`) or the `.pl-disabled` class (for links) grays out the button and blocks interaction.

```html example row
<button class="pl-button" type="button" disabled>Default</button>
<button class="pl-button pl-button-primary" type="button" disabled>Primary</button>
<button class="pl-button pl-button-soft pl-button-primary" type="button" disabled>Soft</button>
<button class="pl-button pl-button-outline" type="button" disabled>Outline</button>
<a class="pl-button pl-button-secondary pl-disabled" href="#" aria-disabled="true" tabindex="-1">Disabled link</a>
```

## Active state

The `.pl-active` class marks a button as pressed / selected (e.g. in toggles). Add `aria-pressed="true"` as well.

```html example row
<button class="pl-button" type="button">Regular</button>
<button class="pl-button pl-active" type="button" aria-pressed="true">Active</button>
```

## Groups

`.pl-button-group` joins buttons into a single block with shared edges.

```html example column
<div class="pl-button-group" role="group" aria-label="Date range">
  <button class="pl-button" type="button">Day</button>
  <button class="pl-button pl-active" type="button" aria-pressed="true">Week</button>
  <button class="pl-button" type="button">Month</button>
  <button class="pl-button" type="button">Year</button>
</div>
<div class="pl-button-group" role="group" aria-label="Formatting">
  <button class="pl-button pl-button-icon" type="button" aria-label="Bold"><span data-pl-icon="bold"></span></button>
  <button class="pl-button pl-button-icon" type="button" aria-label="Italic"><span data-pl-icon="italic"></span></button>
  <button class="pl-button pl-button-icon" type="button" aria-label="Underline"><span data-pl-icon="underline"></span></button>
</div>
<div class="pl-button-group" role="group" aria-label="Save">
  <button class="pl-button pl-button-primary" type="button">Publish</button>
  <button class="pl-button pl-button-primary pl-button-icon" type="button" aria-label="More publishing options"><span data-pl-icon="chevron-down"></span></button>
</div>
<div class="pl-button-group" role="group" aria-label="Navigation">
  <button class="pl-button pl-button-small" type="button"><span data-pl-icon="chevron-left"></span> Previous</button>
  <button class="pl-button pl-button-small" type="button">Next <span data-pl-icon="chevron-right"></span></button>
</div>
```

## With a dropdown menu

A button as the toggle for the [Drop](/docs/overlays/drop/) component — the panel sits right after the button.

```html example row
<div>
  <button class="pl-button" type="button">Export <span data-pl-icon="chevron-down"></span></button>
  <div class="pl-drop" data-pl-drop="mode: click; pos: bottom-start">
    <ul class="pl-dropdown-nav">
      <li><a href="#">CSV file</a></li>
      <li><a href="#">XLSX spreadsheet</a></li>
      <li class="pl-nav-divider"></li>
      <li><a href="#">PDF document</a></li>
    </ul>
  </div>
</div>
```

## Long labels

A label that does not fit wraps onto the next line, and the button is never wider than its container. `--pl-button-h` is the minimum height, so the button grows with its text. To force a single line, add the `.pl-text-nowrap` class.

```html example
<div style="max-width: 16rem">
  <button class="pl-button pl-button-primary" type="button">Add to cart and continue to checkout</button>
</div>
```

## Fine-tuning

Local CSS variables control the button's dimensions.

```html example row
<button class="pl-button pl-button-primary" type="button" style="--pl-button-h: 3.5rem; --pl-button-px: 2em; --pl-button-radius: 0.5rem">Custom dimensions</button>
<button class="pl-button pl-button-secondary" type="button" style="--pl-button-radius: 0">Sharp corners</button>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-button` | Base button (neutral). |
| `.pl-button-primary` `-secondary` `-success` `-warning` `-danger` `-info` | Tone — solid fill. |
| `.pl-button-soft` | Style: gentle background in the tone color. |
| `.pl-button-outline` | Style: border in the tone color. |
| `.pl-button-ghost` | Style: no background or border. |
| `.pl-button-text` | Text button with an animated underline. |
| `.pl-button-link` | Looks like a regular link. |
| `.pl-button-small` `.pl-button-large` | Sizes. |
| `.pl-button-pill` | Fully rounded. |
| `.pl-button-icon` | Square, icon-only button. |
| `.pl-button-block` | Full width. |
| `.pl-button-loading` | Loading state (a spinner instead of the content). |
| `.pl-button-arrow` | On an icon inside the button: shifts right on hover. |
| `.pl-button-group` | Container that joins buttons together. |
| `.pl-active` | Pressed / selected state. |
| `.pl-disabled` / `[disabled]` | Disabled state. |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-button-h` | `var(--pl-control-h)` | Minimum height (one line of text). |
| `--pl-button-px` | `1.05em` | Horizontal padding. |
| `--pl-button-radius` | `var(--pl-radius-md)` | Corner radius. |
