---
title: JavaScript
description: Components start on their own from data-pl-* attributes. When you need more, there's a simple API, events, and a way to write your own components.
---

## Automatic setup

An attribute is all it takes. Plossy watches the document, so elements added later (e.g. via AJAX) get set up too.

```html
<div class="pl-accordion" data-pl-accordion>…</div>
```

## Options

Pass options in the attribute value as `key: value` pairs separated by semicolons. Write multi-word names with hyphens. Types (numbers, `true` / `false`) are detected automatically; you can also use JSON.

```html
<div data-pl-accordion="multiple: true; duration: 200">…</div>
<div data-pl-accordion='{"multiple": true, "duration": 200}'>…</div>
```

Many components have a primary option — then the value on its own is enough:

```html
<button data-pl-toggle="#panel">Show</button>
<span data-pl-icon="heart"></span>
<button data-pl-tooltip="Save changes">…</button>
```

Only the component's own options are read from the attribute — unknown keys are ignored. Numbers and choices are checked too: a value out of range (e.g. `length: 999` in the OTP field) is clamped and an invalid one falls back to the default, with a hint in the console. Options that insert HTML (`html` in tooltip and popover) work only from JavaScript, because attributes sometimes come from users.

### Hints in your editor

Plossy ships attribute hints: type `data-pl-` and your editor lists the components, with their options and a link to the docs.

- **JetBrains** (WebStorm, PhpStorm…) — works on its own after `npm install plossy`.
- **VS Code** — add to `.vscode/settings.json`:

```json
{ "html.customData": ["./node_modules/plossy/dist/plossy.html-data.json"] }
```

## API

The global `Plossy` object has a function for every component. It returns the existing instance or creates a new one.

```js
const modal = Plossy.modal('#terms');
modal.show();

// Create with options on an element without the attribute
Plossy.accordion(document.querySelector('.faq'), { multiple: true });
```

**Want to change options of a component that's already running?** Use `configure()`. It keeps the same component and just restarts it with the new settings:

```js
Plossy.slider('#hero').configure({ autoplay: false });
```

Good to know: `configure()` really restarts the component — an open modal closes and the component starts again from its initial state. The element and the instance stay the same, and so do event listeners you added yourself.

Calling `Plossy.slider('#hero', { … })` again won't do that — the component is already running, so you get it back unchanged (and a hint in the browser console).

Not sure which version you have? `Plossy.version` tells you — handy to include when reporting a bug.

## Lifecycle

When a component's element is removed from the document (content swapped via AJAX, a route change in an SPA, `remove()`), Plossy calls `destroy()` for you — for every instance in the removed fragment, including ones created from code. Listeners are detached, observers and timers stopped, and floating elements (e.g. tooltips) removed.

- **Moving doesn't destroy.** An element moved somewhere else (`append`, sorting, filtering) keeps its instance. The same goes for an element detached and reinserted within the same task — even after `await` on a promise that's already resolved. If you wait for the network, a timer, an animation frame or an event between detaching and reinserting, the instance is destroyed and then restored (see below) — unless you use `data-pl-persist`.
- **Back in the document.** An element detached for longer (e.g. during an AJAX request) and inserted again gets the same instance back, with its original options — a reference held in your code keeps working. The instance does start fresh, though: whatever is in your HTML (field values, checked boxes) stays, but the component's own state resets — a carousel goes back to the first slide, an upload's list of selected files is cleared.
- **An explicit `destroy()`** is final: after reinsertion the element won't get its code-created instance back (a component from a `data-pl-…` attribute will start over). Further `destroy()` calls do nothing.
- **What `destroy()` leaves.** It removes behavior, listeners and the elements the component created. The state the user reached (an open section, the active tab) and the accessibility attributes on your own elements (`role`, `aria-expanded`, `tabindex`) stay as they are.

```js
const slider = Plossy.slider('#featured');
const view = document.querySelector('#view');
view.remove();               // a moment later: slider.destroy() — automatically
container.append(view);      // the same `slider` object keeps working
```

When a view should survive being detached along with its state (e.g. SPA tabs kept in memory, a cart fragment set aside during a request), mark the set-aside element itself with `data-pl-persist`, or the container you take the children out of. Plossy won't destroy those instances — if the fragment never comes back, call `destroy()` yourself. To bring back the old page-wide behavior — no automatic destroying — set `Plossy.config.autoDestroy = false`.

```html
<section data-pl-persist>…</section>   <!-- a detached section keeps its instances -->
<main data-pl-persist>…</main>         <!-- so do children taken out of <main> -->
```

You can also set the attribute just for the duration of an operation:

```js
cart.setAttribute('data-pl-persist', '');
cart.remove();
const html = await fetch('/cart').then((r) => r.text()); // as long as it takes
container.append(cart);
cart.removeAttribute('data-pl-persist');
```

## Events

Components dispatch events prefixed with `pl:`. They bubble, so you can listen higher up the tree; `event.detail.component` points to the instance. `before…` events can be canceled; destroying or reconfiguring the component in such a listener cancels the action too.

```js
document.querySelector('#terms').addEventListener('pl:beforehide', (event) => {
  if (!formSaved) event.preventDefault();
});

document.addEventListener('pl:shown', (event) => {
  console.log('Shown', event.target, event.detail.component);
});
```

| Event | When |
| --- | --- |
| `pl:beforeshow` / `pl:beforehide` | Before showing / hiding (cancelable). |
| `pl:show` / `pl:hide` | Animation starts. |
| `pl:shown` / `pl:hidden` | Animation ends. |

## Your own component

A component is a class that extends `Plossy.Component`. Once registered, it works just like the built-in ones: with a `data-pl-…` attribute, options and a function on `Plossy`.

```html example center
<button class="pl-button" type="button" data-pl-clicker="step: 5">Clicked 0 times</button>
```

```js example-js
class Clicker extends Plossy.Component {
  static defaults = { step: 1 };

  init() {
    this.count = 0;
    this.on(this.el, 'click', () => {
      this.count += this.options.step;
      this.el.textContent = `Clicked ${this.count} times`;
      this.emit('change', { count: this.count });
    });
  }
}

Plossy.register('clicker', Clicker);
```

Names are lowercase words with hyphens (`my-widget` → `Plossy.myWidget()`). A name that's already taken — by another component or by the API itself, like `version` or `util` — throws an error, so nothing gets replaced by accident.

| Member | Description |
| --- | --- |
| `static defaults` | Default options; only these keys are read from the attribute. |
| `static primary` | Name of the option that takes the attribute's bare value. |
| `static schema` | Optional rules: `{ size: { type: 'number', min: 1, max: 10, integer: true }, mode: { values: ['a', 'b'] } }`. A wrong value falls back to the default, an out-of-range number is clamped — with a console warning. |
| `static scriptOnly` | Options accepted only from JavaScript, never from the attribute (e.g. ones that insert HTML). |
| `static sameOrigin` | Address options: the attribute accepts only addresses on the same origin, JavaScript accepts any. |
| `init()` | Entry point; set up instance state here. |
| `this.el`, `this.options` | The element and the merged options. |
| `this.on(target, type, fn)` | A listener cleaned up automatically in `destroy()`. |
| `this.onDestroy(fn)` | Your own cleanup: timers, observers, elements added to `body`. |
| `this.signal` | An `AbortSignal` aborted in `destroy()` — for `fetch()` and checks after `await`. |
| `this.emit(type, detail, cancelable)` | Dispatches `pl:{type}`; returns `false` if canceled. |

## TypeScript

The package includes type declarations (`dist/plossy.d.ts`) — your editor suggests every component's options and methods, and the compiler catches typos. Nothing extra to install.

```ts
import Plossy, { type PlossyEvent } from 'plossy';

const quantity = Plossy.quantity('#quantity', { min: 1, max: 10 });
quantity?.step(1);

document.addEventListener('pl:change', (event) => {
  console.log(event.detail.value, event.detail.component);
});

// When you want to describe the event payload precisely:
function onChange(event: PlossyEvent<{ value: number; previous: number }>) {
  console.log(event.detail.value - event.detail.previous);
}
```

Component functions like `Plossy.modal()` return `null` when the element doesn't exist — hence the `?.` in the example. Option types are available as `{Component}Options` (e.g. `ModalOptions`, `SliderOptions`).

Registered [your own component](#your-own-component)? Tell TypeScript about it once, and `Plossy.myWidget()` gets the same hints as the built-in ones:

```ts
import { type Factory } from 'plossy';

declare module 'plossy' {
  interface PlossyCustomComponents {
    myWidget: Factory<MyWidget, { size: number }>;
  }
}
```

## Utilities

`Plossy.util` holds the helper functions the components use — handy in your own code too. The ones below are public: they keep working the same way within a major version. Other helpers you may find there are internal and can change in any release.

| Function | Description |
| --- | --- |
| `toggleHeight(el, show)` | Smoothly expands / collapses an element. |
| `place(floating, reference, options)` | Positions a floating element relative to another (with flipping and shifting to stay within the edges). |
| `autoPlace(…)` | Same as above, updating on scroll; returns a stop function. |
| `showLayer(el)` / `hideLayer(el)` | Shows an element in the top layer (Popover API). |
| `lockScroll()` / `unlockScroll()` | Locks page scrolling. |
| `animateClass(el, className)` | Adds a class, waits for the animation to end, then removes it. |
| `focusables(el)` | List of focusable elements. |
| `debounce(fn, ms)`, `rafThrottle(fn)` | Limit how often a function is called. |
| `animationsDone(el)` | Promise resolved when the element's running CSS animations and transitions finish. |
| `t(key, vars, el)`, `langOf(el)` | UI text in the element's language and its language tag (see [Localization](/docs/start/jezyki/)). |
| `prefersReducedMotion()`, `isRtl(el)` | Reduced motion setting; whether the element is in right-to-left text. |
