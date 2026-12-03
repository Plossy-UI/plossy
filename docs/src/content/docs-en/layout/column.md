---
title: Column
description: Text flowing into columns like a newspaper — built on CSS multi-column, with divider lines and full-width elements.
---

## Basic usage

The `.pl-column-1-2` … `.pl-column-1-6` classes split an element's content into equal columns. Text flows between them automatically.

```html example
<div class="pl-column-1-3">
  <p>Stoneware pottery is made from white clay that has been dug near the town since the Middle Ages. After firing at over 1200 degrees, the pieces become remarkably hard and scratch-resistant.</p>
  <p>The signature patterns are applied by hand with small stamps. Each stamp is cut from a sponge, and a decorator can spend several hours covering a single jug.</p>
  <p>The best-known motif — the "peacock eye" — appeared in the 19th century and is still the hallmark of the local workshops today.</p>
</div>
```

## Responsive

The `@s`, `@m`, `@l`, `@xl` suffixes turn on the split from a given breakpoint. On narrow screens the text stays in a single column.

```html example
<div class="pl-column-1-2@s pl-column-1-3@m pl-column-1-4@l">
  <p>The trail follows a stream up the valley, gently at first, through a beech forest. After an hour the trees thin out and the ridge comes into view.</p>
  <p>The mountain hut sits in a clearing just below the pass. It's worth stopping here for a cup of tea — there's no water source further up.</p>
  <p>The last stretch runs along a rocky crest. On a clear day you can see three mountain ranges and the lake from the summit.</p>
  <p>The way down on the green trail is longer but much easier on the knees. The whole loop takes about six hours.</p>
</div>
```

## Divider

`.pl-column-divider` draws a line between columns and doubles the gap.

```html example
<div class="pl-column-1-2@s pl-column-divider">
  <p>Orders placed before 2:00 PM ship the same business day. We send parcels by courier or to parcel lockers, and the tracking number lands in your inbox as soon as it's shipped.</p>
  <p>You have 30 days to return an item, no questions asked. Just fill in the form on our site and send the item back in its original packaging — we refund your money within three days of receiving it.</p>
</div>
```

## Full-width element

`.pl-column-span` stretches an element (e.g. a subheading or a quote) across all columns; the text before and after it flows separately.

```html example
<div class="pl-column-1-2@s">
  <p>Coffee is picked by hand, choosing only ripe, dark-red cherries. They ripen unevenly on a single bush, so pickers come back to the same spot several times a season.</p>
  <blockquote class="pl-column-span">Good coffee starts on the plantation, not in the roastery.</blockquote>
  <p>After the harvest, the beans are washed and dried in the sun for two weeks. Only then are they bagged and sent off to the roastery, where their aroma is brought out.</p>
</div>
```

## Keeping elements in one piece

The column layout also works well for a "masonry" list of cards. `.pl-column-avoid-break` makes sure a card isn't split across columns.

```html example
<div class="pl-column-1-2 pl-column-1-3@m">
  <div class="pl-card pl-card-small pl-column-avoid-break" style="margin-bottom: 1.5rem"><div class="pl-card-body">"Setting it up took us one afternoon." <small>— Grażyna, design studio</small></div></div>
  <div class="pl-card pl-card-small pl-column-avoid-break" style="margin-bottom: 1.5rem"><div class="pl-card-body">"Finally, a library that doesn't look like all the others. Clients ask who built our interface, and all we did was swap the color tokens." <small>— Janusz, online store</small></div></div>
  <div class="pl-card pl-card-small pl-column-avoid-break" style="margin-bottom: 1.5rem"><div class="pl-card-body">"Dark mode just works out of the box." <small>— Grażyna, SaaS app</small></div></div>
  <div class="pl-card pl-card-small pl-column-avoid-break" style="margin-bottom: 1.5rem"><div class="pl-card-body">"Docs with live examples save a ton of time. Copy, paste, done." <small>— Janusz, freelancer</small></div></div>
  <div class="pl-card pl-card-small pl-column-avoid-break" style="margin-bottom: 1.5rem"><div class="pl-card-body">"Light and fast." <small>— Grażyna, agency</small></div></div>
</div>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-column-1-2` … `.pl-column-1-6` | Number of columns (with `@s @m @l @xl` suffixes). |
| `.pl-column-1-1` | A single column — to undo the split from a breakpoint. |
| `.pl-column-divider` | Line between columns. |
| `.pl-column-span` | Element spanning all columns. |
| `.pl-column-avoid-break` | Element isn't split across columns. |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-column-gap` | `var(--pl-gutter)` | Gap between columns. |
