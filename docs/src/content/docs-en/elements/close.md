---
title: Close
description: A close button with an "X" drawn in pure CSS. It inherits the text color, so it works on any background — light, dark or colored.
---

## Basic usage

Add the `.pl-close` class to an empty `<button>` element. The icon is built from pseudo-elements, so the button needs no content — just remember the `aria-label`. On hover, the "X" turns a quarter turn.

```html example center
<button class="pl-close" type="button" aria-label="Close"></button>
```

## Sizes

The `.pl-close-small` and `.pl-close-large` modifiers change the size of the hit area and the icon.

```html example center
<button class="pl-close pl-close-small" type="button" aria-label="Close"></button>
<button class="pl-close" type="button" aria-label="Close"></button>
<button class="pl-close pl-close-large" type="button" aria-label="Close"></button>
```

## Styles

`.pl-close-filled` adds a permanent, semi-transparent background, and `.pl-close-outline` a hairline border. Both come in handy when the button sits on a photo or needs to stand out more.

```html example center
<button class="pl-close pl-close-filled" type="button" aria-label="Close"></button>
<button class="pl-close pl-close-outline" type="button" aria-label="Close"></button>
<button class="pl-close pl-close-filled pl-close-large" type="button" aria-label="Close"></button>
<button class="pl-close" type="button" aria-label="Close" disabled></button>
```

## Color and dark surfaces

The button uses `currentColor`, so it takes on its parent's text color. You don't need a separate "for dark backgrounds" variant.

```html example
<div class="pl-grid pl-child-width-1-3@s">
  <div>
    <div class="pl-flex pl-flex-between pl-flex-middle" style="padding: .75rem 1rem; border-radius: var(--pl-radius-md); background: var(--pl-ink); color: var(--pl-on-ink)">
      <span>Dark surface</span>
      <button class="pl-close" type="button" aria-label="Close"></button>
    </div>
  </div>
  <div>
    <div class="pl-flex pl-flex-between pl-flex-middle" style="padding: .75rem 1rem; border-radius: var(--pl-radius-md); background: var(--pl-primary); color: var(--pl-on-primary)">
      <span>Accent color</span>
      <button class="pl-close" type="button" aria-label="Close"></button>
    </div>
  </div>
  <div>
    <div class="pl-flex pl-flex-between pl-flex-middle" style="padding: .75rem 1rem; border-radius: var(--pl-radius-md); background: var(--pl-danger-soft); color: var(--pl-danger-text)">
      <span>Tinted background</span>
      <button class="pl-close" type="button" aria-label="Close"></button>
    </div>
  </div>
</div>
```

## In other components

The button doesn't close anything by itself — the parent component provides the behavior. An alert responds to the `.pl-alert-close` class, a modal to the `data-pl-modal-close` attribute, and an offcanvas to `data-pl-offcanvas-close`.

```html example
<div class="pl-alert pl-alert-primary" data-pl-alert>
  <div class="pl-alert-body">A new version of the app is ready to install.</div>
  <button class="pl-close pl-alert-close" type="button" aria-label="Close"></button>
</div>

<div class="pl-card" style="max-width: 24rem">
  <div class="pl-card-header pl-flex-between">
    <h3 class="pl-card-title">Invite to team</h3>
    <button class="pl-close pl-close-small" type="button" aria-label="Close"></button>
  </div>
  <div class="pl-card-body">
    <p class="pl-card-text">Send an invite by email — the new person can join in one click.</p>
  </div>
</div>
```

## Custom look

Local CSS variables control the dimensions.

```html example center
<button class="pl-close" type="button" aria-label="Close" style="--pl-close-size: 3.5rem; --pl-close-icon: 1.5rem; --pl-close-stroke: 3px; color: var(--pl-primary)"></button>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-close` | Close button. |
| `.pl-close-small` | Smaller size (1.5 rem). |
| `.pl-close-large` | Larger size (2.75 rem). |
| `.pl-close-filled` | Permanent, semi-transparent background. |
| `.pl-close-outline` | Hairline border. |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-close-size` | `2rem` | Size of the button's hit area. |
| `--pl-close-icon` | `0.875rem` | Length of the strokes forming the "X". |
| `--pl-close-stroke` | `1.5px` | Stroke thickness. |
