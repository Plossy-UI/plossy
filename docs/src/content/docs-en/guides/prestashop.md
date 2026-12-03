---
title: Plossy for PrestaShop
description: Adding Plossy to a PrestaShop 1.7 / 8 / 9 theme — through theme.yml or a module — and why it works well with the platform's AJAX (cart, product variants, faceted search). With the real limits of mixing it into the Classic theme.
---

## Why it works with PrestaShop

PrestaShop's front office refreshes large parts of the page with AJAX: the cart preview after "Add to cart", the product block after picking a variant, and the product list after using faceted search. Every refresh replaces HTML — which is exactly where most UI libraries lose their initialized components.

Plossy doesn't care where the HTML came from. Components inside a refreshed fragment start on their own, and the replaced ones are cleaned up — **no handlers for `updateCart`, `updatedProduct` or `updateProductList` are needed** just to re-initialize sliders, quantity fields or tooltips.

> **See it live:** [ecommerce.plossyui.com](https://ecommerce.plossyui.com/) is a working PrestaShop 9.2 store with a theme built on Plossy — cart, product variants, filtering and checkout included.

Other good fits:

- **Smarty templates stay readable** — behavior is an attribute (`data-pl-slider`, `data-pl-quantity="min: 1"`), not a script per template.
- **No conflict with jQuery** — Plossy has no dependencies and doesn't touch `$`.
- **Prefixed classes** — `pl-*` never collides with the theme's or modules' classes.
- **Language from the shop** — Classic renders `<html lang="pl-PL">` (or another locale); component texts follow it automatically (see [Localization](/docs/start/jezyki/)).

## Option A: in the theme (`config/theme.yml`)

Copy `plossy.core.min.css` and `plossy.min.js` from the npm package (`node_modules/plossy/dist/`) to your theme's `assets/` folder and register them:

```yaml
assets:
  css:
    all:
      - id: plossy
        path: assets/css/plossy.core.min.css
        media: all
        priority: 10      # before the theme's own CSS, so the theme wins on plain elements
  js:
    all:
      - id: plossy
        path: assets/js/plossy.min.js
        position: bottom
        priority: 200
```

After changing `theme.yml`, clear the cache (*Advanced Parameters → Performance → Clear cache*). Use a child theme so updates of the parent theme don't overwrite your changes.

## Option B: in a module

Handy when you can't (or don't want to) touch the theme — e.g. a module that adds a Plossy-based widget:

```php
public function hookActionFrontControllerSetMedia()
{
    $this->context->controller->registerStylesheet(
        'plossy',
        'modules/' . $this->name . '/views/css/plossy.core.min.css',
        ['media' => 'all', 'priority' => 10]
    );
    $this->context->controller->registerJavascript(
        'plossy',
        'modules/' . $this->name . '/views/js/plossy.min.js',
        ['position' => 'bottom', 'priority' => 200]
    );
}
```

Register the hook in `install()` (`$this->registerHook('actionFrontControllerSetMedia')`).

## Using it in templates

A product miniature with a quick-view modal and a tooltip — in a `.tpl` file it's plain HTML with Smarty variables:

```html example
<article class="pl-card" style="max-width: 20rem">
  <figure class="pl-card-media"><img src="/img/photo-3.svg" alt="" width="1200" height="800"></figure>
  <div class="pl-card-body">
    <h3 class="pl-card-title">Linen throw</h3>
    <p class="pl-card-text pl-text-muted">Natural linen, 130 × 180 cm.</p>
    <div class="pl-flex pl-flex-middle pl-gap-small">
      <div class="pl-quantity pl-quantity-small" data-pl-quantity="min: 1; max: 10"><input type="number" value="1" aria-label="Quantity"></div>
      <button class="pl-button pl-button-primary pl-button-small" type="button" data-pl-modal-open="#demo-ps-quickview">Quick view</button>
      <button class="pl-button pl-button-small pl-button-ghost" type="button" data-pl-tooltip="Add to wishlist">♡</button>
    </div>
  </div>
</article>

<dialog class="pl-modal" id="demo-ps-quickview" data-pl-modal>
  <div class="pl-modal-dialog">
    <div class="pl-modal-header">
      <h2 class="pl-modal-title">Linen throw</h2>
      <button class="pl-close" type="button" aria-label="Close" data-pl-modal-close></button>
    </div>
    <div class="pl-modal-body"><p>In the theme, the title would be <code>{$product.name}</code> and the text <code>{$product.description_short nofilter}</code>.</p></div>
  </div>
</dialog>
```

## Quantity fields

Put Plossy on the shop's own field instead of mirroring values between two inputs. On the product page keep the `id` PrestaShop's core reads the quantity from:

```html
<div class="pl-quantity" data-pl-quantity>
  <input type="number" id="quantity_wanted" name="qty" value="1" min="1" aria-label="Quantity">
</div>
```

The field sends the native `input` and `change` events like a plain number input, so the theme's script reacts to the − / + buttons without extra code: Classic listens to `change` through jQuery, Hummingbird to `input`, `change` and `blur`. `change` comes once per finished interaction — holding a button makes one request, not a dozen.

- **One handler per field.** Remove the theme's own steppers from the template: Bootstrap TouchSpin in Classic, the `js-increment-button` / `js-decrement-button` buttons in Hummingbird. With both in place the field gets two sets of buttons.
- **Values set by the core are respected.** After "Add to cart" the core resets the field with jQuery `.val(1)`, which sends no event. Plossy counts the next step from what the field shows; call `Plossy.quantity(field).refresh()` if the buttons should update right away.
- **In the cart**, send the update on the field's `change` event. The core then replaces the whole cart list with new HTML, and the quantity fields in it start on their own.

To react to every step (e.g. a live subtotal), listen to `pl:change` — see [Quantity](/docs/forms/quantity/).

## PrestaShop 9 and Hummingbird

PrestaShop 9.2 ships two themes: Classic (Bootstrap 4 with jQuery widgets) and Hummingbird (Bootstrap 5.3). What this guide says about Classic applies to Hummingbird as well:

- **Load `plossy.core.min.css` or `plossy.pure.min.css`, not `plossy.min.css`.** Hummingbird uses Bootstrap's class names too, so the Bootstrap layer would restyle its `.btn`, `.card` and `.form-control`.
- **Hummingbird's own widgets stay** — its modals, dropdowns and offcanvas are Bootstrap 5. Replace them with Plossy components template by template.
- **Language works the same** — Hummingbird renders `<html lang="{$language.locale}">`.
- **Quantity fields** have their own markup and script in Hummingbird (`components/qty-input.tpl`) — see [Quantity fields](#quantity-fields) above.

## Honest limits

- **Mixing Plossy into Classic changes plain elements.** Plossy's core includes a base stylesheet for `body`, headings, links, lists and form elements. Loaded into Classic, it adjusts typography and spacing across the shop. Loading Plossy *before* the theme's CSS (`priority: 10`) lets Classic win wherever it defines its own styles, but expect to review the pages. To make Classic win everywhere, whatever its selectors, load `plossy.layered.min.css` instead (Plossy inside CSS cascade layers; it also survives *Smart cache for CSS*) — see [Adding it to an existing shop](/docs/guides/ecommerce/#adding-it-to-an-existing-shop). The cleanest result is a theme built with Plossy from the start.
- **Don't load `plossy.min.css` (with the Bootstrap layer) into Classic** — Classic ships Bootstrap 4, and the layer would restyle its `.btn`, `.card` and `.form-control`. Use `plossy.core.min.css`, `plossy.pure.min.css` if you want all ten styles, or `plossy.layered.min.css` if Classic should always win.
- **Classic's own JavaScript widgets stay** — its product images, modals and dropdowns are Bootstrap 4 + jQuery. Replace them with Plossy components template by template, or leave them be.
- **Admin (back office) isn't a target** — Plossy is for the shop front.
