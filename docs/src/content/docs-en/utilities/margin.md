---
title: Margin
description: Outer spacing classes — six sizes, directions, auto margins and margin removal, responsive too.
---

## Basic usage

The `.pl-margin` class adds a bottom margin to an element, and a top margin too if the element has a previous sibling. That way consecutive blocks get even spacing, while the first and last ones don't "stick out" from the container's edges.

```html example
<div class="pl-margin pl-card pl-card-body">Order summary</div>
<div class="pl-margin pl-card pl-card-body">Shipping address</div>
<div class="pl-margin pl-card pl-card-body">Payment method</div>
```

## Sizes

Add `-xsmall`, `-small`, `-medium`, `-large` or `-xlarge` to the name. The two largest sizes grow smoothly with the window width.

```html example
<div class="demo-m pl-margin-xsmall">.pl-margin-xsmall</div>
<div class="demo-m pl-margin-xsmall">0.5rem</div>
<div class="demo-m pl-margin-small">.pl-margin-small — 0.75rem</div>
<div class="demo-m pl-margin">.pl-margin — 1.5rem</div>
<div class="demo-m pl-margin-medium">.pl-margin-medium — 3rem</div>
<div class="demo-m pl-margin-large">.pl-margin-large — 4–5rem</div>
<div class="demo-m pl-margin-xlarge">.pl-margin-xlarge — 6–9rem</div>
<div class="demo-m">The end</div>
```

```css example-css
.demo-m {
  padding: 0.6rem 0.9rem;
  border: 1px solid var(--pl-primary-border);
  border-radius: var(--pl-radius-sm);
  background: var(--pl-primary-soft);
  color: var(--pl-primary-text);
  font-family: var(--pl-font-mono);
  font-size: var(--pl-text-xs);
}
```

| Class | Value |
| --- | --- |
| `.pl-margin-xsmall` | `--pl-space-2` (0.5rem) |
| `.pl-margin-small` | `--pl-space-3` (0.75rem) |
| `.pl-margin` | `--pl-space-5` (1.5rem) |
| `.pl-margin-medium` | `--pl-space-7` (3rem) |
| `.pl-margin-large` | 4rem → 5rem |
| `.pl-margin-xlarge` | 6rem → 9rem |

## Directions

The `-top`, `-bottom`, `-left`, `-right` suffixes set the margin on one side only. They combine with every size: `.pl-margin-small-top`, `.pl-margin-large-bottom`, `.pl-margin-medium-left`…

```html example
<div class="pl-flex pl-flex-middle">
  <span class="pl-badge">New</span>
  <strong class="pl-margin-small-left">Quarterly report</strong>
  <span class="pl-margin-left pl-text-muted">12 pages</span>
  <button class="pl-button pl-button-small pl-margin-medium-left" type="button">Download</button>
</div>
<p class="pl-margin-medium-top">This paragraph has the <code>.pl-margin-medium-top</code> class.</p>
```

## Auto margins

`.pl-margin-auto` centers a block horizontally. `.pl-margin-auto-left` and `.pl-margin-auto-right` push an element to the edge — in a flex container they "push it away" from its neighbors. There's also `-auto-top`, `-auto-bottom` and `-auto-vertical`.

```html example
<div class="pl-card pl-card-body pl-margin-auto" style="max-width: 20rem">Centered card</div>

<div class="pl-flex pl-flex-middle pl-margin-top">
  <strong>Product team</strong>
  <span class="pl-margin-small-left pl-text-muted">8 people</span>
  <button class="pl-button pl-button-primary pl-button-small pl-margin-auto-left" type="button">Invite</button>
</div>
```

## Removing margins

`.pl-margin-remove` resets all margins to zero, and the `-top`, `-bottom`, `-left`, `-right`, `-vertical`, `-horizontal` variants do it for chosen sides. Handy for headings and paragraphs that come with their own spacing.

```html example
<h4 class="pl-margin-remove-bottom">Grażyna Kowalska</h4>
<p class="pl-text-meta pl-margin-remove-top">Product designer · Seattle</p>
```

### Siblings and children

| Class | Effect |
| --- | --- |
| `.pl-margin-remove-adjacent` | Removes the top margin of the **next** element. |
| `.pl-margin-remove-first-child` | Removes the top margin of the first child. |
| `.pl-margin-remove-last-child` | Removes the bottom margin of the last child. |

```html example
<h4 class="pl-margin-remove-adjacent pl-margin-remove-bottom">Title with no gap</h4>
<p class="pl-margin">This paragraph has the <code>.pl-margin</code> class, but the element before it reset its top margin.</p>
```

## Responsive variants

The `-auto…` and `-remove…` classes accept the `@s`, `@m`, `@l`, `@xl` suffixes and apply from that breakpoint up.

```html example
<div class="pl-flex pl-flex-wrap pl-flex-middle pl-gap-small">
  <strong>Invoice INV-2025-118</strong>
  <span class="pl-label">Paid</span>
  <button class="pl-button pl-button-small pl-margin-auto-left@m" type="button">Download PDF</button>
</div>
<p class="pl-text-meta pl-margin-small-top">From the <code>m</code> breakpoint, the button moves to the right edge.</p>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-margin` | Bottom margin (+ top, when the element has a previous sibling). |
| `.pl-margin-{xsmall\|small\|medium\|large\|xlarge}` | Same thing in a different size. |
| `.pl-margin-{top\|bottom\|left\|right}` | Margin on one side. |
| `.pl-margin-{size}-{side}` | Size + side, e.g. `.pl-margin-small-top`. |
| `.pl-margin-auto` | `margin-left` and `margin-right: auto`. |
| `.pl-margin-auto-{left\|right\|top\|bottom\|vertical}` | Auto margin on the chosen side. |
| `.pl-margin-remove` | Resets all margins. |
| `.pl-margin-remove-{top\|bottom\|left\|right\|vertical\|horizontal}` | Resets the chosen margins. |
| `.pl-margin-remove-adjacent` | Resets the top margin of the next element. |
| `.pl-margin-remove-first-child` / `-last-child` | Resets the margin of the outermost child. |
| `…@s`, `…@m`, `…@l`, `…@xl` | Responsive variant of the `-auto…` and `-remove…` classes. |
