---
title: Scrollspy
description: Triggers animations when elements scroll into view, and highlights the section you're currently reading in the navigation.
---

## Basic usage

An element with `data-pl-scrollspy` stays invisible (`.pl-invisible`) until it appears on screen. Then it gets the class given in `cls`. Scroll the page to see the next examples in action.

```html example
<div class="pl-card" data-pl-scrollspy="cls: pl-animation-slide-up">
  <div class="pl-card-body">
    <h3 class="pl-card-title">Quarterly report ready</h3>
    <p>This card slid up from below the moment it appeared in the browser window.</p>
  </div>
</div>
```

## Staggered groups

The `target` option points to elements inside the container, and `delay` spaces out their animations to create a cascade.

```html example
<div class="pl-grid pl-child-width-1-3@s" data-pl-scrollspy="cls: pl-animation-slide-up; target: > *; delay: 120">
  <div>
    <div class="pl-card"><div class="pl-card-body"><h4 class="pl-card-title">Speed</h4><p>Pages load in under a second.</p></div></div>
  </div>
  <div>
    <div class="pl-card"><div class="pl-card-body"><h4 class="pl-card-title">Simplicity</h4><p>Configuration in a single file.</p></div></div>
  </div>
  <div>
    <div class="pl-card"><div class="pl-card-body"><h4 class="pl-card-title">Support</h4><p>We reply within an hour.</p></div></div>
  </div>
</div>
```

## Different animations in a group

A single element can override the class with the `data-pl-scrollspy-class` attribute.

```html example
<div class="pl-grid pl-child-width-1-3@s" data-pl-scrollspy="cls: pl-animation-fade; target: > * > .pl-card; delay: 150">
  <div>
    <div class="pl-card" data-pl-scrollspy-class="pl-animation-slide-right"><div class="pl-card-body">From the left</div></div>
  </div>
  <div>
    <div class="pl-card"><div class="pl-card-body">Default fade</div></div>
  </div>
  <div>
    <div class="pl-card" data-pl-scrollspy-class="pl-animation-slide-left"><div class="pl-card-body">From the right</div></div>
  </div>
</div>
```

## Repeating

With `repeat: true`, the animation plays every time the element comes into view; the class is removed when it leaves the screen. Scroll the area below up and down.

```html example scroll
<p>Scroll down…</p>
<div style="height: 28rem"></div>
<div class="pl-card pl-card-primary" data-pl-scrollspy="cls: pl-animation-scale-up; repeat: true">
  <div class="pl-card-body">I show up every time you come back.</div>
</div>
<div style="height: 28rem"></div>
<p>…and back up again.</p>
```

## Shifting the threshold

`offset-top` and `offset-left` grow (positive values) or shrink (negative values) the area considered visible. A value of `-120` means the element has to move 120 px into the window before the animation starts.

```html example
<div class="pl-card pl-card-muted" data-pl-scrollspy="cls: pl-animation-fade; offset-top: -120">
  <div class="pl-card-body">I only animate 120 px above the bottom edge of the window.</div>
</div>
```

## Without hiding

`hidden: false` doesn't hide the element before it comes into view. Useful when the class isn't an entrance animation but, say, a change in appearance.

```html example
<span class="pl-label" data-pl-scrollspy="cls: pl-label-solid; hidden: false; offset-top: -80">I change style when I come into view</span>
```

## Events

Every observed element fires `pl:inview` and (with `repeat: true`) `pl:outview`.

```html example scroll
<p><small id="demo-scrollspy-log" style="position: sticky; top: 0; color: var(--pl-text-muted)">Scroll to trigger the event.</small></p>
<div style="height: 24rem"></div>
<div class="pl-card" id="demo-scrollspy-events" data-pl-scrollspy="cls: pl-animation-slide-up; repeat: true">
  <div class="pl-card-body">Observed card</div>
</div>
<div style="height: 24rem"></div>
```

```js example-js
const card = document.querySelector('#demo-scrollspy-events');
const log = document.querySelector('#demo-scrollspy-log');

card.addEventListener('pl:inview', () => (log.textContent = 'pl:inview: the card is in view'));
card.addEventListener('pl:outview', () => (log.textContent = 'pl:outview: the card is out of view'));
```

## Section-tracking navigation

A second component, `data-pl-scrollspy-nav`, highlights the link to the section currently at the top edge of the scrolling area. The class goes on the element given in `closest` (`li` by default). With `scroll: true`, clicking scrolls smoothly.

```html example
<div class="pl-grid" style="align-items: start">
  <div class="pl-width-1-3">
    <ul class="pl-nav pl-nav-default" data-pl-scrollspy-nav="closest: li; scroll: true; offset: 12">
      <li><a href="#demo-spy-wstep">Introduction</a></li>
      <li><a href="#demo-spy-instalacja">Installation</a></li>
      <li><a href="#demo-spy-konfiguracja">Configuration</a></li>
      <li><a href="#demo-spy-wdrozenie">Deployment</a></li>
    </ul>
  </div>
  <div class="pl-width-expand">
    <div class="pl-card" style="height: 18rem; overflow: auto" tabindex="0" role="region" aria-label="Scrollable content">
      <div class="pl-card-body">
        <h4 id="demo-spy-wstep">Introduction</h4>
        <p>This guide takes you from an empty folder to a working site. Each step takes a few minutes and needs no prior experience.</p>
        <p>Start by checking that you have Node.js 20 or newer installed.</p>
        <h4 id="demo-spy-instalacja">Installation</h4>
        <p>Get the package from the npm registry and add the stylesheet and script to your project.</p>
        <p>If you don't use build tools, two tags in the page head are all you need.</p>
        <h4 id="demo-spy-konfiguracja">Configuration</h4>
        <p>Change colors, border radii, and typefaces by overriding CSS variables. No need to rebuild the library.</p>
        <p>The dark theme is turned on with a single attribute on the <code>html</code> element.</p>
        <h4 id="demo-spy-wdrozenie">Deployment</h4>
        <p>Build the project and upload the output folder to any static file host.</p>
        <p>Remember to set a long cache lifetime for assets with a hash in their file name.</p>
      </div>
    </div>
  </div>
</div>
```

The component works both for scrolling the whole page and for sections in a scrollable container. With a sticky header, set `offset` to its height.

## API

### Options — scrollspy

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `cls` | string | `pl-animation-fade` | Class (or classes) added when the element comes into view. |
| `target` | string | — | Selector of the observed elements (e.g. `> *`). Without it, the element itself is observed. |
| `delay` | number | `0` | Delay between consecutive elements, in milliseconds. |
| `repeat` | boolean | `false` | Repeat every time it comes into view. |
| `hidden` | boolean | `true` | Hide the element (`.pl-invisible`) until it comes into view. |
| `offset-top` | number | `0` | Vertical adjustment of the viewport area, px. |
| `offset-left` | number | `0` | Horizontal adjustment of the viewport area, px. |

The `data-pl-scrollspy-class` attribute on an observed element overrides `cls`.

### Options — scrollspy-nav

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `cls` | string | `pl-active` | Class of the active item. |
| `closest` | string \| boolean | `li` | The link's ancestor that gets the class; `false` means the link itself. |
| `scroll` | boolean | `false` | Smooth scrolling when a link is clicked. |
| `offset` | number | `0` | Offset from the top edge, px. |
| `overflow` | boolean | `true` | The first item is active even before the first section. |
| `duration` | number \| string | `auto` | Smooth scroll duration in milliseconds. |

### Events

| Event | Component | Description |
| --- | --- | --- |
| `pl:inview` | scrollspy | The element came into view (fired on that element). |
| `pl:outview` | scrollspy | The element left the view (only with `repeat: true`). |
| `pl:active` | scrollspy-nav | The active item changed; `detail.link`, `detail.target`. |

### Classes

| Class | Description |
| --- | --- |
| `.pl-invisible` | Applied until the element comes into view. |
| `.pl-active` | Active navigation item (the default `cls` value). |
