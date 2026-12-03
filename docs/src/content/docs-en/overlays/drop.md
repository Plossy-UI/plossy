---
title: Drop and Dropdown
description: A floating card pinned to a toggle — from any content to dropdown menus with icons, shortcuts, submenus and full keyboard support.
---

## Basic usage

Place a `.pl-drop` element with the `data-pl-drop` attribute **directly after** the element that should open it. The drop goes into the browser's top layer, so a parent's `overflow` won't clip it, and its position adjusts itself to the edges of the window.

```html example center
<button class="pl-button" type="button">Open drop</button>
<div class="pl-drop" data-pl-drop>
  <h3 class="pl-drop-title">New library version</h3>
  <p class="pl-drop-text">Release 2.4 brings submenus, hover mode and smoother enter animations.</p>
  <div class="pl-drop-footer">
    <button class="pl-button pl-button-small pl-button-ghost" type="button" data-pl-drop-close>Later</button>
    <button class="pl-button pl-button-small pl-button-primary" type="button" data-pl-drop-close>See what's new</button>
  </div>
</div>
```

The drop closes on a click outside it, with the <kbd>Esc</kbd> key (focus returns to the toggle), and when you click an element with the `data-pl-drop-close` attribute. Only one drop is open at a time.

## Dropdown menu

The `.pl-dropdown` class tightens the card's spacing, and a `.pl-dropdown-nav` list turns into a menu. Mark the active item with the `.pl-active` class on the `li`. Clicking an item closes the menu.

```html example center
<button class="pl-button" type="button">Sort <span data-pl-icon="chevron-down"></span></button>
<div class="pl-drop pl-dropdown" data-pl-drop>
  <ul class="pl-dropdown-nav">
    <li class="pl-active"><a href="#">Newest</a></li>
    <li><a href="#">Most popular</a></li>
    <li><a href="#">Price: low to high</a></li>
    <li><a href="#">Price: high to low</a></li>
  </ul>
</div>
```

### Icons, headers, dividers and shortcuts

Put an icon before the label, and a keyboard shortcut (`<kbd>`) or extra info (`.pl-dropdown-meta`) after it — they'll be pushed to the right. `li.pl-nav-header` creates a group header, `li.pl-nav-divider` a divider, and `li.pl-dropdown-danger` highlights an irreversible action.

```html example center
<button class="pl-button pl-button-primary" type="button">Document actions <span data-pl-icon="chevron-down"></span></button>
<div class="pl-drop pl-dropdown" data-pl-drop>
  <ul class="pl-dropdown-nav">
    <li class="pl-nav-header">Document</li>
    <li><a href="#"><span data-pl-icon="pencil"></span> Edit <kbd>E</kbd></a></li>
    <li><a href="#"><span data-pl-icon="copy"></span> Duplicate <kbd>Ctrl D</kbd></a></li>
    <li><a href="#"><span data-pl-icon="download"></span> Download PDF</a></li>
    <li class="pl-disabled"><a href="#"><span data-pl-icon="history"></span> Version history</a></li>
    <li class="pl-nav-divider"></li>
    <li class="pl-nav-header">Team</li>
    <li><a href="#"><span data-pl-icon="user-plus"></span> Invite people <span class="pl-dropdown-meta">3 / 5</span></a></li>
    <li><a href="#"><span data-pl-icon="link"></span> Copy link</a></li>
    <li class="pl-nav-divider"></li>
    <li class="pl-dropdown-danger"><a href="#"><span data-pl-icon="trash-2"></span> Delete <kbd>Del</kbd></a></li>
  </ul>
</div>
```

### Items with a description

Wrap the label and the description (`<small>`) in a shared `<span>` — handy for account or mode switchers.

```html example center
<button class="pl-button" type="button"><span data-pl-icon="globe"></span> Visibility: public</button>
<div class="pl-drop pl-dropdown" data-pl-drop>
  <ul class="pl-dropdown-nav">
    <li class="pl-active"><a href="#"><span data-pl-icon="globe"></span> <span>Public<small>Anyone with the link can view</small></span></a></li>
    <li><a href="#"><span data-pl-icon="users"></span> <span>Team<small>Workspace members only</small></span></a></li>
    <li><a href="#"><span data-pl-icon="lock"></span> <span>Private<small>Visible only to you</small></span></a></li>
  </ul>
</div>
```

### Submenus

A drop placed inside another drop becomes a submenu: by default it opens on hover, to the right of its item (`right-start`), and its toggle gets an arrow. From the keyboard, <kbd>→</kbd> opens a submenu and <kbd>←</kbd> closes it.

```html example center
<button class="pl-button" type="button"><span data-pl-icon="ellipsis"></span> More</button>
<div class="pl-drop pl-dropdown" data-pl-drop>
  <ul class="pl-dropdown-nav">
    <li><a href="#"><span data-pl-icon="star"></span> Add to favorites</a></li>
    <li>
      <a href="#"><span data-pl-icon="share-2"></span> Share</a>
      <div class="pl-drop pl-dropdown" data-pl-drop>
        <ul class="pl-dropdown-nav">
          <li><a href="#"><span data-pl-icon="mail"></span> By email</a></li>
          <li><a href="#"><span data-pl-icon="message-circle"></span> In a message</a></li>
          <li><a href="#"><span data-pl-icon="link"></span> Copy link</a></li>
        </ul>
      </div>
    </li>
    <li>
      <a href="#"><span data-pl-icon="folder"></span> Move to</a>
      <div class="pl-drop pl-dropdown" data-pl-drop>
        <ul class="pl-dropdown-nav">
          <li><a href="#">Projects</a></li>
          <li><a href="#">Archive</a></li>
          <li>
            <a href="#">Shared</a>
            <div class="pl-drop pl-dropdown" data-pl-drop>
              <ul class="pl-dropdown-nav">
                <li><a href="#">Marketing</a></li>
                <li><a href="#">Sales</a></li>
              </ul>
            </div>
          </li>
        </ul>
      </div>
    </li>
    <li class="pl-nav-divider"></li>
    <li><a href="#"><span data-pl-icon="flag"></span> Report a problem</a></li>
  </ul>
</div>
```

## Hover mode

`mode: hover` opens the drop on hover. The closing delay (`delay-hide`) lets you calmly move the pointer from the toggle onto the card. For accessibility, the drop also opens on click (touch) and on keyboard focus.

```html example center
<button class="pl-button" type="button">Hover over me</button>
<div class="pl-drop pl-dropdown" data-pl-drop="mode: hover">
  <ul class="pl-dropdown-nav">
    <li><a href="#"><span data-pl-icon="user"></span> Profile</a></li>
    <li><a href="#"><span data-pl-icon="settings"></span> Settings</a></li>
    <li><a href="#"><span data-pl-icon="credit-card"></span> Billing</a></li>
    <li class="pl-nav-divider"></li>
    <li><a href="#"><span data-pl-icon="log-out"></span> Log out</a></li>
  </ul>
</div>

<button class="pl-button pl-button-ghost" type="button">With a 300 ms delay</button>
<div class="pl-drop" data-pl-drop="mode: hover; delay-show: 300; pos: bottom">
  <p class="pl-drop-text">An opening delay prevents accidental triggering while the pointer moves across the page.</p>
</div>
```

## Position

The `pos` option takes a side (`top`, `bottom`, `left`, `right`) and an optional alignment (`-start`, `-end`). When there isn't enough room on the chosen side, the drop flips to the opposite one, and the enter animation always starts from the toggle's side.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-3" style="max-width: 34rem; margin-inline: auto">
  <div><button class="pl-button pl-button-small pl-button-block" type="button">top-start</button>
    <div class="pl-drop pl-drop-auto" data-pl-drop="pos: top-start">Drop on top, left-aligned</div></div>
  <div><button class="pl-button pl-button-small pl-button-block" type="button">top</button>
    <div class="pl-drop pl-drop-auto" data-pl-drop="pos: top">Drop on top, centered</div></div>
  <div><button class="pl-button pl-button-small pl-button-block" type="button">top-end</button>
    <div class="pl-drop pl-drop-auto" data-pl-drop="pos: top-end">Drop on top, right-aligned</div></div>
  <div><button class="pl-button pl-button-small pl-button-block" type="button">left-start</button>
    <div class="pl-drop pl-drop-auto" data-pl-drop="pos: left-start">Drop on the left</div></div>
  <div><button class="pl-button pl-button-small pl-button-block" type="button">bottom</button>
    <div class="pl-drop pl-drop-auto" data-pl-drop="pos: bottom">Drop at the bottom, centered</div></div>
  <div><button class="pl-button pl-button-small pl-button-block" type="button">right-start</button>
    <div class="pl-drop pl-drop-auto" data-pl-drop="pos: right-start">Drop on the right</div></div>
  <div><button class="pl-button pl-button-small pl-button-block" type="button">bottom-start</button>
    <div class="pl-drop pl-drop-auto" data-pl-drop="pos: bottom-start">Drop at the bottom, left-aligned</div></div>
  <div><button class="pl-button pl-button-small pl-button-block" type="button">left-end</button>
    <div class="pl-drop pl-drop-auto" data-pl-drop="pos: left-end">Drop on the left, bottom-aligned</div></div>
  <div><button class="pl-button pl-button-small pl-button-block" type="button">bottom-end</button>
    <div class="pl-drop pl-drop-auto" data-pl-drop="pos: bottom-end">Drop at the bottom, right-aligned</div></div>
</div>
```

### Offset and toggle width

`offset` sets the distance from the toggle (in px), and `match-width: true` makes the drop at least as wide as the toggle — handy for select-style fields.

```html example center
<button class="pl-button" type="button">20 px offset</button>
<div class="pl-drop pl-drop-auto" data-pl-drop="offset: 20; pos: bottom">Keeping my distance</div>

<button class="pl-button" type="button" style="width: 16rem; justify-content: space-between">Choose a workspace <span data-pl-icon="chevrons-up-down"></span></button>
<div class="pl-drop pl-dropdown" data-pl-drop="match-width: true; offset: 6">
  <ul class="pl-dropdown-nav">
    <li class="pl-active"><a href="#">Birch Studio</a></li>
    <li><a href="#">Moss Workshop</a></li>
    <li><a href="#">Wave Collective</a></li>
    <li class="pl-nav-divider"></li>
    <li><a href="#"><span data-pl-icon="plus"></span> New workspace</a></li>
  </ul>
</div>
```

## Sizes

The default drop width is `18rem`. `.pl-drop-large` widens it to `28rem`, and `.pl-drop-auto` fits it to the content. Set a custom width with the `--pl-drop-width` variable.

```html example center
<button class="pl-button" type="button">Default</button>
<div class="pl-drop" data-pl-drop>
  <p class="pl-drop-text">The standard width works well for short messages and simple forms.</p>
</div>

<button class="pl-button" type="button">Large</button>
<div class="pl-drop pl-drop-large" data-pl-drop="pos: bottom">
  <h3 class="pl-drop-title">Keyboard shortcuts</h3>
  <p class="pl-drop-text">A larger drop fits a grid of links, a content preview or an advanced filter. The inner spacing grows along with it.</p>
</div>

<button class="pl-button" type="button">Auto</button>
<div class="pl-drop pl-drop-auto" data-pl-drop="pos: bottom-end">Just as wide as needed</div>
```

## Any content

A drop is just a card — it can hold a form, a list or buttons. Clicks inside don't close it unless they land on a menu item or on `data-pl-drop-close`.

```html example center
<button class="pl-button" type="button"><span data-pl-icon="filter"></span> Filters</button>
<div class="pl-drop" data-pl-drop>
  <h3 class="pl-drop-title">Filter orders</h3>
  <div class="pl-margin-small-top">
    <label class="pl-form-label" for="demo-drop-status">Status</label>
    <select class="pl-select" id="demo-drop-status">
      <option>All</option>
      <option>Paid</option>
      <option>Processing</option>
      <option>Shipped</option>
    </select>
  </div>
  <div class="pl-margin-small-top">
    <label class="pl-form-label" for="demo-drop-min">Minimum amount</label>
    <input class="pl-input" id="demo-drop-min" type="number" placeholder="$0">
  </div>
  <div class="pl-drop-footer">
    <button class="pl-button pl-button-small pl-button-ghost" type="button" data-pl-drop-close>Clear</button>
    <button class="pl-button pl-button-small pl-button-primary" type="button" data-pl-drop-close>Apply</button>
  </div>
</div>

<button class="pl-button pl-button-icon" type="button" aria-label="Account"><span data-pl-icon="user-round"></span></button>
<div class="pl-drop pl-dropdown" data-pl-drop="pos: bottom-end">
  <div class="pl-flex pl-flex-middle" style="gap: .75rem; padding: .5rem .625rem .625rem">
    <span class="pl-avatar"><img src="/img/avatar-2.svg" alt=""></span>
    <div>
      <strong>Grażyna Kowalska</strong><br>
      <small style="color: var(--pl-text-muted)">grazyna@birch.studio</small>
    </div>
  </div>
  <ul class="pl-dropdown-nav">
    <li class="pl-nav-divider"></li>
    <li><a href="#"><span data-pl-icon="user"></span> My profile</a></li>
    <li><a href="#"><span data-pl-icon="settings"></span> Settings <kbd>Ctrl ,</kbd></a></li>
    <li><a href="#"><span data-pl-icon="life-buoy"></span> Help</a></li>
    <li class="pl-nav-divider"></li>
    <li><a href="#"><span data-pl-icon="log-out"></span> Log out</a></li>
  </ul>
</div>
```

## Custom toggle

If the toggle isn't placed directly before the drop, point to it with the `toggle` option (a CSS selector).

```html example center
<button class="pl-button pl-button-soft pl-button-primary" id="demo-drop-toggle" type="button">A toggle somewhere else</button>
<span style="color: var(--pl-text-muted)">…any content in between…</span>
<div class="pl-drop" data-pl-drop="toggle: #demo-drop-toggle; pos: bottom">
  <p class="pl-drop-text">This drop is linked to the button through the <code>#demo-drop-toggle</code> selector.</p>
</div>
```

## Keyboard

| Key | Action |
| --- | --- |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Toggles the drop (on the toggle), activates a menu item. |
| <kbd>↓</kbd> on the toggle | Opens the menu and focuses the first item. |
| <kbd>↓</kbd> <kbd>↑</kbd> | Next / previous item (wraps around). |
| <kbd>Home</kbd> <kbd>End</kbd> | First / last item. |
| <kbd>→</kbd> <kbd>←</kbd> | Opens / closes a submenu. |
| <kbd>Esc</kbd> | Closes the topmost open drop and returns focus to its toggle. |
| <kbd>Tab</kbd> | Moving focus out of the drop closes it. |

## Controlling from JavaScript

Get an instance with `Plossy.drop(element)`. Events have the `pl:` prefix and bubble; `pl:beforeshow` and `pl:beforehide` can be canceled.

```html example center
<button class="pl-button" type="button">Toggle</button>
<div class="pl-drop" id="demo-drop-api" data-pl-drop="pos: bottom">
  <p class="pl-drop-text">This drop can also be opened from code.</p>
</div>
<button class="pl-button pl-button-ghost" id="demo-drop-api-show" type="button">Open from code</button>
<small id="demo-drop-api-log" style="color: var(--pl-text-muted)">State: closed</small>
```

```js example-js
const drop = Plossy.drop('#demo-drop-api');
const log = document.querySelector('#demo-drop-api-log');

document.querySelector('#demo-drop-api-show').addEventListener('click', (event) => {
  event.stopPropagation(); // a click outside the drop would close it right away
  drop.toggle();
});

drop.el.addEventListener('pl:shown', () => (log.textContent = 'State: open'));
drop.el.addEventListener('pl:hidden', () => (log.textContent = 'State: closed'));
```

## API

### Options

Pass options in the attribute: `data-pl-drop="mode: hover; pos: bottom-end; offset: 12"`.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `toggle` | string | previous element | Selector of the toggle. |
| `mode` | string | `click` | `click` or `hover` (submenus default to `hover`). |
| `pos` | string | `bottom-start` | Side and alignment: `top\|bottom\|left\|right` + `-start\|-end` (submenus default to `right-start`). |
| `offset` | number | `8` | Distance from the toggle in px (`4` for submenus). |
| `delay-show` | number | `0` | Opening delay in hover mode (ms). |
| `delay-hide` | number | `220` | Closing delay in hover mode (ms). |
| `close-on-click` | string \| boolean | `auto` | `auto` — closes when a `.pl-dropdown-nav` item is clicked; `true` — when any link or button is clicked; `false` — never. |
| `match-width` | boolean | `false` | Minimum width equal to the toggle's width. |
| `flip` | boolean | `true` | Flips to the opposite side when there isn't enough room. |
| `shift` | boolean | `true` | Nudges the drop so it fits in the window. |

### Methods

| Method | Description |
| --- | --- |
| `show()` | Opens the drop. |
| `hide()` | Closes the drop (along with its submenus). |
| `toggle()` | Toggles the state. |

### Events

| Event | Description |
| --- | --- |
| `pl:beforeshow` | Before opening. Can be canceled with `preventDefault()`. |
| `pl:show` | The drop has been shown; the animation starts. |
| `pl:shown` | After the enter animation finishes. |
| `pl:beforehide` | Before closing. Can be canceled. |
| `pl:hide` | The exit animation starts. |
| `pl:hidden` | The drop has been hidden. |

### Classes

| Class | Description |
| --- | --- |
| `.pl-drop` | The floating card (`18rem` by default). |
| `.pl-drop-large` | A wide drop (`28rem`) with more spacing. |
| `.pl-drop-auto` | Width fitted to the content. |
| `.pl-drop-scroll` | Scrolling for content taller than the window. |
| `.pl-drop-title`, `.pl-drop-text`, `.pl-drop-footer` | Optional parts of the card. |
| `.pl-dropdown` | A variant with tight spacing for menus. |
| `.pl-dropdown-nav` | The menu list (`ul > li > a`). |
| `.pl-active`, `.pl-disabled` | Item state (on the `li`). |
| `.pl-dropdown-danger` | A dangerous item (on the `li`). |
| `.pl-dropdown-meta` | Extra info pushed to the right. |
| `.pl-nav-header`, `.pl-nav-divider` | Group header and divider (on the `li`). |
| `.pl-open` | Open state — set on the drop and on the toggle. |

The `data-pl-drop-close` attribute on an element inside the drop closes it on click.
