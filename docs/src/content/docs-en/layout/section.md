---
title: Section
description: Horizontal page bands with a ready-made rhythm of vertical spacing and background styles — including dark ones, where content stays readable on its own.
---

## Basic usage

`.pl-section` adds vertical padding that grows smoothly with the screen width. Inside, you usually place a [Container](/docs/layout/container/).

```html example flush
<div class="pl-section pl-section-muted">
  <div class="pl-container">
    <h3>Build a page from ready-made blocks</h3>
    <p>The section takes care of the background and vertical breathing room, the container of the content width.</p>
  </div>
</div>
```

## Styles

The `-default`, `-muted`, `-primary` and `-secondary` modifiers set the background. In `-primary` and `-secondary` sections, the text, border and surface tokens are recalculated against the background — headings, paragraphs, links, cards and dividers inside adapt on their own.

```html example flush
<div class="pl-section pl-section-small pl-section-default">
  <div class="pl-container">
    <h4>Default</h4>
    <p>The page background. Useful when a section needs to cover what's beneath it.</p>
  </div>
</div>
<div class="pl-section pl-section-small pl-section-muted">
  <div class="pl-container">
    <h4>Muted</h4>
    <p>A subtle, sandy background to alternate with default sections.</p>
  </div>
</div>
<div class="pl-section pl-section-small pl-section-primary">
  <div class="pl-container">
    <h4>Primary</h4>
    <p>The accent color. <a href="#">Links</a> and secondary text change color automatically.</p>
  </div>
</div>
<div class="pl-section pl-section-small pl-section-secondary">
  <div class="pl-container">
    <h4>Secondary</h4>
    <p>An "ink" section — in the dark theme it flips to light.</p>
  </div>
</div>
```

### Components in a dark section

Cards, lines and secondary text use the same tokens, so they don't need any extra classes. For buttons in a `-primary` section, pick the `.pl-button-secondary` variant or the default one.

```html example flush
<div class="pl-section pl-section-secondary">
  <div class="pl-container">
    <h3>Join 12,000 teams</h3>
    <p style="color: var(--pl-text-muted)">The first 30 days are free, no card required.</p>
    <div class="pl-grid pl-child-width-1-3@s" style="margin-top: 1.5rem">
      <div><div class="pl-card pl-card-small"><div class="pl-card-body"><strong>99.98%</strong><br><small>service uptime</small></div></div></div>
      <div><div class="pl-card pl-card-small"><div class="pl-card-body"><strong>4 min</strong><br><small>average response time</small></div></div></div>
      <div><div class="pl-card pl-card-small"><div class="pl-card-body"><strong>38 countries</strong><br><small>where we operate</small></div></div></div>
    </div>
    <hr class="pl-divider-icon">
    <button class="pl-button pl-button-primary" type="button">Create an account</button>
  </div>
</div>
```

## Sizes

Change the padding with the `-xsmall`, `-small`, `-large` and `-xlarge` modifiers.

```html example flush
<div class="pl-section pl-section-xsmall pl-section-muted">
  <div class="pl-container"><code>.pl-section-xsmall</code></div>
</div>
<div class="pl-section pl-section-small pl-section-default">
  <div class="pl-container"><code>.pl-section-small</code></div>
</div>
<div class="pl-section pl-section-muted">
  <div class="pl-container"><code>.pl-section</code></div>
</div>
<div class="pl-section pl-section-large pl-section-default">
  <div class="pl-container"><code>.pl-section-large</code></div>
</div>
<div class="pl-section pl-section-xlarge pl-section-muted">
  <div class="pl-container"><code>.pl-section-xlarge</code></div>
</div>
```

## No padding

`.pl-section-remove-vertical` removes the top and bottom padding, `-remove-top` and `-remove-bottom` remove it on one side. Handy when two sections with the same background sit next to each other.

```html example flush
<div class="pl-section pl-section-muted pl-section-remove-bottom">
  <div class="pl-container">
    <h4>Block heading</h4>
  </div>
</div>
<div class="pl-section pl-section-muted pl-section-small">
  <div class="pl-container">
    <p>The second section has the same background — without <code>-remove-bottom</code> the space between them would be doubled.</p>
  </div>
</div>
```

## Overlap

`.pl-section-overlap` slides a section over the previous one like a sheet with a rounded top. The depth is set with the `--pl-section-overlap` variable (3rem by default) — it's worth giving the previous section more padding.

```html example flush
<div class="pl-section pl-section-large pl-section-primary">
  <div class="pl-container">
    <h2>Annual report 2026</h2>
    <p>The key numbers and takeaways in one place.</p>
  </div>
</div>
<div class="pl-section pl-section-overlap pl-section-default">
  <div class="pl-container">
    <h4>Summary</h4>
    <p>This section overlaps the previous one, creating a layered effect.</p>
  </div>
</div>
```

## Rounded section

`.pl-section-rounded` rounds the corners — great for a call-to-action "island" inside a container.

```html example
<div class="pl-section pl-section-small pl-section-primary pl-section-rounded">
  <div class="pl-container">
    <h3>Ready to get started?</h3>
    <p>Installation takes less than a minute.</p>
    <button class="pl-button pl-button-secondary" type="button">Get Plossy</button>
  </div>
</div>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-section` | Section with vertical padding. |
| `.pl-section-xsmall` / `-small` / `-large` / `-xlarge` | Padding size. |
| `.pl-section-remove-vertical` | No vertical padding. |
| `.pl-section-remove-top` / `-remove-bottom` | No padding on one side. |
| `.pl-section-default` | Page background. |
| `.pl-section-muted` | Muted background. |
| `.pl-section-primary` | Accent-color background, inverted text tokens. |
| `.pl-section-secondary` | "Ink" background, inverted text tokens. |
| `.pl-section-overlap` | Overlaps the previous section. |
| `.pl-section-rounded` | Rounded corners. |

### CSS variables

| Variable | Description |
| --- | --- |
| `--pl-section-py` | Vertical section padding. |
| `--pl-section-overlap` | Overlap depth (`3rem` by default). |
