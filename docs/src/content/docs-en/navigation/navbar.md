---
title: Navbar
description: A top navigation bar — logo, links with an animated indicator, dropdowns and mega menus, a hamburger, plus glass and floating variants.
---

## Basic usage

The bar is made of a `.pl-navbar-container` (background, border) and a `.pl-navbar` element where you lay out the `.pl-navbar-left`, `.pl-navbar-center` and `.pl-navbar-right` sections. Links go into a `.pl-navbar-nav` list; mark the active item with `.pl-active` on its `<li>`.

```html example flush
<header class="pl-navbar-container">
  <nav class="pl-navbar" aria-label="Main">
    <div class="pl-navbar-left">
      <a class="pl-navbar-logo" href="#"><span class="pl-navbar-logo-mark"></span> Lorem</a>
      <ul class="pl-navbar-nav">
        <li class="pl-active"><a href="#">Product</a></li>
        <li><a href="#">Pricing</a></li>
        <li><a href="#">Customers</a></li>
        <li><a href="#">Blog</a></li>
      </ul>
    </div>
    <div class="pl-navbar-right">
      <a class="pl-button pl-button-ghost pl-button-small" href="#">Log in</a>
      <a class="pl-button pl-button-primary pl-button-small" href="#">Try it</a>
    </div>
  </nav>
</header>
```

## Sections

When the bar has a `.pl-navbar-center`, the sections are laid out in three columns and the middle one is always perfectly centered — no matter how wide the left and right sides are.

```html example flush
<header class="pl-navbar-container">
  <nav class="pl-navbar" aria-label="Shop">
    <div class="pl-navbar-left">
      <ul class="pl-navbar-nav">
        <li><a href="#">Collection</a></li>
        <li class="pl-active"><a href="#">New in</a></li>
        <li><a href="#">Sale</a></li>
      </ul>
    </div>
    <div class="pl-navbar-center">
      <a class="pl-navbar-logo" href="#">Lorem</a>
    </div>
    <div class="pl-navbar-right">
      <button class="pl-button pl-button-ghost pl-button-icon pl-button-small" type="button" aria-label="Search"><span data-pl-icon="search"></span></button>
      <button class="pl-button pl-button-ghost pl-button-icon pl-button-small" type="button" aria-label="Cart"><span data-pl-icon="shopping-bag"></span></button>
    </div>
  </nav>
</header>
```

## Nav styles

By default, the active item is marked with a short bar under the text, and hover shows a pill growing from the center. `.pl-navbar-nav-pill` fills the active item with "ink", and `.pl-navbar-nav-line` moves the indicator to the bottom edge of the bar.

```html example flush
<header class="pl-navbar-container">
  <nav class="pl-navbar" aria-label="Pills">
    <div class="pl-navbar-left">
      <a class="pl-navbar-logo" href="#"><span class="pl-navbar-logo-mark"></span> Lorem</a>
    </div>
    <div class="pl-navbar-center">
      <ul class="pl-navbar-nav pl-navbar-nav-pill">
        <li class="pl-active"><a href="#">Overview</a></li>
        <li><a href="#">Projects</a></li>
        <li><a href="#">Team</a></li>
        <li><a href="#">Reports</a></li>
      </ul>
    </div>
    <div class="pl-navbar-right">
      <img class="pl-avatar pl-avatar-small" src="/img/avatar-2.svg" alt="Grażyna Kowalska" width="32" height="32">
    </div>
  </nav>
</header>
<header class="pl-navbar-container">
  <nav class="pl-navbar" aria-label="Line">
    <div class="pl-navbar-left">
      <a class="pl-navbar-logo" href="#"><span class="pl-navbar-logo-mark"></span> Lorem</a>
      <ul class="pl-navbar-nav pl-navbar-nav-line">
        <li class="pl-active"><a href="#">Overview</a></li>
        <li><a href="#">Projects</a></li>
        <li><a href="#">Team</a></li>
        <li><a href="#">Reports</a></li>
      </ul>
    </div>
  </nav>
</header>
```

## Icons, items and subtitles

Links can hold icons and badges. `.pl-navbar-item` is a container for any content (text, a form, a status), and `.pl-navbar-subtitle` adds a second line under the link label.

```html example flush
<header class="pl-navbar-container">
  <nav class="pl-navbar" aria-label="App">
    <div class="pl-navbar-left">
      <ul class="pl-navbar-nav">
        <li class="pl-active"><a href="#"><span data-pl-icon="layout-dashboard"></span> Dashboard</a></li>
        <li><a href="#"><span data-pl-icon="mail"></span> Messages <span class="pl-badge pl-badge-primary pl-badge-small">3</span></a></li>
        <li>
          <a href="#">
            <span data-pl-icon="rocket"></span>
            <span>Deployments <span class="pl-navbar-subtitle">latest: 14 min ago</span></span>
          </a>
        </li>
      </ul>
    </div>
    <div class="pl-navbar-right">
      <div class="pl-navbar-item"><span class="pl-badge pl-badge-dot pl-badge-success"></span> All systems operational</div>
    </div>
  </nav>
</header>
```

## Dropdowns

A dropdown is a Drop placed right after the link: `<div class="pl-drop pl-navbar-dropdown" data-pl-drop="mode: hover">` with a `.pl-dropdown-nav` list. The `.pl-navbar-caret` element draws an arrow that rotates when the menu opens.

```html example flush tall
<header class="pl-navbar-container">
  <nav class="pl-navbar" aria-label="With menus">
    <div class="pl-navbar-left">
      <a class="pl-navbar-logo" href="#"><span class="pl-navbar-logo-mark"></span> Lorem</a>
      <ul class="pl-navbar-nav">
        <li>
          <a href="#">Product <span class="pl-navbar-caret"></span></a>
          <div class="pl-drop pl-navbar-dropdown" data-pl-drop="mode: hover">
            <ul class="pl-dropdown-nav">
              <li class="pl-nav-header">Platform</li>
              <li><a href="#"><span data-pl-icon="chart-line"></span> Analytics</a></li>
              <li><a href="#"><span data-pl-icon="zap"></span> Automations</a></li>
              <li><a href="#"><span data-pl-icon="puzzle"></span> Integrations</a></li>
              <li class="pl-nav-divider"></li>
              <li><a href="#"><span data-pl-icon="sparkles"></span> What's new</a></li>
            </ul>
          </div>
        </li>
        <li>
          <a href="#">Resources <span class="pl-navbar-caret"></span></a>
          <div class="pl-drop pl-navbar-dropdown" data-pl-drop="mode: hover">
            <ul class="pl-dropdown-nav">
              <li><a href="#">Documentation</a></li>
              <li><a href="#">Guides</a></li>
              <li><a href="#">Changelog</a></li>
            </ul>
          </div>
        </li>
        <li><a href="#">Pricing</a></li>
      </ul>
    </div>
    <div class="pl-navbar-right">
      <a class="pl-button pl-button-secondary pl-button-small" href="#">Book a demo</a>
    </div>
  </nav>
</header>
```

## Mega menu

Inside the Drop, use `.pl-navbar-dropdown-grid` — each child becomes a column separated by a thin line. A `.pl-navbar-dropdown-feature` tile highlights featured content. On narrow screens the columns stack on top of each other.

```html example flush tall
<header class="pl-navbar-container">
  <nav class="pl-navbar" aria-label="Mega menu">
    <div class="pl-navbar-left">
      <a class="pl-navbar-logo" href="#"><span class="pl-navbar-logo-mark"></span> Lorem</a>
      <ul class="pl-navbar-nav">
        <li>
          <a href="#">Solutions <span class="pl-navbar-caret"></span></a>
          <div class="pl-drop pl-navbar-dropdown" data-pl-drop="mode: click">
            <div class="pl-navbar-dropdown-grid">
              <ul class="pl-dropdown-nav">
                <li class="pl-nav-header">For teams</li>
                <li><a href="#">Marketing</a></li>
                <li><a href="#">Sales</a></li>
                <li><a href="#">Customer support</a></li>
                <li><a href="#">Product</a></li>
              </ul>
              <ul class="pl-dropdown-nav">
                <li class="pl-nav-header">By company size</li>
                <li><a href="#">Startups</a></li>
                <li><a href="#">Mid-size companies</a></li>
                <li><a href="#">Enterprise</a></li>
                <li><a href="#">Agencies</a></li>
              </ul>
              <a class="pl-navbar-dropdown-feature" href="#">
                <strong>2026 Report</strong>
                <span>How 400 teams cut their rollout time in half.</span>
              </a>
            </div>
          </div>
        </li>
        <li><a href="#">Pricing</a></li>
        <li><a href="#">Contact</a></li>
      </ul>
    </div>
  </nav>
</header>
```

## Hamburger

`.pl-navbar-toggle` is a button with three lines drawn in CSS. When it gets the `.pl-open` class or `aria-expanded="true"` (set by Toggle, among others), the lines spring into an "X".

```html example center
<button class="pl-navbar-toggle" id="demo-navbar-burger" type="button" aria-label="Menu" aria-expanded="false"></button>
<button class="pl-navbar-toggle pl-open" type="button" aria-label="Close menu"></button>
```

```js example-js
const burger = document.querySelector('#demo-navbar-burger');

burger.addEventListener('click', () => {
  const open = burger.getAttribute('aria-expanded') === 'true';
  burger.setAttribute('aria-expanded', String(!open));
});
```

## Mobile pattern

On small screens, hide the links (`.pl-visible@m`) and show a hamburger (`.pl-hidden@m`) that opens an Offcanvas panel with a `.pl-nav` via `data-pl-toggle`. Shrink the window below 960 px to see the switch — or just click the button.

```html example flush
<header class="pl-navbar-container">
  <nav class="pl-navbar" aria-label="Responsive">
    <div class="pl-navbar-left">
      <a class="pl-navbar-logo" href="#"><span class="pl-navbar-logo-mark"></span> Lorem</a>
      <ul class="pl-navbar-nav pl-visible@m">
        <li class="pl-active"><a href="#">Product</a></li>
        <li><a href="#">Pricing</a></li>
        <li><a href="#">Blog</a></li>
      </ul>
    </div>
    <div class="pl-navbar-right">
      <a class="pl-button pl-button-primary pl-button-small" href="#">Try it</a>
      <button class="pl-navbar-toggle" type="button" aria-label="Open menu" data-pl-toggle="#demo-navbar-offcanvas"></button>
    </div>
  </nav>
</header>

<dialog class="pl-offcanvas" id="demo-navbar-offcanvas" data-pl-offcanvas="side: right">
  <div class="pl-offcanvas-bar">
    <button class="pl-close" type="button" aria-label="Close" data-pl-offcanvas-close></button>
    <ul class="pl-nav pl-nav-primary" style="margin-top: 2rem">
      <li class="pl-active"><a href="#">Product</a></li>
      <li><a href="#">Pricing</a></li>
      <li><a href="#">Blog</a></li>
      <li><a href="#">Contact</a></li>
    </ul>
  </div>
</dialog>
```

In a real project, add `.pl-hidden@m` to the button so it disappears on large screens.

## Bar variants

### Transparent

`.pl-navbar-transparent` removes the background and border — the bar blends into the section it sits on.

```html example flush
<div style="background: var(--pl-primary-soft)">
  <header class="pl-navbar-container pl-navbar-transparent">
    <nav class="pl-navbar" aria-label="Transparent">
      <div class="pl-navbar-left">
        <a class="pl-navbar-logo" href="#"><span class="pl-navbar-logo-mark"></span> Lorem</a>
      </div>
      <div class="pl-navbar-right">
        <ul class="pl-navbar-nav">
          <li class="pl-active"><a href="#">Home</a></li>
          <li><a href="#">About</a></li>
          <li><a href="#">Contact</a></li>
        </ul>
      </div>
    </nav>
  </header>
  <div style="padding: 2.5rem 1.25rem 3.5rem; text-align: center">
    <h3>Clarity in every project</h3>
    <p style="color: var(--pl-text-muted)">Plan, build and ship in one place.</p>
  </div>
</div>
```

### Glass

`.pl-navbar-glass` gives the bar a semi-transparent, blurred background — content scrolling underneath gently shows through. Works best together with sticking.

```html example flush
<div style="position: relative; height: 18rem; overflow: auto; isolation: isolate">
  <header class="pl-navbar-container pl-navbar-glass pl-navbar-sticky">
    <nav class="pl-navbar" aria-label="Glass">
      <div class="pl-navbar-left">
        <a class="pl-navbar-logo" href="#"><span class="pl-navbar-logo-mark"></span> Lorem</a>
      </div>
      <div class="pl-navbar-right">
        <ul class="pl-navbar-nav">
          <li class="pl-active"><a href="#">Gallery</a></li>
          <li><a href="#">Authors</a></li>
          <li><a href="#">Licenses</a></li>
        </ul>
      </div>
    </nav>
  </header>
  <img src="/img/photo-2.svg" alt="" style="display: block; width: 100%; margin-top: -4rem">
  <img src="/img/photo-5.svg" alt="" style="display: block; width: 100%">
</div>
```

### Floating

`.pl-navbar-floating` is Plossy's signature look: the bar lifts off the edge and turns into a rounded glass pill with a soft shadow. The `--pl-navbar-max` variable sets its max width.

```html example flush
<div style="position: relative; height: 20rem; overflow: auto; isolation: isolate">
  <header class="pl-navbar-container pl-navbar-floating pl-navbar-sticky" style="--pl-navbar-max: 40rem">
    <nav class="pl-navbar" aria-label="Floating">
      <div class="pl-navbar-left">
        <a class="pl-navbar-logo" href="#"><span class="pl-navbar-logo-mark"></span> Lorem</a>
      </div>
      <div class="pl-navbar-center">
        <ul class="pl-navbar-nav">
          <li class="pl-active"><a href="#">Product</a></li>
          <li><a href="#">Pricing</a></li>
          <li><a href="#">Blog</a></li>
        </ul>
      </div>
      <div class="pl-navbar-right">
        <a class="pl-button pl-button-primary pl-button-small pl-button-pill" href="#">Try it</a>
      </div>
    </nav>
  </header>
  <img src="/img/photo-6.svg" alt="" style="display: block; width: 100%; margin-top: -4.25rem">
  <img src="/img/photo-1.svg" alt="" style="display: block; width: 100%">
</div>
```

## Sticking

The simplest way to stick the bar is the `.pl-navbar-sticky` class (`position: sticky`). If you need boundaries, animations or a "show on scroll up" mode powered by the Sticky component, use the `data-pl-sticky` attribute on the container:

```html
<header class="pl-navbar-container" data-pl-sticky="show-on-up: true; animation: pl-animation-slide-down">
  <nav class="pl-navbar">…</nav>
</header>
```

## Reacting to scroll

The `data-pl-navbar` attribute adds `.pl-navbar-scrolled` to the bar after scrolling `offset` pixels — the bar gets shorter and picks up a shadow (a transparent one gains a glass background). With `hide: true`, the bar hides when scrolling down and comes back when scrolling up. Scroll the preview below.

```html example flush
<div id="demo-navbar-scroll" style="position: relative; height: 20rem; overflow: auto; isolation: isolate">
  <header class="pl-navbar-container pl-navbar-transparent pl-navbar-sticky" data-pl-navbar="container: #demo-navbar-scroll; hide: true; hide-offset: 120">
    <nav class="pl-navbar" aria-label="Scroll-aware">
      <div class="pl-navbar-left">
        <a class="pl-navbar-logo" href="#"><span class="pl-navbar-logo-mark"></span> Lorem</a>
      </div>
      <div class="pl-navbar-right">
        <ul class="pl-navbar-nav">
          <li class="pl-active"><a href="#">Story</a></li>
          <li><a href="#">Team</a></li>
          <li><a href="#">Careers</a></li>
        </ul>
      </div>
    </nav>
  </header>
  <div style="padding: 1.5rem 1.25rem 2rem">
    <h3>Scroll down, then up</h3>
    <p>After a few pixels the bar gets a background and a shadow. Further down, it hides so it doesn't cover the content — and comes back as soon as you start scrolling up.</p>
    <img src="/img/photo-4.svg" alt="" style="display: block; width: 100%; border-radius: var(--pl-radius-md)">
    <p style="margin-top: 1rem">We started in 2019 as a team of three. Today more than two thousand teams across Europe use our tools.</p>
    <img src="/img/photo-7.svg" alt="" style="display: block; width: 100%; border-radius: var(--pl-radius-md)">
  </div>
</div>
```

## Sizes

`.pl-navbar-small` and `.pl-navbar-large` on the container change the bar's height (the `--pl-navbar-h` variable).

```html example flush
<header class="pl-navbar-container pl-navbar-small">
  <nav class="pl-navbar" aria-label="Small">
    <div class="pl-navbar-left">
      <a class="pl-navbar-logo" href="#"><span class="pl-navbar-logo-mark"></span> Lorem</a>
      <ul class="pl-navbar-nav">
        <li class="pl-active"><a href="#">Small</a></li>
        <li><a href="#">Bar</a></li>
      </ul>
    </div>
  </nav>
</header>
<header class="pl-navbar-container pl-navbar-large">
  <nav class="pl-navbar" aria-label="Large">
    <div class="pl-navbar-left">
      <a class="pl-navbar-logo" href="#"><span class="pl-navbar-logo-mark"></span> Lorem</a>
      <ul class="pl-navbar-nav">
        <li class="pl-active"><a href="#">Large</a></li>
        <li><a href="#">Bar</a></li>
      </ul>
    </div>
  </nav>
</header>
```

## API

### Options

Pass options in the attribute on the container: `data-pl-navbar="hide: true; offset: 24"`.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `offset` | number | `16` | How many pixels of scrolling before the bar gets the `cls` class. |
| `cls` | string | `pl-navbar-scrolled` | Class for the "scrolled" state. |
| `hide` | boolean | `false` | Hides the bar when scrolling down, shows it when scrolling up. |
| `hide-offset` | number | `240` | How many pixels of scrolling before the bar is allowed to hide. |
| `tolerance` | number | `6` | Minimum movement (px) that changes the state. |
| `container` | string | `null` | Selector of the scrolling container; the window by default. |

### Methods

Get the instance with `Plossy.navbar(element)`.

| Method | Description |
| --- | --- |
| `show()` | Shows a hidden bar. |
| `hide()` | Hides the bar. |
| `update()` | Recalculates the state from the scroll position. |

### Events

| Event | Description |
| --- | --- |
| `pl:scrolled` | The "scrolled" state changed; `detail.scrolled` is `true` or `false`. |
| `pl:hide` | The bar was hidden. |
| `pl:show` | The bar came back. |

### Classes

| Class | Description |
| --- | --- |
| `.pl-navbar-container` | Outer container: background, border, variants. |
| `.pl-navbar` | The bar with its sections. |
| `.pl-navbar-left` / `-center` / `-right` | Bar sections. |
| `.pl-navbar-nav` | List of links (`li > a`). |
| `.pl-navbar-nav-pill` / `.pl-navbar-nav-line` | Active item indicator styles. |
| `.pl-navbar-item` | Container for any content. |
| `.pl-navbar-logo` | Logo / brand name. |
| `.pl-navbar-logo-mark` | Logo mark drawn in CSS. |
| `.pl-navbar-subtitle` | Second line under the link label. |
| `.pl-navbar-caret` | Arrow next to an item with a menu. |
| `.pl-navbar-toggle` | Hamburger; `.pl-open` or `aria-expanded="true"` turns it into an "X". |
| `.pl-navbar-dropdown` | Dropdown menu (together with `.pl-drop`). |
| `.pl-navbar-dropdown-grid` | Mega menu column layout. |
| `.pl-navbar-dropdown-feature` | Featured tile in a mega menu. |
| `.pl-navbar-transparent` | No background or border. |
| `.pl-navbar-glass` | Frosted glass. |
| `.pl-navbar-floating` | Floating pill. |
| `.pl-navbar-sticky` | Sticks to the top edge. |
| `.pl-navbar-scrolled` | Scrolled state (added by JS). |
| `.pl-navbar-hidden` | Hidden bar (added by JS). |
| `.pl-navbar-small` / `.pl-navbar-large` | Bar height. |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-navbar-h` | `4rem` | Bar height. |
| `--pl-navbar-px` | `1.25rem` | Horizontal padding. |
| `--pl-navbar-bg` | `--pl-surface` | Container background. |
| `--pl-navbar-max` | `60rem` | Max width of the floating bar. |
| `--pl-navbar-offset` | `0.75rem` | Distance of the floating bar from the edge. |
