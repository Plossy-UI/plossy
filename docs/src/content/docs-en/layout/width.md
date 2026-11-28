---
title: Width
description: Fractional, fixed and automatic widths — with variants for every breakpoint.
---

## Fractions

The `.pl-width-{numerator}-{denominator}` classes set the width as a fraction of the parent. They're most often used on [grid](/docs/layout/grid/) cells.

```html example
<div class="pl-grid pl-grid-small">
  <div class="pl-width-1-1"><div class="pl-card pl-card-small"><div class="pl-card-body">1-1</div></div></div>
  <div class="pl-width-1-2"><div class="pl-card pl-card-small"><div class="pl-card-body">1-2</div></div></div>
  <div class="pl-width-1-2"><div class="pl-card pl-card-small"><div class="pl-card-body">1-2</div></div></div>
  <div class="pl-width-1-3"><div class="pl-card pl-card-small"><div class="pl-card-body">1-3</div></div></div>
  <div class="pl-width-2-3"><div class="pl-card pl-card-small"><div class="pl-card-body">2-3</div></div></div>
  <div class="pl-width-1-4"><div class="pl-card pl-card-small"><div class="pl-card-body">1-4</div></div></div>
  <div class="pl-width-3-4"><div class="pl-card pl-card-small"><div class="pl-card-body">3-4</div></div></div>
  <div class="pl-width-1-5"><div class="pl-card pl-card-small"><div class="pl-card-body">1-5</div></div></div>
  <div class="pl-width-4-5"><div class="pl-card pl-card-small"><div class="pl-card-body">4-5</div></div></div>
  <div class="pl-width-2-5"><div class="pl-card pl-card-small"><div class="pl-card-body">2-5</div></div></div>
  <div class="pl-width-3-5"><div class="pl-card pl-card-small"><div class="pl-card-body">3-5</div></div></div>
  <div class="pl-width-1-6"><div class="pl-card pl-card-small"><div class="pl-card-body">1-6</div></div></div>
  <div class="pl-width-5-6"><div class="pl-card pl-card-small"><div class="pl-card-body">5-6</div></div></div>
</div>
```

## Auto and expand

`.pl-width-auto` sizes the element to its content, `.pl-width-expand` fills whatever space is left in the row.

```html example
<div class="pl-grid pl-grid-small">
  <div class="pl-width-auto"><div class="pl-card pl-card-small"><div class="pl-card-body">Auto</div></div></div>
  <div class="pl-width-expand"><div class="pl-card pl-card-small"><div class="pl-card-body">Expand</div></div></div>
  <div class="pl-width-1-4"><div class="pl-card pl-card-small"><div class="pl-card-body">1-4</div></div></div>
</div>
```

## Fixed widths

Five fixed sizes — they never exceed the parent's width.

```html example column
<div class="pl-card pl-card-small pl-width-small"><div class="pl-card-body">small · 152px</div></div>
<div class="pl-card pl-card-small pl-width-medium"><div class="pl-card-body">medium · 300px</div></div>
<div class="pl-card pl-card-small pl-width-large"><div class="pl-card-body">large · 448px</div></div>
<div class="pl-card pl-card-small pl-width-xlarge"><div class="pl-card-body">xlarge · 600px</div></div>
<div class="pl-card pl-card-small pl-width-2xlarge"><div class="pl-card-body">2xlarge · 752px</div></div>
```

## Content-based width

`.pl-width-max-content` stretches the element to its longest line of content, `.pl-width-min-content` narrows it down to the longest word.

```html example column
<div class="pl-card pl-card-small pl-width-max-content"><div class="pl-card-body">Exactly as wide as the text</div></div>
<div class="pl-card pl-card-small pl-width-min-content"><div class="pl-card-body">As narrow as it gets</div></div>
```

## Responsive

Every class has `@s` (640px), `@m` (960px), `@l` (1200px) and `@xl` (1600px) variants that apply from that window width up. Resize the window to see the effect.

```html example
<div class="pl-grid pl-grid-small">
  <div class="pl-width-1-1 pl-width-1-2@s pl-width-1-4@l"><div class="pl-card pl-card-small"><div class="pl-card-body">1-1 → 1-2@s → 1-4@l</div></div></div>
  <div class="pl-width-1-1 pl-width-1-2@s pl-width-1-4@l"><div class="pl-card pl-card-small"><div class="pl-card-body">1-1 → 1-2@s → 1-4@l</div></div></div>
  <div class="pl-width-1-1 pl-width-expand@l"><div class="pl-card pl-card-small"><div class="pl-card-body">1-1 → expand@l</div></div></div>
</div>
```

## Outside the grid

Width classes work on any element — a button, a form field, an image.

```html example column
<button class="pl-button pl-button-primary pl-width-1-1" type="button">Full-width button</button>
<button class="pl-button pl-width-1-1 pl-width-medium@s" type="button">Full on phones, 300px from s</button>
<img class="pl-width-1-2" src="/img/photo-6.svg" alt="Photo half the width of its parent" style="border-radius: var(--pl-radius-md)">
```

## API

### Classes

All classes have `@s @m @l @xl` variants.

| Class | Description |
| --- | --- |
| `.pl-width-1-1` | 100%. |
| `.pl-width-1-2` | 50%. |
| `.pl-width-1-3` / `.pl-width-2-3` | 33.3% / 66.6%. |
| `.pl-width-1-4` / `.pl-width-3-4` | 25% / 75%. |
| `.pl-width-1-5` / `-2-5` / `-3-5` / `-4-5` | 20% / 40% / 60% / 80%. |
| `.pl-width-1-6` / `.pl-width-5-6` | 16.6% / 83.3%. |
| `.pl-width-auto` | Content width. |
| `.pl-width-expand` | The rest of the free space. |
| `.pl-width-small` | 9.5rem (152px). |
| `.pl-width-medium` | 18.75rem (300px). |
| `.pl-width-large` | 28rem (448px). |
| `.pl-width-xlarge` | 37.5rem (600px). |
| `.pl-width-2xlarge` | 47rem (752px). |
| `.pl-width-max-content` / `-min-content` | Intrinsic content width. |
