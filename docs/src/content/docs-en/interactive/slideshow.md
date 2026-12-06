---
title: Slideshow
description: A slideshow with transitions that follow your finger. Six animations, a Ken Burns effect, captions that slide in one after another, and an autoplay progress bar.
---

## Basic usage

Add `data-pl-slideshow` to a `.pl-slideshow` container and put the slides in a `.pl-slideshow-items` list. An image or video that's a direct child of a slide fills it completely. Drag a slide: the transition moves along with the pointer, and when you let go, it either finishes or snaps back depending on how fast you swiped.

```html example
<div class="pl-slideshow" data-pl-slideshow aria-label="Outdoor adventures">
  <ul class="pl-slideshow-items">
    <li>
      <img src="/img/photo-1.svg" alt="">
      <div class="pl-slideshow-caption">
        <span class="pl-slideshow-eyebrow">High peaks</span>
        <h3>Dawn over Alpine Meadow</h3>
        <p>Head out from the hut before the trail gets crowded.</p>
      </div>
    </li>
    <li>
      <img src="/img/photo-2.svg" alt="">
      <div class="pl-slideshow-caption">
        <span class="pl-slideshow-eyebrow">Lake country</span>
        <h3>The coves of Crystal Lake</h3>
        <p>By kayak, you'll reach places no road goes.</p>
      </div>
    </li>
    <li>
      <img src="/img/photo-3.svg" alt="">
      <div class="pl-slideshow-caption">
        <span class="pl-slideshow-eyebrow">The coast</span>
        <h3>The tip of Sandy Spit</h3>
        <p>22 miles of sand between the bay and the open sea.</p>
      </div>
    </li>
    <li>
      <img src="/img/photo-4.svg" alt="">
      <div class="pl-slideshow-caption">
        <span class="pl-slideshow-eyebrow">Table Mountains</span>
        <h3>The Table Rock maze</h3>
        <p>Rock corridors and terraces overlooking the valley.</p>
      </div>
    </li>
  </ul>
  <button class="pl-slidenav-previous" type="button" aria-label="Previous" data-pl-slideshow-item="previous"></button>
  <button class="pl-slidenav-next" type="button" aria-label="Next" data-pl-slideshow-item="next"></button>
  <ul class="pl-slideshow-nav pl-dotnav"></ul>
</div>
```

The elements of a `.pl-slideshow-caption` appear one after another when the slide becomes active. Any element in a slide with the `data-pl-slideshow-in` attribute gets the same animation.

## Animations

The `animation` option picks the transition: `slide` (the default), `fade`, `scale`, `push`, `pull`, or `zoom`. Each one is direction-aware and can be "dragged."

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-2 pl-child-width-1-3@m">
  <div>
    <p class="pl-filter-label pl-margin-small-bottom">slide</p>
    <div class="pl-slideshow pl-slideshow-arrows-hover" data-pl-slideshow="animation: slide; ratio: 3:2" aria-label="Animation: slide">
      <ul class="pl-slideshow-items">
        <li><img src="/img/photo-1.svg" alt=""></li><li><img src="/img/photo-2.svg" alt=""></li><li><img src="/img/photo-3.svg" alt=""></li>
      </ul>
      <button class="pl-slidenav-previous pl-slidenav-small" type="button" aria-label="Previous" data-pl-slideshow-item="previous"></button>
      <button class="pl-slidenav-next pl-slidenav-small" type="button" aria-label="Next" data-pl-slideshow-item="next"></button>
    </div>
  </div>
  <div>
    <p class="pl-filter-label pl-margin-small-bottom">fade</p>
    <div class="pl-slideshow pl-slideshow-arrows-hover" data-pl-slideshow="animation: fade; ratio: 3:2" aria-label="Animation: fade">
      <ul class="pl-slideshow-items">
        <li><img src="/img/photo-4.svg" alt=""></li><li><img src="/img/photo-5.svg" alt=""></li><li><img src="/img/photo-6.svg" alt=""></li>
      </ul>
      <button class="pl-slidenav-previous pl-slidenav-small" type="button" aria-label="Previous" data-pl-slideshow-item="previous"></button>
      <button class="pl-slidenav-next pl-slidenav-small" type="button" aria-label="Next" data-pl-slideshow-item="next"></button>
    </div>
  </div>
  <div>
    <p class="pl-filter-label pl-margin-small-bottom">scale</p>
    <div class="pl-slideshow pl-slideshow-arrows-hover" data-pl-slideshow="animation: scale; ratio: 3:2" aria-label="Animation: scale">
      <ul class="pl-slideshow-items">
        <li><img src="/img/photo-7.svg" alt=""></li><li><img src="/img/photo-8.svg" alt=""></li><li><img src="/img/photo-1.svg" alt=""></li>
      </ul>
      <button class="pl-slidenav-previous pl-slidenav-small" type="button" aria-label="Previous" data-pl-slideshow-item="previous"></button>
      <button class="pl-slidenav-next pl-slidenav-small" type="button" aria-label="Next" data-pl-slideshow-item="next"></button>
    </div>
  </div>
  <div>
    <p class="pl-filter-label pl-margin-small-bottom">push</p>
    <div class="pl-slideshow pl-slideshow-arrows-hover" data-pl-slideshow="animation: push; ratio: 3:2" aria-label="Animation: push">
      <ul class="pl-slideshow-items">
        <li><img src="/img/photo-2.svg" alt=""></li><li><img src="/img/photo-3.svg" alt=""></li><li><img src="/img/photo-4.svg" alt=""></li>
      </ul>
      <button class="pl-slidenav-previous pl-slidenav-small" type="button" aria-label="Previous" data-pl-slideshow-item="previous"></button>
      <button class="pl-slidenav-next pl-slidenav-small" type="button" aria-label="Next" data-pl-slideshow-item="next"></button>
    </div>
  </div>
  <div>
    <p class="pl-filter-label pl-margin-small-bottom">pull</p>
    <div class="pl-slideshow pl-slideshow-arrows-hover" data-pl-slideshow="animation: pull; ratio: 3:2" aria-label="Animation: pull">
      <ul class="pl-slideshow-items">
        <li><img src="/img/photo-5.svg" alt=""></li><li><img src="/img/photo-6.svg" alt=""></li><li><img src="/img/photo-7.svg" alt=""></li>
      </ul>
      <button class="pl-slidenav-previous pl-slidenav-small" type="button" aria-label="Previous" data-pl-slideshow-item="previous"></button>
      <button class="pl-slidenav-next pl-slidenav-small" type="button" aria-label="Next" data-pl-slideshow-item="next"></button>
    </div>
  </div>
  <div>
    <p class="pl-filter-label pl-margin-small-bottom">zoom</p>
    <div class="pl-slideshow pl-slideshow-arrows-hover" data-pl-slideshow="animation: zoom; ratio: 3:2" aria-label="Animation: zoom">
      <ul class="pl-slideshow-items">
        <li><img src="/img/photo-8.svg" alt=""></li><li><img src="/img/photo-1.svg" alt=""></li><li><img src="/img/photo-2.svg" alt=""></li>
      </ul>
      <button class="pl-slidenav-previous pl-slidenav-small" type="button" aria-label="Previous" data-pl-slideshow-item="previous"></button>
      <button class="pl-slidenav-next pl-slidenav-small" type="button" aria-label="Next" data-pl-slideshow-item="next"></button>
    </div>
  </div>
</div>
```

## Aspect ratio and height

`ratio` sets the aspect ratio (`16:9` by default), and `min-height` and `max-height` limit the height. A number means pixels, but any CSS unit works too. `ratio: false` leaves just the minimum height.

Before JavaScript starts, the slideshow is 16:9. With other proportions, set them in CSS too so the page does not jump while loading: `style="--pl-slideshow-ratio: 3 / 1"` on the `.pl-slideshow` element (`--pl-slideshow-min-height` works the same way).

```html example
<div class="pl-slideshow" data-pl-slideshow="ratio: 21:9; min-height: 220; max-height: 420">
  <ul class="pl-slideshow-items">
    <li><img src="/img/photo-5.svg" alt="Mist over the marshes"></li>
    <li><img src="/img/photo-3.svg" alt="The tip of Sandy Spit"></li>
    <li><img src="/img/photo-1.svg" alt="Dawn over Alpine Meadow"></li>
  </ul>
  <button class="pl-slidenav-previous" type="button" aria-label="Previous" data-pl-slideshow-item="previous"></button>
  <button class="pl-slidenav-next" type="button" aria-label="Next" data-pl-slideshow-item="next"></button>
</div>
```

## Autoplay and progress bar

With `autoplay: true`, slides change every `autoplay-interval` ms, and a progress bar with one segment per slide appears at the top. Hover with the mouse: the countdown and the bar freeze in place and pick up again when you move away. Turn the bar off with `progress: false`; the `.pl-slideshow-progress-bottom` class on your own `.pl-slideshow-progress` element moves it to the bottom.

```html example
<div class="pl-slideshow" data-pl-slideshow="autoplay: true; autoplay-interval: 4000; animation: push" aria-label="Featured trails">
  <ul class="pl-slideshow-items">
    <li>
      <img src="/img/photo-2.svg" alt="">
      <div class="pl-slideshow-caption">
        <span class="pl-slideshow-eyebrow">Lake country</span>
        <h3>The coves of Crystal Lake</h3>
        <p>By kayak, you'll reach places no road goes.</p>
        <a class="pl-button pl-button-primary pl-button-small" href="#">See the trail</a>
      </div>
    </li>
    <li>
      <img src="/img/photo-4.svg" alt="">
      <div class="pl-slideshow-caption">
        <span class="pl-slideshow-eyebrow">Table Mountains</span>
        <h3>The Table Rock maze</h3>
        <p>Rock corridors and terraces overlooking the valley.</p>
        <a class="pl-button pl-button-primary pl-button-small" href="#">See the trail</a>
      </div>
    </li>
    <li>
      <img src="/img/photo-1.svg" alt="">
      <div class="pl-slideshow-caption">
        <span class="pl-slideshow-eyebrow">High peaks</span>
        <h3>Dawn over Alpine Meadow</h3>
        <p>Head out from the hut before the trail gets crowded.</p>
        <a class="pl-button pl-button-primary pl-button-small" href="#">See the trail</a>
      </div>
    </li>
    <li>
      <img src="/img/photo-5.svg" alt="">
      <div class="pl-slideshow-caption">
        <span class="pl-slideshow-eyebrow">Wetlands</span>
        <h3>Mist over the marshes</h3>
        <p>Boardwalks across the bogs are best enjoyed at five in the morning.</p>
        <a class="pl-button pl-button-primary pl-button-small" href="#">See the trail</a>
      </div>
    </li>
  </ul>
  <button class="pl-slidenav-previous" type="button" aria-label="Previous" data-pl-slideshow-item="previous"></button>
  <button class="pl-slidenav-next" type="button" aria-label="Next" data-pl-slideshow-item="next"></button>
  <button class="docs-autoplay pl-button pl-button-small pl-position-bottom-right pl-position-small pl-position-z-index" type="button" data-pl-slideshow-item="toggle" aria-label="Autoplay"><span data-pl-icon="pause" aria-hidden="true"></span><span data-pl-icon="play" aria-hidden="true"></span></button>
</div>
```

Autoplay also pauses on keyboard focus, while dragging, off screen, and in a background tab, and with `prefers-reduced-motion` it doesn't start at all. A button with `data-pl-slideshow-item="toggle"` lets the user turn it off for good.

## Ken Burns

`kenburns: true` slowly zooms and pans the active slide's photo. It looks best with the `fade` transition.

```html example
<div class="pl-slideshow" data-pl-slideshow="kenburns: true; animation: fade; autoplay: true; autoplay-interval: 5000; progress: false">
  <ul class="pl-slideshow-items">
    <li>
      <img src="/img/photo-3.svg" alt="">
      <div class="pl-slideshow-caption pl-slideshow-caption-center">
        <span class="pl-slideshow-eyebrow">The coast</span>
        <h3>The tip of Sandy Spit</h3>
        <p>22 miles of sand between the bay and the open sea.</p>
      </div>
    </li>
    <li>
      <img src="/img/photo-5.svg" alt="">
      <div class="pl-slideshow-caption pl-slideshow-caption-center">
        <span class="pl-slideshow-eyebrow">Wetlands</span>
        <h3>Mist over the marshes</h3>
        <p>Boardwalks across the bogs are best enjoyed at five in the morning.</p>
      </div>
    </li>
    <li>
      <img src="/img/photo-2.svg" alt="">
      <div class="pl-slideshow-caption pl-slideshow-caption-center">
        <span class="pl-slideshow-eyebrow">Lake country</span>
        <h3>The coves of Crystal Lake</h3>
        <p>By kayak, you'll reach places no road goes.</p>
      </div>
    </li>
  </ul>
  <ul class="pl-slideshow-nav pl-slideshow-nav-inside pl-dotnav pl-dotnav-light"></ul>
  <button class="docs-autoplay pl-button pl-button-small pl-position-bottom-right pl-position-small pl-position-z-index" type="button" data-pl-slideshow-item="toggle" aria-label="Autoplay"><span data-pl-icon="pause" aria-hidden="true"></span><span data-pl-icon="play" aria-hidden="true"></span></button>
</div>
```

## Captions

By default, the caption sits at the bottom on a gradient. Modifiers: `.pl-slideshow-caption-top`, `.pl-slideshow-caption-center` (example above), and `.pl-slideshow-caption-card`, a frosted-glass card in the corner.

```html example
<div class="pl-slideshow pl-slideshow-arrows-hover" data-pl-slideshow="animation: scale">
  <ul class="pl-slideshow-items">
    <li>
      <img src="/img/photo-4.svg" alt="">
      <div class="pl-slideshow-caption pl-slideshow-caption-card">
        <span class="pl-slideshow-eyebrow">Table Mountains</span>
        <h3>The Table Rock maze</h3>
        <p>Rock corridors and terraces overlooking the valley.</p>
      </div>
    </li>
    <li>
      <img src="/img/photo-1.svg" alt="">
      <div class="pl-slideshow-caption pl-slideshow-caption-card">
        <span class="pl-slideshow-eyebrow">High peaks</span>
        <h3>Dawn over Alpine Meadow</h3>
        <p>Head out from the hut before the trail gets crowded.</p>
      </div>
    </li>
    <li>
      <img src="/img/photo-3.svg" alt="">
      <div class="pl-slideshow-caption pl-slideshow-caption-card">
        <span class="pl-slideshow-eyebrow">The coast</span>
        <h3>The tip of Sandy Spit</h3>
        <p>22 miles of sand between the bay and the open sea.</p>
      </div>
    </li>
  </ul>
  <button class="pl-slidenav-previous" type="button" aria-label="Previous" data-pl-slideshow-item="previous"></button>
  <button class="pl-slidenav-next" type="button" aria-label="Next" data-pl-slideshow-item="next"></button>
</div>
```

## Navigation

### Dots on the slide

The `.pl-slideshow-nav-inside` class puts the navigation on the bottom edge of the slide; `.pl-dotnav-light` makes the dots light.

```html example
<div class="pl-slideshow" data-pl-slideshow="animation: pull; ratio: 2:1">
  <ul class="pl-slideshow-items">
    <li><img src="/img/photo-1.svg" alt="Dawn over Alpine Meadow"></li>
    <li><img src="/img/photo-2.svg" alt="The coves of Crystal Lake"></li>
    <li><img src="/img/photo-3.svg" alt="The tip of Sandy Spit"></li>
    <li><img src="/img/photo-4.svg" alt="The Table Rock maze"></li>
    <li><img src="/img/photo-5.svg" alt="Mist over the marshes"></li>
  </ul>
  <button class="pl-slidenav-previous" type="button" aria-label="Previous" data-pl-slideshow-item="previous"></button>
  <button class="pl-slidenav-next" type="button" aria-label="Next" data-pl-slideshow-item="next"></button>
  <ul class="pl-slideshow-nav pl-slideshow-nav-inside pl-dotnav pl-dotnav-light"></ul>
</div>
```

### Thumbnails

Navigation with its own content isn't overwritten. Its items are matched to the slides in order (or explicitly with `data-pl-slideshow-item="2"`).

```html example
<div class="pl-slideshow" data-pl-slideshow="animation: fade; ratio: 2:1">
  <ul class="pl-slideshow-items">
    <li><img src="/img/photo-1.svg" alt="Dawn over Alpine Meadow"></li>
    <li><img src="/img/photo-2.svg" alt="The coves of Crystal Lake"></li>
    <li><img src="/img/photo-3.svg" alt="The tip of Sandy Spit"></li>
    <li><img src="/img/photo-4.svg" alt="The Table Rock maze"></li>
    <li><img src="/img/photo-5.svg" alt="Mist over the marshes"></li>
  </ul>
  <ul class="pl-slideshow-nav pl-thumbnav">
    <li><a href="#" aria-label="Dawn over Alpine Meadow"><img src="/img/photo-1.svg" alt=""></a></li><li><a href="#" aria-label="The coves of Crystal Lake"><img src="/img/photo-2.svg" alt=""></a></li><li><a href="#" aria-label="The tip of Sandy Spit"><img src="/img/photo-3.svg" alt=""></a></li><li><a href="#" aria-label="The Table Rock maze"><img src="/img/photo-4.svg" alt=""></a></li><li><a href="#" aria-label="Mist over the marshes"><img src="/img/photo-5.svg" alt=""></a></li>
  </ul>
</div>
```

### Control bar

`.pl-slideshow-arrows` lines up the dots and arrows in a single row below the slides.

```html example
<div class="pl-slideshow" data-pl-slideshow="finite: true; ratio: 2:1">
  <ul class="pl-slideshow-items">
    <li><img src="/img/photo-5.svg" alt="Mist over the marshes"></li>
    <li><img src="/img/photo-4.svg" alt="The Table Rock maze"></li>
    <li><img src="/img/photo-3.svg" alt="The tip of Sandy Spit"></li>
  </ul>
  <div class="pl-slideshow-arrows">
    <ul class="pl-slideshow-nav pl-dotnav"></ul>
    <button class="pl-slidenav-previous pl-slidenav-small" type="button" aria-label="Previous" data-pl-slideshow-item="previous"></button>
    <button class="pl-slidenav-next pl-slidenav-small" type="button" aria-label="Next" data-pl-slideshow-item="next"></button>
  </div>
</div>
```

With `finite: true`, the slideshow doesn't loop: the arrows are disabled at the ends, and dragging the last slide meets springy resistance.

## Controlling from JavaScript

```html example
<div class="pl-slideshow" id="demo-slideshow-api" data-pl-slideshow="animation: zoom; ratio: 2:1">
  <ul class="pl-slideshow-items">
    <li><img src="/img/photo-1.svg" alt="Dawn over Alpine Meadow"></li>
    <li><img src="/img/photo-2.svg" alt="The coves of Crystal Lake"></li>
    <li><img src="/img/photo-3.svg" alt="The tip of Sandy Spit"></li>
    <li><img src="/img/photo-4.svg" alt="The Table Rock maze"></li>
  </ul>
</div>
<div class="pl-flex pl-flex-middle pl-margin-top" style="gap: 0.5rem; flex-wrap: wrap">
  <button class="pl-button pl-button-small" type="button" id="demo-slideshow-prev">Previous</button>
  <button class="pl-button pl-button-small" type="button" id="demo-slideshow-next">Next</button>
  <button class="pl-button pl-button-small" type="button" id="demo-slideshow-play">Start autoplay</button>
  <span class="pl-text-muted" id="demo-slideshow-status">Slide 1 of 4</span>
</div>
```

```js example-js
const show = Plossy.slideshow('#demo-slideshow-api');
const status = document.querySelector('#demo-slideshow-status');
const play = document.querySelector('#demo-slideshow-play');

document.querySelector('#demo-slideshow-prev').addEventListener('click', () => show.show('previous'));
document.querySelector('#demo-slideshow-next').addEventListener('click', () => show.show('next'));
play.addEventListener('click', () => {
  show.autoplayOn ? show.stopAutoplay() : show.startAutoplay();
  play.textContent = show.autoplayOn ? 'Stop autoplay' : 'Start autoplay';
});

show.el.addEventListener('pl:itemshow', (event) => {
  status.textContent = `Slide ${event.detail.index + 1} of ${show.slides.length}`;
});
```

## Accessibility

- Container: `role="region"`, `aria-roledescription="carousel"`; give it a name with `aria-label`.
- Slides: `aria-roledescription="slide"` and a label like "2 of 5"; the list has `aria-live="polite"` (`off` during autoplay).
- Keyboard: <kbd>←</kbd> / <kbd>→</kbd> change slides, <kbd>Home</kbd> / <kbd>End</kbd> jump to the first and last.
- A vertical swipe scrolls the page; a horizontal one changes the slide.
- A video in a slide is paused when you leave the slide; a video with the `autoplay` attribute starts when you arrive.

## API

### Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `animation` | string | `slide` | `slide`, `fade`, `scale`, `push`, `pull`, `zoom`. |
| `autoplay` | boolean | `false` | Changes slides automatically. |
| `autoplay-interval` | number | `6000` | How long each slide is shown (ms). |
| `pause-on-hover` | boolean | `true` | Pauses autoplay on mouse hover. |
| `progress` | boolean | `true` | Progress bar when `autoplay` is on. |
| `ratio` | string \| false | `16:9` | Slideshow aspect ratio. |
| `min-height` | number \| string | — | Minimum height. |
| `max-height` | number \| string | — | Maximum height. |
| `finite` | boolean | `false` | Turns off looping. |
| `draggable` | boolean | `true` | Change slides by dragging. |
| `kenburns` | boolean | `false` | Slow photo zoom. |
| `index` | number | `0` | Slide active on start. |
| `velocity` | number | `1` | Transition speed multiplier. |

### Methods

| Method | Description |
| --- | --- |
| `show(index \| 'next' \| 'previous')` | Goes to a slide. |
| `startAutoplay()` | Starts autoplay. |
| `stopAutoplay()` | Stops autoplay. |
| `update()` | Refreshes the navigation after the number of slides changes (also called automatically). |

### Events

| Event | Description |
| --- | --- |
| `pl:beforeitemshow` | Before the slide changes; can be canceled with `preventDefault()`. |
| `pl:itemshow` | The slide starts to appear (`detail.index`, `detail.item`, `detail.previous`). |
| `pl:itemshown` | Transition finished. |
| `pl:itemhide` | The previous slide starts to disappear. |

### Classes

| Class | Description |
| --- | --- |
| `.pl-slideshow` | Component container. |
| `.pl-slideshow-items` | List of slides. |
| `.pl-slideshow-media` | Any element that fills the slide (like an image). |
| `.pl-slideshow-caption` | Caption; `-top`, `-center`, `-card` variants. |
| `.pl-slideshow-eyebrow` | Small label above the caption title. |
| `.pl-slideshow-nav` | Navigation (dots or thumbnails). |
| `.pl-slideshow-nav-inside` | Navigation on the slide. |
| `.pl-slideshow-arrows` | Control bar below the slides. |
| `.pl-slideshow-arrows-hover` | Arrows visible on hover. |
| `.pl-slideshow-progress` | Progress bar; `-bottom` moves it to the bottom. |
| `.pl-slideshow-kenburns` | Turns on the Ken Burns effect (added by the option). |
| `.pl-slideshow-square` | No rounded corners. |
| `.pl-active` | Active slide / navigation item. |
