---
title: Spinner
description: Pure-CSS loading indicators — ring, dots, bars and pulse. They inherit the text color, so they work inside buttons too.
---

## Basic usage

An empty element with the `.pl-spinner` class is a spinning ring. Add `role="status"` and a label for screen readers.

```html example center
<span class="pl-spinner" role="status" aria-label="Loading"></span>
```

## Variants

Besides the ring, there's `.pl-spinner-dots` (bouncing dots), `.pl-spinner-bars` (bars) and `.pl-spinner-pulse` (a spreading pulse). None of them need JavaScript or extra elements.

```html example center
<span class="pl-spinner pl-spinner-large" role="status" aria-label="Loading"></span>
<span class="pl-spinner pl-spinner-dots pl-spinner-large" role="status" aria-label="Loading"></span>
<span class="pl-spinner pl-spinner-bars pl-spinner-large" role="status" aria-label="Loading"></span>
<span class="pl-spinner pl-spinner-pulse pl-spinner-large" role="status" aria-label="Loading"></span>
```

## Sizes

`.pl-spinner-small`, default, `.pl-spinner-large` and `.pl-spinner-xlarge`. Set any size you like with the `--pl-spinner-size` variable.

```html example center
<span class="pl-spinner pl-spinner-small" role="status" aria-label="Loading"></span>
<span class="pl-spinner" role="status" aria-label="Loading"></span>
<span class="pl-spinner pl-spinner-large" role="status" aria-label="Loading"></span>
<span class="pl-spinner pl-spinner-xlarge" role="status" aria-label="Loading"></span>
<span class="pl-spinner" style="--pl-spinner-size: 5.5rem; --pl-spinner-width: 2px" role="status" aria-label="Loading"></span>
```

```html example center
<span class="pl-spinner pl-spinner-dots pl-spinner-small" role="status" aria-label="Loading"></span>
<span class="pl-spinner pl-spinner-dots" role="status" aria-label="Loading"></span>
<span class="pl-spinner pl-spinner-dots pl-spinner-large" role="status" aria-label="Loading"></span>
<span class="pl-spinner pl-spinner-bars pl-spinner-small" role="status" aria-label="Loading"></span>
<span class="pl-spinner pl-spinner-bars" role="status" aria-label="Loading"></span>
<span class="pl-spinner pl-spinner-bars pl-spinner-large" role="status" aria-label="Loading"></span>
```

## Tones

By default the spinner takes the text color. The `.pl-spinner-{tone}` and `.pl-spinner-muted` classes give it its own color.

```html example center
<span class="pl-spinner pl-spinner-primary" role="status" aria-label="Loading"></span>
<span class="pl-spinner pl-spinner-secondary" role="status" aria-label="Loading"></span>
<span class="pl-spinner pl-spinner-success" role="status" aria-label="Loading"></span>
<span class="pl-spinner pl-spinner-warning" role="status" aria-label="Loading"></span>
<span class="pl-spinner pl-spinner-danger" role="status" aria-label="Loading"></span>
<span class="pl-spinner pl-spinner-info" role="status" aria-label="Loading"></span>
<span class="pl-spinner pl-spinner-muted" role="status" aria-label="Loading"></span>
```

```html example center
<span class="pl-spinner pl-spinner-dots pl-spinner-primary" role="status" aria-label="Loading"></span>
<span class="pl-spinner pl-spinner-bars pl-spinner-success" role="status" aria-label="Loading"></span>
<span class="pl-spinner pl-spinner-pulse pl-spinner-danger pl-spinner-large" role="status" aria-label="Loading"></span>
<span class="pl-spinner pl-spinner-dots pl-spinner-muted" role="status" aria-label="Loading"></span>
```

## Inline with text

The spinner is an inline element and fits into a line of text.

```html example
<p><span class="pl-spinner pl-spinner-small pl-spinner-primary" aria-hidden="true"></span> Saving changes…</p>
<p class="pl-text-muted">The assistant is typing <span class="pl-spinner pl-spinner-dots pl-spinner-small" aria-hidden="true"></span></p>
```

## In buttons

Inside a `.pl-button` the spinner takes the icon size and the button's text color. Mark the button `disabled` while the operation runs.

```html example row
<button class="pl-button pl-button-primary" type="button" disabled><span class="pl-spinner" aria-hidden="true"></span> Saving…</button>
<button class="pl-button" type="button" disabled><span class="pl-spinner pl-spinner-dots" aria-hidden="true"></span> Sending</button>
<button class="pl-button pl-button-soft pl-button-success" type="button" disabled><span class="pl-spinner pl-spinner-bars" aria-hidden="true"></span> Syncing</button>
<button class="pl-button pl-button-secondary pl-button-icon" type="button" disabled aria-label="Loading"><span class="pl-spinner" aria-hidden="true"></span></button>
```

## Loading block

`.pl-spinner-block` centers a spinner with a caption — for loading a section or a card.

```html example
<div class="pl-card">
  <div class="pl-spinner-block" role="status">
    <span class="pl-spinner pl-spinner-large pl-spinner-primary" aria-hidden="true"></span>
    <span>Fetching your orders…</span>
  </div>
</div>
```

## Content overlay

Combine the spinner with `.pl-overlay` and `.pl-position-cover` to block a section while it loads.

```html example
<div class="pl-card" style="position: relative; overflow: hidden; max-width: 28rem; margin-inline: auto" aria-busy="true">
  <div class="pl-card-body">
    <h3 class="pl-card-title">Sales report</h3>
    <p class="pl-card-text">October revenue grew 18% over September, mainly thanks to the fall campaign.</p>
  </div>
  <div class="pl-overlay pl-overlay-default pl-position-cover pl-flex pl-flex-center pl-flex-middle" style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center">
    <span class="pl-spinner pl-spinner-large pl-spinner-primary" role="status" aria-label="Refreshing report"></span>
  </div>
</div>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-spinner` | Ring (the default variant). |
| `.pl-spinner-dots` | Three bouncing dots. |
| `.pl-spinner-bars` | Three pulsing bars. |
| `.pl-spinner-pulse` | Spreading circles. |
| `.pl-spinner-small` `-large` `-xlarge` | Sizes. |
| `.pl-spinner-primary` … `.pl-spinner-info`, `.pl-spinner-muted` | Tones. |
| `.pl-spinner-block` | Centered container: spinner + caption. |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-spinner-size` | `1.5rem` | Size. |
| `--pl-spinner-width` | 1/10 of the size (min. 2px) | Ring thickness. |
| `--pl-spinner-speed` | `0.75s` | Duration of one ring rotation. |

### Accessibility

Mark a standalone spinner with `role="status"` and an `aria-label`. When there's visible text next to it ("Saving…"), give the spinner `aria-hidden="true"`. With `prefers-reduced-motion` the ring spins more slowly but doesn't stop — it still signals that an operation is in progress.
