---
title: Inverse
description: Local color inversion. The .pl-light class adapts every component to a dark background, and .pl-dark to a light one, whatever the page theme.
---

## Basic usage

The `.pl-light` class means: "this content sits on a **dark** background and should be light." Inside it, the color tokens (`--pl-text`, `--pl-surface`, `--pl-border`, `--pl-muted`, tones, shadows…) take on the dark theme's values, so **every** component adapts on its own — no extra modifiers needed.

The easiest way is to pair it with a background class: within `.pl-light`, the `.pl-background-default` class gives you the dark page background.

```html example flush
<div class="pl-light pl-background-default pl-padding-large">
  <p class="pl-text-eyebrow">Release 2.0</p>
  <h2 class="pl-margin-small-top">A dark section on a light page</h2>
  <p class="pl-text-lead" style="max-width: 36rem">Headings, paragraphs, links and components change color on their own. <a href="#">See what's new</a>.</p>
  <p class="pl-margin-medium-top">
    <button class="pl-button pl-button-primary" type="button">Try it</button>
    <button class="pl-button" type="button">Documentation</button>
    <button class="pl-button pl-button-ghost" type="button">Skip</button>
  </p>
</div>
```

## Inverting the other way

`.pl-dark` works the other way around: the content sits on a **light** background and should be dark. Handy when the page uses the dark theme but a part of it needs to stay light (e.g. a print preview).

```html example flush
<div class="pl-dark pl-background-default pl-padding-large">
  <p class="pl-text-eyebrow">Print preview</p>
  <h3 class="pl-margin-small-top">Invoice INV-2025-118</h3>
  <p class="pl-text-muted">This block is light in both the light and the dark page theme.</p>
  <p class="pl-margin-top">
    <button class="pl-button pl-button-secondary" type="button">Print</button>
    <button class="pl-button" type="button">Download PDF</button>
  </p>
</div>
```

## Components in an inverted scope

Since it's the tokens that get inverted, not individual styles, all components change at once.

```html example flush
<div class="pl-light pl-background-default pl-padding">
  <div class="pl-grid pl-child-width-1-2@m">
    <div>
      <div class="pl-card pl-card-body">
        <h4>Team plan</h4>
        <p class="pl-text-muted">Shared workspaces, roles and permissions.</p>
        <p class="pl-flex pl-flex-wrap pl-gap-small">
          <span class="pl-label">Popular</span>
          <span class="pl-badge">12</span>
        </p>
        <button class="pl-button pl-button-primary" type="button">Choose plan</button>
      </div>
    </div>
    <div>
      <div class="pl-alert pl-alert-success">Your changes have been saved.</div>
      <div class="pl-alert pl-alert-warning pl-margin-small-top">Your trial ends in 3 days.</div>
      <p class="pl-margin-top">
        <input class="pl-input" type="email" placeholder="you@example.com" aria-label="Email address">
      </p>
      <p class="pl-text-meta">Text colors: <span class="pl-text-primary">primary</span>, <span class="pl-text-success">success</span>, <span class="pl-text-danger">danger</span>.</p>
    </div>
  </div>
</div>
```

## Accent backgrounds

You can put an inversion class on the same element as a tone background. On an element with the `.pl-light` class, the `secondary` tone is always dark (ink), so `.pl-background-secondary.pl-light` gives you a dark background in every page theme — and the `secondary` buttons inside are already light. `.pl-dark` mirrors this.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-3@m">
  <div>
    <div class="pl-light pl-background-secondary pl-padding pl-radius-lg">
      <h4>Secondary</h4>
      <p class="pl-text-muted">An ink background with light content.</p>
      <button class="pl-button pl-button-secondary pl-button-small" type="button">Next</button>
    </div>
  </div>
  <div>
    <div class="pl-background-primary pl-padding pl-radius-lg">
      <h4>Primary</h4>
      <p>An accent-color background.</p>
      <button class="pl-button pl-button-secondary pl-button-small" type="button">Next</button>
    </div>
  </div>
  <div>
    <div class="pl-light pl-background-cover pl-padding pl-radius-lg" style="background-image: linear-gradient(var(--pl-overlay), var(--pl-overlay)), url(/img/photo-4.svg)">
      <h4>Photo</h4>
      <p>Light text on a darkened photo.</p>
      <button class="pl-button pl-button-small" type="button">Next</button>
    </div>
  </div>
</div>
```

## Preserving colors

An element with the `.pl-preserve-color` class goes back to the page theme's colors even though it sits in an inverted scope — e.g. a regular card on a dark section.

```html example flush
<div class="pl-light pl-background-default pl-padding">
  <div class="pl-grid pl-child-width-1-2@m">
    <div>
      <div class="pl-card pl-card-body">
        <h4>Inverted card</h4>
        <p class="pl-text-muted">Inherits the colors of the <code>.pl-light</code> scope.</p>
        <button class="pl-button pl-button-small" type="button">Details</button>
      </div>
    </div>
    <div>
      <div class="pl-card pl-card-body pl-preserve-color">
        <h4>Card with .pl-preserve-color</h4>
        <p class="pl-text-muted">Looks just like it does on the rest of the page.</p>
        <button class="pl-button pl-button-small" type="button">Details</button>
      </div>
    </div>
  </div>
</div>
```

## Nesting

Scopes can be nested freely — the closest one wins.

```html example flush
<div class="pl-light pl-background-default pl-padding">
  <p><strong>.pl-light</strong> — a dark section</p>
  <div class="pl-dark pl-background-default pl-padding-small pl-radius-lg">
    <p><strong>.pl-dark</strong> — a light island inside</p>
    <div class="pl-light pl-background-default pl-padding-small pl-radius-md">
      <p class="pl-margin-remove"><strong>.pl-light</strong> — and dark again</p>
    </div>
  </div>
</div>
```

## Inversion vs. theme

| | Scope | Use case |
| --- | --- | --- |
| `data-pl-theme="dark"` | The whole page or a subtree; the user's choice. | The app's dark mode. |
| `.pl-light` / `.pl-dark` | A single section; a design decision. | A dark footer, a hero section, text on a photo. |

Both mechanisms set the same tokens, so your own components built on `--pl-*` variables work with them without any changes.

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-light` | Content on a dark background — dark theme tokens within the element's scope. |
| `.pl-dark` | Content on a light background — light theme tokens within the element's scope. |
| `.pl-preserve-color` | Restores the page theme's colors inside an inverted scope. |
