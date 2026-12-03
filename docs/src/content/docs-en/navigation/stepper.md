---
title: Stepper
description: A step indicator for multi-step flows — checkouts, sign-ups, wizards. Numbered markers are joined by a line that fills in as you progress.
---

## Basic usage

Add the `.pl-stepper` class to an `<ol>` list. Each step is an `<li>` with a `.pl-stepper-marker` and a `.pl-stepper-content` (a `.pl-stepper-title` title and an optional `.pl-stepper-description`). An empty marker numbers itself. Set states with classes on the `<li>`: `.pl-complete` (done) and `.pl-active` (current).

Below 640 px the horizontal stepper shows only the active step's title and gives that step the room it needs; the other steps keep their markers. A title that still does not fit is cut with an ellipsis.

```html example
<ol class="pl-stepper">
  <li class="pl-complete">
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content"><span class="pl-stepper-title">Cart</span></div>
  </li>
  <li class="pl-active" aria-current="step">
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content"><span class="pl-stepper-title">Shipping</span></div>
  </li>
  <li>
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content"><span class="pl-stepper-title">Payment</span></div>
  </li>
  <li>
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content"><span class="pl-stepper-title">Done</span></div>
  </li>
</ol>
```

## With descriptions

```html example
<ol class="pl-stepper">
  <li class="pl-complete">
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content">
      <span class="pl-stepper-title">Account</span>
      <span class="pl-stepper-description">Email and password</span>
    </div>
  </li>
  <li class="pl-active" aria-current="step">
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content">
      <span class="pl-stepper-title">Company</span>
      <span class="pl-stepper-description">Billing details</span>
    </div>
  </li>
  <li>
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content">
      <span class="pl-stepper-title">Team</span>
      <span class="pl-stepper-description">Invite your teammates</span>
    </div>
  </li>
</ol>
```

## Labels under the markers

`.pl-stepper-stacked` puts the content under the markers and centers it — the steps then have equal widths.

```html example
<ol class="pl-stepper pl-stepper-stacked">
  <li class="pl-complete">
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content">
      <span class="pl-stepper-title">Ordered</span>
      <span class="pl-stepper-description">November 12</span>
    </div>
  </li>
  <li class="pl-complete">
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content">
      <span class="pl-stepper-title">Packed</span>
      <span class="pl-stepper-description">November 13</span>
    </div>
  </li>
  <li class="pl-active" aria-current="step">
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content">
      <span class="pl-stepper-title">On the way</span>
      <span class="pl-stepper-description">Picked up by the courier</span>
    </div>
  </li>
  <li>
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content">
      <span class="pl-stepper-title">Delivered</span>
      <span class="pl-stepper-description">Expected November 15</span>
    </div>
  </li>
</ol>
```

## Error state

The `.pl-error` class marks a step that needs fixing — the marker shows an exclamation mark.

```html example
<ol class="pl-stepper">
  <li class="pl-complete">
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content"><span class="pl-stepper-title">Details</span></div>
  </li>
  <li class="pl-error pl-active" aria-current="step">
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content">
      <span class="pl-stepper-title">Verification</span>
      <span class="pl-stepper-description">Document scan is unreadable</span>
    </div>
  </li>
  <li>
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content"><span class="pl-stepper-title">Activation</span></div>
  </li>
</ol>
```

## Icons in markers

You can put an icon in place of the number — the marker just has to be non-empty.

```html example
<ol class="pl-stepper pl-stepper-stacked">
  <li class="pl-complete">
    <span class="pl-stepper-marker"><span data-pl-icon="user"></span></span>
    <div class="pl-stepper-content"><span class="pl-stepper-title">Profile</span></div>
  </li>
  <li class="pl-active" aria-current="step">
    <span class="pl-stepper-marker"><span data-pl-icon="credit-card"></span></span>
    <div class="pl-stepper-content"><span class="pl-stepper-title">Payment</span></div>
  </li>
  <li>
    <span class="pl-stepper-marker"><span data-pl-icon="rocket"></span></span>
    <div class="pl-stepper-content"><span class="pl-stepper-title">Launch</span></div>
  </li>
</ol>
```

## Vertical layout

`.pl-stepper-vertical` stacks the steps in a column. Under the description you can fit extra content in `.pl-stepper-body` — for example, the buttons for the current step.

```html example narrow
<ol class="pl-stepper pl-stepper-vertical">
  <li class="pl-complete">
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content">
      <span class="pl-stepper-title">Create a repository</span>
      <span class="pl-stepper-description">Connected to your GitHub account.</span>
    </div>
  </li>
  <li class="pl-active" aria-current="step">
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content">
      <span class="pl-stepper-title">Set up the environment</span>
      <span class="pl-stepper-description">Add variables and pick a server region.</span>
      <div class="pl-stepper-body">
        <button class="pl-button pl-button-primary pl-button-small" type="button">Next</button>
        <button class="pl-button pl-button-ghost pl-button-small" type="button">Back</button>
      </div>
    </div>
  </li>
  <li>
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content">
      <span class="pl-stepper-title">First deployment</span>
      <span class="pl-stepper-description">Takes about two minutes.</span>
    </div>
  </li>
</ol>
```

## Dots

`.pl-stepper-dots` is the compact version: small dots without numbers. It works with every layout.

```html example column
<ol class="pl-stepper pl-stepper-dots">
  <li class="pl-complete">
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content"><span class="pl-stepper-title">Draft</span></div>
  </li>
  <li class="pl-complete">
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content"><span class="pl-stepper-title">Review</span></div>
  </li>
  <li class="pl-active" aria-current="step">
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content"><span class="pl-stepper-title">Proofreading</span></div>
  </li>
  <li>
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content"><span class="pl-stepper-title">Publishing</span></div>
  </li>
</ol>
<ol class="pl-stepper pl-stepper-dots pl-stepper-stacked">
  <li class="pl-complete">
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content"><span class="pl-stepper-title">Draft</span></div>
  </li>
  <li class="pl-complete">
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content"><span class="pl-stepper-title">Review</span></div>
  </li>
  <li class="pl-active" aria-current="step">
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content"><span class="pl-stepper-title">Proofreading</span></div>
  </li>
  <li>
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content"><span class="pl-stepper-title">Publishing</span></div>
  </li>
</ol>
```

As a timeline in the vertical layout:

```html example narrow
<ol class="pl-stepper pl-stepper-dots pl-stepper-vertical">
  <li class="pl-complete">
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content">
      <span class="pl-stepper-title">Request received</span>
      <span class="pl-stepper-description">Today, 9:14 AM</span>
    </div>
  </li>
  <li class="pl-complete">
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content">
      <span class="pl-stepper-title">Assigned to Grażyna</span>
      <span class="pl-stepper-description">Today, 9:32 AM</span>
    </div>
  </li>
  <li class="pl-active">
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content">
      <span class="pl-stepper-title">Under review</span>
      <span class="pl-stepper-description">We'll reply within an hour</span>
    </div>
  </li>
</ol>
```

## Clickable steps

You can wrap a step's content in a link or button — that lets users go back to earlier stages. Below, a few lines of JavaScript change the state; the connector line fills in smoothly.

```html example
<ol class="pl-stepper" id="demo-stepper">
  <li class="pl-complete">
    <button type="button">
      <span class="pl-stepper-marker"></span>
      <span class="pl-stepper-content"><span class="pl-stepper-title">Plan</span></span>
    </button>
  </li>
  <li class="pl-active">
    <button type="button">
      <span class="pl-stepper-marker"></span>
      <span class="pl-stepper-content"><span class="pl-stepper-title">Add-ons</span></span>
    </button>
  </li>
  <li>
    <button type="button">
      <span class="pl-stepper-marker"></span>
      <span class="pl-stepper-content"><span class="pl-stepper-title">Summary</span></span>
    </button>
  </li>
  <li>
    <button type="button">
      <span class="pl-stepper-marker"></span>
      <span class="pl-stepper-content"><span class="pl-stepper-title">Payment</span></span>
    </button>
  </li>
</ol>
```

```js example-js
const stepper = document.querySelector('#demo-stepper');
const steps = [...stepper.children];

stepper.addEventListener('click', (event) => {
  const step = event.target.closest('li');
  if (!step) return;
  const current = steps.indexOf(step);
  steps.forEach((item, index) => {
    item.classList.toggle('pl-complete', index < current);
    item.classList.toggle('pl-active', index === current);
  });
});
```

## Sizes and colors

`.pl-stepper-small` and `.pl-stepper-large` scale the markers; `.pl-stepper-success` and `.pl-stepper-ink` change the progress color.

```html example column
<ol class="pl-stepper pl-stepper-small pl-stepper-ink">
  <li class="pl-complete">
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content"><span class="pl-stepper-title">Import</span></div>
  </li>
  <li class="pl-active">
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content"><span class="pl-stepper-title">Field mapping</span></div>
  </li>
  <li>
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content"><span class="pl-stepper-title">Preview</span></div>
  </li>
</ol>
<ol class="pl-stepper pl-stepper-large pl-stepper-success">
  <li class="pl-complete">
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content">
      <span class="pl-stepper-title">Application</span>
      <span class="pl-stepper-description">Sent</span>
    </div>
  </li>
  <li class="pl-complete">
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content">
      <span class="pl-stepper-title">Interview</span>
      <span class="pl-stepper-description">Completed</span>
    </div>
  </li>
  <li class="pl-active">
    <span class="pl-stepper-marker"></span>
    <div class="pl-stepper-content">
      <span class="pl-stepper-title">Offer</span>
      <span class="pl-stepper-description">Awaiting signature</span>
    </div>
  </li>
</ol>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-stepper` | The list of steps (`<ol>`), horizontal layout. |
| `.pl-stepper-marker` | Step marker; an empty one numbers itself. |
| `.pl-stepper-content` | Container for the title and description. |
| `.pl-stepper-title` | Step title. |
| `.pl-stepper-description` | Step description. |
| `.pl-stepper-body` | Extra step content. |
| `.pl-stepper-stacked` | Content under the markers, centered. |
| `.pl-stepper-vertical` | Vertical layout. |
| `.pl-stepper-dots` | Compact variant with dots. |
| `.pl-stepper-small` / `.pl-stepper-large` | Size. |
| `.pl-stepper-success` / `.pl-stepper-ink` | Progress color. |
| `.pl-active` | Current step (on the `<li>`). |
| `.pl-complete` | Completed step — fills the connector to the next one. |
| `.pl-error` | Step with an error. |
| `.pl-disabled` | Unavailable step. |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-stepper-size` | `2rem` | Marker diameter. |
| `--pl-stepper-gap` | `0.75rem` | Spacing between the marker, content and connector. |
| `--pl-stepper-line` | `2px` | Connector thickness. |
| `--pl-stepper-color` | `--pl-primary` | Progress color. |
