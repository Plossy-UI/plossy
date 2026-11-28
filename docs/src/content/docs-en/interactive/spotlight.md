---
title: Spotlight
description: A soft glow that follows the cursor, on a single element or across a whole group of cards at once.
---

## Basic usage

Add the `data-pl-spotlight` attribute to an element (e.g. a card). When the cursor is over it, an accent-colored glow appears beneath the content and fades out smoothly when the cursor leaves.

```html example narrow
<div class="pl-card" data-pl-spotlight>
  <div class="pl-card-body">
    <span class="pl-icon-box pl-icon-primary" data-pl-icon="sparkles"></span>
    <h3 class="pl-card-title" style="margin-top: 1rem">Hover over me</h3>
    <p class="pl-card-text">The glow follows the pointer and fades once it leaves the card.</p>
  </div>
</div>
```

## A group of elements

The attribute on a container with the `target` option handles many elements at once. Each one's glow is calculated relative to the cursor, so the light "spills" across neighboring cards.

```html example
<div class="pl-grid pl-child-width-1-3@m" data-pl-spotlight="target: > div > .pl-card">
  <div>
    <div class="pl-card">
      <div class="pl-card-body">
        <h3 class="pl-card-title">Analytics</h3>
        <p class="pl-card-text">Traffic, conversions, and revenue on one screen.</p>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card">
      <div class="pl-card-body">
        <h3 class="pl-card-title">Automations</h3>
        <p class="pl-card-text">Rules that send messages and invoices for you.</p>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card">
      <div class="pl-card-body">
        <h3 class="pl-card-title">Integrations</h3>
        <p class="pl-card-text">Payments, shipping, and accounting without retyping data.</p>
      </div>
    </div>
  </div>
</div>
```

## Glowing border

`.pl-spotlight-border` lights up just the element's border near the cursor, instead of the background.

```html example
<div class="pl-grid pl-child-width-1-3@m" data-pl-spotlight="target: > div > .pl-card">
  <div>
    <div class="pl-card pl-spotlight-border">
      <div class="pl-card-body">
        <p class="pl-card-meta">Starter</p>
        <h3 class="pl-card-title">$0</h3>
        <p class="pl-card-text">3 projects, 1 user.</p>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card pl-spotlight-border">
      <div class="pl-card-body">
        <p class="pl-card-meta">Pro</p>
        <h3 class="pl-card-title">$12</h3>
        <p class="pl-card-text">Unlimited projects, 5 users.</p>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card pl-spotlight-border">
      <div class="pl-card-body">
        <p class="pl-card-meta">Team</p>
        <h3 class="pl-card-title">$39</h3>
        <p class="pl-card-text">Roles, SSO, and priority support.</p>
      </div>
    </div>
  </div>
</div>
```

## Spark color

`.pl-spotlight-spark` switches the glow to the lime spark color. It works with the border too.

```html example
<div class="pl-grid pl-child-width-1-2@s" data-pl-spotlight="target: > div > .pl-card">
  <div>
    <div class="pl-card pl-spotlight-spark">
      <div class="pl-card-body">
        <h3 class="pl-card-title">Spark glow</h3>
        <p class="pl-card-text">Lime light beneath the card content.</p>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card pl-spotlight-spark pl-spotlight-border">
      <div class="pl-card-body">
        <h3 class="pl-card-title">Spark border</h3>
        <p class="pl-card-text">A lime edge follows the cursor.</p>
      </div>
    </div>
  </div>
</div>
```

## On a dark surface

The effect stands out most on a dark background, e.g. on a `.pl-card-secondary` card.

```html example
<div class="pl-card pl-card-secondary pl-card-large pl-spotlight-spark" data-pl-spotlight style="--pl-spot-size: 30rem">
  <div class="pl-card-body">
    <p class="pl-card-meta">Version 2.0</p>
    <h3 class="pl-card-title">The new editor is here</h3>
    <p class="pl-card-text">Faster, with change history and real-time collaboration.</p>
    <a class="pl-button pl-button-primary" href="#">See what's new <span class="pl-button-arrow" data-pl-icon="arrow-right"></span></a>
  </div>
</div>
```

## Size and color

The `--pl-spot-size` and `--pl-spot-color` variables control the glow's diameter and color. The effect works on any element, not just cards.

```html example
<div class="pl-grid pl-child-width-1-3@m" data-pl-spotlight="target: > div > .pl-card">
  <div>
    <div class="pl-card" style="--pl-spot-size: 10rem">
      <div class="pl-card-body">
        <h3 class="pl-card-title">Small</h3>
        <p class="pl-card-text"><code>--pl-spot-size: 10rem</code></p>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card" style="--pl-spot-size: 36rem">
      <div class="pl-card-body">
        <h3 class="pl-card-title">Large</h3>
        <p class="pl-card-text"><code>--pl-spot-size: 36rem</code></p>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card" style="--pl-spot-color: var(--pl-danger)">
      <div class="pl-card-body">
        <h3 class="pl-card-title">Custom color</h3>
        <p class="pl-card-text"><code>--pl-spot-color: var(--pl-danger)</code></p>
      </div>
    </div>
  </div>
</div>
```

```html example center
<button class="pl-button pl-button-large pl-button-pill pl-spotlight-border" type="button" data-pl-spotlight style="--pl-spot-size: 9rem">Button with a glowing border</button>
```

## How it works

The script stores the cursor position in the `--pl-spot-x` and `--pl-spot-y` variables on each target element and adds the `.pl-spotlight` and `.pl-spotlight-active` classes. The glow itself is drawn by CSS: an `::after` pseudo-element with a radial gradient. That means you can also set it permanently, without JavaScript:

```html example narrow
<div class="pl-card pl-spotlight pl-spotlight-active" style="--pl-spot-x: 85%; --pl-spot-y: 0%">
  <div class="pl-card-body">
    <h3 class="pl-card-title">Static glow</h3>
    <p class="pl-card-text">The <code>.pl-spotlight .pl-spotlight-active</code> classes plus a position in CSS variables.</p>
  </div>
</div>
```

## API

### Options

Pass options in the attribute: `data-pl-spotlight="target: > .pl-card"`. A bare attribute value sets `target`.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `target` | selector | `null` | Elements to light up, relative to the element with the attribute (e.g. `> .pl-card`). Without it, the element itself lights up. |

### Methods

| Method | Description |
| --- | --- |
| `Plossy.spotlight(el, options)` | Creates / returns an instance. |
| `destroy()` | Removes the pointer event listeners. |

### Classes

| Class | Description |
| --- | --- |
| `.pl-spotlight` | Element with a glow (added automatically by the script). |
| `.pl-spotlight-active` | Glow is visible (added while the cursor is over the element). |
| `.pl-spotlight-border` | Glowing border instead of background. |
| `.pl-spotlight-spark` | Lime glow color. |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-spot-size` | `22rem` | Glow diameter. |
| `--pl-spot-color` | `var(--pl-primary)` | Glow color. |
| `--pl-spot-x` / `--pl-spot-y` | `50%` | Center position (set by the script, in pixels). |
