# Changelog

All notable changes to Plossy are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/) (see [Versioning and compatibility](./README.md#versioning-and-compatibility)).

## [0.8.7] — 2026-12-04

### Fixed

- Button: a label that does not fit now wraps onto more lines instead of pushing the button out of its container. The button is never wider than its container, `--pl-button-h` is its minimum height, and a one-line button looks as before. Text and link buttons have a slightly taller line (1.25 instead of 1). To keep a label on one line, add `.pl-text-nowrap`.

## [0.8.6] — 2026-12-03

### Fixed

- Sticky: the page no longer jumps by the height of the stuck element on phones. While sticking, the element and the space kept for it were briefly both in the layout, and the browser's scroll anchoring answered by moving the page; the element is now taken out first. Sticky also no longer re-measures when only the window height changes (the address bar hiding during scrolling).
- Accordion: an item added or replaced later (a shop swapping one item over AJAX) is set up on its own — it used to stay without `aria-expanded` and with its content shown. An item that replaces an open one stays open.
- Stepper on narrow screens: the active step takes the room its title needs instead of an equal share, so the title no longer runs under the connector and the next marker; a title that still does not fit is cut with an ellipsis.

## [0.8.5] — 2026-12-03

### Fixed

- Sticky + Navbar: a stuck navbar that gets lower after scrolling (`pl-navbar-scrolled`) no longer shortens the page — the content used to creep up by 12 px under the finger. The space the navbar leaves behind keeps its original height; it still grows when the stuck element grows (an opened menu) and returns afterwards.

## [0.8.4] — 2026-12-03

### Changed

- Link: the animated underline (`.pl-link-underline`) sits lower, clear of the letters — `0.25em` below the text instead of `0.12em`; adjustable with the new `--pl-link-gap`.

### Fixed

- Everything that expands and collapses by height (accordion, toggle, nav sub-menus…): no jump at the end of collapsing or the start of expanding when the element has its own margin, border or `min-height` — these now animate together with the height. A top margin of the first child inside the panel no longer causes a jump either.

## [0.8.3] — 2026-12-03

### Added

- Link: `.pl-link-cover` stretches a link's clickable area over the whole card (nearest positioned ancestor).
- Link: `.pl-link-reset`, `.pl-link-muted` and `.pl-link-text` work on a `<button>` — its background, border and padding are removed.
- Badge: `--pl-badge-offset` (default `40%`) sets how far a pinned badge sticks out of the corner.
- Combobox: `--pl-combobox-image` and `--pl-combobox-image-radius` set the size and shape of an item's image.

### Fixed

- Styles `tender` and `glass`: the page background no longer stays cut off at the bottom on phones while the browser's address bar hides during scrolling (it is now a fixed layer as tall as the largest viewport instead of `background-attachment: fixed`).
- Style `glass`, dark theme: subtle text (`--pl-text-subtle`) is lighter, so it keeps the 4.5:1 contrast on glass surfaces.
- Quantity: in a tight layout the number field no longer shrinks under the − / + buttons (`--pl-quantity-min`, `2.25rem`).

## [0.8.2] — 2026-12-02

### Added

- Accordion: `media` option — the accordion works only while the condition matches (px, `@m` or a media query such as `(max-width: 959px)`); outside of it all items are shown, titles do not react and the container has `.pl-accordion-off`. Made for footer columns that collapse on phones.

## [0.8.1] — 2026-12-02

### Fixed

- Card: media that is also a `.pl-image` (`<div class="pl-card-media pl-image">`) keeps the card's rounded corners — the image's own radius of 0 used to win, leaving square corners sticking out.
- Sticky: a navbar stuck with `data-pl-sticky` stays above other stuck elements (it uses `--pl-z-navbar`); a stuck sidebar leaving at the end of its parent no longer slides over the header.

## [0.8.0] — 2026-12-02

### Changed

- **Quantity sends the native `change` event** on its field, like a plain `<input type="number">`: once per finished interaction — a button or arrow key released, or a typed value confirmed. Shop scripts that listen to `change` (also through jQuery) now react to the − / + buttons. **This changes behavior:** a `change` listener that so far ran only after typing now also runs after stepping. `input` and `pl:change` still fire on every step.
- Quantity: a typed value outside the range is corrected before other `change` listeners read it; a repeated `change` with the same value is not sent.
- Quantity: stepping counts from what the field shows, so a value set by another script (jQuery `.val()`) is respected; `refresh()` re-reads the field on demand, and a form reset is picked up.
- Quantity: the buttons do nothing on a `readonly` field, and the console warns when the field is also handled by Bootstrap TouchSpin.
- **Upload gives up when the server stops responding:** new `timeout` option, 120 seconds without progress or a response by default (`0` = no limit). **This changes behavior:** such an upload used to wait forever; now it fails with `pl:error` and can be retried.
- A listener of a cancelable event (`pl:beforeshow`, `pl:beforehide`, …) that destroys or reconfigures the component now stops the action — it no longer continues on a dead instance.

### Fixed

- `destroy()` now also: hides a password revealed by the password toggle, gives the OTP source field back its `tabindex` and `aria-hidden`, removes the slideshow progress bar the component created, removes the `aria-label` a tooltip copied from `title`, and removes its own ids from `aria-describedby` (character counter, password strength).

## [0.7.4] — 2026-12-01

### Changed

- **The default text font of the *soft* style is Baloo Tamma 2** instead of Geist (`--pl-font-sans`). **This changes appearance:** *round*, *pop*, *glass* and *toy* follow *soft*; *editorial* and *paper* keep Geist. The library still ships no fonts — load Baloo Tamma 2 yourself, or set `--pl-font-sans` back to `'Geist Variable', 'Geist', system-ui, sans-serif`. Headings (Bricolage Grotesque) and code (Geist Mono) are unchanged.

## [0.7.3] — 2026-11-30

### Security

- **`html` in tooltip and popover is accepted only from JavaScript.** `data-pl-tooltip="…; html: true"` (or the JSON form) is now ignored with a console warning, because in shops and CMSs `data-*` attributes can come from users — the same kind of issue as CVE-2019-8331 in Bootstrap. `Plossy.tooltip(el, { html: true })` works as before; for rich popover content in HTML use `target`. **If you used `html: true` in an attribute, move it to JavaScript.**
- Options written as JSON in an attribute (`data-pl-x='{"…"}'`) now accept only the component's known options, like the `key: value` form.
- **Lightbox opens only safe addresses:** `http(s)`, relative, and for images / video also `blob:` and media `data:` URLs. `javascript:`, `data:text/html` and similar are blocked (the gallery shows an error and the console explains why).
- **Upload `url` and combobox `source` in an attribute must point to the same origin.** **This changes behavior:** `data-pl-upload="url: https://other.example/…"` is ignored with a console warning — set addresses on other origins from JavaScript (`Plossy.upload(el, { url })`). A same-origin address that redirects elsewhere is not detected. Your own components can declare such options with `static sameOrigin`.
- **Lightbox embeds pages in a sandbox by default** (`sandbox: true`). **This changes behavior:** an embedded page other than a YouTube / Vimeo player can no longer use its own cookies or storage — for pages you trust that need them, set `sandbox: false` or your own token list.
- The lightbox `sandbox` option has two profiles: YouTube / Vimeo players keep what they need, any other page runs fully isolated (no `allow-same-origin`) — even on the same domain. A custom token list that combines `allow-scripts` with `allow-same-origin` for a same-origin page triggers a console warning.
- Video: the YouTube / Vimeo player is recognized by its real host (not a substring of the URL), and commands are sent with `postMessage` to that origin only.
- Generated markup no longer contains inline `style` attributes (system dialogs), so it works under a strict Content Security Policy.
- New `SECURITY.md` with how to report a vulnerability.

### Added

- **Option validation (`static schema`):** numbers and choices are checked for 33 components — e.g. OTP `length` 1–32, rating `max` 1–20, slideshow `animation` one of six values. An invalid value falls back to the default and an out-of-range number is clamped, with a console hint saying what was expected. Your own components can declare rules the same way; the editor hints show them.
- **Source maps** for `plossy.min.js` and the ES modules.
- **Component classes are exported from `plossy`:** `import { Modal } from 'plossy'` now works at runtime, as the types always claimed.
- **Editor hints for `data-pl-*`:** `dist/web-types.json` (JetBrains, picked up automatically) and `dist/plossy.html-data.json` (VS Code, `html.customData`) list every component with its options and a docs link.
- `import 'plossy/locale/pl'` — Polish for projects importing single components.

### Changed

- **`package.json` exports list every entry point explicitly** (`plossy`, `plossy/core`, `plossy/<component>`, `plossy/locale/<code>`, `plossy/dist/…`, `plossy/scss/…`) instead of a `./*` wildcard, so internal chunk files are no longer importable by accident.
- **Public API defined:** the documented `Plossy.util` helpers are public and stable; `$`, `$$`, `uid`, `clamp`, `parseOptions` and `queryTargets` are marked `@internal` (still available, but they may change in any release). The README's "Versioning and compatibility" section lists the whole public surface.
- **CSS is smaller:** repeated blocks of derived tokens are merged in the build. `plossy.min.css` 787 → 624 kB, `plossy.core.min.css` 509 → 457 kB, each style preset about 20 → 9 kB (minified). The result is the same — verified by comparing computed styles of every documentation example in all themes, styles and accents.
- The core no longer contains Polish. The full bundle (`plossy.min.js`, `import 'plossy'`) still includes it; single-component imports (`plossy/modal`…) add it with `import 'plossy/locale/pl'`.
- English comments and type descriptions throughout the code, English console messages, and English headers in `dist/` files.

### Fixed

- **TypeScript:** `plossy/core` declared every component class, so `import { Modal } from 'plossy/core'` type-checked but failed at runtime. It now declares exactly what the module exports (classes and option interfaces remain available as types). `localeOf` and `version` are now declared.
- **Combobox:** a slow response for an older query could show up after the user had typed further. The previous request is now invalidated and aborted as soon as the query changes, and every request has its own `AbortController`.
- **Counter:** `destroy()` now restores the original content, so a remount (e.g. after an AJAX swap) reads the right number instead of `100100`. Invalid `decimals` no longer throws; a negative `duration` or `delay` no longer makes an animation that never ends.
- **Range:** `destroy()` removes the wrapper it created, and a remount starts with fresh state (language, wrapper). `ticks` is capped at 101.
- **Video:** `pl:play` is sent only once playback really starts (not when the browser refuses it); `destroy()` stops playback; the `threshold` option is respected; with reduced motion the `hover` mode no longer starts playback either.
- **Slider and slideshow:** an icon-only previous / next button without `aria-label` stopped the whole component from starting (a `ReferenceError`). It now gets a label in the page language. `destroy()` no longer leaves slides shifted or `inert`.
- **An invalid `lang` attribute** (`pl_PL`, a typo) made range, upload and filter sorting throw a `RangeError`. `langOf()` now always returns a tag `Intl` accepts (`pl_PL` → `pl-PL`, anything else invalid → `en`).
- **Switcher with `followHash`, scrollspy-nav and scroll:** a malformed address hash (`#100%`) no longer throws.
- **Combobox:** a request still waiting for the debounce could start after the list was closed or the query got shorter than `minLength`. `debounce()` has a new `.cancel()`.
- **Upload:** a single-file field with `maxFiles: 1` rejected the replacement file; `destroy()` left file items in a custom `list` and could remove that list after a remount. After a remount or `configure()` the chosen files return to the list — checked against the current limits, and already sent ones stay sent. An exception from `XMLHttpRequest` (e.g. an invalid `method`) is reported as a failed upload.
- **Modal:** `Plossy.modal.alert()` / `confirm()` / `prompt()` now settle (as cancelled) also when the dialog is destroyed from outside, e.g. by SPA navigation — the promise used to stay pending forever.
- Datepicker: an invalid `locale` option (`pl_PL`) no longer throws; ISO dates with trailing text (`2026-11-30abc`) are rejected, date-time values (`2026-11-30T10:00`) still work. Scrollspy with `target` releases elements removed from the page. A floating element follows its trigger when the trigger changes size. A malformed relative selector (`> [`) in `target` options no longer throws. Modal: `pl:shown` of an interrupted opening is no longer sent for the next one.
- **Popover:** content taken from the `title` attribute was lost after `configure()` or a remount.
- **Scrollspy:** `destroy()` left elements that hadn't entered the viewport invisible.
- **Range:** `configure({ dual: false })` now leaves dual mode (the class added by the component is removed in `destroy()`).
- **Option validation:** numeric options accept only numbers and numeric text (not `[5]`, `true` or objects); `null` / `undefined` mean the default; warnings can no longer throw for `BigInt` or cyclic values. Counter `to` is validated (also in `start()`).
- Datepicker `labels` are inserted as text, also when they come from a JSON attribute.
- Video: a background tab pauses playback in `autoplay: true` mode too, not only `inview`.
- Closing animations no longer wait for endless CSS animations (`animationsDone()`).
- OTP and quantity: an input added by the author between mounts is no longer removed in `destroy()`.
- **`Plossy.register()`** throws on an invalid name, a class not extending `Component`, a name taken by another component, or one that would replace the API (`version`, `util`…). Registering the same class again is a no-op. One class can't be registered under two names (register a subclass instead), and `new Class(el)` throws for an unregistered class (also an unregistered subclass of a registered one) or an element that already runs that component.
- Calling a factory with new options on a dormant (detached) instance now warns that they were ignored, like for a running one.
- `toggleHeight()` keeps the element's own inline `overflow`, also after an interrupted animation.
- Scrollspy: a non-numeric `offset-top` / `offset-left` no longer throws. OTP `length` (1–32), rating `max` (1–20), countdown `pad` (0–10) and alert `duration` are bounded.
- Rating: star labels for screen readers ("3 stars", "No rating") were Polish on every page; they now follow the page language.
- Combobox: the "Add …" option used Polish quotation marks in every language.
- TypeScript: `FormClearOptions` was missing `target`.

### Tests

- New security tests (attribute HTML, JSON options, lightbox addresses and sandbox profiles, CSP).
- Type contract tests: every component's `defaults` match its options interface, and every ESM module exports exactly the values its `.d.ts` declares.
- Option fuzzing: every running component in the docs examples gets extreme and invalid values for each numeric option — nothing may throw or build huge DOM trees.
- Lifecycle regressions for counter, range, `register()`, dormant instances, `toggleHeight()`, and a combobox test reproducing the stale-response race.
- Firefox and WebKit are now required in CI.

### Project

- `prepublishOnly` builds and type-checks before every `npm publish`; a release workflow can publish from a GitHub Release with npm provenance.
- Contact form: new address and a per-IP limit on messages (with the real client address behind Cloudflare, trusted only from Cloudflare's ranges); old limit files are cleaned up.
- `engines` in `package.json`.

## [0.7.2] — 2026-11-30

### Fixed

- **The `update(options)` method added in 0.7.1 is now `configure(options)`.** Ten components (slider, slideshow, navbar, popover, datepicker, range, password strength, autosize, character count, OTP) already had their own `update()` that means something else — recalculating layout or refreshing content — so the new method was hidden behind them: `Plossy.slider('#hero').update({ autoplay: false })` didn't change the option, and with `skipLibCheck: false` TypeScript reported 9 errors (TS2416) on a plain `import Plossy from 'plossy'`. Use `instance.configure(options)`; the components' own `update()` methods work as before. (`setOptions` wasn't an option either — the combobox already uses it for its list.)
- The console hint for ignored options now points to `.configure(options)`.

### Tests

- Every component class is checked not to override `configure()`, and `configure()` is called on every running component in all documentation examples.
- CI type-checks a user-style import with `skipLibCheck: false` (`npm run typecheck`).

## [0.7.1] — 2026-11-30

### Added

- **`instance.update(options)`** — changes the options of a running component: they are merged with the current ones and the component restarts on the same instance, so references to it stay valid. Handy in React and Vue when props change.
- `Plossy.version` — the library version, e.g. `'0.7.1'`. Useful in bug reports.

### Changed

- Calling a factory on an element where the component is already running — e.g. `Plossy.modal('#x', { stack: true })` twice — still returns the running instance, but now **warns in the console** that the options were ignored, instead of dropping them silently. Use `.update(options)` to change them.
- TypeScript: `PlossyApi` no longer accepts any property name, so a typo like `Plossy.modall()` is now an error. Components registered with `Plossy.register()` are typed by extending `PlossyCustomComponents` (see the JavaScript docs).
- `plossy.layered.css`: the header comment now says it's the counterpart of `plossy.pure.css` — without the Bootstrap compatibility classes.

### Fixed

- **Security:** the icon `stroke` option is now always treated as a number. Before, a text value in `data-pl-icon` could add extra attributes to the generated SVG.
- `Plossy.modal.alert()`, `confirm()` and `prompt()` without a title had a Polish screen reader label ("Komunikat"…) on every page. It now follows the page language (`modal.alert`, `modal.confirm`, `modal.prompt` texts).

### Documentation

- Supported browsers listed precisely: Chrome/Edge 114+, Safari 17+, Firefox 128+.
- A warning that `Plossy.modal.dialog(html)` inserts HTML as is — never pass untrusted text.
- What `update()` resets, more precise accessibility and Bootstrap-compatibility wording, and an "Under the hood" overview for developers.

## [0.7.0] — 2026-11-29

Fully backward compatible: every existing file (`plossy.css`, `plossy.pure.css`, `plossy.core.css`, presets, the Bootstrap layer, JS) has the same content as in 0.6.2 — only the version number in the header comment differs.

### Added

- **`plossy.layered.css` / `plossy.layered.min.css`** — the core with all ten styles (no Bootstrap layer) inside CSS cascade layers, for adding Plossy to an existing theme, CMS or shop:
  - any CSS outside layers — e.g. a PrestaShop or WordPress theme — wins over Plossy without `!important` or stronger selectors;
  - two layers, `plossy.core` and `plossy.utilities`; utility classes win over the rest of Plossy by layer order, **without `!important`**, so a theme can override them with a plain rule;
  - looks identical to `plossy.pure.css` (checked by automated tests comparing the computed styles of every documentation example).
- SCSS: `@use 'pkg:plossy/scss/components'` and `@use 'pkg:plossy/scss/utilities'` load all components or all utilities.

### Changed

- SCSS internals: the token mixins (`derived`, `on-primary`, `light`, `dark`) moved to `_tokens-mixins.scss`; `@use 'pkg:plossy/scss/tokens'` still provides them, so existing Sass code keeps working.

## [0.6.2] — 2026-11-29

### Added

- `plossy.pure.css` / `plossy.pure.min.css`: the core with all ten styles, without the Bootstrap compatibility layer — one file for projects that don't use Bootstrap classes. `plossy.css` is unchanged.

### Fixed

- A bare attribute value with a semicolon and no known option, e.g. `data-pl-tooltip="Price: $20; on sale"`, is now kept whole instead of being cut at the semicolon.

## [0.6.1] — 2026-11-29

### Changed

- The npm package description is now in English.
- `llms.txt` for AI assistants: when to choose Plossy, single-component imports, SCSS sources and right-to-left support.

## [0.6.0] — 2026-11-29

### Added

- **Import single components:** `import { modal } from 'plossy/modal'`, `plossy/tooltip`, `plossy/datepicker`… Each module exports the component class (also as `default`) and its API function, and starts automatic setup of its own component. The modal with the core is about 10 kB gzipped instead of 78 kB for the whole library. All modules — and `import 'plossy'` — share one core, so they can be mixed without components starting twice.
- `plossy/core`: just the core (`register`, `Component`, `config`, `api`) for your own components.
- **SCSS sources in the package:** `@use 'pkg:plossy/scss/components/modal'` (Sass 1.71+ with the package importer), or `@use 'pkg:plossy'` for everything.
- Type declarations for every module, and npm keywords.
- **Right-to-left languages (RTL):** add `dir="rtl"` and Plossy mirrors the layout — one stylesheet for both directions, also for parts of a page. Components use CSS logical properties; arrows, chevrons and slide animations mirror; Slider, Slideshow, Lightbox, Datepicker, Range, Sortable and Switcher swap ←/→ and drag direction; `-start`/`-end` placements of Drop, Tooltip and Popover follow the text direction.
- Logical utility classes: `pl-margin-start`/`-end` (all sizes), `pl-margin-auto-start`/`-end`, `pl-margin-remove-start`/`-end`, `pl-padding-remove-start`/`-end`, `pl-text-start`/`-end`, `pl-float-start`/`-end`, `pl-align-start`/`-end`, `pl-border-start`/`-end`, and `pl-flip-rtl` for directional icons.
- Offcanvas `side: start` and `side: end`. `Plossy.util.isRtl(element)` and the `--pl-dir` CSS variable (`1` / `-1`).

### Changed

- Bootstrap compatibility classes with start/end in their name (`ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, `float-end`, `border-start`, `rounded-end`, `start-*`, `end-*`) are now logical, as in Bootstrap 5 — identical in left-to-right pages, mirrored in right-to-left ones.
- Combobox, Datepicker and Upload modules no longer load the whole icon set — only the few icons they use.
- `import 'plossy'` in bundlers now loads the modular build (`dist/esm/`) instead of the single `dist/plossy.esm.js`. The API is the same, and `dist/plossy.esm.js`, `plossy.js`, `plossy.min.js` and all CSS files are still in the package under the same paths.

## [0.5.3] — 2026-11-28

### Added

- Tooltip works on touch screens: tapping an element without an action (an abbreviation, a help icon) shows it, and holding a finger on a button or link for half a second shows it without running the action. A normal tap on a button or link works as before.

## [0.5.2] — 2026-11-28

### Fixed

- Modal and Offcanvas: `show()` on an explicitly destroyed, detached instance no longer re-attaches the element to the document.

### Changed

- The README now states that Plossy™ is a trademark and that the MIT license covers the code, not the name or logo.

## [0.5.1] — 2026-11-28

### Fixed

- A component whose `init()` throws (or whose async `init()` rejects) is rolled back: its listeners are released and it isn't left in the registry — also when it's restored after being re-inserted.
- A custom `destroy()` that throws before calling `super.destroy()` no longer leaves listeners, the registry entry or an un-aborted `this.signal` behind.
- Alert: a close animation interrupted by removing the element no longer hides or removes the alert after it's inserted again.
- Modal and Offcanvas: `show()` and `hide()` on an explicitly destroyed instance do nothing instead of leaving the dialog open or stuck closing. Instances destroyed automatically still come back on `show()`.
- Animations, timers and other delayed work (Toggle, Accordion, Nav, Filter, Tooltip, Popover, Drop, Sticky, Height match, Switcher, Scroll, Scrollspy and form resets) no longer act on a component after it's destroyed or restarted.

## [0.5.0] — 2026-11-28

### Added

- **Built-in UI texts follow the page language.** Labels, validation messages and screen reader announcements of all components now come from language files. English and Polish are built in; the language is taken from the nearest `lang` attribute (usually `<html lang>`), with English as the fallback.
- `Plossy.config.locale` to force a language for the whole page.
- `Plossy.addLocale(code, texts)` to add a language or override selected texts; plural forms are chosen with `Intl.PluralRules`.
- `Plossy.locales`, and `Plossy.util.t()` / `Plossy.util.langOf()` for custom components.
- Number, date and sorting formats (Counter, Datepicker, Range, Upload, Filter) follow the page language as well.

### Changed

- **Pages without `lang="pl"` now get English texts** (previously always Polish). Polish sites with `<html lang="pl">` keep Polish texts without any change. To keep Polish everywhere, set `Plossy.config.locale = 'pl'`.
- Text options now default to the page language instead of fixed Polish strings: Combobox `emptyText`, `loadingText`, `createText`; Datepicker `locale` and `labels`; Counter `locale`; Quantity `minusLabel`, `plusLabel`; Rating and OTP `label`; Password toggle `labelShow`, `labelHide`; Password strength `labels`. Values you set yourself still win.
- `Plossy.modal.labels` is now an override layer: it is empty by default, and labels you set there still take precedence.

### Fixed

- Counter reads the starting number from the element's text according to the page language (e.g. `48,300` in English, `48 300` in Polish).
- `.pl-background-aurora` renders smooth, high-quality gradients instead of a large `blur()` filter, which showed visible banding and pixelation (especially while animating). The default `--pl-aurora-blur` is now `0px`; a custom value still works.

## [0.4.0] — 2026-11-27

### Added

- **Automatic cleanup of removed components.** When an element leaves the document (AJAX content swap, SPA navigation, `remove()`), Plossy calls `destroy()` for every component instance inside it — including components created from JavaScript. Listeners, observers, timers and floating elements (tooltips, popovers) are released.
- **Moving is safe.** Elements moved within the page (sorting, filtering, `append`) keep their component instance and state. An element detached for longer and inserted again gets the same instance back.
- `data-pl-persist` attribute — keeps instances alive while an element or a container's children are detached (e.g. views cached by an SPA).
- `Plossy.config.autoDestroy` option to turn automatic cleanup off for the whole page.
- `this.signal` in custom components: an `AbortSignal` that is aborted on `destroy()`, for `fetch()` and checks after `await`.
- Combobox: the `source` function receives `{ signal }`, so in-flight requests are aborted when they are no longer needed.

### Changed

- Components removed from the DOM are now destroyed automatically. If your code relied on instances surviving removal, use `data-pl-persist` or set `Plossy.config.autoDestroy = false` to keep the previous behavior.
- Calling `destroy()` more than once is now safe; later calls do nothing.

### Fixed

- Late asynchronous responses (Combobox search, Drop, Popover, Switcher, Modal, Datepicker, Video) no longer affect a component after it was destroyed or restarted.
- Slider no longer duplicates its navigation dots when it is started again.

## [0.3.1] — 2026-11-26

### Fixed

- Nested styles and themes: a fragment with its own `data-pl-style` or `data-pl-theme` keeps its own look inside a page that uses a different style or theme.
- Token refinements in the Elegant, Pop and Tender styles.

## [0.3.0] — 2026-11-26

### Changed

- Color contrast reaches WCAG 2.1 AA (at least 4.5:1 for text) in every style and in both light and dark themes.

### Fixed

- Accessibility improvements: Filter controls are buttons with a pressed state, Slider dots have accessible names, and Datepicker, Popover, Switcher, Tooltip and Upload announce their state more clearly to assistive technologies.
- Visual fixes in Card, Comment, Datepicker and Slider.

## [0.2.2] — 2026-11-26

### Fixed

- Ken Burns animation now stays in its final state instead of jumping back.

## [0.2.1] — 2026-11-26

### Added

- TypeScript declarations (`dist/plossy.d.ts`) with option types for every component.

## 0.2.0 — 2026-11-26

### Added

- Modular CSS builds: `plossy.core.css` (core with the default style), one file per style in `dist/presets/`, and a separate Bootstrap compatibility layer `plossy.bootstrap.css`. The full `plossy.css` still contains everything.

## [0.1.1] — 2026-11-26

### Fixed

- Minor fixes after the first release.

## 0.1.0 — 2026-11-26

### Added

- First public release: components, utilities, styles, themes and accents in CSS and vanilla JavaScript, with no dependencies.

[0.6.2]: https://github.com/plossy-ui/plossy/compare/v0.6.1...v0.6.2
[0.6.1]: https://github.com/plossy-ui/plossy/compare/v0.6.0...v0.6.1
[0.6.0]: https://github.com/plossy-ui/plossy/compare/v0.5.3...v0.6.0
[0.5.3]: https://github.com/plossy-ui/plossy/compare/v0.5.2...v0.5.3
[0.5.2]: https://github.com/plossy-ui/plossy/compare/v0.5.1...v0.5.2
[0.5.1]: https://github.com/plossy-ui/plossy/compare/v0.5.0...v0.5.1
[0.5.0]: https://github.com/plossy-ui/plossy/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/plossy-ui/plossy/compare/v0.3.1...v0.4.0
[0.3.1]: https://github.com/plossy-ui/plossy/compare/v0.3.0...v0.3.1
[0.3.0]: https://github.com/plossy-ui/plossy/compare/v0.2.2...v0.3.0
[0.2.2]: https://github.com/plossy-ui/plossy/compare/v0.2.1...v0.2.2
[0.2.1]: https://github.com/plossy-ui/plossy/compare/v0.1.1...v0.2.1
[0.1.1]: https://github.com/plossy-ui/plossy/releases/tag/v0.1.1
