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

Tooltip, Popover and Notification separate text from configuration. Put the literal text in `data-pl-tooltip`, `data-pl-popover` or `data-pl-notification` and keep application-controlled settings in the corresponding `-options` attribute. [Markup migration](/docs/guides/migration/#tooltip-popover-notification)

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
- **What `destroy()` leaves.** It removes behavior, listeners and the elements the component created. Built-in components follow one rule: `destroy()` undoes everything the component added — including classes, attributes (`role`, `aria-*`, `tabindex`, generated `id`s) and inline styles on your own elements — and keeps what the user did: an open section, the active tab, the order after sorting, a filter result, a field's value. An attribute that was in the HTML before the component started returns to its value. Your own components get the same behavior through `this.attr()`, `this.addClass()`, `this.toggleClass()`, `this.toggleToken()` and `this.style()`.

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

### Focus and status after replacing a fragment

Capture focus immediately before replacing the content. Use a stable `data-pl-focus-key`, an ID or a unique field name and value inside the fragment. After inserting the new content, initialize any new components and call the returned function. If you also replaced the container, pass the new container to `restoreFocus(newContainer)`.

```js
const restoreFocus = Plossy.captureFocus(filters);
filters.replaceChildren(nextControls);
Plossy.scan(filters);
restoreFocus();
Plossy.announce(`Results: ${total} products.`);
```

The example assumes `nextControls` and `total` come from the completed update. Focus is restored when there is one matching control that can receive focus and no other control has focus when you call the restore function. If focus moved elsewhere and has since returned to `body`, restoration is still possible. The restore function returns `false` if it can't restore focus. The application can then choose a fallback if focus was lost.

`Plossy.announce(message)` updates a persistent status region outside the replaced content without moving focus. Independent Plossy bundles share the page's region and each native modal dialog's region. The message goes to the native modal that contains focus, or to the only open native modal even when no control has focus. With several open native modals and focus in none of them, the call skips the message. Pass plain text in the page's language.

### Starting, stopping and cleaning up

Plossy starts by itself, so most pages never need this. In a micro-frontend, an embedded widget or a test you can control it:

| Call | What it does |
| --- | --- |
| `Plossy.start()` | Scans the document and starts watching it for added and removed elements. Runs automatically when the script loads. |
| `Plossy.stop()` | Stops watching. Components that are running keep working; only instances of elements that had already left the document before the call are destroyed. `start()` scans and watches again. |
| `Plossy.scan(root)` | Starts the components inside `root` once — useful while Plossy is stopped. |
| `Plossy.destroy(root)` | Destroys every instance inside `root` (the root element included; the whole document when called without it). Final, like calling `destroy()` on each instance. |

Stopping and destroying are separate on purpose: `stop()` alone leaves the page as it is, `destroy(root)` alone cleans a fragment while Plossy keeps watching the rest. To unmount an embedded app completely, call both:

```js
Plossy.stop();
Plossy.destroy(appRoot);
```

### Attributes changed later

By default Plossy reacts to elements being added and removed, not to `data-pl-*` attributes changing on an element that's already there. To change options of a running component use `configure()`; to start one on an existing element call `Plossy.tooltip(el)` or `Plossy.scan(el)`.

If you'd rather have attributes drive everything, turn it on:

```js
Plossy.config.observeAttributes = true;

el.setAttribute('data-pl-tooltip', 'Hello');          // starts the tooltip
el.setAttribute('data-pl-tooltip', 'Hello again');    // restarts it with the new options
el.removeAttribute('data-pl-tooltip');                // destroys it
```

It's off by default because every change restarts the component (just like `configure()`), and a framework that re-renders attributes often would restart components more than you expect. Removing the attribute doesn't destroy an instance you created from code.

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
| `static schema` | Optional rules — see [Option rules](#option-rules) below. A wrong value falls back to the default, an out-of-range number is clamped — with a console warning. |
| `static scriptOnly` | Options accepted only from JavaScript, never from the attribute (e.g. ones that insert HTML). |
| `static sameOrigin` | Address options: the attribute accepts only addresses on the same origin, JavaScript accepts any. |
| `init()` | Entry point; set up instance state here. |
| `this.el`, `this.options` | The element and the merged options. |
| `this.on(target, type, fn)` | A listener cleaned up automatically in `destroy()`. |
| `this.attr(el, name, value)`, `this.addClass(el, …names)`, `this.toggleClass(el, name, force)`, `this.toggleToken(el, attribute, token, force)`, `this.style(el, property, value)` | Change an element so that `destroy()` puts it back: the attribute or inline style returns to its value from before the component (with its `!important`), added classes are removed and toggled ones return to their earlier state. `toggleToken()` adds or removes one value of a space-separated attribute such as `aria-describedby` and leaves the other values alone — use it instead of `attr()` for attributes several components add to. Use them instead of `setAttribute` / `classList.add` / `el.style` for anything written on elements you didn't create. Two components can change the same attribute, class or style: when one is destroyed the other's value stays, and the original returns after the last one. A value written in the meantime by other code (the app, a framework) belongs to that code: `destroy()` leaves it alone, and when another component writes after it, that value is what returns when the component is destroyed. Styles that share a declaration (`margin` and `margin-top`, `overflow` and `overflow-y`) are handled together: the later write wins, and destroying either component leaves the other's value in place, in any order. After `destroy()` the helpers do nothing. Elements removed from the document for good are forgotten by the component; ones moved within the same task keep the changes. Use one helper per attribute: don't write `class`, `style` or a token list through `attr()` while other code uses `addClass()`, `style()` or `toggleToken()` on it. |
| `this.onDestroy(fn)` | Your own cleanup: timers, observers, elements added to `body`. |
| `this.signal` | An `AbortSignal` aborted in `destroy()` — for `fetch()` and checks after `await`. |
| `this.emit(type, detail, cancelable)` | Dispatches `pl:{type}`; returns `false` if canceled. |

### Option rules

`static schema` checks options wherever they come from — the attribute, JSON or JavaScript:

```js
static schema = {
  size: { type: 'number', min: 1, max: 10, integer: true },
  mode: { values: ['a', 'b'] },
  loop: { type: 'boolean' },
  label: { type: 'string' },
  items: { type: 'array', nullable: true },
  duration: { type: 'number', min: 0, values: ['auto'] },
  panel: { type: ['target', 'element'], nullable: true },
  target: { type: 'string', validate: (value) => value.startsWith('#') || 'must be an id selector' },
};
```

| Rule | Accepts |
| --- | --- |
| `type: 'number'` | A number or numeric text; `min`, `max` clamp it, `integer` rounds it. |
| `type: 'boolean'` | Only `true` or `false` — not `1`, `"yes"` or an empty value. |
| `type: 'array'`, `'object'`, `'function'`, `'element'`, `'date'` | Exactly that kind of value (`element` is a DOM element, `date` a `Date` object). |
| `type: 'string'` | Text. Attribute values such as `0012`, `true` and `false` keep their spelling. |
| `type: 'selector'` | Text that `querySelector()` accepts. |
| `type: 'target'` | A selector the way components take targets: also `next`, `prev`, `parent`, `> .child` and `!.ancestor`. |
| `type: 'placement'` | `top`, `bottom`, `left` or `right`, alone or with `-start`, `-end`, `-center`. |
| `type: 'class'` | One class name, without spaces. |
| `type: […]` | A value of any of the listed types. When `number` and a text type are both accepted, a bare number in declarative option syntax is parsed as a number. Quote the value to pass text. JSON and JavaScript preserve explicitly typed values. |
| `values: […]` | One of the listed values — on its own, or in addition to `type` (`duration` above takes a number or `'auto'`). |
| `nullable: true` | Accepts unquoted `null` as a control value. For a text option, quote `'null'` to pass the word itself. An empty value counts as `null` when the option accepts no text. |
| `validate(value, options)` | Your own check, run after the type and also on the default value: return `true` to accept, `false` or an error text to reject. It gets all options, so a rule can depend on another option. |

All built-in components describe their options this way, so a typo in a value shows up in the console instead of silently changing behavior.

## TypeScript

The package includes type declarations (`dist/plossy.d.ts`) — your editor suggests every component's options and methods, and the compiler catches typos. Nothing extra to install. The [Bootstrap adapter](/docs/start/bootstrap/#javascript-adapter) has its own declarations.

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

`Plossy.getInstance(el, 'modal')` knows it returns a `Modal`; for your own component pass the class: `getInstance<MyWidget>(el, 'my-widget')`.

Importing only `plossy/core`? Its `api` object is typed as `PlossyCoreApi` — without component functions, because they aren't there until you import the component (`import { modal } from 'plossy/modal'`).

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
| `lockScroll()` / `unlockScroll()` | Locks page scrolling. Calls are counted — the page scrolls again after as many `unlockScroll()` as there were `lockScroll()` — and the count is shared by everything on the page: the full bundle, single modules and the Bootstrap adapter. |
| `animateClass(el, className)` | Adds a class, waits for the animation to end, then removes it. |
| `focusables(el)` | Elements inside `el` that can take focus, from the keyboard or from code — links, buttons, fields, `summary`, editable elements and anything with `tabindex` (also `tabindex="-1"`). Left out: disabled controls (also inside a disabled `fieldset`), `inert`, hidden and invisible ones, and the content of a closed `details`. |
| `tabbables(el)` | The focusable elements the Tab key stops at, in Tab order: positive `tabindex` values first, then document order; without `tabindex="-1"`. A group of radio buttons is one stop — the checked one, otherwise the one that has focus, otherwise the first. Use it for Tab order; `focusables()` for anything that can take focus from code. |
| `debounce(fn, ms)`, `rafThrottle(fn)` | Limit how often a function is called. |
| `animationsDone(el)` | Promise resolved when the element's running CSS animations and transitions finish. |
| `t(key, vars, el)`, `langOf(el)` | UI text in the element's language and its language tag (see [Localization](/docs/start/jezyki/)). |
| `prefersReducedMotion()`, `isRtl(el)` | Reduced motion setting; whether the element is in right-to-left text. |

### Distribution metadata

Use `plossy/manifest.json` to read component IDs, usage scenarios, CSS recipes and the published ESM graph. Resolve stylesheet dependencies with `plossy/css/resolve`. Its `accents` option is optional. Omission selects the legacy base, an empty array selects the base without built-in accent modules, and a list adds just those named modules. In Sass, the configurable `$accents` map replaces the built-ins on the first `@use 'pkg:plossy'`.

Builder lets you select full JS, modular ESM or no JS separately from CSS. Its npm output uses public imports such as `plossy/modal` and adds `plossy/locale/pl` for Polish ESM exports. The CDN output uses exact versions. Shared chunk names are build artifacts and public import specifiers are the stable interface.

### Choosing a distribution

**Full CDN** delivers all JS in one request. It suits projects that need many components or a short cold-load request chain. **Modular CDN** delivers minified modules with source maps and a shared Core. Use Builder to compare compressed bytes and request counts, especially when modules load further chunks. **A selective npm bundle** lets your bundler combine chosen entry points. In the measured profiles this reduced transfer and request counts compared with separate CDN files. Measure readiness on both cold and warm caches under the network conditions of your application.

`plossy.esm.min.js` is the complete native ES module with a linked source map. Load it as `type="module` or import `plossy/dist/plossy.esm.min.js` from npm. It registers all components automatically and has the same exports and declarations as the readable `plossy.esm.js`. For component-level imports, keep using `plossy/<component>` and the shared Core.

## Rejected option updates

`configure()` checks the patch against the option schema before teardown. If a type or value fails validation, the console identifies the option and the existing options, state, and resources stay active. Numeric bounds still normalize values as described by each option. Datepicker and Popover use the same validation for `update()`, and Countdown uses it for `reset(options)`. Invalid options on the initial mount fall back to their schema defaults.
