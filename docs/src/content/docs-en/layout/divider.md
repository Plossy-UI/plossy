---
title: Divider
description: Lines that separate content — from a hairline, through an ornament with a spark, to a line with a label.
---

## Basic usage

Add `.pl-divider` to an `<hr>` element (or a `<div>`).

```html example
<p>Order #20418 has been paid and sent for processing.</p>
<hr class="pl-divider">
<p>Estimated delivery date: Friday, November 27.</p>
```

## Ornament

`.pl-divider-icon` breaks the line in the middle with a lime spark and a soft glow.

```html example
<p>Chapter one ends just as the train pulls out of the station.</p>
<hr class="pl-divider-icon">
<p>Chapter two begins three years later, in a completely different city.</p>
```

## Short bar

`.pl-divider-small` is a short, thicker accent — usually under a heading. It inherits the parent's text alignment.

```html example
<h3>About the studio</h3>
<hr class="pl-divider-small">
<p>We've been designing solid wood furniture since 2012.</p>

<div style="text-align: center; margin-top: 2.5rem">
  <h3>Our values</h3>
  <hr class="pl-divider-small">
  <p>Craft, simplicity, durability.</p>
</div>
```

## Label

`.pl-divider-label` puts text in the middle of the line. `-label-left` and `-label-right` push it to the edge. Use a `<div>` — an `<hr>` can't contain content.

```html example
<button class="pl-button pl-button-primary pl-width-1-1" type="button">Sign in with email</button>
<div class="pl-divider-label">or</div>
<button class="pl-button pl-width-1-1" type="button">Continue with Google</button>

<div class="pl-divider-label pl-divider-label-left" role="separator">Today</div>
<p>Grażyna added 3 files to the "Spring catalog" project.</p>
<div class="pl-divider-label pl-divider-label-right pl-divider-dashed" role="separator">End of list</div>
```

## Line styles

`.pl-divider-dashed` and `.pl-divider-dotted` change the line style, `.pl-divider-strong` makes it darker, and `.pl-divider-fade` fades it out toward the ends.

```html example
<hr class="pl-divider pl-divider-dashed">
<hr class="pl-divider pl-divider-dotted">
<hr class="pl-divider pl-divider-strong">
<hr class="pl-divider pl-divider-fade">
```

## Vertical

`.pl-divider-vertical` draws a vertical line with a height of `--pl-divider-h` (6rem by default), centered horizontally. Inside `.pl-flex` or `.pl-grid` it stretches to the height of its siblings.

```html example
<p style="text-align: center">Keep scrolling</p>
<hr class="pl-divider-vertical" style="--pl-divider-h: 3.5rem">
<p style="text-align: center">Our story</p>
```

```html example
<div class="pl-flex pl-flex-middle pl-gap-medium">
  <div><strong>128</strong><br><small>projects</small></div>
  <hr class="pl-divider-vertical">
  <div><strong>42</strong><br><small>clients</small></div>
  <hr class="pl-divider-vertical pl-divider-dashed">
  <div><strong>9 years</strong><br><small>in business</small></div>
</div>
```

## Spacing

The default vertical margin is 1.5rem. `.pl-divider-compact` shrinks it, `.pl-divider-spacious` grows it; set any value you like with the `--pl-divider-gap` variable.

```html example
<p>Compact</p>
<hr class="pl-divider pl-divider-compact">
<p>Spacious</p>
<hr class="pl-divider-icon pl-divider-spacious">
<p>The end</p>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-divider` | Horizontal line. |
| `.pl-divider-icon` | Line with a spark in the middle. |
| `.pl-divider-small` | Short, thick bar. |
| `.pl-divider-vertical` | Vertical line. |
| `.pl-divider-label` | Line with text (`-label-left`, `-label-right`). |
| `.pl-divider-dashed` / `-dotted` | Dashed / dotted line. |
| `.pl-divider-strong` | Darker line. |
| `.pl-divider-fade` | Line fading out toward the ends. |
| `.pl-divider-compact` / `-spacious` | Smaller / larger margin. |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-divider-color` | `var(--pl-border)` | Line color. |
| `--pl-divider-gap` | `1.5rem` | Vertical margin. |
| `--pl-divider-h` | `6rem` | Height of the vertical line. |
| `--pl-divider-small-color` | `var(--pl-text)` | Color of the short bar. |
