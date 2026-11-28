---
title: Building design systems with Plossy
description: Using Plossy as the foundation of your own design system — tokens instead of overrides, a custom style preset, themes per section, and a way to ship it to every product in your company.
---

## Why build on Plossy

A design system needs a consistent foundation that every product can adopt without a rewrite. Plossy gives you one that's already tested:

- **Tokens all the way down.** Colors, radii, borders, shadows, spacing, typography and motion are CSS variables (`--pl-*`). Your brand is a set of values, not a fork.
- **Styles (presets).** A style is one CSS block that changes the character of every component — the [ten built-in styles](/docs/start/style/) show how far it can go. Your design system can be the eleventh.
- **Scoped theming.** `data-pl-theme` and `data-pl-style` work on any element, so a dark promo section or a partner-branded widget lives on the same page without conflicts.
- **Accessible by default.** Contrast of text and UI color pairs is tested in every style and theme (at least 4.5:1), and components are audited with axe-core.
- **No build step.** Teams consume the system as plain CSS and HTML — server templates, CMSs and SPAs alike.

## Your brand as a style

Define a style once, apply it with one attribute:

```html example center
<div class="pl-card" data-pl-style="acme" style="max-width: 24rem">
  <div class="pl-card-body">
    <p class="pl-card-meta">Acme Design System</p>
    <h3 class="pl-card-title">Quarterly report</h3>
    <p class="pl-card-text">Same components, your brand: color, shape, depth and type.</p>
    <button class="pl-button pl-button-primary" type="button">Open report</button>
    <button class="pl-button" type="button">Share</button>
  </div>
</div>
```

```css example-css
[data-pl-style='acme'] {
  --pl-accent-h: 165;
  --pl-accent-c: 0.13;
  --pl-accent-l: 0.5;
  --pl-radius-sm: 3px;
  --pl-radius-md: 4px;
  --pl-radius-lg: 6px;
  --pl-border-width: 1px;
  --pl-font-display: Georgia, 'Times New Roman', serif;
}
```

The [theme builder](/kreator/) generates this block for you — pick a style, tune the accent, shape and fonts, and copy the CSS. See all available knobs in [Themes and tokens](/docs/start/motywy/) and [Styles](/docs/start/style/).

## Shipping it to your products

1. **One file per design system** — e.g. `acme.css` with your style block (and fonts), published in your internal package or CDN.
2. **Products load Plossy + your file:**

   ```html
   <html lang="en" data-pl-style="acme" data-pl-theme="auto">
   <link rel="stylesheet" href="plossy.core.min.css">
   <link rel="stylesheet" href="acme.css">
   <script src="plossy.min.js" defer></script>
   ```

3. **Version it** together with Plossy: when you update Plossy, re-run your visual checks (the Plossy repository includes a Playwright setup you can borrow — contrast, accessibility and screenshot tests).
4. **Document the system** by linking to Plossy's component pages and adding only what's specific to you: brand rules, do's and don'ts, approved patterns.

## Adding your own components

Custom components register on the same base and get the lifecycle, options parsing and events for free — see [JavaScript → Your own component](/docs/start/javascript/). Keep their texts in a language file with `Plossy.addLocale()` so they're translatable like the built-in ones ([Localization](/docs/start/jezyki/)).

## Honest limits

- **No Figma library yet.** Designers work from the docs and the theme builder; there's no official design kit.
- **Tokens, not Sass.** Customization happens through CSS variables; there's no Sass API for generating partial builds.
- **Component markup is Plossy's.** You can restyle everything through tokens and your own CSS, but structural changes (different HTML for a component) mean writing your own component.
- **Young project** — version 0.x. Pin the version you ship and review the [changelog](https://github.com/plossy-ui/plossy/blob/main/CHANGELOG.md) before updating.
