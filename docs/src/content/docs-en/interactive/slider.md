---
title: Slider
description: A carousel that shows several items at once, with physical dragging, momentum, springy snapping, and an infinite loop.
---

## Basic usage

Add `data-pl-slider` to a `.pl-slider` container. Inside, put a `.pl-slider-container` (it clips the track) and a `.pl-slider-items` list. The `.pl-slider-cols-*` classes set how many items are visible. Drag the track with a mouse or finger: when you let go, it keeps gliding with the speed you gave it and springs to the nearest item.

```html example
<div class="pl-slider" data-pl-slider aria-label="Featured places">
  <div class="pl-slider-container">
    <ul class="pl-slider-items pl-slider-cols-1 pl-slider-cols-2@s pl-slider-cols-3@m">
      <li>
        <div class="pl-card pl-card-hover">
          <div class="pl-card-media"><img src="/img/photo-1.svg" alt="" width="1200" height="800"></div>
          <div class="pl-card-body">
            <p class="pl-card-meta">High peaks · 4,900 ft</p>
            <h3 class="pl-card-title">Alpine Meadow</h3>
          </div>
        </div>
      </li>
      <li>
        <div class="pl-card pl-card-hover">
          <div class="pl-card-media"><img src="/img/photo-2.svg" alt="" width="1200" height="800"></div>
          <div class="pl-card-body">
            <p class="pl-card-meta">Lake country</p>
            <h3 class="pl-card-title">Crystal Lake</h3>
          </div>
        </div>
      </li>
      <li>
        <div class="pl-card pl-card-hover">
          <div class="pl-card-media"><img src="/img/photo-3.svg" alt="" width="1200" height="800"></div>
          <div class="pl-card-body">
            <p class="pl-card-meta">The coast</p>
            <h3 class="pl-card-title">Sandy Spit</h3>
          </div>
        </div>
      </li>
      <li>
        <div class="pl-card pl-card-hover">
          <div class="pl-card-media"><img src="/img/photo-4.svg" alt="" width="1200" height="800"></div>
          <div class="pl-card-body">
            <p class="pl-card-meta">Table Mountains</p>
            <h3 class="pl-card-title">Table Rock</h3>
          </div>
        </div>
      </li>
      <li>
        <div class="pl-card pl-card-hover">
          <div class="pl-card-media"><img src="/img/photo-5.svg" alt="" width="1200" height="800"></div>
          <div class="pl-card-body">
            <p class="pl-card-meta">Wetlands</p>
            <h3 class="pl-card-title">Marsh Trail</h3>
          </div>
        </div>
      </li>
      <li>
        <div class="pl-card pl-card-hover">
          <div class="pl-card-media"><img src="/img/photo-6.svg" alt="" width="1200" height="800"></div>
          <div class="pl-card-body">
            <p class="pl-card-meta">Western peaks</p>
            <h3 class="pl-card-title">Pine Valley</h3>
          </div>
        </div>
      </li>
      <li>
        <div class="pl-card pl-card-hover">
          <div class="pl-card-media"><img src="/img/photo-7.svg" alt="" width="1200" height="800"></div>
          <div class="pl-card-body">
            <p class="pl-card-meta">Northern lakes</p>
            <h3 class="pl-card-title">Blue Lake</h3>
          </div>
        </div>
      </li>
      <li>
        <div class="pl-card pl-card-hover">
          <div class="pl-card-media"><img src="/img/photo-8.svg" alt="" width="1200" height="800"></div>
          <div class="pl-card-body">
            <p class="pl-card-meta">Limestone uplands</p>
            <h3 class="pl-card-title">Oak Gorge</h3>
          </div>
        </div>
      </li>
    </ul>
  </div>
  <button class="pl-slidenav-previous" type="button" aria-label="Previous" data-pl-slider-item="previous"></button>
  <button class="pl-slidenav-next" type="button" aria-label="Next" data-pl-slider-item="next"></button>
  <ul class="pl-slider-nav pl-dotnav"></ul>
</div>
```

An empty `.pl-slider-nav` list fills itself with dots. Fully visible items get the `.pl-active` class, and items out of view get the `inert` attribute, so they don't capture focus.

## Item width

### Number of columns

The `.pl-slider-cols-1` … `.pl-slider-cols-6` classes (also with `@s`, `@m`, `@l`, `@xl` suffixes) set the `--pl-slider-items` variable and a default gap. You can also set the variable yourself; fractions show a "peek" of the next item.

```html example
<div class="pl-slider" data-pl-slider>
  <div class="pl-slider-container">
    <ul class="pl-slider-items" style="--pl-slider-items: 2.5; --pl-slider-gap: 1rem">
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-1.svg" alt="Alpine Meadow" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-2.svg" alt="Crystal Lake" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-3.svg" alt="Sandy Spit" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-4.svg" alt="Table Rock" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-5.svg" alt="Marsh Trail" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-6.svg" alt="Pine Valley" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-7.svg" alt="Blue Lake" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-8.svg" alt="Oak Gorge" width="1200" height="800"></li>
    </ul>
  </div>
</div>
```

### Grid classes

The track works with the `.pl-grid` and `.pl-child-width-*` classes; gutters and widths then come from the grid.

```html example
<div class="pl-slider" data-pl-slider>
  <div class="pl-slider-container">
    <ul class="pl-slider-items pl-grid pl-grid-small pl-child-width-1-2 pl-child-width-1-4@m">
      <li><img src="/img/photo-1.svg" alt="Alpine Meadow" width="1200" height="800"></li>
      <li><img src="/img/photo-2.svg" alt="Crystal Lake" width="1200" height="800"></li>
      <li><img src="/img/photo-3.svg" alt="Sandy Spit" width="1200" height="800"></li>
      <li><img src="/img/photo-4.svg" alt="Table Rock" width="1200" height="800"></li>
      <li><img src="/img/photo-5.svg" alt="Marsh Trail" width="1200" height="800"></li>
      <li><img src="/img/photo-6.svg" alt="Pine Valley" width="1200" height="800"></li>
      <li><img src="/img/photo-7.svg" alt="Blue Lake" width="1200" height="800"></li>
      <li><img src="/img/photo-8.svg" alt="Oak Gorge" width="1200" height="800"></li>
    </ul>
  </div>
  <button class="pl-slidenav-previous" type="button" aria-label="Previous" data-pl-slider-item="previous"></button>
  <button class="pl-slidenav-next" type="button" aria-label="Next" data-pl-slider-item="next"></button>
</div>
```

### Any widths

Items can have their own, different widths. The slider measures each one separately.

```html example
<div class="pl-slider" data-pl-slider>
  <div class="pl-slider-container">
    <ul class="pl-slider-items pl-slider-gap-small">
      <li style="width: 18rem"><img src="/img/photo-1.svg" alt="" style="height: 12rem; width: 100%; object-fit: cover; border-radius: var(--pl-radius-md)"></li>
      <li style="width: 11rem"><img src="/img/photo-2.svg" alt="" style="height: 12rem; width: 100%; object-fit: cover; border-radius: var(--pl-radius-md)"></li>
      <li style="width: 24rem"><img src="/img/photo-3.svg" alt="" style="height: 12rem; width: 100%; object-fit: cover; border-radius: var(--pl-radius-md)"></li>
      <li style="width: 14rem"><img src="/img/photo-4.svg" alt="" style="height: 12rem; width: 100%; object-fit: cover; border-radius: var(--pl-radius-md)"></li>
      <li style="width: 20rem"><img src="/img/photo-5.svg" alt="" style="height: 12rem; width: 100%; object-fit: cover; border-radius: var(--pl-radius-md)"></li>
      <li style="width: 12rem"><img src="/img/photo-6.svg" alt="" style="height: 12rem; width: 100%; object-fit: cover; border-radius: var(--pl-radius-md)"></li>
      <li style="width: 22rem"><img src="/img/photo-7.svg" alt="" style="height: 12rem; width: 100%; object-fit: cover; border-radius: var(--pl-radius-md)"></li>
    </ul>
  </div>
  <ul class="pl-slider-nav pl-dotnav"></ul>
</div>
```

## Gaps

The gap between items is the `--pl-slider-gap` variable. Ready-made classes for the list: `.pl-slider-gap-small`, `.pl-slider-gap-large`, and `.pl-slider-gap-collapse`.

```html example
<div class="pl-slider" data-pl-slider>
  <div class="pl-slider-container" style="border-radius: var(--pl-radius-lg)">
    <ul class="pl-slider-items pl-slider-cols-2 pl-slider-cols-4@m pl-slider-gap-collapse">
      <li><img src="/img/photo-1.svg" alt="Alpine Meadow" width="1200" height="800"></li>
      <li><img src="/img/photo-2.svg" alt="Crystal Lake" width="1200" height="800"></li>
      <li><img src="/img/photo-3.svg" alt="Sandy Spit" width="1200" height="800"></li>
      <li><img src="/img/photo-4.svg" alt="Table Rock" width="1200" height="800"></li>
      <li><img src="/img/photo-5.svg" alt="Marsh Trail" width="1200" height="800"></li>
      <li><img src="/img/photo-6.svg" alt="Pine Valley" width="1200" height="800"></li>
      <li><img src="/img/photo-7.svg" alt="Blue Lake" width="1200" height="800"></li>
      <li><img src="/img/photo-8.svg" alt="Oak Gorge" width="1200" height="800"></li>
    </ul>
  </div>
  <button class="pl-slidenav-previous" type="button" aria-label="Previous" data-pl-slider-item="previous"></button>
  <button class="pl-slidenav-next" type="button" aria-label="Next" data-pl-slider-item="next"></button>
</div>
```

## Centering

The `center: true` option puts the active item in the middle. Combined with the `.pl-slider-focus` class, items away from the center are dimmed and scaled down.

```html example
<div class="pl-slider pl-slider-focus" data-pl-slider="center: true">
  <div class="pl-slider-container">
    <ul class="pl-slider-items pl-slider-gap-small" style="--pl-slider-items: 1.6">
      <li style="border-radius: var(--pl-radius-lg); overflow: hidden"><img src="/img/photo-1.svg" alt="Alpine Meadow" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-lg); overflow: hidden"><img src="/img/photo-2.svg" alt="Crystal Lake" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-lg); overflow: hidden"><img src="/img/photo-3.svg" alt="Sandy Spit" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-lg); overflow: hidden"><img src="/img/photo-4.svg" alt="Table Rock" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-lg); overflow: hidden"><img src="/img/photo-5.svg" alt="Marsh Trail" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-lg); overflow: hidden"><img src="/img/photo-6.svg" alt="Pine Valley" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-lg); overflow: hidden"><img src="/img/photo-7.svg" alt="Blue Lake" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-lg); overflow: hidden"><img src="/img/photo-8.svg" alt="Oak Gorge" width="1200" height="800"></li>
    </ul>
  </div>
  <button class="pl-slidenav-previous" type="button" aria-label="Previous" data-pl-slider-item="previous"></button>
  <button class="pl-slidenav-next" type="button" aria-label="Next" data-pl-slider-item="next"></button>
  <ul class="pl-slider-nav pl-dotnav"></ul>
</div>
```

## Finite track

By default, the slider loops. The `finite: true` option stops it at the ends: the arrows get disabled, and dragging past the edge meets growing resistance and springs back.

```html example
<div class="pl-slider" data-pl-slider="finite: true">
  <div class="pl-slider-container">
    <ul class="pl-slider-items pl-slider-cols-2 pl-slider-cols-3@m">
      <li>
        <div class="pl-card">
          <div class="pl-card-media"><img src="/img/photo-1.svg" alt="" width="1200" height="800"></div>
          <div class="pl-card-body">
            <p class="pl-card-meta">High peaks · 4,900 ft</p>
            <h3 class="pl-card-title">Alpine Meadow</h3>
          </div>
        </div>
      </li>
      <li>
        <div class="pl-card">
          <div class="pl-card-media"><img src="/img/photo-2.svg" alt="" width="1200" height="800"></div>
          <div class="pl-card-body">
            <p class="pl-card-meta">Lake country</p>
            <h3 class="pl-card-title">Crystal Lake</h3>
          </div>
        </div>
      </li>
      <li>
        <div class="pl-card">
          <div class="pl-card-media"><img src="/img/photo-3.svg" alt="" width="1200" height="800"></div>
          <div class="pl-card-body">
            <p class="pl-card-meta">The coast</p>
            <h3 class="pl-card-title">Sandy Spit</h3>
          </div>
        </div>
      </li>
      <li>
        <div class="pl-card">
          <div class="pl-card-media"><img src="/img/photo-4.svg" alt="" width="1200" height="800"></div>
          <div class="pl-card-body">
            <p class="pl-card-meta">Table Mountains</p>
            <h3 class="pl-card-title">Table Rock</h3>
          </div>
        </div>
      </li>
      <li>
        <div class="pl-card">
          <div class="pl-card-media"><img src="/img/photo-5.svg" alt="" width="1200" height="800"></div>
          <div class="pl-card-body">
            <p class="pl-card-meta">Wetlands</p>
            <h3 class="pl-card-title">Marsh Trail</h3>
          </div>
        </div>
      </li>
    </ul>
  </div>
  <button class="pl-slidenav-previous" type="button" aria-label="Previous" data-pl-slider-item="previous"></button>
  <button class="pl-slidenav-next" type="button" aria-label="Next" data-pl-slider-item="next"></button>
  <ul class="pl-slider-nav pl-dotnav"></ul>
</div>
```

## Sets

With `sets: true`, the arrows and dots move by a whole set of visible items instead of one.

```html example
<div class="pl-slider" data-pl-slider="sets: true">
  <div class="pl-slider-container">
    <ul class="pl-slider-items pl-slider-cols-2 pl-slider-cols-4@m pl-slider-gap-small">
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-1.svg" alt="Alpine Meadow" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-2.svg" alt="Crystal Lake" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-3.svg" alt="Sandy Spit" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-4.svg" alt="Table Rock" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-5.svg" alt="Marsh Trail" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-6.svg" alt="Pine Valley" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-7.svg" alt="Blue Lake" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-8.svg" alt="Oak Gorge" width="1200" height="800"></li>
    </ul>
  </div>
  <button class="pl-slidenav-previous" type="button" aria-label="Previous" data-pl-slider-item="previous"></button>
  <button class="pl-slidenav-next" type="button" aria-label="Next" data-pl-slider-item="next"></button>
  <ul class="pl-slider-nav pl-dotnav"></ul>
</div>
```

## Autoplay

`autoplay: true` advances the track every `autoplay-interval` milliseconds. Playback pauses on mouse hover, on keyboard focus, while dragging, when the slider is off screen, or when the browser tab is in the background. With `prefers-reduced-motion`, it doesn't start at all. A `data-pl-slider-item="toggle"` control turns playback on and off.

```html example
<div class="pl-slider" data-pl-slider="autoplay: true; autoplay-interval: 2500; sets: true">
  <div class="pl-slider-container">
    <ul class="pl-slider-items pl-slider-cols-2 pl-slider-cols-3@m">
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-1.svg" alt="Alpine Meadow" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-2.svg" alt="Crystal Lake" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-3.svg" alt="Sandy Spit" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-4.svg" alt="Table Rock" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-5.svg" alt="Marsh Trail" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-6.svg" alt="Pine Valley" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-7.svg" alt="Blue Lake" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-8.svg" alt="Oak Gorge" width="1200" height="800"></li>
    </ul>
  </div>
  <div class="pl-slider-arrows">
    <ul class="pl-slider-nav pl-dotnav"></ul>
    <button class="pl-button pl-button-small" type="button" data-pl-slider-item="toggle">Autoplay</button>
    <button class="pl-slidenav-previous pl-slidenav-small" type="button" aria-label="Previous" data-pl-slider-item="previous"></button>
    <button class="pl-slidenav-next pl-slidenav-small" type="button" aria-label="Next" data-pl-slider-item="next"></button>
  </div>
</div>
```

## Arrows and navigation

Buttons with `data-pl-slider-item="previous|next"` placed directly in `.pl-slider` land on the sides of the track. The `.pl-slider-arrows-hover` class shows them only on hover or focus, and `.pl-slider-arrows-outside` moves them past the edge. The `.pl-slider-arrows` bar (example above) lines up the dots and arrows in a single row below the track.

```html example
<div class="pl-slider pl-slider-arrows-hover" data-pl-slider>
  <div class="pl-slider-container pl-slider-fade">
    <ul class="pl-slider-items pl-slider-cols-2 pl-slider-cols-3@m pl-slider-gap-small">
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-1.svg" alt="Alpine Meadow" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-2.svg" alt="Crystal Lake" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-3.svg" alt="Sandy Spit" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-4.svg" alt="Table Rock" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-5.svg" alt="Marsh Trail" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-6.svg" alt="Pine Valley" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-7.svg" alt="Blue Lake" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-8.svg" alt="Oak Gorge" width="1200" height="800"></li>
    </ul>
  </div>
  <button class="pl-slidenav-previous" type="button" aria-label="Previous" data-pl-slider-item="previous"></button>
  <button class="pl-slidenav-next" type="button" aria-label="Next" data-pl-slider-item="next"></button>
</div>
```

The `.pl-slider-fade` class on the container fades out the edges of the track (width: `--pl-slider-fade`).

## Cards with shadows

The container clips its content, so card shadows and hover lift would get cut off. The `.pl-slider-container-offset` class adds some breathing room around the track.

```html example
<div class="pl-slider" data-pl-slider="finite: true">
  <div class="pl-slider-container pl-slider-container-offset">
    <ul class="pl-slider-items pl-slider-cols-1 pl-slider-cols-2@s pl-slider-cols-3@m">
      <li>
        <div class="pl-card pl-card-hover">
          <div class="pl-card-media"><img src="/img/photo-5.svg" alt="" width="1200" height="800"></div>
          <div class="pl-card-body">
            <p class="pl-card-meta">Wetlands</p>
            <h3 class="pl-card-title">Marsh Trail</h3>
          </div>
        </div>
      </li>
      <li>
        <div class="pl-card pl-card-hover">
          <div class="pl-card-media"><img src="/img/photo-6.svg" alt="" width="1200" height="800"></div>
          <div class="pl-card-body">
            <p class="pl-card-meta">Western peaks</p>
            <h3 class="pl-card-title">Pine Valley</h3>
          </div>
        </div>
      </li>
      <li>
        <div class="pl-card pl-card-hover">
          <div class="pl-card-media"><img src="/img/photo-7.svg" alt="" width="1200" height="800"></div>
          <div class="pl-card-body">
            <p class="pl-card-meta">Northern lakes</p>
            <h3 class="pl-card-title">Blue Lake</h3>
          </div>
        </div>
      </li>
      <li>
        <div class="pl-card pl-card-hover">
          <div class="pl-card-media"><img src="/img/photo-8.svg" alt="" width="1200" height="800"></div>
          <div class="pl-card-body">
            <p class="pl-card-meta">Limestone uplands</p>
            <h3 class="pl-card-title">Oak Gorge</h3>
          </div>
        </div>
      </li>
      <li>
        <div class="pl-card pl-card-hover">
          <div class="pl-card-media"><img src="/img/photo-1.svg" alt="" width="1200" height="800"></div>
          <div class="pl-card-body">
            <p class="pl-card-meta">High peaks · 4,900 ft</p>
            <h3 class="pl-card-title">Alpine Meadow</h3>
          </div>
        </div>
      </li>
    </ul>
  </div>
  <ul class="pl-slider-nav pl-dotnav"></ul>
</div>
```

## Controlling from JavaScript

Get the instance with `Plossy.slider(element)`. The `pl:itemshow` / `pl:itemshown` events tell you when the active item changes.

```html example
<div class="pl-slider" id="demo-slider-api" data-pl-slider>
  <div class="pl-slider-container">
    <ul class="pl-slider-items pl-slider-cols-2 pl-slider-cols-4@m pl-slider-gap-small">
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-1.svg" alt="Alpine Meadow" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-2.svg" alt="Crystal Lake" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-3.svg" alt="Sandy Spit" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-4.svg" alt="Table Rock" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-5.svg" alt="Marsh Trail" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-6.svg" alt="Pine Valley" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-7.svg" alt="Blue Lake" width="1200" height="800"></li>
      <li style="border-radius: var(--pl-radius-md); overflow: hidden"><img src="/img/photo-8.svg" alt="Oak Gorge" width="1200" height="800"></li>
    </ul>
  </div>
</div>
<div class="pl-flex pl-flex-middle pl-margin-top" style="gap: 0.5rem; flex-wrap: wrap">
  <button class="pl-button pl-button-small" type="button" id="demo-slider-prev">Previous</button>
  <button class="pl-button pl-button-small" type="button" id="demo-slider-next">Next</button>
  <button class="pl-button pl-button-small" type="button" id="demo-slider-fifth">Show fifth</button>
  <span class="pl-text-muted" id="demo-slider-status">Active item: 1</span>
</div>
```

```js example-js
const slider = Plossy.slider('#demo-slider-api');
const status = document.querySelector('#demo-slider-status');

document.querySelector('#demo-slider-prev').addEventListener('click', () => slider.show('previous'));
document.querySelector('#demo-slider-next').addEventListener('click', () => slider.show('next'));
document.querySelector('#demo-slider-fifth').addEventListener('click', () => slider.show(4));

slider.el.addEventListener('pl:itemshow', (event) => {
  status.textContent = `Active item: ${event.detail.index + 1}`;
});
```

## Accessibility

- The container gets `role="region"` and `aria-roledescription="carousel"`; give it a name with `aria-label` or `aria-labelledby`.
- Each item has `aria-roledescription="slide"` and a label like "3 of 8" (texts follow the page language).
- The list has `aria-live="polite"`, switched to `off` during autoplay so the screen reader doesn't keep interrupting.
- <kbd>Space</kbd> activates a focused slider control, including generated pagination dots.
- When focus is inside the slider, <kbd>←</kbd> / <kbd>→</kbd> scroll, and <kbd>Home</kbd> / <kbd>End</kbd> jump to the start and end.
- Vertical swipes always scroll the page (`touch-action: pan-y`); horizontal swipes move the track. A horizontal trackpad gesture moves the track too.
- Mark elements inside a slide that shouldn't start dragging with the `.pl-drag-ignore` class.

## API

### Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `center` | boolean | `false` | Centers the active item. |
| `finite` | boolean | `false` | Turns off the infinite loop. |
| `sets` | boolean | `false` | Moves by a whole set of visible items. |
| `autoplay` | boolean | `false` | Automatic scrolling. |
| `autoplay-interval` | number | `5000` | Time between moves (ms). |
| `pause-on-hover` | boolean | `true` | Pauses autoplay on mouse hover. |
| `draggable` | boolean | `true` | Mouse / finger dragging and the trackpad gesture. |
| `index` | number | `0` | Item active on start. |
| `velocity` | number | `1` | Animation speed multiplier (higher = faster). |

Looping needs more items than fit in view; otherwise the slider switches to finite mode on its own.

### Methods

| Method | Description |
| --- | --- |
| `show(index \| 'next' \| 'previous')` | Scrolls to an item. |
| `startAutoplay()` | Starts autoplay. |
| `stopAutoplay()` | Stops autoplay. |
| `update()` | Recalculates the layout after items are added or removed (also called automatically). |

### Events

| Event | Description |
| --- | --- |
| `pl:beforeitemshow` | Before the item changes; can be canceled with `preventDefault()`. |
| `pl:itemshow` | Scrolling to an item starts (`detail.index`, `detail.item`, `detail.previous`). |
| `pl:itemshown` | The track has settled on the item. |
| `pl:itemhide` | The previous item stops being active. |

### Classes

| Class | Description |
| --- | --- |
| `.pl-slider` | Component container. |
| `.pl-slider-container` | Window that clips the track. |
| `.pl-slider-container-offset` | Extra room for card shadows. |
| `.pl-slider-fade` | Faded window edges. |
| `.pl-slider-items` | Track holding the items. |
| `.pl-slider-cols-{1–6}` | Number of visible items (with `@s` `@m` `@l` `@xl` suffixes). |
| `.pl-slider-gap-small` `-large` `-collapse` | Gap between items. |
| `.pl-slider-nav` | Navigation; fills itself with dots when empty. |
| `.pl-slider-arrows` | Control bar below the track. |
| `.pl-slider-arrows-hover` | Arrows visible on hover. |
| `.pl-slider-arrows-outside` | Arrows moved outside the track. |
| `.pl-slider-focus` | Dims items without the `.pl-active` class. |
| `.pl-active` | Fully visible item / active dot. |
| `.pl-drag-ignore` | Disables dragging on an element. |
