---
title: Heading
description: Large display headings and decorations — an eyebrow, line, bullet and highlight — that give sections a clear hierarchy.
---

## Display sizes

Classes from `.pl-heading-small` to `.pl-heading-2xlarge` give headings sizes larger than the default `h1`. They scale fluidly with the window width and have tight line height and negative tracking.

```html example
<h2 class="pl-heading-small">Design with calm</h2>
<h2 class="pl-heading-medium">Design with calm</h2>
<h2 class="pl-heading-large">Design with calm</h2>
<h2 class="pl-heading-xlarge">Calmer</h2>
<h2 class="pl-heading-2xlarge">Plossy</h2>
```

## Inline accents

Highlight part of a heading with a `<span>`: `.pl-heading-accent` colors it with the accent, `.pl-heading-mark` underlines it with a lime highlighter, and `.pl-heading-outline` leaves just the letter outlines.

```html example
<h2 class="pl-heading-medium">Interfaces that <span class="pl-heading-accent">breathe</span></h2>
<h2 class="pl-heading-medium">Less noise, <span class="pl-heading-mark">more content</span></h2>
<h2 class="pl-heading-medium">Version <span class="pl-heading-outline">2027</span></h2>
```

## Eyebrow

`.pl-heading-eyebrow` is a small kicker set in mono uppercase, preceded by a lime spark. It sits above the main heading and names the section.

```html example
<p class="pl-heading-eyebrow">New in version 4.2</p>
<h2 class="pl-heading-small">Real-time collaboration</h2>
<p>Invite collaborators to a document and watch changes live — no page refresh needed.</p>
```

Variants: `.pl-heading-eyebrow-line` turns the dot into a short dash, `.pl-heading-eyebrow-plain` removes the marker, `.pl-heading-eyebrow-primary` colors the text, and `.pl-heading-eyebrow-center` centers the whole thing.

```html example
<p class="pl-heading-eyebrow pl-heading-eyebrow-line">Chapter 03</p>
<h3>Grid and rhythm</h3>

<p class="pl-heading-eyebrow pl-heading-eyebrow-plain pl-heading-eyebrow-primary pl-margin-top">Pricing</p>
<h3>One plan for your whole team</h3>

<p class="pl-heading-eyebrow pl-heading-eyebrow-center pl-margin-top">Customer reviews</p>
<h3 class="pl-text-center">Trusted by over 4,000 teams</h3>
```

## Divider

`.pl-heading-divider` adds a hairline under the heading with a short accent that grows longer on hover.

```html example
<h3 class="pl-heading-divider">Recent orders</h3>
<p>This week we fulfilled 128 orders, 14% more than last week.</p>
```

## Bullet

`.pl-heading-bullet` puts a vertical accent-colored marker in front of the heading. With `.pl-heading-bullet-spark`, the marker is lime.

```html example
<h3 class="pl-heading-bullet">Account settings</h3>
<h3 class="pl-heading-bullet pl-heading-bullet-spark">What's new</h3>
<h2 class="pl-heading-bullet pl-heading-small">Quarterly report</h2>
```

## Line

`.pl-heading-line` runs a horizontal line from the text to the edge of the container. With `.pl-heading-line-center`, lines sit on both sides; with `.pl-heading-line-right`, only on the left. `.pl-heading-line-dashed` makes the line dashed.

```html example
<h4 class="pl-heading-line">Latest posts</h4>
<h4 class="pl-heading-line pl-heading-line-center">or continue with email</h4>
<h4 class="pl-heading-line pl-heading-line-right">Archive</h4>
<h4 class="pl-heading-line pl-heading-line-center pl-heading-line-dashed">End of list</h4>
```

It pairs well with an eyebrow — as a light section separator:

```html example
<p class="pl-heading-eyebrow pl-heading-eyebrow-plain pl-heading-line">November 2026</p>
<p>We shipped three updates, including a new table editor and PDF export.</p>
<p class="pl-heading-eyebrow pl-heading-eyebrow-plain pl-heading-line pl-margin-top">October 2026</p>
<p>We added dark mode and keyboard shortcuts across the whole app.</p>
```

## Hero section

The decorations work best together.

```html example
<div class="pl-text-center" style="padding: 2rem 0">
  <p class="pl-heading-eyebrow pl-heading-eyebrow-center">Component library</p>
  <h1 class="pl-heading-large">Build faster,<br><span class="pl-heading-mark">look better</span></h1>
  <p class="pl-margin-top" style="max-width: 34rem; margin-inline: auto; color: var(--pl-text-muted); font-size: var(--pl-text-lg)">More than 80 components in plain CSS and lightweight JavaScript — ready to use in any project.</p>
  <p class="pl-margin-top">
    <a class="pl-button pl-button-primary pl-button-large" href="#">Get started <span class="pl-button-arrow" data-pl-icon="arrow-right"></span></a>
  </p>
</div>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-heading-small` | Display size: up to 2.75 rem. |
| `.pl-heading-medium` | Up to 3.75 rem. |
| `.pl-heading-large` | Up to 5.25 rem. |
| `.pl-heading-xlarge` | Up to 7.5 rem. |
| `.pl-heading-2xlarge` | Up to 11 rem. |
| `.pl-heading-accent` | Text in the accent color. |
| `.pl-heading-mark` | Text with a lime highlighter. |
| `.pl-heading-outline` | Text with letter outlines only. |
| `.pl-heading-eyebrow` | Eyebrow (mono, uppercase, lime dot). |
| `.pl-heading-eyebrow-line`, `-plain`, `-primary`, `-center` | Eyebrow variants. |
| `.pl-heading-divider` | Line under the heading with an accent. |
| `.pl-heading-bullet` | Vertical marker on the left; `.pl-heading-bullet-spark` makes it lime. |
| `.pl-heading-line` | Line next to the text; `-center`, `-right`, `-dashed`. |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-heading-accent` | `var(--pl-primary)` | Accent color in `-divider`, `-bullet` and `-eyebrow-line`. |
