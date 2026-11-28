---
title: Leader
description: A dotted connector between a name and a value — for menus, price lists and tables of contents. Pure CSS, no script.
---

## Basic usage

The `.pl-leader` container lays out its children in a single row and fills the free space with dots. The first element is the label, the last one is the value.

```html example narrow
<div class="pl-leader"><span>Espresso</span><span>$2.50</span></div>
<div class="pl-leader"><span>Flat white</span><span>$4</span></div>
<div class="pl-leader"><span>Cold brew tonic</span><span>$5</span></div>
<div class="pl-leader"><span>Matcha latte with oat milk</span><span>$5.50</span></div>
```

## Fill types

Swap the default dots for dashes (`.pl-leader-dashed`), a solid line (`.pl-leader-line`) or empty space (`.pl-leader-blank`).

```html example narrow
<div class="pl-leader"><span>Dots (default)</span><span>01</span></div>
<div class="pl-leader pl-leader-dashed"><span>Dashes</span><span>02</span></div>
<div class="pl-leader pl-leader-line"><span>Line</span><span>03</span></div>
<div class="pl-leader pl-leader-blank"><span>No fill</span><span>04</span></div>
```

## Colors

`.pl-leader-muted` tones the connector down, `.pl-leader-primary` gives it the accent color, and `.pl-leader-spark` the lime spark.

```html example narrow
<div class="pl-leader pl-leader-muted"><span>Muted</span><span>$30</span></div>
<div class="pl-leader pl-leader-primary"><span>Accent</span><span>$60</span></div>
<div class="pl-leader pl-leader-spark"><span>Spark</span><span>$90</span></div>
```

## Large

`.pl-leader-large` makes the dots and gaps bigger — it looks good with larger type.

```html example
<div style="max-width: 34rem; margin-inline: auto">
  <h3 class="pl-leader pl-leader-large"><span>Tasting dinner</span><span>$75</span></h3>
  <h3 class="pl-leader pl-leader-large pl-leader-primary"><span>Wine pairing</span><span>$38</span></h3>
</div>
```

## Menu card

The connector works with any typography. Put the item description below the row.

```html example
<div class="pl-card" style="max-width: 30rem; margin-inline: auto">
  <div class="pl-card-header">
    <h3 class="pl-card-title">Breakfast</h3>
    <span class="pl-label pl-label-spark" style="margin-left: auto">until 12:00</span>
  </div>
  <div class="pl-card-body">
    <div class="pl-leader"><strong>Shakshuka</strong><strong>$9</strong></div>
    <p class="pl-card-meta">Eggs, tomatoes, roasted peppers, sourdough bread</p>
    <div class="pl-leader"><strong>Overnight oats</strong><strong>$7</strong></div>
    <p class="pl-card-meta">Rolled oats, coconut yogurt, seasonal fruit</p>
    <div class="pl-leader"><strong>Avocado toast</strong><strong>$8</strong></div>
    <p class="pl-card-meta">Avocado, poached egg, chili, cilantro</p>
  </div>
</div>
```

## Table of contents

On an `<a>` element the whole row is clickable, and the connector takes the accent color on hover.

```html example narrow
<nav aria-label="Table of contents">
  <a class="pl-leader" href="#"><span>1. Introduction</span><span>3</span></a>
  <a class="pl-leader" href="#"><span>2. Grid and layout</span><span>12</span></a>
  <a class="pl-leader" href="#"><span>3. Typography</span><span>27</span></a>
  <a class="pl-leader" href="#"><span>4. Color and contrast</span><span>41</span></a>
  <a class="pl-leader" href="#"><span>5. Motion in the interface</span><span>58</span></a>
</nav>
```

## Order summary

The `.pl-leader-blank` or `-line` variant works well in summaries.

```html example narrow
<div class="pl-leader pl-leader-muted"><span>Items (3)</span><span>$104.00</span></div>
<div class="pl-leader pl-leader-muted"><span>Courier delivery</span><span>$4.99</span></div>
<div class="pl-leader pl-leader-muted"><span>Discount FALL10</span><span>−$10.40</span></div>
<hr>
<div class="pl-leader pl-leader-blank"><strong>Total</strong><strong>$98.59</strong></div>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-leader` | A row with a connector. First child is the label, last child is the value. |
| `.pl-leader-dashed` | Dashes instead of dots. |
| `.pl-leader-line` | A solid hairline. |
| `.pl-leader-blank` | No visible fill. |
| `.pl-leader-muted` `.pl-leader-primary` `.pl-leader-spark` | Connector color. |
| `.pl-leader-large` | Bigger dots and gaps. |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-leader-color` | `var(--pl-border-strong)` | Fill color. |
| `--pl-leader-gap` | `0.6em` | Gap between the text and the connector. |
| `--pl-leader-step` | `7px` | Spacing of dots / dashes. |
| `--pl-leader-dot` | `1px` | Dot radius. |
