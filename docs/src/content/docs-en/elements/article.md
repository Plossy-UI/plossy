---
title: Article
description: Typography for long-form content — a title, metadata, lead, captioned figures and pull quotes, set in a comfortable reading column.
---

## Basic usage

The `.pl-article` class on an `<article>` element limits the column to a comfortable measure and sets the rhythm of the text. Mark the title with `.pl-article-title` and the author-and-date line with `.pl-article-meta` (its items are separated by dots).

```html example
<article class="pl-article">
  <a class="pl-article-eyebrow" href="#">Design</a>
  <h1 class="pl-article-title"><a href="#">Why white space is design, too</a></h1>
  <p class="pl-article-meta">
    <span>Grażyna Kowalska</span>
    <time datetime="2026-10-14">October 14, 2026</time>
    <span>6 min read</span>
  </p>
  <p class="pl-article-lead">The space between elements does more in an interface than you'd think: it organizes, guides the eye and gives content room to breathe.</p>
  <p>When a screen is cramped, every decision costs the user more. The eye first has to separate what matters from what just happens to be nearby. Spacing does that work for us — no borders, lines or colored backgrounds needed.</p>
  <p>In practice, a handful of fixed values is enough. A spacing scale built on a single unit makes a layout look deliberate, even if it came together quickly.</p>
</article>
```

## Lead and drop cap

`.pl-article-lead` highlights the intro paragraph. `.pl-article-dropcap` turns the first letter of a paragraph into a decorative initial.

```html example
<article class="pl-article">
  <p class="pl-article-lead">A wood-fired oven takes two hours to heat up. That's just enough time for the dough to rise a second time.</p>
  <p class="pl-article-dropcap">The bakery on Harbor Street opens at six, but the light in the window comes on much earlier. The first loaves go into the oven while the street is still empty, and the only sound is a wooden peel scraping across the stone hearth. The sourdough starter behind the bread is eleven years old and has a name of its own.</p>
</article>
```

## Figure

A `<figure>` element with the `.pl-article-figure` class gets rounded corners and a caption preceded by a short dash. On wide screens, `.pl-article-figure-wide` lets the figure extend beyond the text column.

```html example
<article class="pl-article">
  <p>The trail starts gently, along a stream. For the first hour you walk in the shade of beech trees, and only above the tree line does the view open up over the whole valley.</p>
  <figure class="pl-article-figure">
    <img src="/img/photo-2.svg" alt="A view over the valley in the morning" width="1200" height="800" loading="lazy">
    <figcaption>The valley at six in the morning — the fog lingers here until the first rays of sun.</figcaption>
  </figure>
  <p>It's worth taking a longer break at the pass. The wind can be strong here even in summer, so packing a jacket isn't overkill.</p>
</article>
```

## Quote

`.pl-article-quote` is a pull quote with a gradient bar. Put the author in a `<footer>` or `<cite>`. The `.pl-article-quote-center` variant centers the text under a large quotation mark.

```html example
<article class="pl-article">
  <p>The team spent six months testing three different approaches to navigation before settling on the simplest one.</p>
  <blockquote class="pl-article-quote">
    <p>You can tell a good interface by the fact that nobody talks about it. People just do what they came to do.</p>
    <footer>Janusz Kowalski, product designer</footer>
  </blockquote>
  <p>The research results confirmed that hunch: the time it took to find the settings dropped by more than half.</p>
  <blockquote class="pl-article-quote pl-article-quote-center">
    <p>Simplifying isn't taking away features — it's taking away doubt.</p>
    <cite>From the team's notes</cite>
  </blockquote>
</article>
```

## Note and footer

`.pl-article-note` is a box for an aside (the first `<strong>` becomes its label), and `.pl-article-footer` closes the article with a row of tags and actions.

```html example
<article class="pl-article">
  <p>You can run the update with a single command. The whole process usually takes less than a minute and doesn't require stopping the app.</p>
  <div class="pl-article-note">
    <strong>Good to know</strong>
    Back up your config file before updating — new versions add default values to it.
  </div>
  <footer class="pl-article-footer">
    <div class="pl-chip-group">
      <a class="pl-chip pl-chip-small" href="#">deployments</a>
      <a class="pl-chip pl-chip-small" href="#">guide</a>
    </div>
    <a class="pl-button pl-button-text" href="#">Read more <span class="pl-button-arrow" data-pl-icon="arrow-right"></span></a>
  </footer>
</article>
```

## Full example

Headings, lists and rules inside `.pl-article` get matching spacing. Consecutive articles (`.pl-article + .pl-article`) are separated by a line.

```html example
<article class="pl-article pl-article-center">
  <a class="pl-article-eyebrow" href="#">Guide</a>
  <h1 class="pl-article-title">How to plan a week of remote work</h1>
  <div class="pl-article-meta">
    <span class="pl-avatar pl-avatar-small"><img src="/img/avatar-3.svg" alt=""></span>
    <a href="#">Grażyna Kowalska</a>
    <time datetime="2026-11-02">November 2, 2026</time>
    <span>4 min read</span>
  </div>
  <p class="pl-article-lead">Working from home gives you freedom, but without a plan it quickly turns into a string of random tasks. Here's a simple rhythm that works.</p>
  <h2>Start with three priorities</h2>
  <p>On Monday morning, write down three things that have to happen by Friday. Not ten — three. Everything else will fall into place around them.</p>
  <ul>
    <li>One task that needs deep focus.</li>
    <li>One team task that others depend on.</li>
    <li>One thing you've been putting off for ages.</li>
  </ul>
  <figure class="pl-article-figure">
    <img src="/img/photo-5.svg" alt="A desk with a notebook and a cup of coffee" width="1200" height="800" loading="lazy">
    <figcaption>A paper notebook still beats apps when it comes to planning your day.</figcaption>
  </figure>
  <h3>Blocks instead of a list</h3>
  <p>Instead of a long to-do list, plan blocks of time in your calendar. Two hours without chat beat a whole day interrupted by notifications.</p>
  <hr>
  <p>At the end of the week, take fifteen minutes to wrap up: what worked, what you're moving, and why.</p>
</article>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-article` | Article container (a column with a max width of 44 rem). |
| `.pl-article-center` | Centers the column. |
| `.pl-article-wide` | Wider column (56 rem). |
| `.pl-article-eyebrow` | Category above the title (mono, uppercase, lime dot). |
| `.pl-article-title` | Article title. |
| `.pl-article-meta` | Metadata line: author, date, reading time. |
| `.pl-article-lead` | Intro paragraph. |
| `.pl-article-dropcap` | Paragraph with a drop cap. |
| `.pl-article-figure` | Figure with a caption; `.pl-article-figure-wide` makes it wider than the column. |
| `.pl-article-quote` | Pull quote; `.pl-article-quote-center` centers it. |
| `.pl-article-note` | Aside box. |
| `.pl-article-footer` | Article footer. |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-article-width` | `44rem` | Maximum width of the text column. |
