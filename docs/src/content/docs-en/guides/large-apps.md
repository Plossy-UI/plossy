---
title: Plossy for large web applications
description: Using Plossy in big, long-lived interfaces — dashboards, admin panels, SPAs and micro-frontends — where views come and go all day. Lifecycle, memory, types, tests and the limits you should plan for.
---

## What matters at scale

In a large application, the UI layer has to survive thousands of view changes without leaking memory, stay predictable for many developers, and not dictate the rest of the stack. Plossy's answers:

- **Automatic lifecycle.** Components start when their HTML appears and are destroyed when it's removed — listeners on `window`/`document`, observers, timers, floating tooltips and pending requests included. Moving an element (sorting, re-parenting) keeps its instance. Details: [JavaScript → Lifecycle](/docs/start/javascript/).
- **Framework-agnostic.** It works with server-rendered pages, SPA routers, web components and micro-frontends — anything that produces HTML. Plossy never owns your data or your routing.
- **One API for everything:** `data-pl-*` attributes in markup, `Plossy.{component}(el)` in code, `pl:*` events that bubble, and [custom components](/docs/start/javascript/) on the same base.
- **TypeScript types** for every component's options and methods ship with the package.
- **Tested in CI.** Playwright discovers 705 tests locally and 685 in CI configuration. The CI jobs use Chromium, Firefox and WebKit, with browser-specific skips. [Quality & Testing](/docs/start/quality/)

## Views kept in memory

SPAs often cache views instead of rebuilding them. Mark the cached element with `data-pl-persist` and its components keep their state while detached — here, the quantity and the switch keep their values when you switch tabs:

```html example
<div class="pl-subnav pl-subnav-pill pl-margin-bottom" id="demo-app-nav">
  <button class="pl-button pl-button-small pl-button-primary" type="button" data-view="orders">Orders</button>
  <button class="pl-button pl-button-small" type="button" data-view="settings">Settings</button>
</div>
<div id="demo-app-outlet"></div>

<template id="demo-app-views">
  <section data-view="orders" data-pl-persist>
    <p>Order #1042 — change the quantity, switch tabs and come back.</p>
    <div class="pl-quantity" data-pl-quantity="min: 1; max: 20"><input type="number" value="3" aria-label="Quantity"></div>
  </section>
  <section data-view="settings" data-pl-persist>
    <p>Settings view — rendered once, kept in memory.</p>
    <label class="pl-form-check"><input class="pl-switch" type="checkbox" role="switch" checked> Email notifications</label>
  </section>
</template>
```

```js example-js
const outlet = document.querySelector('#demo-app-outlet');
const views = Object.fromEntries(
  [...document.querySelector('#demo-app-views').content.children].map((view) => [view.dataset.view, view]),
);
const show = (name) => {
  outlet.replaceChildren(views[name]); // the previous view is detached, not destroyed (data-pl-persist)
  document.querySelectorAll('#demo-app-nav [data-view]').forEach((button) => {
    button.classList.toggle('pl-button-primary', button.dataset.view === name);
  });
};
document.querySelectorAll('#demo-app-nav [data-view]').forEach((button) => {
  button.addEventListener('click', () => show(button.dataset.view));
});
show('orders');
```

Without `data-pl-persist`, detached views are destroyed and the same instance comes back fresh when re-inserted — the right default for most routers. When a cached view is gone for good, call `destroy()` on its components yourself.

## Your own components, safely

Custom components get the same lifecycle. Use `this.on()` for listeners, `this.onDestroy()` for cleanup and `this.signal` for anything asynchronous:

```js
class OrderStatus extends Plossy.Component {
  static defaults = { url: '' };

  async init() {
    const { signal } = this;                 // aborted on destroy()
    const response = await fetch(this.options.url, { signal });
    if (signal.aborted) return;
    this.el.textContent = (await response.json()).status;
    this.on(window, 'online', () => this.init()); // removed automatically
  }
}

Plossy.register('order-status', OrderStatus); // <span data-pl-order-status="url: /api/orders/1042">
```

## With React, Vue or Svelte

Plossy watches the DOM, so components inside JSX or templates start on their own — use the same `data-pl-*` attributes and listen to `pl:*` events with refs. Keep Plossy for leaf UI (tooltips, modals, sliders, form widgets) and let the framework own state and rendering. Avoid letting both libraries change the same element's children. Step-by-step guides: [Plossy with React](/docs/guides/react/), [Plossy with Vue 3](/docs/guides/vue/) and [Plossy with Tailwind CSS](/docs/guides/tailwind/).

## Performance

In the prerelease build provisionally labeled Plossy 0.9.2 RC, on an Intel Core i9-12900H with Chromium 159 at native CPU speed, median insertion and removal took **16.4 ms** and **8.9 ms** for **100 cards**. For **1,000 cards** (3,000 components), they took **145.0 ms** and **49.0 ms**. The 90th percentiles for 1,000 cards were **193.1 ms** and **63.3 ms**, respectively. The historical 0.4 measurement used a Ryzen 9 7900. [Benchmark method](/docs/start/quality/#running-locally).

## Honest limits

- **Not an application framework** — no state management, data binding, routing or rendering. Plossy is the component layer.
- **Bundle:** the full JavaScript is <!-- size:js -->107 kB<!-- /size --> (gzipped) with all components and icons. With a bundler you can [import single components](/docs/start/wprowadzenie/) — e.g. `plossy/modal` is about <!-- size:module -->17 kB<!-- /size --> including the shared core.
- **Young project** — version 0.x, one maintainer. The public API is documented and changes are listed in the changelog with a way to keep the old behavior, but plan for minor-version updates.
- **Modern browsers only** (current Chrome, Edge, Firefox, Safari).
