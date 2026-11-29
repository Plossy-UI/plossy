---
title: Plossy for PrestaShop
description: Adding Plossy to a PrestaShop 1.7 / 8 theme — through theme.yml or a module — and why it works well with the platform's AJAX (cart, product variants, faceted search). With the real limits of mixing it into the Classic theme.
---

## Why it works with PrestaShop

PrestaShop's front office refreshes large parts of the page with AJAX: the cart preview after "Add to cart", the product block after picking a variant, and the product list after using faceted search. Every refresh replaces HTML — which is exactly where most UI libraries lose their initialized components.

Plossy doesn't care where the HTML came from. Components inside a refreshed fragment start on their own, and the replaced ones are cleaned up — **no handlers for `updateCart`, `updatedProduct` or `updateProductList` are needed** just to re-initialize sliders, quantity fields or tooltips.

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

When you need to react to Plossy from PrestaShop's scripts (or the other way round), events meet on `document`:

```js
// Quantity changed in a Plossy field → update PrestaShop's own input
document.addEventListener('pl:change', (event) => {
  const input = event.target.closest('.product-quantities')?.querySelector('#quantity_wanted');
  if (input) input.value = event.detail.value;
});
```

## Honest limits

- **Mixing Plossy into Classic changes plain elements.** Plossy's core includes a base stylesheet for `body`, headings, links, lists and form elements. Loaded into Classic, it adjusts typography and spacing across the shop. Loading Plossy *before* the theme's CSS (`priority: 10`) lets Classic win wherever it defines its own styles, but expect to review the pages. To make Classic win everywhere, whatever its selectors, load `plossy.layered.min.css` instead (Plossy inside CSS cascade layers; it also survives *Smart cache for CSS*) — see [Adding it to an existing shop](/docs/guides/ecommerce/#adding-it-to-an-existing-shop). The cleanest result is a theme built with Plossy from the start.
- **Don't load `plossy.min.css` (with the Bootstrap layer) into Classic** — Classic ships Bootstrap 4, and the layer would restyle its `.btn`, `.card` and `.form-control`. Use `plossy.core.min.css`, `plossy.pure.min.css` if you want all ten styles, or `plossy.layered.min.css` if Classic should always win.
- **Classic's own JavaScript widgets stay** — its product images, modals and dropdowns are Bootstrap 4 + jQuery. Replace them with Plossy components template by template, or leave them be.
- **Admin (back office) isn't a target** — Plossy is for the shop front.
- **Live demo coming** — a full Classic theme rebuilt with Plossy classes is planned as a real-world example; until then, see the [shop examples](/examples/sklep/).
