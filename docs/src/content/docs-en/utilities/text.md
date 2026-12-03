---
title: Text
description: Typography utilities — styles, sizes, weights, colors, alignment and wrapping, plus a gradient and a spark-colored highlighter.
---

## Text styles

`.pl-text-lead` is the intro under a heading, `.pl-text-meta` a small piece of supporting info, and `.pl-text-eyebrow` a technical label above a title.

```html example
<p class="pl-text-eyebrow">Guide · 6 min read</p>
<h2>How to plan your first sprint</h2>
<p class="pl-text-lead">A short plan, a clear goal and a board the team actually looks at — that's all you need to get started.</p>
<p class="pl-text-meta">Published March 14 · <a href="#">Grażyna Kowalska</a></p>
```

## Effects

### Gradient

`.pl-text-gradient` fills the letters with a transition from the accent color to the "spark". Add `.pl-text-gradient-animated` to make the colors slowly flow.

```html example
<h1 class="pl-margin-small-bottom">Design <span class="pl-text-gradient">faster</span></h1>
<h2><span class="pl-text-gradient pl-text-gradient-animated">An interface with character</span></h2>
```

Change the gradient colors with the `--pl-text-gradient-from` and `--pl-text-gradient-to` variables.

```html example
<p class="pl-text-display pl-text-3xl">
  <span class="pl-text-gradient" style="--pl-text-gradient-from: var(--pl-danger); --pl-text-gradient-to: var(--pl-warning)">A warm sunset</span>
</p>
```

### Highlighter

`.pl-text-highlight` marks a phrase with a thick lime line — like a marker pen. The `.pl-text-highlight-draw` variant draws the highlight from the left when the element gets the `.pl-active` class, or on hover over a parent with the `.pl-text-highlight-toggle` class.

```html example
<h2>Less work, <span class="pl-text-highlight">more results</span></h2>
<p class="pl-text-lead pl-text-highlight-toggle">Hover over this paragraph and watch <span class="pl-text-highlight pl-text-highlight-draw">the highlight draw itself</span>.</p>
<p>Change the color with a variable: <span class="pl-text-highlight" style="--pl-text-highlight-color: var(--pl-warning)">important deadline — Friday</span>.</p>
```

## Typefaces

```html example
<p class="pl-text-display pl-text-2xl">.pl-text-display — heading typeface</p>
<p class="pl-text-sans">.pl-text-sans — base typeface</p>
<p class="pl-text-mono">.pl-text-mono — monospace typeface</p>
<p class="pl-text-tabular">.pl-text-tabular — tabular figures: $1,111.00 / $9,876.54</p>
```

## Sizes

The `.pl-text-small`, `.pl-text-default` and `.pl-text-large` classes set the size with a matching line height. The full scale from `-xs` to `-5xl` maps to the `--pl-text-*` tokens.

```html example
<p class="pl-text-small">.pl-text-small — the fine print</p>
<p class="pl-text-default">.pl-text-default — regular paragraph text</p>
<p class="pl-text-large">.pl-text-large — a slightly larger paragraph</p>
<hr>
<div class="pl-text-xs">.pl-text-xs</div>
<div class="pl-text-sm">.pl-text-sm</div>
<div class="pl-text-md">.pl-text-md</div>
<div class="pl-text-lg">.pl-text-lg</div>
<div class="pl-text-xl">.pl-text-xl</div>
<div class="pl-text-2xl">.pl-text-2xl</div>
<div class="pl-text-3xl">.pl-text-3xl</div>
<div class="pl-text-4xl">.pl-text-4xl</div>
<div class="pl-text-5xl">.pl-text-5xl</div>
```

## Weights and style

```html example
<p class="pl-text-light">.pl-text-light — weight 300</p>
<p class="pl-text-normal">.pl-text-normal — weight 400</p>
<p class="pl-text-medium">.pl-text-medium — weight 520</p>
<p class="pl-text-semibold">.pl-text-semibold — weight 620</p>
<p class="pl-text-bold">.pl-text-bold — weight 720</p>
<p class="pl-text-italic">.pl-text-italic — italic</p>
```

The `.pl-text-lighter` and `.pl-text-bolder` classes change the weight relative to the parent.

## Transforms and decorations

```html example
<p class="pl-text-uppercase">.pl-text-uppercase — all caps</p>
<p class="pl-text-capitalize">.pl-text-capitalize — every word capitalized</p>
<p class="pl-text-lowercase">.pl-text-lowercase — LOWERCASE</p>
<p class="pl-text-underline">.pl-text-underline — underline</p>
<p class="pl-text-line-through">.pl-text-line-through — $249.00</p>
<p><a class="pl-text-decoration-none" href="#">.pl-text-decoration-none — link without an underline</a></p>
<p class="pl-text-tight">.pl-text-tight — tighter letter spacing</p>
<p class="pl-text-wide pl-text-uppercase pl-text-small">.pl-text-wide — wider letter spacing</p>
```

## Colors

Tone colors use the `--pl-{tone}-text` tokens, so they keep their contrast in both the light and the dark theme.

```html example
<p class="pl-text-emphasis">.pl-text-emphasis — full text color</p>
<p class="pl-text-muted">.pl-text-muted — secondary text</p>
<p class="pl-text-subtle">.pl-text-subtle — the quietest text</p>
<p class="pl-text-primary">.pl-text-primary — accent color</p>
<p class="pl-text-secondary">.pl-text-secondary — ink color</p>
<p class="pl-text-success">.pl-text-success — payment received</p>
<p class="pl-text-warning">.pl-text-warning — subscription expires in 3 days</p>
<p class="pl-text-danger">.pl-text-danger — couldn't save changes</p>
<p class="pl-text-info">.pl-text-info — a new version is available</p>
```

## Alignment

`.pl-text-left`, `.pl-text-center`, `.pl-text-right` and `.pl-text-justify` set horizontal alignment. The first three have `@s`, `@m`, `@l`, `@xl` responsive variants.

```html example
<p class="pl-text-left">Left</p>
<p class="pl-text-center">Center</p>
<p class="pl-text-right">Right</p>
<p class="pl-text-justify">Justified text stretches from one edge of the container to the other, and the browser hyphenates words where it can so the spaces between words stay even.</p>
<p class="pl-text-center pl-text-left@m pl-text-muted">Centered on phones, left-aligned from the <code>m</code> breakpoint.</p>
```

### Vertical alignment

The `.pl-text-top`, `.pl-text-middle`, `.pl-text-bottom` and `.pl-text-baseline` classes set `vertical-align` for inline elements and table cells.

```html example
<p>
  <img class="pl-text-top pl-border-rounded" src="/img/avatar-1.svg" width="48" height="48" alt=""> top
  <img class="pl-text-middle pl-border-rounded pl-margin-left" src="/img/avatar-2.svg" width="48" height="48" alt=""> middle
  <img class="pl-text-bottom pl-border-rounded pl-margin-left" src="/img/avatar-3.svg" width="48" height="48" alt=""> bottom
</p>
```

## Wrapping

```html example narrow
<div>
  <p class="pl-text-eyebrow">.pl-text-truncate</p>
  <p class="pl-text-truncate">Q3 financial statement — final version for board approval.pdf</p>
  <p class="pl-text-eyebrow">.pl-text-clamp-2</p>
  <p class="pl-text-clamp-2">The rollout team has finished migrating all accounts to the new infrastructure. The service downtime was shorter than the planned four minutes, and no data was lost.</p>
  <p class="pl-text-eyebrow">.pl-text-clamp-3</p>
  <p class="pl-text-clamp-3">The rollout team has finished migrating all accounts to the new infrastructure. The service downtime was shorter than the planned four minutes, and no data was lost. A detailed report will go out to customers next week.</p>
  <p class="pl-text-eyebrow">.pl-text-break</p>
  <p class="pl-text-break">https://example.com/orders/2025/03/invoices/corrections/INV-2025-03-000118-final-correction</p>
  <p class="pl-text-eyebrow">.pl-text-nowrap</p>
  <p class="pl-text-nowrap pl-overflow-auto" tabindex="0">This line will never wrap, even if it doesn't fit in the container.</p>
  <p class="pl-text-eyebrow">.pl-text-balance</p>
  <p class="pl-text-balance pl-text-large">Evenly balanced lines make short headings look calmer.</p>
</div>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-text-lead` | Larger intro paragraph. |
| `.pl-text-meta` | Small supporting info. |
| `.pl-text-eyebrow` | Label above a title (mono, uppercase). |
| `.pl-text-gradient` | Text filled with an accent → spark gradient. |
| `.pl-text-gradient-animated` | Animated gradient (with `.pl-text-gradient`). |
| `.pl-text-highlight` | Spark-colored highlight. |
| `.pl-text-highlight-draw` | Highlight drawn on `.pl-active` / hover over a `.pl-text-highlight-toggle` parent. |
| `.pl-text-display` / `-sans` / `-mono` | Typeface. |
| `.pl-text-tabular` | Fixed-width figures. |
| `.pl-text-small` / `-default` / `-large` | Size with line height. |
| `.pl-text-{xs\|sm\|md\|lg\|xl\|2xl\|3xl\|4xl\|5xl}` | Size from the token scale. |
| `.pl-text-light` / `-normal` / `-medium` / `-semibold` / `-bold` | Weight. |
| `.pl-text-lighter` / `-bolder` | Relative weight. |
| `.pl-text-italic` | Italic. |
| `.pl-text-uppercase` / `-lowercase` / `-capitalize` / `-transform-none` | Transform. |
| `.pl-text-underline` / `-line-through` / `-decoration-none` | Decoration. |
| `.pl-text-tight` / `-wide` | Letter spacing. |
| `.pl-text-muted` / `-subtle` / `-emphasis` | Neutral colors. |
| `.pl-text-{primary\|secondary\|success\|warning\|danger\|info}` | Tone colors. |
| `.pl-text-left` / `-center` / `-right` (+ `@s…@xl`) | Horizontal alignment. |
| `.pl-text-justify` | Justify. |
| `.pl-text-top` / `-middle` / `-bottom` / `-baseline` | Vertical alignment. |
| `.pl-text-truncate` | Single line with an ellipsis. |
| `.pl-text-clamp-{1…4}` | Limits the number of lines. |
| `.pl-text-break` | Breaks long strings of characters. |
| `.pl-text-nowrap` | No wrapping. |
| `.pl-text-balance` / `-pretty` | Balanced line breaking. |
