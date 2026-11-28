---
title: Visibility
description: Hiding and showing elements — permanently, depending on screen width or device type, or on container hover.
---

## Basic usage

`.pl-hidden` removes an element from the layout (`display: none`). `.pl-invisible` only hides it (`visibility: hidden`) — its space stays reserved.

```html example row
<span class="pl-label">Visible</span>
<span class="pl-label pl-hidden">.pl-hidden</span>
<span class="pl-label pl-invisible">.pl-invisible</span>
<span class="pl-label">Visible</span>
```

Instead of `.pl-hidden` you can also use the `hidden` attribute — it works exactly the same. Mark an element that's visually hidden but still available to screen readers with the [`.pl-visually-hidden`](/docs/utilities/utility/) class.

## Responsive hiding

`.pl-hidden@s`, `@m`, `@l`, `@xl` hide the element **from** the given breakpoint up. `.pl-visible@…` work the other way — the element only appears from the breakpoint.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-2@s">
  <div>
    <p class="pl-text-eyebrow">Disappears on wider screens</p>
    <div class="pl-flex pl-flex-wrap pl-gap-small">
      <span class="pl-label pl-hidden@s">.pl-hidden@s</span>
      <span class="pl-label pl-hidden@m">.pl-hidden@m</span>
      <span class="pl-label pl-hidden@l">.pl-hidden@l</span>
      <span class="pl-label pl-hidden@xl">.pl-hidden@xl</span>
    </div>
  </div>
  <div>
    <p class="pl-text-eyebrow">Appears on wider screens</p>
    <div class="pl-flex pl-flex-wrap pl-gap-small">
      <span class="pl-label pl-visible@s">.pl-visible@s</span>
      <span class="pl-label pl-visible@m">.pl-visible@m</span>
      <span class="pl-label pl-visible@l">.pl-visible@l</span>
      <span class="pl-label pl-visible@xl">.pl-visible@xl</span>
    </div>
  </div>
</div>
<p class="pl-text-meta pl-margin-top">Resize the window to see it in action.</p>
```

| Class | Hidden when the window is… |
| --- | --- |
| `.pl-hidden@s` | 640px or wider |
| `.pl-hidden@m` | 960px or wider |
| `.pl-hidden@l` | 1200px or wider |
| `.pl-hidden@xl` | 1600px or wider |
| `.pl-visible@s` | narrower than 640px |
| `.pl-visible@m` | narrower than 960px |
| `.pl-visible@l` | narrower than 1200px |
| `.pl-visible@xl` | narrower than 1600px |

## Touch devices

`.pl-hidden-touch` hides the element on devices used with a finger, `.pl-hidden-notouch` on devices with a mouse or trackpad.

```html example column
<p class="pl-hidden-touch"><span data-pl-icon="monitor"></span> Hover over the chart to see the details.</p>
<p class="pl-hidden-notouch"><span data-pl-icon="smartphone"></span> Tap the chart to see the details.</p>
```

## Reveal on hover

Give the container `.pl-visible-toggle` and the elements inside it `.pl-hidden-hover` (takes up no space while hidden) or `.pl-invisible-hover` (space is reserved, the element fades in smoothly). Keyboard focus inside the container reveals them too; add `tabindex="0"` if the container has no focusable elements. On touch screens — where there's no hover — the elements are always visible.

```html example
<ul class="pl-list pl-list-divider">
  <li class="pl-visible-toggle pl-flex pl-flex-middle pl-flex-between">
    <span>Master agreement — Nordwind Ltd.</span>
    <span class="pl-invisible-hover">
      <button class="pl-button pl-button-small pl-button-ghost" type="button">Edit</button>
      <button class="pl-button pl-button-small pl-button-ghost pl-button-danger" type="button">Delete</button>
    </span>
  </li>
  <li class="pl-visible-toggle pl-flex pl-flex-middle pl-flex-between">
    <span>Amendment no. 2 — rate change</span>
    <span class="pl-invisible-hover">
      <button class="pl-button pl-button-small pl-button-ghost" type="button">Edit</button>
      <button class="pl-button pl-button-small pl-button-ghost pl-button-danger" type="button">Delete</button>
    </span>
  </li>
  <li class="pl-visible-toggle pl-flex pl-flex-middle pl-flex-between">
    <span>Acceptance report — phase I</span>
    <span class="pl-invisible-hover">
      <button class="pl-button pl-button-small pl-button-ghost" type="button">Edit</button>
      <button class="pl-button pl-button-small pl-button-ghost pl-button-danger" type="button">Delete</button>
    </span>
  </li>
</ul>
```

The difference between the two classes:

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-2@s">
  <div>
    <div class="pl-visible-toggle pl-card pl-card-body" tabindex="0">
      <strong>.pl-hidden-hover</strong>
      <p class="pl-text-muted pl-margin-small-top">The card grows when the extra content appears.</p>
      <p class="pl-hidden-hover pl-margin-small-top"><a href="#">Read more →</a></p>
    </div>
  </div>
  <div>
    <div class="pl-visible-toggle pl-card pl-card-body" tabindex="0">
      <strong>.pl-invisible-hover</strong>
      <p class="pl-text-muted pl-margin-small-top">The space for the link is reserved from the start.</p>
      <p class="pl-invisible-hover pl-margin-small-top"><a href="#">Read more →</a></p>
    </div>
  </div>
</div>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-hidden` | `display: none`. |
| `.pl-invisible` | `visibility: hidden`. |
| `.pl-hidden@s` … `@xl` | Hidden from the breakpoint up. |
| `.pl-visible@s` … `@xl` | Visible from the breakpoint up. |
| `.pl-hidden-touch` | Hidden on touch devices. |
| `.pl-hidden-notouch` | Hidden on devices with a pointer. |
| `.pl-visible-toggle` | Container that triggers the reveal. |
| `.pl-hidden-hover` | Child hidden (taking up no space) until hover / focus. |
| `.pl-invisible-hover` | Child transparent until hover / focus. |
