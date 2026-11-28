---
title: Icon
description: A built-in set of over 200 SVG icons (Lucide) added with a single attribute — with sizes, tones, background tiles and the option to add your own.
---

## Basic usage

Add the `data-pl-icon` attribute with an icon name to an empty `<span>` element. The script inserts the SVG and adds the `.pl-icon` class. The icon is `1.25em` in size and inherits the text color.

```html example center
<span data-pl-icon="heart"></span>
<span data-pl-icon="star"></span>
<span data-pl-icon="shopping-cart"></span>
<span data-pl-icon="calendar"></span>
<span data-pl-icon="settings"></span>
```

Icons sit inline with text:

```html example
<p><span data-pl-icon="map-pin"></span> 12 Market Street, Portland &nbsp;·&nbsp; <span data-pl-icon="clock"></span> Mon–Fri 9:00 AM–5:00 PM &nbsp;·&nbsp; <span data-pl-icon="phone"></span> (503) 555-0147</p>
```

## Sizes

`.pl-icon-small` (1em), default (1.25em), `.pl-icon-large` (2em) and `.pl-icon-xlarge` (3em). The size depends on `font-size`, so the icon scales along with the text.

```html example center
<span class="pl-icon-small" data-pl-icon="rocket"></span>
<span data-pl-icon="rocket"></span>
<span class="pl-icon-large" data-pl-icon="rocket"></span>
<span class="pl-icon-xlarge" data-pl-icon="rocket"></span>
<span data-pl-icon="rocket" style="font-size: 4rem"></span>
```

## Stroke width

The `stroke` option changes the line thickness (`1.75` by default).

```html example center
<span class="pl-icon-large" data-pl-icon="name: leaf; stroke: 1"></span>
<span class="pl-icon-large" data-pl-icon="name: leaf; stroke: 1.75"></span>
<span class="pl-icon-large" data-pl-icon="name: leaf; stroke: 2.5"></span>
<span class="pl-icon-large" data-pl-icon="name: leaf; stroke: 3"></span>
```

## Tones

The `.pl-icon-{tone}` classes color the icon. For any other color, just use `color`.

```html example center
<span class="pl-icon-large pl-icon-primary" data-pl-icon="sparkles"></span>
<span class="pl-icon-large pl-icon-secondary" data-pl-icon="moon"></span>
<span class="pl-icon-large pl-icon-success" data-pl-icon="circle-check"></span>
<span class="pl-icon-large pl-icon-warning" data-pl-icon="triangle-alert"></span>
<span class="pl-icon-large pl-icon-danger" data-pl-icon="octagon-alert"></span>
<span class="pl-icon-large pl-icon-info" data-pl-icon="info"></span>
```

## Icon on a background

`.pl-icon-box` places the icon on a rounded tile with a soft background in the tone color. `.pl-icon-circle` turns it into a circle, and `.pl-icon-solid` fills it with solid color.

```html example center
<span class="pl-icon-box" data-pl-icon="package"></span>
<span class="pl-icon-box pl-icon-primary" data-pl-icon="zap"></span>
<span class="pl-icon-box pl-icon-success" data-pl-icon="leaf"></span>
<span class="pl-icon-box pl-icon-warning" data-pl-icon="lightbulb"></span>
<span class="pl-icon-box pl-icon-danger" data-pl-icon="flame"></span>
<span class="pl-icon-box pl-icon-info" data-pl-icon="droplet"></span>
```

```html example center
<span class="pl-icon-box pl-icon-circle" data-pl-icon="user"></span>
<span class="pl-icon-box pl-icon-circle pl-icon-primary" data-pl-icon="bell"></span>
<span class="pl-icon-box pl-icon-solid" data-pl-icon="crown"></span>
<span class="pl-icon-box pl-icon-solid pl-icon-primary" data-pl-icon="rocket"></span>
<span class="pl-icon-box pl-icon-solid pl-icon-success pl-icon-circle" data-pl-icon="check"></span>
<span class="pl-icon-box pl-icon-solid pl-icon-danger pl-icon-circle" data-pl-icon="heart"></span>
```

A typical use — a list of benefits:

```html example
<div class="pl-grid pl-child-width-1-3@m">
  <div>
    <span class="pl-icon-box pl-icon-primary" data-pl-icon="truck"></span>
    <h4 style="margin: 1rem 0 0.3rem">24-hour delivery</h4>
    <p class="pl-text-muted">Orders placed by 2:00 PM ship the same day.</p>
  </div>
  <div>
    <span class="pl-icon-box pl-icon-success" data-pl-icon="rotate-ccw"></span>
    <h4 style="margin: 1rem 0 0.3rem">30-day returns</h4>
    <p class="pl-text-muted">No reason needed, no cost to you.</p>
  </div>
  <div>
    <span class="pl-icon-box pl-icon-warning" data-pl-icon="life-buoy"></span>
    <h4 style="margin: 1rem 0 0.3rem">Live chat support</h4>
    <p class="pl-text-muted">We reply in four minutes on average.</p>
  </div>
</div>
```

## Icon button

`.pl-icon-button` is a lightweight icon-only button — no border, with a background on hover. For toolbars, table rows and card headers. Always add an `aria-label`.

```html example center
<button class="pl-icon-button" type="button" aria-label="Edit"><span data-pl-icon="pencil"></span></button>
<button class="pl-icon-button" type="button" aria-label="Copy"><span data-pl-icon="copy"></span></button>
<button class="pl-icon-button" type="button" aria-label="Share"><span data-pl-icon="share-2"></span></button>
<a class="pl-icon-button" href="#" aria-label="Open in a new tab"><span data-pl-icon="external-link"></span></a>
<button class="pl-icon-button" type="button" aria-label="Delete"><span data-pl-icon="trash-2"></span></button>
```

## Spinning

`.pl-icon-spin` rotates the icon — handy with the `loader`, `loader-circle` and `refresh-cw` icons.

```html example center
<span class="pl-icon-large pl-icon-spin" data-pl-icon="loader"></span>
<span class="pl-icon-large pl-icon-spin pl-icon-primary" data-pl-icon="loader-circle"></span>
<span class="pl-icon-large pl-icon-spin" data-pl-icon="refresh-cw"></span>
```

## In other components

Buttons, labels, alerts and navs adjust the icon's size and spacing on their own.

```html example row
<button class="pl-button pl-button-primary" type="button"><span data-pl-icon="download"></span> Download</button>
<span class="pl-label pl-label-success"><span data-pl-icon="check"></span> Verified</span>
<a class="pl-link-text" href="#"><span data-pl-icon="paperclip"></span> contract.pdf</a>
```

## Changing the icon from JavaScript

The instance has a `render(name)` method that swaps the icon.

```html example center
<button class="pl-button" id="demo-icon-toggle" type="button"><span id="demo-icon" data-pl-icon="eye"></span> Show password</button>
```

```js example-js
const icon = Plossy.icon('#demo-icon');
let visible = false;
document.getElementById('demo-icon-toggle').addEventListener('click', () => {
  visible = !visible;
  icon.render(visible ? 'eye-off' : 'eye');
});
```

## Custom icons

`Plossy.icons.add()` registers extra icons. Pass just the SVG content (without the `<svg>` tag), drawn on a 24×24 grid — the lines get the same color and thickness as the other icons.

```html example center
<span class="pl-icon-xlarge pl-icon-primary" id="demo-icon-custom"></span>
<span class="pl-icon-box pl-icon-success" id="demo-icon-custom-box"></span>
```

```js example-js
Plossy.icons.add({
  'demo-triangle': '<path d="M12 3 21 20H3z" /><path d="M12 10v4" /><circle cx="12" cy="17" r="0.5" />',
});

// Elements created before the icon was registered are initialized manually.
Plossy.icon('#demo-icon-custom', { name: 'demo-triangle' });
Plossy.icon('#demo-icon-custom-box', { name: 'demo-triangle' });
```

Icons registered before the page initializes work normally through the attribute: `<span data-pl-icon="demo-triangle"></span>`.

## All icons

Click an icon to copy its name. The list is built from `Plossy.icons.names()`.

```html example plain
<div class="demo-icons">
  <label class="demo-icons-search">
    <span data-pl-icon="search"></span>
    <input type="search" id="demo-icons-query" placeholder="Search icons, e.g. arrow, user, chart…" aria-label="Search icons" autocomplete="off">
    <span class="demo-icons-count" id="demo-icons-count"></span>
  </label>
  <div class="demo-icons-grid" id="demo-icons-grid"></div>
  <p class="demo-icons-empty" id="demo-icons-empty" hidden>No icons match your search.</p>
</div>
```

```js example-js
const grid = document.getElementById('demo-icons-grid');
const query = document.getElementById('demo-icons-query');
const count = document.getElementById('demo-icons-count');
const empty = document.getElementById('demo-icons-empty');
const names = Plossy.icons.names().filter((name) => !name.startsWith('demo-'));

grid.innerHTML = names
  .map(
    (name) =>
      `<button type="button" class="demo-icons-item" data-name="${name}" title="${name}">
        <span data-pl-icon="${name}"></span><span class="demo-icons-name">${name}</span>
      </button>`,
  )
  .join('');

const filter = () => {
  const term = query.value.trim().toLowerCase();
  let visible = 0;
  for (const item of grid.children) {
    const match = item.dataset.name.includes(term);
    item.hidden = !match;
    if (match) visible++;
  }
  count.textContent = `${visible} / ${names.length}`;
  empty.hidden = visible > 0;
};
query.addEventListener('input', filter);
filter();

grid.addEventListener('click', async (event) => {
  const item = event.target.closest('.demo-icons-item');
  if (!item) return;
  const name = item.dataset.name;
  try {
    await navigator.clipboard.writeText(name);
  } catch {
    // Clipboard unavailable (e.g. no HTTPS) — we just show the name.
  }
  item.classList.add('is-copied');
  setTimeout(() => item.classList.remove('is-copied'), 900);
  Plossy.notification?.({ message: `Copied: ${name}`, status: 'success', timeout: 1800 });
});
```

```css example-css
.demo-icons-search {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  height: var(--pl-control-h-lg);
  margin-bottom: 1.25rem;
  padding: 0 1rem;
  border: 1px solid var(--pl-border);
  border-radius: var(--pl-radius-md);
  background: var(--pl-surface);
  box-shadow: var(--pl-shadow-xs);
  color: var(--pl-text-subtle);
  cursor: text;
  transition: border-color var(--pl-dur-2) var(--pl-ease), box-shadow var(--pl-dur-2) var(--pl-ease);
}
.demo-icons-search:focus-within {
  border-color: var(--pl-primary);
  box-shadow: var(--pl-ring);
}
.demo-icons-search input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  background: none;
  color: var(--pl-text);
}
.demo-icons-count {
  font-family: var(--pl-font-mono);
  font-size: var(--pl-text-xs);
  white-space: nowrap;
}
.demo-icons-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(6.75rem, 1fr));
  gap: 0.5rem;
}
.demo-icons-item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.6rem;
  min-width: 0;
  padding: 1rem 0.4rem 0.7rem;
  border: 1px solid transparent;
  border-radius: var(--pl-radius-md);
  background: none;
  color: var(--pl-text);
  transition: background-color var(--pl-dur-2) var(--pl-ease), border-color var(--pl-dur-2) var(--pl-ease),
    transform var(--pl-dur-3) var(--pl-ease-spring);
}
.demo-icons-item .pl-icon {
  width: 1.5rem;
  height: 1.5rem;
  transition: transform var(--pl-dur-3) var(--pl-ease-spring);
}
.demo-icons-item:hover {
  border-color: var(--pl-border);
  background: var(--pl-surface);
}
.demo-icons-item:hover .pl-icon {
  transform: scale(1.2);
}
.demo-icons-item:active {
  transform: scale(0.95);
}
.demo-icons-item.is-copied {
  border-color: var(--pl-success-border);
  background: var(--pl-success-soft);
  color: var(--pl-success-text);
}
.demo-icons-name {
  max-width: 100%;
  overflow: hidden;
  color: var(--pl-text-subtle);
  font-family: var(--pl-font-mono);
  font-size: 0.6875rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.demo-icons-empty {
  padding: 2rem 0;
  color: var(--pl-text-muted);
  text-align: center;
}
```

## API

### Options

Pass options in the attribute: `data-pl-icon="name: heart; stroke: 2.5"`. A bare value (`data-pl-icon="heart"`) sets `name`.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | string | `''` | Icon name from the set. |
| `stroke` | number | `1.75` | SVG line thickness. |

### Methods

| Method | Description |
| --- | --- |
| `Plossy.icon(el, options)` | Creates / returns the instance on an element. |
| `render(name)` | Draws the icon with the given name (with no argument, the current one). |
| `Plossy.icons.add({ name: '<path … />' })` | Registers custom icons (24×24 SVG content). |
| `Plossy.icons.names()` | Returns a sorted array of all icon names. |
| `Plossy.icons.get(name)` | Returns the icon's SVG content, or `null`. |

### Classes

| Class | Description |
| --- | --- |
| `.pl-icon` | Added automatically; a 1.25em icon in the text color. |
| `.pl-icon-small` `-large` `-xlarge` | Sizes: 1em, 2em, 3em. |
| `.pl-icon-primary` … `.pl-icon-info` | Icon tone (or `.pl-icon-box` tile tone). |
| `.pl-icon-box` | Icon on a tile with a soft background. |
| `.pl-icon-solid` | With `.pl-icon-box`: solid fill. |
| `.pl-icon-circle` | Round tile. |
| `.pl-icon-button` | Lightweight icon-only button (on a `<button>` / `<a>`). |
| `.pl-icon-spin` | Continuous rotation. |

### Accessibility

The icon gets `aria-hidden="true"` unless the element has its own `aria-label` — it's treated as decoration next to text. If the icon is the only content of a button or link, give that button an `aria-label`. The icon set comes from the [Lucide](https://lucide.dev) project (ISC license).
