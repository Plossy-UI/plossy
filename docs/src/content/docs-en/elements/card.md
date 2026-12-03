---
title: Card
description: A versatile content container — with a header, footer, media, color variants, a lift on hover and a glow that follows the cursor.
---

## Basic usage

A card is a `.pl-card` with content in `.pl-card-body`. The title, metadata and text have their own classes.

```html example narrow
<div class="pl-card">
  <div class="pl-card-body">
    <h3 class="pl-card-title">Pro plan</h3>
    <p class="pl-card-meta">$12 per month</p>
    <p class="pl-card-text">Unlimited projects, a custom domain and priority support for your whole team.</p>
    <a class="pl-button pl-button-primary" href="#">Choose plan</a>
  </div>
</div>
```

## Header and footer

`.pl-card-header` and `.pl-card-footer` are separated from the content by a hairline. Both are flex rows — their items sit side by side.

```html example narrow
<div class="pl-card">
  <div class="pl-card-header">
    <h3 class="pl-card-title">Order #10482</h3>
    <span class="pl-label pl-label-dot pl-label-success" style="margin-left: auto">Shipped</span>
  </div>
  <div class="pl-card-body">
    <p class="pl-card-text">Arko lamp, 2 × E27 LED bulb. Your package will arrive on Thursday, November 26.</p>
  </div>
  <div class="pl-card-footer">
    <span>UPS courier</span>
    <a class="pl-link-arrow" href="#" style="margin-left: auto">Track package</a>
  </div>
</div>
```

## Media

`.pl-card-media` is an area for an image or video — it matches its corner rounding to its position in the card (top, bottom or the only element).

```html example
<div class="pl-grid pl-child-width-1-3@m">
  <div>
    <div class="pl-card">
      <figure class="pl-card-media"><img src="/img/photo-1.svg" alt="" width="1200" height="800"></figure>
      <div class="pl-card-body">
        <h3 class="pl-card-title">Media on top</h3>
        <p class="pl-card-text">The image sits flush with the card's top edges.</p>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card">
      <div class="pl-card-body">
        <h3 class="pl-card-title">Media at the bottom</h3>
        <p class="pl-card-text">The same element as the last child.</p>
      </div>
      <figure class="pl-card-media"><img src="/img/photo-2.svg" alt="" width="1200" height="800"></figure>
    </div>
  </div>
  <div>
    <div class="pl-card">
      <figure class="pl-card-media pl-card-media-inset"><img src="/img/photo-3.svg" alt="" width="1200" height="800"></figure>
      <div class="pl-card-body">
        <h3 class="pl-card-title">Inset media</h3>
        <p class="pl-card-text"><code>.pl-card-media-inset</code> moves the image away from the edges.</p>
      </div>
    </div>
  </div>
</div>
```

## Badge

`.pl-card-badge` places an element in the card's top-right corner.

```html example narrow
<div class="pl-card">
  <span class="pl-card-badge pl-label pl-label-spark">New</span>
  <figure class="pl-card-media"><img src="/img/photo-4.svg" alt="" width="1200" height="800"></figure>
  <div class="pl-card-body">
    <h3 class="pl-card-title">Nord chair</h3>
    <p class="pl-card-meta">Oiled oak · $129</p>
  </div>
</div>
```

## Horizontal layout

`.pl-card-horizontal` puts the media next to the content. Media as the last child goes on the right.

```html example
<div class="pl-card pl-card-horizontal" style="max-width: 40rem; margin-inline: auto">
  <figure class="pl-card-media"><img src="/img/photo-5.svg" alt="" width="1200" height="800"></figure>
  <div class="pl-card-body">
    <p class="pl-card-meta">Guide · 6 min read</p>
    <h3 class="pl-card-title">How to set up a home office</h3>
    <p class="pl-card-text">Lighting, ergonomics and tidy cables — three things worth starting with.</p>
  </div>
</div>
<div class="pl-card pl-card-horizontal" style="max-width: 40rem; margin: 1.5rem auto 0">
  <div class="pl-card-body">
    <p class="pl-card-meta">Inspiration</p>
    <h3 class="pl-card-title">Small apartment, big ideas</h3>
    <p class="pl-card-text">Five homes under 430 sq ft that don't pretend to be bigger than they are.</p>
  </div>
  <figure class="pl-card-media"><img src="/img/photo-6.svg" alt="" width="1200" height="800"></figure>
</div>
```

## Variants

The default card is a white surface with a shadow. `.pl-card-muted` has a gray background and no border, `.pl-card-outline` just a border, and `.pl-card-ghost` is transparent. `.pl-card-primary` and `.pl-card-secondary` fill the card with color — the text and lines inside adapt on their own.

```html example
<div class="pl-grid pl-child-width-1-2@s pl-child-width-1-3@m">
  <div>
    <div class="pl-card">
      <div class="pl-card-body">
        <h3 class="pl-card-title">Default</h3>
        <p class="pl-card-text">A surface, a hairline border and a soft shadow.</p>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card pl-card-muted">
      <div class="pl-card-body">
        <h3 class="pl-card-title">Muted</h3>
        <p class="pl-card-text">A muted background with no border or shadow.</p>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card pl-card-outline">
      <div class="pl-card-body">
        <h3 class="pl-card-title">Outline</h3>
        <p class="pl-card-text">Just a border, transparent background.</p>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card pl-card-ghost">
      <div class="pl-card-body">
        <h3 class="pl-card-title">Ghost</h3>
        <p class="pl-card-text">No background or border — layout only.</p>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card pl-card-primary">
      <div class="pl-card-body">
        <h3 class="pl-card-title">Primary</h3>
        <p class="pl-card-text">The accent color with a colored shadow.</p>
      </div>
      <div class="pl-card-footer">The footer adapts its colors</div>
    </div>
  </div>
  <div>
    <div class="pl-card pl-card-secondary">
      <div class="pl-card-body">
        <h3 class="pl-card-title">Secondary</h3>
        <p class="pl-card-text">An ink-colored, inverted surface.</p>
      </div>
      <div class="pl-card-footer">The footer adapts its colors</div>
    </div>
  </div>
</div>
```

## Accent

`.pl-card-accent` adds a thin gradient line at the top — from the accent to the lime spark.

```html example narrow
<div class="pl-card pl-card-accent">
  <div class="pl-card-body">
    <p class="pl-card-meta">Recommended</p>
    <h3 class="pl-card-title">Team plan</h3>
    <p class="pl-card-text">Shared workspaces, roles and permissions, plus SSO sign-in.</p>
  </div>
</div>
```

## Hover

`.pl-card-hover` lifts the card on hover, deepens the shadow and gently zooms the image in `.pl-card-media`.

```html example
<div class="pl-grid pl-child-width-1-3@m">
  <div>
    <div class="pl-card pl-card-hover">
      <figure class="pl-card-media"><img src="/img/photo-7.svg" alt="" width="1200" height="800"></figure>
      <div class="pl-card-body">
        <h3 class="pl-card-title">Lumo sofa</h3>
        <p class="pl-card-meta">$799</p>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card pl-card-hover">
      <figure class="pl-card-media"><img src="/img/photo-8.svg" alt="" width="1200" height="800"></figure>
      <div class="pl-card-body">
        <h3 class="pl-card-title">Fala coffee table</h3>
        <p class="pl-card-meta">$219</p>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card pl-card-hover pl-card-muted">
      <div class="pl-card-body">
        <h3 class="pl-card-title">No media</h3>
        <p class="pl-card-text">The effect works with every card variant.</p>
      </div>
    </div>
  </div>
</div>
```

## Clickable card

The card itself can be an `<a class="pl-card">` element. When the card also contains other interactive elements, use `.pl-card-stretch` on the main link — its click area will stretch over the whole card.

```html example
<div class="pl-grid pl-child-width-1-2@m">
  <div>
    <a class="pl-card pl-card-hover" href="#">
      <div class="pl-card-body">
        <p class="pl-card-meta">The whole card is a link</p>
        <h3 class="pl-card-title">API documentation</h3>
        <p class="pl-card-text">Endpoints, authentication and sample requests.</p>
      </div>
    </a>
  </div>
  <div>
    <div class="pl-card pl-card-hover">
      <div class="pl-card-body">
        <p class="pl-card-meta">Stretched link</p>
        <h3 class="pl-card-title"><a class="pl-card-stretch pl-link-heading" href="#">Onboarding guide</a></h3>
        <p class="pl-card-text">The link in the title covers the whole card thanks to <code>.pl-card-stretch</code>.</p>
      </div>
    </div>
  </div>
</div>
```

## Sizes

`.pl-card-small` and `.pl-card-large` change the padding and corner radius.

```html example
<div class="pl-grid pl-child-width-1-3@m pl-flex-middle">
  <div>
    <div class="pl-card pl-card-small">
      <div class="pl-card-body">
        <h3 class="pl-card-title">Small</h3>
        <p class="pl-card-text">Tight spacing for dense layouts.</p>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card">
      <div class="pl-card-body">
        <h3 class="pl-card-title">Default</h3>
        <p class="pl-card-text">Standard 1.5 rem padding.</p>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card pl-card-large">
      <div class="pl-card-body">
        <h3 class="pl-card-title">Large</h3>
        <p class="pl-card-text">More breathing room for featured content.</p>
      </div>
    </div>
  </div>
</div>
```

## With Spotlight

The `data-pl-spotlight` attribute adds a glow that follows the cursor — see [Spotlight](/docs/interactive/spotlight/). The `.pl-spotlight-border` variant lights up just the border.

```html example
<div class="pl-grid pl-child-width-1-3@m" data-pl-spotlight="target: > div > .pl-card">
  <div>
    <div class="pl-card">
      <div class="pl-card-body">
        <span class="pl-icon-box pl-icon-primary" data-pl-icon="zap"></span>
        <h3 class="pl-card-title" style="margin-top: 1rem">Speed</h3>
        <p class="pl-card-text">Pages load in under a second.</p>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card pl-spotlight-border">
      <div class="pl-card-body">
        <span class="pl-icon-box pl-icon-primary" data-pl-icon="shield-check"></span>
        <h3 class="pl-card-title" style="margin-top: 1rem">Security</h3>
        <p class="pl-card-text">This card lights up its border.</p>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card pl-spotlight-spark">
      <div class="pl-card-body">
        <span class="pl-icon-box pl-icon-primary" data-pl-icon="sparkles"></span>
        <h3 class="pl-card-title" style="margin-top: 1rem">Spark</h3>
        <p class="pl-card-text">A lime glow instead of the accent.</p>
      </div>
    </div>
  </div>
</div>
```

## Card grid

Cards in a [grid](/docs/layout/grid/) have equal heights — the content stretches and the footers line up at the bottom. Scrollspy animates them in.

```html example
<div class="pl-grid pl-child-width-1-2@s pl-child-width-1-3@m" data-pl-scrollspy="cls: pl-animation-slide-up; target: > div; delay: 80">
  <div>
    <div class="pl-card pl-card-hover" style="height: 100%">
      <figure class="pl-card-media"><img src="/img/photo-1.svg" alt="" width="1200" height="800"></figure>
      <div class="pl-card-body">
        <p class="pl-card-meta">Design</p>
        <h3 class="pl-card-title">A visual system from scratch</h3>
        <p class="pl-card-text">From tokens to components — how to build a consistent interface.</p>
      </div>
      <div class="pl-card-footer">
        <img src="/img/avatar-1.svg" alt="" width="28" height="28" style="border-radius: 50%">
        <span>Grażyna Kowalska</span>
        <span style="margin-left: auto">Nov 12</span>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card pl-card-hover" style="height: 100%">
      <figure class="pl-card-media"><img src="/img/photo-2.svg" alt="" width="1200" height="800"></figure>
      <div class="pl-card-body">
        <p class="pl-card-meta">Frontend</p>
        <h3 class="pl-card-title">Animations that don't wear you out</h3>
        <p class="pl-card-text">Springy motion in practice.</p>
      </div>
      <div class="pl-card-footer">
        <img src="/img/avatar-2.svg" alt="" width="28" height="28" style="border-radius: 50%">
        <span>Janusz Kowalski</span>
        <span style="margin-left: auto">Nov 8</span>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card pl-card-hover" style="height: 100%">
      <figure class="pl-card-media"><img src="/img/photo-3.svg" alt="" width="1200" height="800"></figure>
      <div class="pl-card-body">
        <p class="pl-card-meta">Research</p>
        <h3 class="pl-card-title">Five questions before a redesign</h3>
        <p class="pl-card-text">Before you open the editor, talk to your users — it saves weeks of work.</p>
      </div>
      <div class="pl-card-footer">
        <img src="/img/avatar-3.svg" alt="" width="28" height="28" style="border-radius: 50%">
        <span>Grażyna Nowak</span>
        <span style="margin-left: auto">Nov 2</span>
      </div>
    </div>
  </div>
</div>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-card` | Card (a flex column). |
| `.pl-card-body` | Padded content; stretches to fill free space. |
| `.pl-card-header` `.pl-card-footer` | Header and footer separated by a line. |
| `.pl-card-title` `-meta` `-text` | Title, metadata, text. |
| `.pl-card-media` | Image / video area. |
| `.pl-card-media-inset` | Media inset from the edges, rounded on all sides. |
| `.pl-card-badge` | Element in the top-right corner. |
| `.pl-card-horizontal` | Media next to the content. |
| `.pl-card-muted` `-outline` `-ghost` | Surface variants. |
| `.pl-card-primary` `.pl-card-secondary` | Accent / ink fill. |
| `.pl-card-accent` | Gradient line at the top. |
| `.pl-card-hover` | Lift and shadow on hover, media zoom. |
| `.pl-card-link` | Clickable card that isn't an `<a>` element (cursor, focus). |
| `.pl-card-stretch` | On a link inside: click area covering the whole card. |
| `.pl-card-small` `.pl-card-large` | Sizes. |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-card-p` | `1.5rem` | Padding. |
| `--pl-card-radius` | `var(--pl-radius-lg)` | Corner radius. |
