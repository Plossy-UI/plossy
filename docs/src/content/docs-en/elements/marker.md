---
title: Marker
description: A round "+" marker with a pulsing ring — for hotspots on photos. Pairs with drop and tooltip.
---

## Basic usage

Add the `.pl-marker` class to an empty `<a>` or `<button>` element. The "+" sign is drawn with CSS; on hover the marker rotates and grows.

```html example center
<button class="pl-marker" type="button" aria-label="Show details"></button>
```

## Tones

The default marker uses the accent color. The `.pl-marker-{tone}` classes change the color, `.pl-marker-light` is white (for dark photos), and `.pl-marker-spark` is lime.

```html example center
<button class="pl-marker" type="button" aria-label="Accent"></button>
<button class="pl-marker pl-marker-secondary" type="button" aria-label="Secondary"></button>
<button class="pl-marker pl-marker-success" type="button" aria-label="Success"></button>
<button class="pl-marker pl-marker-warning" type="button" aria-label="Warning"></button>
<button class="pl-marker pl-marker-danger" type="button" aria-label="Danger"></button>
<button class="pl-marker pl-marker-info" type="button" aria-label="Info"></button>
<button class="pl-marker pl-marker-spark" type="button" aria-label="Spark"></button>
<button class="pl-marker pl-marker-light" type="button" aria-label="Light"></button>
```

## Sizes

`.pl-marker-small` and `.pl-marker-large`.

```html example center
<button class="pl-marker pl-marker-small" type="button" aria-label="Small"></button>
<button class="pl-marker" type="button" aria-label="Default"></button>
<button class="pl-marker pl-marker-large" type="button" aria-label="Large"></button>
```

## No pulse

`.pl-marker-static` turns off the pulsing rings. The pulse also switches off on its own with `prefers-reduced-motion`.

```html example center
<button class="pl-marker pl-marker-static" type="button" aria-label="Show details"></button>
<button class="pl-marker pl-marker-static pl-marker-secondary" type="button" aria-label="Show details"></button>
```

## Number or icon

When the marker has content, the drawn "+" disappears — you can put a number or an icon inside.

```html example center
<button class="pl-marker" type="button" aria-label="Point 1">1</button>
<button class="pl-marker pl-marker-secondary" type="button" aria-label="Point 2">2</button>
<button class="pl-marker pl-marker-spark" type="button" aria-label="Point 3">3</button>
<button class="pl-marker pl-marker-large pl-marker-danger" type="button" aria-label="Location"><span data-pl-icon="map-pin"></span></button>
<button class="pl-marker pl-marker-large pl-marker-light" type="button" aria-label="Play"><span data-pl-icon="play"></span></button>
```

## Open state

With the `.pl-open` class (or `aria-expanded="true"`) the "+" rotates into a "×" and the pulse stops.

```html example center
<button class="pl-marker" type="button" aria-expanded="false" aria-label="Closed"></button>
<button class="pl-marker pl-open" type="button" aria-expanded="true" aria-label="Open"></button>
```

## Hotspots on a photo

Put the markers inside a `.pl-inline` container and position them with the `.pl-position-absolute` class plus a `top` / `left` style. A tooltip shows a short description.

```html example center
<div class="pl-inline" style="position: relative; display: inline-block; max-width: 40rem">
  <img src="/img/photo-2.svg" alt="Living room with a sofa, a lamp and a coffee table" width="1200" height="800" style="border-radius: var(--pl-radius-lg); display: block">
  <a class="pl-marker pl-position-absolute" href="#" style="position: absolute; top: 28%; left: 22%" data-pl-tooltip="Arko lamp — $89" aria-label="Arko lamp — $89"></a>
  <a class="pl-marker pl-marker-light pl-position-absolute" href="#" style="position: absolute; top: 58%; left: 55%" data-pl-tooltip="Lumo sofa — $849" aria-label="Lumo sofa — $849"></a>
  <a class="pl-marker pl-marker-spark pl-position-absolute" href="#" style="position: absolute; top: 74%; left: 80%" data-pl-tooltip="Fala table — $229" data-pl-tooltip-options="pos: left" aria-label="Fala table — $229"></a>
</div>
```

## With drop

The marker as a toggle for a `.pl-drop` panel — the panel sits right after the marker.

```html example center
<div style="position: relative; display: inline-block; max-width: 40rem">
  <img src="/img/photo-5.svg" alt="Desk with a laptop" width="1200" height="800" style="border-radius: var(--pl-radius-lg); display: block">
  <div style="position: absolute; top: 42%; left: 46%">
    <button class="pl-marker pl-marker-large" type="button" aria-label="Show product"></button>
    <div class="pl-drop" data-pl-drop="mode: click; pos: right-start" style="padding: 1rem; width: 16rem">
      <p class="pl-card-meta">Desk</p>
      <h4 class="pl-card-title" style="font-size: var(--pl-text-lg)">Linea 140 desk</h4>
      <p class="pl-card-text" style="font-size: var(--pl-text-sm)">Oak top, adjustable height, cable channel.</p>
      <a class="pl-button pl-button-primary pl-button-small" href="#">View — $489</a>
    </div>
  </div>
</div>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-marker` | The marker. Empty, it draws a "+"; with content, it shows a number or an icon. |
| `.pl-marker-primary` … `.pl-marker-info` | Tones. |
| `.pl-marker-light` | White marker for dark backgrounds. |
| `.pl-marker-spark` | Lime marker. |
| `.pl-marker-small` `.pl-marker-large` | Sizes. |
| `.pl-marker-static` | No pulsing rings. |
| `.pl-open` / `.pl-active` / `[aria-expanded="true"]` | Open state: "+" rotated into "×". |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-marker-size` | `2rem` | Marker diameter. |
| `--pl-marker-plus` | `0.7rem` | Arm length of the "+" sign. |

### Accessibility

An empty marker has no text content — always add an `aria-label` describing what happens on click.
