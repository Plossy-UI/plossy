---
title: Plossy for e-commerce
description: Why Plossy fits online stores — product lists swapped by AJAX, carts that refresh themselves, filters, galleries and checkouts — and how to add it to an existing shop without rebuilding the front end.
---

## Why it fits

Online stores rarely get a clean rewrite. The front end is usually a mix of server templates, a platform's own scripts (often jQuery), third-party modules and fragments refreshed by AJAX. Plossy was designed for exactly that:

- **Declarative.** Behavior lives in HTML attributes (`data-pl-quantity`, `data-pl-slider`, `data-pl-filter`), so server templates and CMS blocks can use it without writing JavaScript.
- **No dependencies, no build step.** Two files, loaded next to whatever the platform already uses. Nothing to bundle, nothing that conflicts with jQuery.
- **Made for a changing DOM.** Components inside HTML inserted later — a reloaded product list, a refreshed mini cart, a quick-view modal — start on their own. Removed ones are cleaned up automatically (listeners, timers, tooltips, pending requests), so a page that swaps its content hundreds of times doesn't leak memory.
- **Branding through tokens.** Your brand color, corner radius and shadows are a few CSS variables; one of ten [styles](/docs/start/style/) gives the whole shop a different character.
- **Shop-ready components:** [quantity](/docs/forms/quantity/), [combobox](/docs/forms/combobox/) search with server suggestions, [filter](/docs/interactive/filter/) with sorting, [slider](/docs/interactive/slider/) and [slideshow](/docs/interactive/slideshow/), [lightbox](/docs/overlays/lightbox/) galleries, [offcanvas](/docs/overlays/offcanvas/) carts and filter panels, [stepper](/docs/navigation/stepper/) for checkout, [validation](/docs/forms/validation/) and [rating](/docs/forms/rating/).

See complete pages built only from Plossy in the examples: [shop home](/examples/sklep/), [category](/examples/kategoria/), [product](/examples/produkt/) and [cart and checkout](/examples/koszyk/).

## A cart refreshed by AJAX

The platform returns new HTML for the cart; you replace the old fragment — that's all. The quantity fields, tooltips and accordion inside the new HTML start automatically, and the old instances are destroyed.

```html example
<div class="pl-card" style="max-width: 30rem">
  <div class="pl-card-body" id="demo-shop-cart">
    <p class="pl-text-muted pl-margin-remove">Your cart is empty.</p>
  </div>
  <div class="pl-card-footer">
    <button class="pl-button pl-button-primary" type="button" id="demo-shop-add">Add a product (simulated AJAX)</button>
  </div>
</div>
```

```js example-js
let items = 0;
document.querySelector('#demo-shop-add').addEventListener('click', async () => {
  items++;
  // Imagine this HTML comes from the server: fetch('/cart/fragment').then((r) => r.text())
  await new Promise((resolve) => setTimeout(resolve, 300));
  document.querySelector('#demo-shop-cart').innerHTML = Array.from({ length: items }, (_, i) => `
    <div class="pl-flex pl-flex-middle pl-flex-between pl-gap-small pl-margin-small-bottom">
      <span>Linen pillow #${i + 1}</span>
      <div class="pl-quantity pl-quantity-small" data-pl-quantity="min: 1; max: 9">
        <input type="number" value="1" aria-label="Quantity of pillow ${i + 1}">
      </div>
      <button class="pl-button pl-button-small pl-button-ghost" type="button" data-pl-tooltip="Remove from cart">✕</button>
    </div>`).join('');
  Plossy.notification('Added to cart', { status: 'success' });
});
```

No `init()` calls after the swap, and no `destroy()` before it — the [lifecycle](/docs/start/javascript/) handles both.

## Adding it to an existing shop

1. **Load the files** in the shop's layout — CDN or your own server:

   ```html
   <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.12/dist/plossy.core.min.css">
   <script src="https://cdn.jsdelivr.net/npm/plossy@0.12/dist/plossy.min.js" defer></script>
   ```

   Plossy's own classes all start with `pl-`, so they never collide with a theme that uses Bootstrap. `plossy.core.min.css` has the default style, `plossy.min.css` all ten. Don't add the optional `plossy.bootstrap.min.css` to such a theme.

   **Your theme's styles keep getting overridden?** Use `plossy.layered.min.css` instead. It looks exactly the same as `plossy.min.css`, with one difference: when your theme and Plossy disagree about how something should look, **your theme always wins**. No `!important`, no hunting for stronger selectors.

   ```html
   <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.12/dist/plossy.layered.min.css">
   ```

   Good to know:

   - **The theme wins everywhere** — also with its general styles for links, buttons or headings. If something on a Plossy component looks off after switching, that's usually the theme's style showing through; check those spots once.
   - **Helper classes stay easy to override.** Classes like `.pl-margin-remove` or `.pl-text-center` still work as usual, and your theme can change them with an ordinary rule.
   - **It's a regular `<link>`**, so it also works when the platform merges CSS files into one (like PrestaShop's smart cache).

   For the curious: the file uses CSS cascade layers (`@layer plossy.core, plossy.utilities`). Want Plossy to win in one particular place? Put that rule in your own layer declared after Plossy's: `@layer plossy, overrides;`.

2. **Start with one area** — e.g. the product page gallery or the mini cart — and use `pl-*` classes only there. The rest of the shop keeps working as before.

3. **Set the brand** once:

   ```css
   :root {
     --pl-accent-h: 25;   /* warm orange */
     --pl-accent-c: 0.17;
     --pl-accent-l: 0.62;
   }
   ```

   Need a different look in just one area — a dark mini cart, a promo block in another style? Put `data-pl-theme`, `data-pl-style` or `data-pl-accent` on its container instead of writing override CSS: `<aside data-pl-theme="dark" data-pl-style="glass">`. Everything inside follows, and the rest of the shop stays untouched. With `plossy.core.min.css`, a style other than the default also needs its file, e.g. `presets/glass.min.css`.

4. **Set the language** — `<html lang="…">` decides the language of component texts ("Add", "No results", validation messages). See [Localization](/docs/start/jezyki/).

5. **Hook into events** where the platform needs to know about changes: `pl:change` from quantity, `pl:valid` from validation, `pl:shown` from modals.

For PrestaShop specifically, see [Plossy for PrestaShop](/docs/guides/prestashop/). A working PrestaShop 9.2 store with a theme built on Plossy: [ecommerce.plossyui.com](https://ecommerce.plossyui.com/).

## A button that adapts to the space in a card

A product card can show just the cart icon when there is little room left after laying out the other controls. In this optional example, `@container` checks the width allocated to the button.

```html
<div class="product-actions">
  <div class="product-cart-slot">
    <button class="pl-button pl-button-primary" type="submit" aria-label="Add to cart">
      <span data-pl-icon="shopping-cart" aria-hidden="true"></span>
      <span class="product-cart-label">Add to cart</span>
    </button>
  </div>
</div>
```

```css
.product-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: .5em;
}

.product-cart-slot {
  flex: 1 1 0;
  min-inline-size: 44px;
  container: product-cart / inline-size;
}

.product-cart-slot > button {
  min-inline-size: 44px;
  min-block-size: 44px;
}

.product-cart-label {
  white-space: nowrap;
}

@container product-cart (width < 10em) {
  .product-cart-slot > button {
    inline-size: 44px;
    padding-inline: 0;
  }

  .product-cart-label {
    display: none;
  }
}
```

Place the existing quantity field and any other controls beside `.product-cart-slot`. Keep your cart button’s existing attributes and behavior. Adjust the `10em` threshold for your font, spacing and longest label. The `aria-label` gives the button a name when the text is hidden. The row can wrap when there is too little space for a 44 px button.

## Performance

In the prerelease build provisionally labeled Plossy 0.9.2 RC, on an Intel Core i9-12900H with Chromium 159 at native CPU speed, median insertion and removal took **16.4 ms** and **8.9 ms** for **100 cards**. For **1,000 cards** (3,000 components), they took **145.0 ms** and **49.0 ms**. The 90th percentiles for 1,000 cards were **193.1 ms** and **63.3 ms**, respectively. The historical 0.4 measurement used a Ryzen 9 7900. [Benchmark method](/docs/start/quality/#running-locally).

## Honest limits

- **Not a store platform.** Plossy is the UI layer: it doesn't render products, manage a cart or talk to your API — your platform does, Plossy makes the result interactive.
- **Modern browsers only** (current Chrome, Edge, Firefox, Safari). If your analytics show a meaningful share of very old browsers, test first.
- **Sizes:** the full CSS is <!-- size:css -->76 kB<!-- /size --> gzipped, the core <!-- size:core -->72 kB<!-- /size --> and the JavaScript <!-- size:js -->107 kB<!-- /size --> (all components and icons). This is more than a minimal toolkit, but it eliminates the need for separate slider, gallery, datepicker and select libraries, which can significantly increase the application's total CSS and JavaScript footprint.
