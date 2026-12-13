---
title: Lightbox
description: A full-screen gallery for images, video and embedded content — with zoom from the thumbnail, gestures, keyboard support, a counter and a thumbnail strip.
---

## Basic usage

Add a `data-pl-lightbox` attribute to a container. Every `a[href]` link pointing to an image becomes a gallery item. On click, the image "grows" out of its thumbnail, and on close it shrinks back into it.

Move between items with the on-screen arrows, the <kbd>←</kbd> <kbd>→</kbd> keys (plus <kbd>Home</kbd> / <kbd>End</kbd>) or a swipe. Close the gallery with <kbd>Esc</kbd>, the close button, a click outside the image, or a vertical drag.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-2 pl-child-width-1-4@m" data-pl-lightbox>
  <div><a href="/img/photo-1.svg"><img src="/img/photo-1.svg" alt="Morning mist over a lake" style="aspect-ratio: 4 / 3; width: 100%; object-fit: cover; border-radius: var(--pl-radius-md)"></a></div>
  <div><a href="/img/photo-2.svg"><img src="/img/photo-2.svg" alt="A path through a pine forest" style="aspect-ratio: 4 / 3; width: 100%; object-fit: cover; border-radius: var(--pl-radius-md)"></a></div>
  <div><a href="/img/photo-3.svg"><img src="/img/photo-3.svg" alt="Sunset over a valley" style="aspect-ratio: 4 / 3; width: 100%; object-fit: cover; border-radius: var(--pl-radius-md)"></a></div>
  <div><a href="/img/photo-4.svg"><img src="/img/photo-4.svg" alt="Rocky coastline" style="aspect-ratio: 4 / 3; width: 100%; object-fit: cover; border-radius: var(--pl-radius-md)"></a></div>
</div>
```

## Captions

The caption comes from the link's `data-caption` attribute, or — if there isn't one — from the thumbnail's `alt` attribute. An empty `data-caption=""` turns the caption off for that item.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-3" data-pl-lightbox>
  <div><a href="/img/photo-5.svg" data-caption="Rocky Mountains, September 2026 — photo by Grażyna Nowak"><img src="/img/photo-5.svg" alt="Mountain trail" style="aspect-ratio: 3 / 2; width: 100%; object-fit: cover; border-radius: var(--pl-radius-md)"></a></div>
  <div><a href="/img/photo-6.svg" data-caption="The valley at dawn"><img src="/img/photo-6.svg" alt="Valley" style="aspect-ratio: 3 / 2; width: 100%; object-fit: cover; border-radius: var(--pl-radius-md)"></a></div>
  <div><a href="/img/photo-7.svg"><img src="/img/photo-7.svg" alt="This caption comes from the thumbnail's alt attribute" style="aspect-ratio: 3 / 2; width: 100%; object-fit: cover; border-radius: var(--pl-radius-md)"></a></div>
</div>
```

## Thumbnail strip

The `thumbs: true` option adds a strip of thumbnails at the bottom. The active item gets a lime ring.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-4 pl-child-width-1-8@m" data-pl-lightbox="thumbs: true">
  <div><a href="/img/photo-1.svg" data-caption="Morning mist over a lake"><img src="/img/photo-1.svg" alt="Morning mist over a lake" style="aspect-ratio: 1; width: 100%; object-fit: cover; border-radius: var(--pl-radius-sm)"></a></div>
  <div><a href="/img/photo-2.svg" data-caption="A path through a pine forest"><img src="/img/photo-2.svg" alt="A path through a pine forest" style="aspect-ratio: 1; width: 100%; object-fit: cover; border-radius: var(--pl-radius-sm)"></a></div>
  <div><a href="/img/photo-3.svg" data-caption="Sunset over a valley"><img src="/img/photo-3.svg" alt="Sunset over a valley" style="aspect-ratio: 1; width: 100%; object-fit: cover; border-radius: var(--pl-radius-sm)"></a></div>
  <div><a href="/img/photo-4.svg" data-caption="Rocky coastline"><img src="/img/photo-4.svg" alt="Rocky coastline" style="aspect-ratio: 1; width: 100%; object-fit: cover; border-radius: var(--pl-radius-sm)"></a></div>
  <div><a href="/img/photo-5.svg" data-caption="Mountain trail"><img src="/img/photo-5.svg" alt="Mountain trail" style="aspect-ratio: 1; width: 100%; object-fit: cover; border-radius: var(--pl-radius-sm)"></a></div>
  <div><a href="/img/photo-6.svg" data-caption="The valley at dawn"><img src="/img/photo-6.svg" alt="The valley at dawn" style="aspect-ratio: 1; width: 100%; object-fit: cover; border-radius: var(--pl-radius-sm)"></a></div>
  <div><a href="/img/photo-7.svg" data-caption="A meadow in high summer"><img src="/img/photo-7.svg" alt="A meadow in high summer" style="aspect-ratio: 1; width: 100%; object-fit: cover; border-radius: var(--pl-radius-sm)"></a></div>
  <div><a href="/img/photo-8.svg" data-caption="Evening over the bay"><img src="/img/photo-8.svg" alt="Evening over the bay" style="aspect-ratio: 1; width: 100%; object-fit: cover; border-radius: var(--pl-radius-sm)"></a></div>
</div>
```

## Transition animation

By default, items slide sideways (`animation: slide`). The `animation: fade` option swaps that for a soft crossfade.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-3" data-pl-lightbox="animation: fade">
  <div><a href="/img/photo-8.svg"><img src="/img/photo-8.svg" alt="Evening over the bay" style="aspect-ratio: 3 / 2; width: 100%; object-fit: cover; border-radius: var(--pl-radius-md)"></a></div>
  <div><a href="/img/photo-4.svg"><img src="/img/photo-4.svg" alt="Rocky coastline" style="aspect-ratio: 3 / 2; width: 100%; object-fit: cover; border-radius: var(--pl-radius-md)"></a></div>
  <div><a href="/img/photo-1.svg"><img src="/img/photo-1.svg" alt="Morning mist over a lake" style="aspect-ratio: 3 / 2; width: 100%; object-fit: cover; border-radius: var(--pl-radius-md)"></a></div>
</div>
```

## No looping, no counter

With `loop: false` the gallery stops at the last item — the arrows at either end are disabled. `counter: false` hides the counter.

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-3" data-pl-lightbox="loop: false; counter: false">
  <div><a href="/img/photo-2.svg"><img src="/img/photo-2.svg" alt="First photo — you can't go back" style="aspect-ratio: 3 / 2; width: 100%; object-fit: cover; border-radius: var(--pl-radius-md)"></a></div>
  <div><a href="/img/photo-6.svg"><img src="/img/photo-6.svg" alt="Middle photo" style="aspect-ratio: 3 / 2; width: 100%; object-fit: cover; border-radius: var(--pl-radius-md)"></a></div>
  <div><a href="/img/photo-3.svg"><img src="/img/photo-3.svg" alt="Last photo — nothing more after this" style="aspect-ratio: 3 / 2; width: 100%; object-fit: cover; border-radius: var(--pl-radius-md)"></a></div>
</div>
```

## Text links and a single image

The `data-pl-lightbox` attribute can sit directly on a link — that creates a one-item gallery with no arrows and no counter. Links don't need thumbnails either: without one, the lightbox opens with a plain fade and scale.

```html example center
<a class="pl-button" href="/img/photo-5.svg" data-pl-lightbox data-caption="Site plan of the neighborhood">View site plan</a>

<span data-pl-lightbox>
  <a class="pl-button pl-button-primary" href="/img/photo-1.svg" data-caption="Rendering — street view">Renderings (3)</a>
  <a href="/img/photo-2.svg" data-caption="Rendering — courtyard" hidden></a>
  <a href="/img/photo-3.svg" data-caption="Rendering — rooftop terrace" hidden></a>
</span>
```

## Video and iframe

A gallery declared in HTML accepts same-origin iframe URLs and recognized YouTube and Vimeo player links. Other HTTP(S) links continue to navigate normally. For a trusted external embed, pass an explicit `{ source, type: 'iframe' }` item to `Plossy.lightboxPanel()`. The sandbox still applies and the embedded site must permit framing.

The item type is detected from the URL: `.mp4`, `.webm` and similar files open in a `<video controls>` player, and YouTube and Vimeo URLs are turned into an embedded player. You can also force the type with `data-type="image | video | iframe"` — e.g. for images without a file extension in the URL, or for a same-origin page in an `iframe`. Set a video poster with `data-poster`.

```html
<div data-pl-lightbox>
  <a href="/media/prezentacja.mp4" data-poster="/img/photo-4.svg" data-caption="Product presentation">MP4 video</a>
  <a href="https://www.youtube.com/watch?v=dQw4w9WgXcQ">YouTube</a>
  <a href="https://vimeo.com/76979871">Vimeo</a>
  <a href="/examples/" data-type="iframe">Example gallery</a>
  <a href="/api/obraz/42" data-type="image">Image without an extension</a>
</div>
```

## Programmatic use

`Plossy.lightboxPanel()` opens a gallery from a list of items, with no HTML at all. `Plossy.lightbox(element).show(index)`, on the other hand, opens an existing gallery at a given item.

```html example center
<button class="pl-button pl-button-primary" id="demo-lightbox-panel" type="button">Open gallery from code</button>
<button class="pl-button" id="demo-lightbox-third" type="button">Show third photo</button>
<small id="demo-lightbox-log" style="flex-basis: 100%; text-align: center; color: var(--pl-text-muted)">—</small>

<div id="demo-lightbox-gallery" data-pl-lightbox hidden>
  <a href="/img/photo-6.svg" data-caption="The valley at dawn"></a>
  <a href="/img/photo-7.svg" data-caption="A meadow in high summer"></a>
  <a href="/img/photo-8.svg" data-caption="Evening over the bay"></a>
</div>
```

```js example-js
document.querySelector('#demo-lightbox-panel').addEventListener('click', () => {
  Plossy.lightboxPanel({
    items: [
      { source: '/img/photo-3.svg', caption: 'Sunset over a valley' },
      { source: '/img/photo-5.svg', caption: 'Mountain trail' },
      { source: '/img/photo-1.svg', caption: 'Morning mist over a lake', type: 'image' },
    ],
    index: 1,
    thumbs: true,
  });
});

const gallery = Plossy.lightbox('#demo-lightbox-gallery');
const log = document.querySelector('#demo-lightbox-log');

document.querySelector('#demo-lightbox-third').addEventListener('click', () => gallery.show(2));

gallery.el.addEventListener('pl:itemshow', (event) => {
  log.textContent = `Item ${event.detail.index + 1}: ${event.detail.item.caption}`;
});
gallery.el.addEventListener('pl:hidden', () => (log.textContent = 'Gallery closed.'));
```

## API

### Options

Pass options in the attribute: `data-pl-lightbox="animation: fade; thumbs: true"`. `Plossy.lightboxPanel()` takes the same keys.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `animation` | string | `slide` | Transition between items: `slide` or `fade`. |
| `loop` | boolean | `true` | After the last item, goes back to the first. |
| `thumbs` | boolean | `false` | Thumbnail strip at the bottom. |
| `counter` | boolean | `true` | Item counter, "3 / 8". |
| `sandbox` | boolean \| string | `true` | Runs embedded pages (`iframe`) in a sandbox. `true` picks a profile: YouTube and Vimeo players keep what they need, any other page is fully isolated from yours. You can also pass your own list, e.g. `allow-scripts allow-forms`, or `false` to turn the sandbox off. JavaScript option only. |

Galleries opened from markup keep the built-in sandbox. Move overrides from global `Lightbox.defaults.sandbox` to an explicit setting for the trusted gallery or panel, for example `Plossy.lightbox("#gallery").configure({ sandbox: false })`.


### Safe addresses

The lightbox opens only safe addresses: `http`, `https` and relative links (images and video also accept `blob:` and `data:` with an image or video). Addresses like `javascript:` are blocked — the gallery shows an error message instead, and the console explains why. This matters when links come from users, for example in reviews or comments.

Embedded pages run in a sandbox by default. Such a page can still run its scripts, but it can't read your page, its cookies or storage — even if it's on the same domain. A page that needs its own cookies or storage (for example one with a login) may not work this way: for pages you trust, set `sandbox: false` or pass your own token list.

A safe address doesn't mean safe content: `https://` only rules out `javascript:` links. If links come from users, keep the default sandbox or allow only domains you know. Your own token list with both `allow-scripts` and `allow-same-origin` gives a same-domain page full access to yours — the console warns you about it.

### Link attributes

| Attribute | Description |
| --- | --- |
| `href` | URL of the image, video file or page to embed. |
| `data-caption` | Caption (defaults to the thumbnail's `alt`). |
| `data-type` | Forced type: `image`, `video` or `iframe`. |
| `data-thumb` | Thumbnail URL for the strip (defaults to the image inside the link). |
| `data-poster` | Poster for a video. |

### `lightboxPanel` items

| Field | Description |
| --- | --- |
| `source` | Resource URL (required). |
| `type` | `image`, `video` or `iframe` — detected from the URL by default. |
| `caption` | Caption. |
| `thumb` | Thumbnail URL. |
| `alt` | Alternative text for the image. |
| `poster` | Poster for a video. |

### Methods

| Method | Description |
| --- | --- |
| `show(index)` | Opens the gallery at item `index` (default 0). |
| `hide()` | Closes the gallery. |
| `next()` / `prev()` | Next / previous item. |
| `Plossy.lightboxPanel({ items, index, … })` | Opens a gallery from a list of items; returns a panel with `show`, `hide`, `go(index)`, `next`, `prev` methods. |

### Events

Events are dispatched on the element with `data-pl-lightbox` (for `lightboxPanel`, on the gallery window, from where they bubble up to `document`). `event.detail` contains `index`, `item` and `panel`.

| Event | Description |
| --- | --- |
| `pl:show` | The gallery has opened; the animation starts. |
| `pl:shown` | After the opening animation finishes. |
| `pl:itemshow` | An item was displayed (including the first one). |
| `pl:hide` | Closing has started. |
| `pl:hidden` | The gallery has closed and been removed from the document. |

### Classes

| Class | Description |
| --- | --- |
| `.pl-lightbox` | The gallery window (a `<dialog>` created by the script, always in the dark theme). |
| `.pl-lightbox-toolbar` | Top bar with the counter and the close button. |
| `.pl-lightbox-counter` | Item counter. |
| `.pl-lightbox-stage` | The stage holding the current item. |
| `.pl-lightbox-item` | A single item; `.pl-loading` while it loads. |
| `.pl-lightbox-media` | The image, video or iframe. |
| `.pl-lightbox-nav` | Arrows (`.pl-lightbox-previous`, `.pl-lightbox-next`; they also have the `.pl-slidenav-previous` / `.pl-slidenav-next` classes). |
| `.pl-lightbox-caption` | Caption. |
| `.pl-lightbox-thumbs` | Thumbnail strip; items are `.pl-lightbox-thumb`, the active one `.pl-active`. |
