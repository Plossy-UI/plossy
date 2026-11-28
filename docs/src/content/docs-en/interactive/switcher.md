---
title: Switcher
description: Switches content panels from any kind of navigation (tabs, pills, a list, or a button group). With direction-aware animation, swipe gestures, and the full ARIA pattern.
---

## Basic usage

Add `data-pl-switcher` to the navigation. The panels are the children of a `.pl-switcher` container; by default, the closest following element with that class is used. The `.pl-active` class marks the active item and the active panel.

```html example
<ul class="pl-tab" data-pl-switcher>
  <li class="pl-active"><a href="#">Description</a></li>
  <li><a href="#">Specs</a></li>
  <li><a href="#">Reviews</a></li>
</ul>

<div class="pl-switcher">
  <div>
    <p>The Luma desk lamp pairs matte aluminum with warm, flicker-free light. The arm rotates on three axes, and you adjust the brightness by touch.</p>
  </div>
  <div>
    <p>9 W power, 2700–5000 K color temperature, 720 lm output. Powered over USB-C, 6 ft cable included.</p>
  </div>
  <div>
    <p>Average rating 4.8 from 214 reviews. Buyers love the sturdy base and the even light.</p>
  </div>
</div>
```

## Connecting with a selector

The `connect` option points to the panel container, which can live anywhere on the page. The selector can match several containers, and they'll all switch together.

```html example
<div class="pl-switcher pl-margin-bottom" id="demo-switcher-connect">
  <div><h3>Boston</h3><p>Downtown office, 42 people, product and research teams.</p></div>
  <div><h3>Austin</h3><p>Design studio on the east side: 18 designers and a prototyping lab.</p></div>
  <div><h3>Seattle</h3><p>Customer support center open around the clock, 27 agents.</p></div>
</div>

<ul class="pl-subnav pl-subnav-pill" data-pl-switcher="connect: #demo-switcher-connect">
  <li class="pl-active"><a href="#">Boston</a></li>
  <li><a href="#">Austin</a></li>
  <li><a href="#">Seattle</a></li>
</ul>
```

## Different kinds of navigation

Switcher works on any list. For elements that aren't a `ul > li` list, it uses the direct children; with the `toggle` option you can point to the items yourself.

### Button group

```html example
<div class="pl-button-group" data-pl-switcher="toggle: > .pl-button">
  <button class="pl-button pl-active" type="button">Day</button>
  <button class="pl-button" type="button">Week</button>
  <button class="pl-button" type="button">Month</button>
</div>

<div class="pl-switcher pl-margin-top">
  <div>Today: <strong>1,284</strong> page views, 37 new sign-ups.</div>
  <div>Last 7 days: <strong>9,410</strong> page views, 256 new sign-ups.</div>
  <div>Last 30 days: <strong>41,950</strong> page views, 1,102 new sign-ups.</div>
</div>
```

### Vertical tabs

For `.pl-tab-left` and `.pl-tab-right`, the component sets vertical orientation by itself, so you move between items with the up and down arrows.

```html example
<div class="pl-grid" style="align-items: start">
  <div class="pl-width-auto">
    <ul class="pl-tab pl-tab-left" data-pl-switcher="connect: #demo-switcher-vertical">
      <li class="pl-active"><a href="#">Profile</a></li>
      <li><a href="#">Notifications</a></li>
      <li><a href="#">Security</a></li>
    </ul>
  </div>
  <div class="pl-width-expand">
    <div class="pl-switcher" id="demo-switcher-vertical">
      <div><h4>Profile</h4><p>Name, photo, and a short bio your coworkers can see.</p></div>
      <div><h4>Notifications</h4><p>Choose what you want by email and what should stay in the app.</p></div>
      <div><h4>Security</h4><p>Password, two-factor authentication, and a list of active sessions.</p></div>
    </div>
  </div>
</div>
```

### Nav list

```html example
<div class="pl-grid" style="align-items: start">
  <div class="pl-width-1-3">
    <ul class="pl-nav pl-nav-default" data-pl-switcher="connect: #demo-switcher-nav">
      <li class="pl-nav-header">Help</li>
      <li class="pl-active"><a href="#">Getting started</a></li>
      <li><a href="#">Payments</a></li>
      <li><a href="#">Integrations</a></li>
    </ul>
  </div>
  <div class="pl-width-expand">
    <div class="pl-switcher" id="demo-switcher-nav">
      <div>Create an account, invite your team, and set up your first project. It takes less than five minutes.</div>
      <div>We accept cards, PayPal, and bank transfers. You'll find invoices under "Billing."</div>
      <div>Connect your account to Slack, GitHub, or Google Calendar.</div>
    </div>
  </div>
</div>
```

## Disabled items

An item with the `.pl-disabled` class is skipped by the keyboard, gestures, and `next` / `previous` navigation.

```html example
<ul class="pl-tab" data-pl-switcher>
  <li class="pl-active"><a href="#">Active</a></li>
  <li><a href="#">Completed</a></li>
  <li class="pl-disabled"><a href="#">Archive</a></li>
</ul>
<div class="pl-switcher">
  <div>3 tasks in progress.</div>
  <div>12 tasks completed this month.</div>
  <div>The archive isn't available on the Starter plan.</div>
</div>
```

## Animations

By default, the new panel comes in with a subtle fade and a shift that follows the direction of the change. The `animation` option takes any animation class, and `animation: false` turns the effect off.

```html example
<ul class="pl-subnav pl-subnav-pill" data-pl-switcher="animation: pl-animation-scale-up">
  <li class="pl-active"><a href="#">Scale</a></li>
  <li><a href="#">Second</a></li>
  <li><a href="#">Third</a></li>
</ul>
<div class="pl-switcher">
  <div><div class="pl-card"><div class="pl-card-body">The panel scales up as it enters: <code>pl-animation-scale-up</code>.</div></div></div>
  <div><div class="pl-card"><div class="pl-card-body">The same animation in both directions.</div></div></div>
  <div><div class="pl-card"><div class="pl-card-body">Third panel.</div></div></div>
</div>
```

Two comma-separated classes give you direction-aware animations: the first when moving to a later item, the second when going back to an earlier one.

```html example
<ul class="pl-tab" data-pl-switcher="animation: pl-animation-slide-right, pl-animation-slide-left">
  <li class="pl-active"><a href="#">January</a></li>
  <li><a href="#">February</a></li>
  <li><a href="#">March</a></li>
</ul>
<div class="pl-switcher">
  <div><div class="pl-card pl-card-muted"><div class="pl-card-body">Revenue $21,050, 312 orders.</div></div></div>
  <div><div class="pl-card pl-card-muted"><div class="pl-card-body">Revenue $22,940, 348 orders.</div></div></div>
  <div><div class="pl-card pl-card-muted"><div class="pl-card-body">Revenue $25,850, 395 orders.</div></div></div>
</div>
```

## Navigating from inside panels

An element with the `data-pl-switcher-item` attribute inside a panel switches to `next`, `previous`, or a given index. That's how you build a step-by-step wizard.

```html example
<ul class="pl-subnav pl-subnav-pill" data-pl-switcher="connect: #demo-switcher-wizard">
  <li class="pl-active"><a href="#">1. Account</a></li>
  <li><a href="#">2. Team</a></li>
  <li><a href="#">3. Done</a></li>
</ul>

<div class="pl-switcher" id="demo-switcher-wizard">
  <div>
    <p>Enter your company name and the admin's email address.</p>
    <button class="pl-button pl-button-primary pl-button-small" type="button" data-pl-switcher-item="next">Next</button>
  </div>
  <div>
    <p>Invite your coworkers. You can also do this later.</p>
    <button class="pl-button pl-button-small" type="button" data-pl-switcher-item="previous">Back</button>
    <button class="pl-button pl-button-primary pl-button-small" type="button" data-pl-switcher-item="next">Next</button>
  </div>
  <div>
    <p>All set. Your workspace is waiting.</p>
    <button class="pl-button pl-button-small" type="button" data-pl-switcher-item="0">Start over</button>
  </div>
</div>
```

## Starting item and gestures

`active` sets the index of the item active on start (zero-based). On touch screens, you change panels by swiping sideways; turn that off with `swiping: false`.

```html example
<ul class="pl-tab" data-pl-switcher="active: 1">
  <li><a href="#">Yesterday</a></li>
  <li><a href="#">Today</a></li>
  <li><a href="#">Tomorrow</a></li>
</ul>
<div class="pl-switcher">
  <div>Yesterday: sprint review and retrospective.</div>
  <div>Today: quarterly planning at 11:00, then a workshop with a client.</div>
  <div>Tomorrow: a meeting-free day.</div>
</div>
```

## Syncing with the URL

With `follow-hash: true`, the active item goes into the page URL (the item's `href` or the panel's `id`), and arriving with a `#hash` already set opens the right panel.

```html
<ul class="pl-tab" data-pl-switcher="follow-hash: true">
  <li><a href="#opis">Description</a></li>
  <li><a href="#opinie">Reviews</a></li>
</ul>
<div class="pl-switcher">
  <div id="opis">…</div>
  <div id="opinie">…</div>
</div>
```

## Active item indicator

Switcher stores the active item's position and size on its element in the CSS variables `--pl-indicator-x`, `--pl-indicator-y`, `--pl-indicator-w`, `--pl-indicator-h` (in pixels, relative to the element) and adds the `.pl-switcher-ready` class. Tabs and pills use them to draw a sliding indicator, and you can use them in your own navigation too.

```html example
<div class="demo-switcher-own" data-pl-switcher>
  <button type="button" class="pl-active">List</button>
  <button type="button">Board</button>
  <button type="button">Calendar</button>
</div>
<div class="pl-switcher pl-margin-top">
  <div>List view: tasks one below another.</div>
  <div>Board view: columns by status.</div>
  <div>Calendar view: tasks by due date.</div>
</div>
```

```css example-css
.demo-switcher-own {
  position: relative;
  display: inline-flex;
  padding: 4px;
  border-radius: var(--pl-radius-pill);
  background: var(--pl-muted-strong);
}
.demo-switcher-own::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: var(--pl-indicator-w, 0);
  height: var(--pl-indicator-h, 0);
  transform: translate(var(--pl-indicator-x, 0), var(--pl-indicator-y, 0));
  border-radius: inherit;
  background: var(--pl-surface);
  box-shadow: var(--pl-shadow-sm);
}
.demo-switcher-own.pl-switcher-ready::before {
  transition: transform var(--pl-dur-4) var(--pl-ease-spring), width var(--pl-dur-3) var(--pl-ease);
}
.demo-switcher-own > button {
  position: relative;
  padding: 0.4rem 1rem;
  border: 0;
  border-radius: inherit;
  background: none;
  font: inherit;
  font-size: var(--pl-text-sm);
  color: var(--pl-text-muted);
  cursor: pointer;
}
.demo-switcher-own > .pl-active {
  color: var(--pl-text);
}
```

## Controlling from JavaScript

```html example
<ul class="pl-tab" id="demo-switcher-js" data-pl-switcher>
  <li class="pl-active"><a href="#">First</a></li>
  <li><a href="#">Second</a></li>
  <li><a href="#">Third</a></li>
</ul>
<div class="pl-switcher">
  <div>Content of the first tab.</div>
  <div>Content of the second tab.</div>
  <div>Content of the third tab.</div>
</div>
<p class="pl-margin-top">
  <button class="pl-button pl-button-small" id="demo-switcher-prev" type="button">Previous</button>
  <button class="pl-button pl-button-small" id="demo-switcher-next" type="button">Next</button>
  <small id="demo-switcher-log" style="margin-left: .5rem; color: var(--pl-text-muted)"></small>
</p>
```

```js example-js
const switcher = Plossy.switcher('#demo-switcher-js');

document.querySelector('#demo-switcher-prev').addEventListener('click', () => switcher.show('previous'));
document.querySelector('#demo-switcher-next').addEventListener('click', () => switcher.show('next'));

switcher.el.addEventListener('pl:show', (event) => {
  document.querySelector('#demo-switcher-log').textContent = `Active index: ${event.detail.index}`;
});
```

## Accessibility

The component implements the ARIA tabs pattern: the navigation gets `role="tablist"`, items get `role="tab"` with `aria-selected` and `aria-controls`, and panels get `role="tabpanel"` with `aria-labelledby`. Only the active item is in the tab order; you move between items with the arrow keys, <kbd>Home</kbd>, and <kbd>End</kbd>.

## API

### Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `connect` | string | next `.pl-switcher` | Selector of the panel container(s). |
| `toggle` | string | `> li` or `> *` | Selector of the navigation items. |
| `active` | number | — | Index of the item active on start. Without it, the `.pl-active` class decides, and failing that, the first item. |
| `animation` | boolean \| string | `true` | `true`: the default entrance; `false`: none; an animation class, or `forward-class, backward-class`. |
| `swiping` | boolean | `true` | Change panels with a swipe gesture. |
| `follow-hash` | boolean | `false` | Sync the active item with the page URL. |

### Methods

| Method / property | Description |
| --- | --- |
| `show(index)` | Shows the panel at the given index; also accepts `'next'` and `'previous'`. |
| `index` | Index of the active item. |

### Events

All of them carry `event.detail.index` and `event.detail.item`.

| Event | Description |
| --- | --- |
| `pl:beforeshow` | Before the change. Can be canceled with `preventDefault()`. |
| `pl:hide` / `pl:hidden` | The previous panel was hidden. |
| `pl:show` | The new panel is active and the animation starts. |
| `pl:shown` | After the entrance animation finishes. |

### Classes and variables

| Name | Description |
| --- | --- |
| `.pl-switcher` | Panel container; only the child with `.pl-active` is visible. |
| `.pl-active` | Active item and active panel. |
| `.pl-switcher-ready` | Added to the navigation after the indicator is first measured. |
| `--pl-indicator-x`, `-y`, `-w`, `-h` | Position and size of the active item (px). |
| `--pl-switcher-shift` | Distance of the default entrance animation (on `.pl-switcher`, `10px` by default). |
