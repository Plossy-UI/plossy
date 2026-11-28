---
title: Padding
description: Inner spacing classes — four sizes plus padding removal on chosen sides, responsive too.
---

## Basic usage

The `.pl-padding` class gives an element comfortable inner spacing that grows smoothly with the window width (from 1.5rem to 2.5rem).

```html example
<div class="pl-padding pl-background-muted pl-border-rounded">
  <h4>Free shipping</h4>
  <p>Orders over $50 ship on us — by courier or to a parcel locker.</p>
</div>
```

## Sizes

There are `.pl-padding-xsmall`, `.pl-padding-small` and `.pl-padding-large` variants.

```html example
<div class="pl-grid pl-child-width-1-2@s pl-child-width-1-4@m">
  <div><div class="pl-padding-xsmall demo-p"><div>xsmall</div></div></div>
  <div><div class="pl-padding-small demo-p"><div>small</div></div></div>
  <div><div class="pl-padding demo-p"><div>default</div></div></div>
  <div><div class="pl-padding-large demo-p"><div>large</div></div></div>
</div>
```

```css example-css
.demo-p {
  border: 1px dashed var(--pl-primary-border);
  border-radius: var(--pl-radius-md);
  background: var(--pl-primary-soft);
}
.demo-p > div {
  padding: 0.5rem 0.75rem;
  border-radius: var(--pl-radius-xs);
  background: var(--pl-surface);
  font-family: var(--pl-font-mono);
  font-size: var(--pl-text-xs);
}
```

| Class | Value |
| --- | --- |
| `.pl-padding-xsmall` | 0.5rem |
| `.pl-padding-small` | 1rem |
| `.pl-padding` | 1.5rem → 2.5rem |
| `.pl-padding-large` | 2.5rem → 4.5rem |

## Removing padding

`.pl-padding-remove` resets the padding on all sides. The `-top`, `-bottom`, `-left`, `-right`, `-vertical` and `-horizontal` variants work on chosen edges — e.g. so an image in a card reaches all the way to the edges.

```html example
<div class="pl-grid pl-child-width-1-3@m">
  <div><div class="pl-padding pl-padding-remove-top demo-p"><div>-remove-top</div></div></div>
  <div><div class="pl-padding pl-padding-remove-horizontal demo-p"><div>-remove-horizontal</div></div></div>
  <div><div class="pl-padding pl-padding-remove-vertical demo-p"><div>-remove-vertical</div></div></div>
</div>
```

## Responsive variants

The `-remove…` classes accept the `@s`, `@m`, `@l`, `@xl` suffixes.

```html example
<div class="pl-padding pl-padding-remove-left@m pl-border-left">
  <strong>Editor's note</strong>
  <p class="pl-text-muted">Below the <code>m</code> breakpoint the block has padding on every side; above it, the left edge sits flush against the line.</p>
</div>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-padding` | Default padding on all sides. |
| `.pl-padding-xsmall` / `-small` / `-large` | Other sizes. |
| `.pl-padding-remove` | Resets the padding. |
| `.pl-padding-remove-{top\|bottom\|left\|right}` | Resets the padding on one side. |
| `.pl-padding-remove-vertical` / `-horizontal` | Resets the padding along an axis. |
| `…@s`, `…@m`, `…@l`, `…@xl` | Responsive variant of the `-remove…` classes. |
