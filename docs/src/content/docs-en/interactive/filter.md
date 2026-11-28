---
title: Filter
description: Animated filtering and sorting for grid items. Matching items glide to their new spots, the rest fade out in place.
---

## Basic usage

Add `data-pl-filter="target: .selector"` to a container that wraps both the controls and the list. A control with `data-pl-filter-control="[CSS selector]"` keeps only the target's matching children; an empty value shows everything. The active control gets the `.pl-active` class.

```html example
<div data-pl-filter="target: .js-filter-basic">
  <ul class="pl-subnav pl-subnav-pill pl-margin-bottom">
    <li class="pl-active" data-pl-filter-control><a href="#">All</a></li>
    <li data-pl-filter-control="[data-type='mountains']"><a href="#">Mountains</a></li>
    <li data-pl-filter-control="[data-type='water']"><a href="#">Water</a></li>
    <li data-pl-filter-control="[data-type='forest']"><a href="#">Forest</a></li>
  </ul>
  <div class="pl-grid pl-grid-small pl-child-width-1-2 pl-child-width-1-3@m js-filter-basic">
    <div data-type="mountains" data-level="easy" data-name="Alpine Meadow" data-km="12">
      <div class="pl-card">
        <div class="pl-card-media"><img src="/img/photo-1.svg" alt="" width="1200" height="800"></div>
        <div class="pl-card-body">
          <p class="pl-card-meta">12 km · easy</p>
          <h3 class="pl-card-title">Alpine Meadow</h3>
        </div>
      </div>
    </div>
    <div data-type="water" data-level="easy" data-name="Crystal Lake" data-km="8">
      <div class="pl-card">
        <div class="pl-card-media"><img src="/img/photo-2.svg" alt="" width="1200" height="800"></div>
        <div class="pl-card-body">
          <p class="pl-card-meta">8 km · easy</p>
          <h3 class="pl-card-title">Crystal Lake</h3>
        </div>
      </div>
    </div>
    <div data-type="water" data-level="moderate" data-name="Sandy Spit" data-km="35">
      <div class="pl-card">
        <div class="pl-card-media"><img src="/img/photo-3.svg" alt="" width="1200" height="800"></div>
        <div class="pl-card-body">
          <p class="pl-card-meta">35 km · moderate</p>
          <h3 class="pl-card-title">Sandy Spit</h3>
        </div>
      </div>
    </div>
    <div data-type="mountains" data-level="moderate" data-name="Table Rock" data-km="6">
      <div class="pl-card">
        <div class="pl-card-media"><img src="/img/photo-4.svg" alt="" width="1200" height="800"></div>
        <div class="pl-card-body">
          <p class="pl-card-meta">6 km · moderate</p>
          <h3 class="pl-card-title">Table Rock</h3>
        </div>
      </div>
    </div>
    <div data-type="forest" data-level="easy" data-name="Marsh Trail" data-km="14">
      <div class="pl-card">
        <div class="pl-card-media"><img src="/img/photo-5.svg" alt="" width="1200" height="800"></div>
        <div class="pl-card-body">
          <p class="pl-card-meta">14 km · easy</p>
          <h3 class="pl-card-title">Marsh Trail</h3>
        </div>
      </div>
    </div>
    <div data-type="mountains" data-level="easy" data-name="Pine Valley" data-km="16">
      <div class="pl-card">
        <div class="pl-card-media"><img src="/img/photo-6.svg" alt="" width="1200" height="800"></div>
        <div class="pl-card-body">
          <p class="pl-card-meta">16 km · easy</p>
          <h3 class="pl-card-title">Pine Valley</h3>
        </div>
      </div>
    </div>
    <div data-type="water" data-level="hard" data-name="Blue Lake" data-km="42">
      <div class="pl-card">
        <div class="pl-card-media"><img src="/img/photo-7.svg" alt="" width="1200" height="800"></div>
        <div class="pl-card-body">
          <p class="pl-card-meta">42 km · hard</p>
          <h3 class="pl-card-title">Blue Lake</h3>
        </div>
      </div>
    </div>
    <div data-type="forest" data-level="hard" data-name="Oak Gorge" data-km="21">
      <div class="pl-card">
        <div class="pl-card-media"><img src="/img/photo-8.svg" alt="" width="1200" height="800"></div>
        <div class="pl-card-body">
          <p class="pl-card-meta">21 km · hard</p>
          <h3 class="pl-card-title">Oak Gorge</h3>
        </div>
      </div>
    </div>
  </div>
</div>
```

The attribute can go on any element: a list item, a link, or a button. Non-matching items get the `hidden` attribute, so they drop out of the grid layout.

## Filter groups

The `filter: …; group: …` syntax lets you combine independent criteria: items must match the selected filter from every group. A control without a group (here "Clear") resets them all. The `.pl-filter-empty` element shows up when nothing matches.

```html example
<div data-pl-filter="target: .js-filter-groups">
  <div class="pl-filter-bar">
    <span class="pl-filter-label">Type</span>
    <ul class="pl-subnav pl-subnav-pill">
      <li class="pl-active" data-pl-filter-control="group: type"><a href="#">Any</a></li>
      <li data-pl-filter-control="filter: [data-type='mountains']; group: type"><a href="#">Mountains</a></li>
      <li data-pl-filter-control="filter: [data-type='water']; group: type"><a href="#">Water</a></li>
      <li data-pl-filter-control="filter: [data-type='forest']; group: type"><a href="#">Forest</a></li>
    </ul>
    <span class="pl-filter-label">Difficulty</span>
    <ul class="pl-subnav pl-subnav-pill">
      <li class="pl-active" data-pl-filter-control="group: level"><a href="#">Any</a></li>
      <li data-pl-filter-control="filter: [data-level='easy']; group: level"><a href="#">Easy</a></li>
      <li data-pl-filter-control="filter: [data-level='moderate']; group: level"><a href="#">Moderate</a></li>
      <li data-pl-filter-control="filter: [data-level='hard']; group: level"><a href="#">Hard</a></li>
    </ul>
    <button class="pl-button pl-button-small" type="button" data-pl-filter-control>Clear</button>
  </div>
  <div class="pl-grid pl-grid-small pl-child-width-1-2 pl-child-width-1-3@m js-filter-groups">
    <div data-type="mountains" data-level="easy" data-name="Alpine Meadow" data-km="12">
      <div class="pl-card">
        <div class="pl-card-media"><img src="/img/photo-1.svg" alt="" width="1200" height="800"></div>
        <div class="pl-card-body">
          <p class="pl-card-meta">12 km · easy</p>
          <h3 class="pl-card-title">Alpine Meadow</h3>
        </div>
      </div>
    </div>
    <div data-type="water" data-level="easy" data-name="Crystal Lake" data-km="8">
      <div class="pl-card">
        <div class="pl-card-media"><img src="/img/photo-2.svg" alt="" width="1200" height="800"></div>
        <div class="pl-card-body">
          <p class="pl-card-meta">8 km · easy</p>
          <h3 class="pl-card-title">Crystal Lake</h3>
        </div>
      </div>
    </div>
    <div data-type="water" data-level="moderate" data-name="Sandy Spit" data-km="35">
      <div class="pl-card">
        <div class="pl-card-media"><img src="/img/photo-3.svg" alt="" width="1200" height="800"></div>
        <div class="pl-card-body">
          <p class="pl-card-meta">35 km · moderate</p>
          <h3 class="pl-card-title">Sandy Spit</h3>
        </div>
      </div>
    </div>
    <div data-type="mountains" data-level="moderate" data-name="Table Rock" data-km="6">
      <div class="pl-card">
        <div class="pl-card-media"><img src="/img/photo-4.svg" alt="" width="1200" height="800"></div>
        <div class="pl-card-body">
          <p class="pl-card-meta">6 km · moderate</p>
          <h3 class="pl-card-title">Table Rock</h3>
        </div>
      </div>
    </div>
    <div data-type="forest" data-level="easy" data-name="Marsh Trail" data-km="14">
      <div class="pl-card">
        <div class="pl-card-media"><img src="/img/photo-5.svg" alt="" width="1200" height="800"></div>
        <div class="pl-card-body">
          <p class="pl-card-meta">14 km · easy</p>
          <h3 class="pl-card-title">Marsh Trail</h3>
        </div>
      </div>
    </div>
    <div data-type="mountains" data-level="easy" data-name="Pine Valley" data-km="16">
      <div class="pl-card">
        <div class="pl-card-media"><img src="/img/photo-6.svg" alt="" width="1200" height="800"></div>
        <div class="pl-card-body">
          <p class="pl-card-meta">16 km · easy</p>
          <h3 class="pl-card-title">Pine Valley</h3>
        </div>
      </div>
    </div>
    <div data-type="water" data-level="hard" data-name="Blue Lake" data-km="42">
      <div class="pl-card">
        <div class="pl-card-media"><img src="/img/photo-7.svg" alt="" width="1200" height="800"></div>
        <div class="pl-card-body">
          <p class="pl-card-meta">42 km · hard</p>
          <h3 class="pl-card-title">Blue Lake</h3>
        </div>
      </div>
    </div>
    <div data-type="forest" data-level="hard" data-name="Oak Gorge" data-km="21">
      <div class="pl-card">
        <div class="pl-card-media"><img src="/img/photo-8.svg" alt="" width="1200" height="800"></div>
        <div class="pl-card-body">
          <p class="pl-card-meta">21 km · hard</p>
          <h3 class="pl-card-title">Oak Gorge</h3>
        </div>
      </div>
    </div>
  </div>
  <p class="pl-filter-empty" hidden>No trail matches both conditions. Try a different combination.</p>
</div>
```

## Sorting

`sort: attribute; order: asc|desc` orders items by an attribute's value (numbers are compared numerically, text in the alphabetical order of the page language). You can combine sorting and filters, even in a single control.

```html example
<div data-pl-filter="target: .js-filter-sort">
  <div class="pl-filter-bar">
    <ul class="pl-subnav pl-subnav-pill">
      <li class="pl-active" data-pl-filter-control><a href="#">All</a></li>
      <li data-pl-filter-control="[data-type='mountains']"><a href="#">Mountains</a></li>
      <li data-pl-filter-control="[data-type='water']"><a href="#">Water</a></li>
      <li data-pl-filter-control="[data-type='forest']"><a href="#">Forest</a></li>
    </ul>
    <span class="pl-filter-label">Sort</span>
    <ul class="pl-subnav pl-subnav-pill">
      <li data-pl-filter-control="sort: data-name"><a href="#">A–Z</a></li>
      <li data-pl-filter-control="sort: data-name; order: desc"><a href="#">Z–A</a></li>
      <li data-pl-filter-control="sort: data-km"><a href="#">Shortest</a></li>
      <li data-pl-filter-control="sort: data-km; order: desc"><a href="#">Longest</a></li>
    </ul>
  </div>
  <div class="pl-grid pl-grid-small pl-child-width-1-2 pl-child-width-1-3@m js-filter-sort">
    <div data-type="mountains" data-level="easy" data-name="Alpine Meadow" data-km="12">
      <div class="pl-card">
        <div class="pl-card-media"><img src="/img/photo-1.svg" alt="" width="1200" height="800"></div>
        <div class="pl-card-body">
          <p class="pl-card-meta">12 km · easy</p>
          <h3 class="pl-card-title">Alpine Meadow</h3>
        </div>
      </div>
    </div>
    <div data-type="water" data-level="easy" data-name="Crystal Lake" data-km="8">
      <div class="pl-card">
        <div class="pl-card-media"><img src="/img/photo-2.svg" alt="" width="1200" height="800"></div>
        <div class="pl-card-body">
          <p class="pl-card-meta">8 km · easy</p>
          <h3 class="pl-card-title">Crystal Lake</h3>
        </div>
      </div>
    </div>
    <div data-type="water" data-level="moderate" data-name="Sandy Spit" data-km="35">
      <div class="pl-card">
        <div class="pl-card-media"><img src="/img/photo-3.svg" alt="" width="1200" height="800"></div>
        <div class="pl-card-body">
          <p class="pl-card-meta">35 km · moderate</p>
          <h3 class="pl-card-title">Sandy Spit</h3>
        </div>
      </div>
    </div>
    <div data-type="mountains" data-level="moderate" data-name="Table Rock" data-km="6">
      <div class="pl-card">
        <div class="pl-card-media"><img src="/img/photo-4.svg" alt="" width="1200" height="800"></div>
        <div class="pl-card-body">
          <p class="pl-card-meta">6 km · moderate</p>
          <h3 class="pl-card-title">Table Rock</h3>
        </div>
      </div>
    </div>
    <div data-type="forest" data-level="easy" data-name="Marsh Trail" data-km="14">
      <div class="pl-card">
        <div class="pl-card-media"><img src="/img/photo-5.svg" alt="" width="1200" height="800"></div>
        <div class="pl-card-body">
          <p class="pl-card-meta">14 km · easy</p>
          <h3 class="pl-card-title">Marsh Trail</h3>
        </div>
      </div>
    </div>
    <div data-type="mountains" data-level="easy" data-name="Pine Valley" data-km="16">
      <div class="pl-card">
        <div class="pl-card-media"><img src="/img/photo-6.svg" alt="" width="1200" height="800"></div>
        <div class="pl-card-body">
          <p class="pl-card-meta">16 km · easy</p>
          <h3 class="pl-card-title">Pine Valley</h3>
        </div>
      </div>
    </div>
    <div data-type="water" data-level="hard" data-name="Blue Lake" data-km="42">
      <div class="pl-card">
        <div class="pl-card-media"><img src="/img/photo-7.svg" alt="" width="1200" height="800"></div>
        <div class="pl-card-body">
          <p class="pl-card-meta">42 km · hard</p>
          <h3 class="pl-card-title">Blue Lake</h3>
        </div>
      </div>
    </div>
    <div data-type="forest" data-level="hard" data-name="Oak Gorge" data-km="21">
      <div class="pl-card">
        <div class="pl-card-media"><img src="/img/photo-8.svg" alt="" width="1200" height="800"></div>
        <div class="pl-card-body">
          <p class="pl-card-meta">21 km · hard</p>
          <h3 class="pl-card-title">Oak Gorge</h3>
        </div>
      </div>
    </div>
  </div>
</div>
```

## Animations

The `animation` option takes `slide` (the default: items glide to their new positions), `fade` (the old layout fades out, the new one fades in), `delayed-fade` (the same, staggered), or `false`. Set the timing with `duration`.

```html example
<div class="pl-grid pl-child-width-1-2@m">
  <div data-pl-filter="target: .js-filter-fade; animation: fade; duration: 400">
    <p class="pl-filter-label pl-margin-small-bottom">fade</p>
    <ul class="pl-subnav pl-subnav-pill pl-margin-bottom">
      <li class="pl-active" data-pl-filter-control><a href="#">All</a></li>
      <li data-pl-filter-control="[data-type='mountains']"><a href="#">Mountains</a></li>
      <li data-pl-filter-control="[data-type='water']"><a href="#">Water</a></li>
      <li data-pl-filter-control="[data-type='forest']"><a href="#">Forest</a></li>
    </ul>
    <div class="pl-grid pl-grid-small pl-child-width-1-3 pl-child-width-1-4@m js-filter-fade">
    <div data-type="mountains"><img src="/img/photo-1.svg" alt="Alpine Meadow" width="1200" height="800" style="border-radius: var(--pl-radius-md)"></div>
    <div data-type="water"><img src="/img/photo-2.svg" alt="Crystal Lake" width="1200" height="800" style="border-radius: var(--pl-radius-md)"></div>
    <div data-type="water"><img src="/img/photo-3.svg" alt="Sandy Spit" width="1200" height="800" style="border-radius: var(--pl-radius-md)"></div>
    <div data-type="mountains"><img src="/img/photo-4.svg" alt="Table Rock" width="1200" height="800" style="border-radius: var(--pl-radius-md)"></div>
    <div data-type="forest"><img src="/img/photo-5.svg" alt="Marsh Trail" width="1200" height="800" style="border-radius: var(--pl-radius-md)"></div>
    <div data-type="mountains"><img src="/img/photo-6.svg" alt="Pine Valley" width="1200" height="800" style="border-radius: var(--pl-radius-md)"></div>
    <div data-type="water"><img src="/img/photo-7.svg" alt="Blue Lake" width="1200" height="800" style="border-radius: var(--pl-radius-md)"></div>
    <div data-type="forest"><img src="/img/photo-8.svg" alt="Oak Gorge" width="1200" height="800" style="border-radius: var(--pl-radius-md)"></div>
  </div>
  </div>
  <div data-pl-filter="target: .js-filter-delayed; animation: delayed-fade; duration: 400">
    <p class="pl-filter-label pl-margin-small-bottom">delayed-fade</p>
    <ul class="pl-subnav pl-subnav-pill pl-margin-bottom">
      <li class="pl-active" data-pl-filter-control><a href="#">All</a></li>
      <li data-pl-filter-control="[data-type='mountains']"><a href="#">Mountains</a></li>
      <li data-pl-filter-control="[data-type='water']"><a href="#">Water</a></li>
      <li data-pl-filter-control="[data-type='forest']"><a href="#">Forest</a></li>
    </ul>
    <div class="pl-grid pl-grid-small pl-child-width-1-3 pl-child-width-1-4@m js-filter-delayed">
    <div data-type="mountains"><img src="/img/photo-1.svg" alt="Alpine Meadow" width="1200" height="800" style="border-radius: var(--pl-radius-md)"></div>
    <div data-type="water"><img src="/img/photo-2.svg" alt="Crystal Lake" width="1200" height="800" style="border-radius: var(--pl-radius-md)"></div>
    <div data-type="water"><img src="/img/photo-3.svg" alt="Sandy Spit" width="1200" height="800" style="border-radius: var(--pl-radius-md)"></div>
    <div data-type="mountains"><img src="/img/photo-4.svg" alt="Table Rock" width="1200" height="800" style="border-radius: var(--pl-radius-md)"></div>
    <div data-type="forest"><img src="/img/photo-5.svg" alt="Marsh Trail" width="1200" height="800" style="border-radius: var(--pl-radius-md)"></div>
    <div data-type="mountains"><img src="/img/photo-6.svg" alt="Pine Valley" width="1200" height="800" style="border-radius: var(--pl-radius-md)"></div>
    <div data-type="water"><img src="/img/photo-7.svg" alt="Blue Lake" width="1200" height="800" style="border-radius: var(--pl-radius-md)"></div>
    <div data-type="forest"><img src="/img/photo-8.svg" alt="Oak Gorge" width="1200" height="800" style="border-radius: var(--pl-radius-md)"></div>
  </div>
  </div>
</div>
```

## Initial state

The filter starts from the controls with the `.pl-active` class. The `sel-active` option points to them with a selector instead, which is handy when a template generates the markup.

```html example
<div data-pl-filter="target: .js-filter-initial; sel-active: .js-start">
  <ul class="pl-subnav pl-subnav-pill pl-margin-bottom">
    <li data-pl-filter-control><a href="#">All</a></li>
    <li data-pl-filter-control="[data-type='mountains']"><a href="#">Mountains</a></li>
    <li class="js-start" data-pl-filter-control="[data-type='water']"><a href="#">Water</a></li>
    <li data-pl-filter-control="[data-type='forest']"><a href="#">Forest</a></li>
  </ul>
  <div class="pl-grid pl-grid-small pl-child-width-1-3 pl-child-width-1-4@m js-filter-initial">
    <div data-type="mountains"><img src="/img/photo-1.svg" alt="Alpine Meadow" width="1200" height="800" style="border-radius: var(--pl-radius-md)"></div>
    <div data-type="water"><img src="/img/photo-2.svg" alt="Crystal Lake" width="1200" height="800" style="border-radius: var(--pl-radius-md)"></div>
    <div data-type="water"><img src="/img/photo-3.svg" alt="Sandy Spit" width="1200" height="800" style="border-radius: var(--pl-radius-md)"></div>
    <div data-type="mountains"><img src="/img/photo-4.svg" alt="Table Rock" width="1200" height="800" style="border-radius: var(--pl-radius-md)"></div>
    <div data-type="forest"><img src="/img/photo-5.svg" alt="Marsh Trail" width="1200" height="800" style="border-radius: var(--pl-radius-md)"></div>
    <div data-type="mountains"><img src="/img/photo-6.svg" alt="Pine Valley" width="1200" height="800" style="border-radius: var(--pl-radius-md)"></div>
    <div data-type="water"><img src="/img/photo-7.svg" alt="Blue Lake" width="1200" height="800" style="border-radius: var(--pl-radius-md)"></div>
    <div data-type="forest"><img src="/img/photo-8.svg" alt="Oak Gorge" width="1200" height="800" style="border-radius: var(--pl-radius-md)"></div>
  </div>
</div>
```

## Controlling from JavaScript

`setState()` sets filters without any clicking, and the `pl:afterfilter` event hands you the visible items, e.g. for a results counter.

```html example
<div id="demo-filter-api" data-pl-filter="target: .js-filter-api">
  <div class="pl-filter-bar">
    <ul class="pl-subnav pl-subnav-pill">
      <li class="pl-active" data-pl-filter-control><a href="#">All</a></li>
      <li data-pl-filter-control="[data-type='mountains']"><a href="#">Mountains</a></li>
      <li data-pl-filter-control="[data-type='water']"><a href="#">Water</a></li>
      <li data-pl-filter-control="[data-type='forest']"><a href="#">Forest</a></li>
    </ul>
    <button class="pl-button pl-button-small" type="button" id="demo-filter-easy">Easy mountain trails</button>
    <span class="pl-text-muted" id="demo-filter-count">8 trails</span>
  </div>
  <div class="pl-grid pl-grid-small pl-child-width-1-3 pl-child-width-1-4@m js-filter-api">
    <div data-type="mountains" data-level="easy"><img src="/img/photo-1.svg" alt="Alpine Meadow" width="1200" height="800" style="border-radius: var(--pl-radius-md)"></div>
    <div data-type="water"><img src="/img/photo-2.svg" alt="Crystal Lake" width="1200" height="800" style="border-radius: var(--pl-radius-md)"></div>
    <div data-type="water"><img src="/img/photo-3.svg" alt="Sandy Spit" width="1200" height="800" style="border-radius: var(--pl-radius-md)"></div>
    <div data-type="mountains"><img src="/img/photo-4.svg" alt="Table Rock" width="1200" height="800" style="border-radius: var(--pl-radius-md)"></div>
    <div data-type="forest"><img src="/img/photo-5.svg" alt="Marsh Trail" width="1200" height="800" style="border-radius: var(--pl-radius-md)"></div>
    <div data-type="mountains"><img src="/img/photo-6.svg" alt="Pine Valley" width="1200" height="800" style="border-radius: var(--pl-radius-md)"></div>
    <div data-type="water"><img src="/img/photo-7.svg" alt="Blue Lake" width="1200" height="800" style="border-radius: var(--pl-radius-md)"></div>
    <div data-type="forest"><img src="/img/photo-8.svg" alt="Oak Gorge" width="1200" height="800" style="border-radius: var(--pl-radius-md)"></div>
  </div>
</div>
```

```js example-js
const root = document.querySelector('#demo-filter-api');
const filter = Plossy.filter(root);
const count = document.querySelector('#demo-filter-count');

root.addEventListener('pl:afterfilter', (event) => {
  count.textContent = `Visible: ${event.detail.items.length}`;
});

document.querySelector('#demo-filter-easy').addEventListener('click', () => {
  filter.setState({ filter: { '': "[data-type='mountains'][data-level='easy']" } });
});
```

## API

### Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `target` | string | — | Selector of the container holding the items (looked up inside the component first). |
| `sel-active` | string \| false | `false` | Selector of the controls active on start. |
| `animation` | string \| false | `slide` | `slide`, `fade`, `delayed-fade`, or `false`. |
| `duration` | number | `250` | Animation duration (ms). |

### Controls

| `data-pl-filter-control` value | Effect |
| --- | --- |
| *(empty)* | Shows everything and clears groups. |
| `[data-type='mountains']` | Filter: any CSS selector. |
| `filter: [data-level='easy']; group: level` | Filter within a group; groups combine with "and". |
| `group: level` | "All" within a single group. |
| `sort: data-name; order: desc` | Sort by an attribute (`asc` by default). |

### Methods

| Method | Description |
| --- | --- |
| `apply(control)` | Applies a control, just like a click. |
| `setState({ filter, sort })` | Sets the state: `filter` is a `{ group: selector }` object, `sort` is `[attribute, 'asc' \| 'desc']`. Returns a `Promise`. |
| `getState()` | Returns the current state. |
| `reset()` | Clears filters (sorting stays). |

### Events

| Event | Description |
| --- | --- |
| `pl:beforefilter` | Before filtering (`detail.state`); can be canceled. |
| `pl:afterfilter` | After the animation finishes (`detail.state`, `detail.items`: the visible items). |

### Classes

| Class | Description |
| --- | --- |
| `.pl-active` | Active control. |
| `.pl-filter-bar` | Bar holding groups of controls. |
| `.pl-filter-label` | Small group label. |
| `.pl-filter-count` | Counter next to a control. |
| `.pl-filter-empty` | Message shown when nothing matches. |
