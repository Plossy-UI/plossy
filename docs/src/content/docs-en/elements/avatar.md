---
title: Avatar
description: A user's photo, initials or icon — in several sizes and shapes, with a presence status, a ring and an overlapping stack.
---

## Basic usage

The `.pl-avatar` class takes three kinds of content: an `<img>`, text (initials) or an icon.

```html example center
<span class="pl-avatar"><img src="/img/avatar-1.svg" alt="Grażyna Kowalska"></span>
<span class="pl-avatar">MK</span>
<span class="pl-avatar"><span data-pl-icon="user-round"></span></span>
```

## Sizes

From `.pl-avatar-xsmall` (1.5 rem) to `.pl-avatar-2xlarge` (7 rem). Initials and icons scale along with the avatar.

```html example center
<span class="pl-avatar pl-avatar-xsmall"><img src="/img/avatar-2.svg" alt=""></span>
<span class="pl-avatar pl-avatar-small"><img src="/img/avatar-2.svg" alt=""></span>
<span class="pl-avatar"><img src="/img/avatar-2.svg" alt=""></span>
<span class="pl-avatar pl-avatar-large"><img src="/img/avatar-2.svg" alt=""></span>
<span class="pl-avatar pl-avatar-xlarge"><img src="/img/avatar-2.svg" alt=""></span>
<span class="pl-avatar pl-avatar-2xlarge"><img src="/img/avatar-2.svg" alt=""></span>
```

```html example center
<span class="pl-avatar pl-avatar-xsmall pl-avatar-primary">JN</span>
<span class="pl-avatar pl-avatar-small pl-avatar-primary">JN</span>
<span class="pl-avatar pl-avatar-primary">JN</span>
<span class="pl-avatar pl-avatar-large pl-avatar-primary">JN</span>
<span class="pl-avatar pl-avatar-xlarge pl-avatar-primary">JN</span>
```

## Shapes

By default, an avatar is a circle. `.pl-avatar-rounded` gives a soft "squircle" proportional to its size, and `.pl-avatar-square` a slightly rounded square.

```html example center
<span class="pl-avatar pl-avatar-large"><img src="/img/avatar-4.svg" alt=""></span>
<span class="pl-avatar pl-avatar-large pl-avatar-rounded"><img src="/img/avatar-4.svg" alt=""></span>
<span class="pl-avatar pl-avatar-large pl-avatar-square"><img src="/img/avatar-4.svg" alt=""></span>
<span class="pl-avatar pl-avatar-large pl-avatar-rounded pl-avatar-info">PL</span>
<span class="pl-avatar pl-avatar-large pl-avatar-rounded pl-avatar-secondary"><span data-pl-icon="rocket"></span></span>
```

## Initial tones

Tones give initials and icons a soft, tinted background. With `.pl-avatar-solid`, the background is solid. `.pl-avatar-spark` is a lime accent — use it sparingly.

```html example center
<span class="pl-avatar">AK</span>
<span class="pl-avatar pl-avatar-primary">BW</span>
<span class="pl-avatar pl-avatar-success">CZ</span>
<span class="pl-avatar pl-avatar-warning">DM</span>
<span class="pl-avatar pl-avatar-danger">EP</span>
<span class="pl-avatar pl-avatar-info">FS</span>
<span class="pl-avatar pl-avatar-secondary">GT</span>
<span class="pl-avatar pl-avatar-spark">HL</span>
```

```html example center
<span class="pl-avatar pl-avatar-solid pl-avatar-primary">BW</span>
<span class="pl-avatar pl-avatar-solid pl-avatar-success">CZ</span>
<span class="pl-avatar pl-avatar-solid pl-avatar-warning">DM</span>
<span class="pl-avatar pl-avatar-solid pl-avatar-danger">EP</span>
<span class="pl-avatar pl-avatar-solid pl-avatar-info">FS</span>
```

## Status

Add a status dot as `.pl-avatar-status` inside the avatar. The `-online` state is a pulsing lime spark; the others are `-busy`, `-away` and `-offline`. Add text for screen readers, e.g. with `aria-label` on the avatar.

```html example center
<span class="pl-avatar pl-avatar-large" role="img" aria-label="Grażyna Kowalska, available">
  <img src="/img/avatar-1.svg" alt="">
  <span class="pl-avatar-status pl-avatar-status-online"></span>
</span>
<span class="pl-avatar pl-avatar-large" role="img" aria-label="Janusz Nowak, busy">
  <img src="/img/avatar-5.svg" alt="">
  <span class="pl-avatar-status pl-avatar-status-busy"></span>
</span>
<span class="pl-avatar pl-avatar-large pl-avatar-warning" role="img" aria-label="Grażyna Nowak, be right back">
  GN
  <span class="pl-avatar-status pl-avatar-status-away"></span>
</span>
<span class="pl-avatar pl-avatar-large" role="img" aria-label="Janusz Nowak, offline">
  <img src="/img/avatar-6.svg" alt="">
  <span class="pl-avatar-status pl-avatar-status-offline"></span>
</span>
<span class="pl-avatar pl-avatar-large pl-avatar-rounded" role="img" aria-label="Grażyna Nowak, available">
  <img src="/img/avatar-3.svg" alt="">
  <span class="pl-avatar-status pl-avatar-status-online"></span>
</span>
<span class="pl-avatar pl-avatar-small" role="img" aria-label="Janusz Kowalski, available">
  <img src="/img/avatar-2.svg" alt="">
  <span class="pl-avatar-status pl-avatar-status-online pl-avatar-status-top"></span>
</span>
```

## Ring

`.pl-avatar-ring` surrounds the avatar with a ring in the accent (or tone) color, and `.pl-avatar-ring-spark` with a lime one. Handy for marking the active person or an unwatched story.

```html example center
<span class="pl-avatar pl-avatar-large pl-avatar-ring"><img src="/img/avatar-1.svg" alt=""></span>
<span class="pl-avatar pl-avatar-large pl-avatar-ring-spark"><img src="/img/avatar-4.svg" alt=""></span>
<span class="pl-avatar pl-avatar-large pl-avatar-ring pl-avatar-success">RD</span>
<span class="pl-avatar pl-avatar-large pl-avatar-ring pl-avatar-danger pl-avatar-rounded"><img src="/img/avatar-6.svg" alt=""></span>
```

## Clickable avatar

An avatar on an `<a>` or `<button>` element springs up in size on hover and has a visible focus ring.

```html example center
<a class="pl-avatar pl-avatar-large" href="#" aria-label="Profile: Grażyna Kowalska"><img src="/img/avatar-1.svg" alt=""></a>
<button class="pl-avatar pl-avatar-large pl-avatar-primary" type="button" aria-label="TW — user menu">TW</button>
<button class="pl-avatar pl-avatar-large" type="button" aria-label="Add person"><span data-pl-icon="plus"></span></button>
```

## Group

`.pl-avatar-group` arranges avatars in an overlapping stack. A last item with the `.pl-avatar-more` class shows how many more people there are. The hovered avatar lifts up; with `.pl-avatar-group-expand`, the whole stack spreads out.

```html example center
<div class="pl-avatar-group">
  <span class="pl-avatar"><img src="/img/avatar-1.svg" alt="Grażyna"></span>
  <span class="pl-avatar"><img src="/img/avatar-2.svg" alt="Janusz"></span>
  <span class="pl-avatar pl-avatar-primary">CK</span>
  <span class="pl-avatar"><img src="/img/avatar-4.svg" alt="Grażyna"></span>
  <span class="pl-avatar pl-avatar-more">+5</span>
</div>

<div class="pl-avatar-group pl-avatar-group-expand">
  <a class="pl-avatar pl-avatar-large" href="#"><img src="/img/avatar-3.svg" alt="Grażyna"></a>
  <a class="pl-avatar pl-avatar-large" href="#"><img src="/img/avatar-5.svg" alt="Janusz"></a>
  <a class="pl-avatar pl-avatar-large" href="#"><img src="/img/avatar-6.svg" alt="Grażyna"></a>
  <a class="pl-avatar pl-avatar-large pl-avatar-more" href="#">+12</a>
</div>

<div class="pl-avatar-group">
  <span class="pl-avatar pl-avatar-small pl-avatar-success">HJ</span>
  <span class="pl-avatar pl-avatar-small pl-avatar-warning">IK</span>
  <span class="pl-avatar pl-avatar-small pl-avatar-info">LM</span>
  <span class="pl-avatar pl-avatar-small pl-avatar-more">+3</span>
</div>
```

Avatars in a group get an outline in the page background color. On a different background (e.g. a card), set the `--pl-avatar-ring` variable.

```html example
<div class="pl-card" style="max-width: 24rem">
  <div class="pl-card-body pl-flex pl-flex-between pl-flex-middle">
    <div>
      <h3 class="pl-card-title">Design team</h3>
      <p class="pl-card-meta">8 people · 3 online</p>
    </div>
    <div class="pl-avatar-group" style="--pl-avatar-ring: var(--pl-surface)">
      <span class="pl-avatar pl-avatar-small"><img src="/img/avatar-1.svg" alt=""></span>
      <span class="pl-avatar pl-avatar-small"><img src="/img/avatar-5.svg" alt=""></span>
      <span class="pl-avatar pl-avatar-small"><img src="/img/avatar-3.svg" alt=""></span>
      <span class="pl-avatar pl-avatar-small pl-avatar-more">+5</span>
    </div>
  </div>
</div>
```

## With a label

`.pl-avatar-item` pairs an avatar with a name (`.pl-avatar-name`) and extra info (`.pl-avatar-meta`).

```html example row
<div class="pl-avatar-item">
  <span class="pl-avatar">
    <img src="/img/avatar-1.svg" alt="">
    <span class="pl-avatar-status pl-avatar-status-online"></span>
  </span>
  <span class="pl-avatar-text">
    <span class="pl-avatar-name">Grażyna Kowalska</span>
    <span class="pl-avatar-meta">Product designer</span>
  </span>
</div>
<a class="pl-avatar-item" href="#">
  <span class="pl-avatar pl-avatar-rounded pl-avatar-primary">JN</span>
  <span class="pl-avatar-text">
    <span class="pl-avatar-name">Janusz Nowak</span>
    <span class="pl-avatar-meta">janusz@studio.example</span>
  </span>
</a>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-avatar` | Avatar (image, initials or icon). |
| `.pl-avatar-xsmall`, `-small`, `-large`, `-xlarge`, `-2xlarge` | Sizes: 1.5 / 2 / 3.5 / 5 / 7 rem (2.5 rem by default). |
| `.pl-avatar-circle`, `-rounded`, `-square` | Shape. |
| `.pl-avatar-primary` … `.pl-avatar-info`, `-secondary`, `-spark` | Initials background tone. |
| `.pl-avatar-solid` | Solid background in the tone color. |
| `.pl-avatar-ring`, `.pl-avatar-ring-spark` | Ring around the avatar. |
| `.pl-avatar-status` | Status dot; states `-online`, `-busy`, `-away`, `-offline`; `-top` moves it to the top. |
| `.pl-avatar-group` | Overlapping stack; `.pl-avatar-group-expand` spreads it out on hover. |
| `.pl-avatar-more` | "+N" counter at the end of a group. |
| `.pl-avatar-item`, `-text`, `-name`, `-meta` | Avatar with a label. |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-avatar-size` | `2.5rem` | Avatar size. |
| `--pl-avatar-radius` | `50%` | Corner radius. |
| `--pl-avatar-bg` | depends on tone | Initials background. |
| `--pl-avatar-color` | depends on tone | Initials / icon color. |
| `--pl-avatar-ring` | `var(--pl-bg)` | Outline color in a group, under the ring and around the status dot. |
| `--pl-avatar-overlap` | `0.3` | How much avatars overlap in a group (fraction of the size). |
