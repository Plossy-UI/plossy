# Changelog

All notable changes to Plossy are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/) (see [Versioning and compatibility](./README.md#versioning-and-compatibility)).

## [Unreleased]

## [0.12.0] — 2026-12-13

### Security

- Tooltip, Popover and Notification read literal content and authored configuration from separate attributes. A declarative Popover requires explicit permission on the element it moves. [Markup migration](docs/src/content/docs-en/guides/migration.md#tooltip-popover-notification)
- FormValidate and the Bootstrap adapter preserve validation and initialization when form control names or page IDs collide with DOM or library properties. Declarative Notification keeps its message as text even when the JavaScript factory defaults enable HTML.
- Range and CharCount protect structural output targets. Declarative Upload and Combobox revalidate request addresses at use time.
- Lightbox gallery links retain the built-in sandbox unless JavaScript explicitly configures the gallery or panel.
- Bootstrap Tooltip and Popover sanitize fallback titles read from attributes, including when a JavaScript callback returns no title. Localized labels render as text, and Icon looks up registered entries only.
- Declarative Lightbox iframe links use the document origin or a recognized YouTube or Vimeo player. Declarative Upload accepts `POST`, `PUT` and `PATCH`. [Migration](docs/src/content/docs-en/guides/migration.md#lightbox-iframe-upload-modal-and-range)

### Added

- A standalone `plossy.esm.min.js` with a linked source map and the same exports and types as the readable ESM.

- Sass accent configuration through `$accents`, with generated metadata and selective CSS via `resolveCss({ accents })`.
- Canonical distribution metadata at `plossy/manifest.json` and independently selectable full, ESM or no JavaScript in Builder. Builder exports npm imports and exact-version CDN URLs.
- Local DTCG interoperability and Studio prototypes for validating and rendering project documents.

### Changed

- JavaScript bundles carry their applicable license notices. Split ESM repeats Lucide and Feather notices only in files containing the artwork.

- Offcanvas reads computed text direction only when resolving the logical `start` and `end` sides.
- Split ESM now ships minified code with linked source maps and the same public entry points.
- Studio updates only the affected positions when reordering items within a slot, while keeping intermediate limits and final validation.
- Combobox and Datepicker emit `input`, `change`, and `pl:change` in order after the component changes its source value. Editing text preserves native events. Resets, silent writes, and unchanged values produce no additional events.

- `configure()` and the option patches used by Datepicker, Popover, and Countdown reject invalid changes before altering current state or resources.

- Studio opens compatible documents across Plossy releases and provides explicit migration. CLI exports publish an entire new or empty directory and include scoped-token CSS and an asset checksum manifest.

### Fixed

- FormValidate respects custom errors on every radio in a group, releases obsolete field and animation state, and stops stale validation after a focus handler changes the mount.
- Combobox respects removed and moved fields, keeps its accessible name and synchronizes selection, labels and disabled options after `setOptions()`. External select changes still notify once.
- OTP and Combobox follow the current form owner on reset. OTP and Datepicker preserve newer API writes. Datepicker keeps the submitted ISO value with the active source and its calendar accessible across dialogs.
- Quantity respects fractional steps from an explicit minimum. Drop, Popover, Lightbox and Bootstrap Modal respect newer operations during event and focus handling.
- Standalone Combobox and Upload entries include their icons. Combobox shares the icon catalog without mounting Icon.
- TypeScript declarations accept selectors for `validateField()` and reflect asynchronous Modal and Offcanvas methods. Custom overrides of `hide()` and `toggle()` must return `Promise<void>`. [Migration guide](docs/src/content/docs-en/guides/migration.md).
- Notification follows active Plossy and Bootstrap adapter layers and restores focus on dismissal. Its ESM entry includes Icon.
- Bootstrap adapter factories provide inert instances for missing targets, including repeatable disposal.

- Incomplete Accordion items and Slideshow lists avoid invalid transitions. Bootstrap selector paths handle missing targets safely.
- Datepicker enforces selection bounds, and silent updates keep native values and existing validation messages in sync.
- Combobox handles comma-separated select options, Quantity preserves exponential steps, and Upload and the Bootstrap Carousel respect browser timer limits.

- ScrollspyNav updates history and focus only when the latest navigation completes. Reduced motion bypasses smooth scrolling.
- Toggle, Accordion, and Nav suppress completion events from superseded or canceled animations and release transition resources.
- LightboxPanel checks ownership after gallery events and media transitions. Sortable validates both list mounts after drag events and releases pending drop resources.
- Confirm and Prompt return a positive result only after the accepted confirmation closes the dialog. Range enforces attainable gaps on both native step grids and keeps its current configuration when a new gap is impossible.
- Offcanvas swipes track one pointer and release styles owned by the gesture. Range and Nav restore author markup on destruction.
- Sticky, Totop, Navbar, Spotlight, Switcher and Parallax discard stale frame work. Drop, OTP and Video retire deferred work with the owning mount or operation.

- Builder describes component types to assistive technology and uses a JavaScript-specific size comparison message.
- Select-backed Combobox reflects native `required` as `aria-required` on its visible control.
- Studio validates the final state of an atomic batch and loads the Polish locale before component entries for Polish projects.

## [0.11.0] — 2026-12-08

### Security

- Strength no longer includes the password in `pl:change` event detail. The payload retains the score, label, rules and change flag.
- The GitHub Release workflow requires the Chromium, Firefox and WebKit suites and TypeScript checks to pass before npm publishing.
- Tooltip and Popover render attribute content as text even when JavaScript enables HTML. Explicit trusted JavaScript titles and content still support HTML.
- Lightbox sandbox overrides require JavaScript. Declarative Upload and Combobox URLs require HTTP(S) and a matching non-opaque document origin.

### Added

- Component-level CSS with a shared base, utility modules, an npm and CDN dependency resolver, and modular exports from the Theme Builder. Existing full CSS distributions remain available.
- The Theme Builder compares minified, gzip and Brotli sizes for the selected CSS files and the full stylesheet. It provides a separate measurement command for a single bundled stylesheet.
- OTP accepts `letterCase` (`letter-case` in HTML), with `upper`, `lower` and `preserve` modes. The default remains `upper`.

### Changed

- Unnamed Ratings keep native radio navigation and no longer contribute generated names to form data. Set `name` explicitly to submit the rating.
- A changed OTP value emits bubbling `input` and `change` events on its submitted field before the component events.
- Tooltip stays visible while users move from the trigger onto the bubble or keep keyboard focus on the trigger. Escape dismisses it without moving focus.

### Fixed

- Programmatically mounted Alert and Nav work without declarative attributes and keep nested controls with the correct instance.
- Datepicker restores its initial selection and synchronizes its field, ISO value and form submission after an accepted reset. Combobox follows native disabled state and refreshes text-field controls after reset.
- Scroll, ScrollspyNav and Switcher carry forward the current `history.state` on fragment changes.
- A shared `Component.on()` handler stays registered until its last owner releases it.
- A cancelled opening removes a generated Modal and resolves alert, confirm and prompt with their usual dismissal values.
- Slider defers movement when its layout has zero dimensions and realigns when measurable.
- Modal and Offcanvas ignore stale native close events and reopen requests use the correct close operation.
- Modal and Offcanvas preserve application focus on close and recover focus within the active layer or the opener’s workflow when the original control becomes unavailable.
- Sortable keeps drag clones out of automatic initialization. It installs a non-passive touch listener only while dragging by touch and removes it when the drag ends.
- Manual removal, signal abort and completion of a `once` listener release their `Component.on()` cleanup entries.
- Declarative option parsing preserves values such as `0012` in text options and interprets unquoted `null` as a control value in nullable options. Quote `'null'` to pass the word as text.
- FormValidate marks and focuses the visible select Combobox and associates its error message. Combobox rejects unsuccessful HTTP responses before consuming their JSON.
- A rebuilt Combobox immediately reflects its select’s current validation message, ARIA and visual state. Reopening from a close callback invalidates the previous exit animation.
- Form components apply native resets after the browser finishes the accepted reset and discard pending reset work on destruction or reconfiguration.
- The shared scroll lock preserves application-owned locks and inline scrollbar compensation, including changes made while a Plossy lock is active.
- Automatically hosted Tooltip, Popover and Datepicker surfaces follow the trigger’s local token and direction changes. Bootstrap Tooltip and Popover use the styling context of an explicitly configured container.
- An open Popover follows its trigger into an available host without reopening. Detaching a trigger with `data-pl-persist` closes the surface and keeps the instance available to reopen after reinsertion.
- An open Tooltip follows its trigger between active dialogs, adopts the destination’s styling and updates its position without reopening or moving focus.
- Calling `show()` from a Tooltip’s or Popover’s own `pl:beforeshow` handler produces one opening and leaves no Escape registration after destruction.
- Tooltip supports diagonal hover travel from the edges of wide triggers, lets clicks reach underlying controls and closes when its trigger is clipped, hidden or disabled.
- A Tooltip opened through the API stays open when mouse hover or keyboard focus later ends, and shares the same bubble across trigger modes.
- Sortable keeps drag clones out of form submissions, native radio groups and focus navigation, and removes copied IDs.
- Rating restores the initial selected and submitted value after a form reset.
- OTP emits the same value-change events when `error({ clear: true })` clears the code, while retaining the error state.
- Scroll resolves CSS selectors and fragment identifiers separately. Interrupted scrolls preserve the current URL.
- Toggle respects its media query on keyboard activation. Toggle and Popover use the originating pointer when handling compatibility clicks in hover mode.
- Space activates Slider pagination controls that have button semantics.

## [0.10.0] — 2026-12-07

### Added

- The Bootstrap adapter accepts validated `data-bs-config` options and supports numeric and separate show/hide delays for Tooltip and Popover triggers.
- The optional Bootstrap stylesheet supports selected Bootstrap 4 form, accessibility, grid, button and physical spacing aliases.
- Flat keeps shadows off by default. The builder can enable them on the preview and cards, and includes the Flat shadow opt-in in its export.

### Changed

- Solid primary buttons use `--pl-primary-hover` and its matching foreground token `--pl-on-primary-hover`. The built-in foreground tokens choose black or white against each state in browsers with `contrast-color()`, with a relative-luminance fallback and an OKLab lightness approximation on older engines.
- The Bootstrap adapter warns on supplied `popperConfig`. It keeps both modal attributes delegated in the bubble phase.
- Custom Sass presets pass light and dark palette overrides to `preset()` and an optional dark accent to `preset-accent()`. See [the Sass migration example](./docs/src/content/docs-en/start/style.md#in-sass).

### Deprecated

- The one-argument palette form of `preset()`, `preset-dark()` and `preset-accent-dark()` retain their existing call syntax through at least 0.11.0. Use the `$light` and `$dark` maps in `preset()` and the `$dark` tuple in `preset-accent()`. Legacy theme selectors stop at other style scopes. Selectors supplied inside Sass blocks follow the ordinary CSS cascade.

### Fixed

- The Bootstrap adapter preserves unrelated jQuery plugins and yields to recognized Bootstrap plugins.
- Remote combobox requests detach their lifecycle abort listeners when they settle.
- Custom accent tokens on `:root` override style defaults in both themes, and primary foreground colors follow the effective accent.
- Local `data-pl-accent="custom"` scopes recalculate foreground and derived tokens with or without a local style or theme.
- On sRGB-only displays, primary text selection estimates the displayed sRGB luminance while keeping the authored accent unchanged. The OKLab lightness fallback uses the neutral crossover.
- Disabling an adapter tooltip or popover leaves an already scheduled hide in place.
- Nested theme and style scopes resolve their palettes from the closest applicable attributes. Local system theme changes also update their palettes.
- Soft, outline, ghost, text and link primary buttons retain their own foreground on hover.
- Adapter Tooltip and Popover stop opening when a callback removes the trigger, disposes the instance or disables it. A trigger moved within the same task keeps its instance.
- The nearest style scope sets typography, shape, motion and component effects for nested styles. Flat and Elegant shadow opt-ins also work directly on components.
- The four motion duration tokens resolve to 1 ms with reduced motion enabled, including in nested styles and separately loaded presets.
- Glass notifications apply blur, shine and borders to each rounded message. Corners and gaps between messages keep the underlying background sharp.
- Primary soft, outline and ghost buttons use stronger foreground contrast with tinted and composited backgrounds.
- Builder exports and shared links preserve named accents. Shared configurations are validated and take precedence over stored preferences.

## [0.9.1] — 2026-12-06

### Added

- `Plossy.captureFocus()` restores focus after an application replaces a fragment. `Plossy.announce()` sends a status message without moving focus.

- Theme builder: customize borders and shadows in Flat and Elegant, including zero border width and zero shadow size. Elegant supports the `data-pl-elegant-shadows` opt-in.
- Documentation examples show how to pause autoplay and how to use a CSS container query for an optional compact cart button.

### Changed

- Dotnav and the default slider and slideshow navigation retain compact visual markers with targets at least 24 × 24 CSS px.
- Documentation search includes headings, descriptions and keywords. The header uses radio controls for accent selection and exposes the dark theme toggle state.
- Repository builds require Node.js 22.23.4 and npm 9.6.5 or newer with the locked Astro dependencies. The published package still declares Node.js 18 or newer.
- Custom CSS and JavaScript bundle generation remains experimental and is deferred from this patch. The shipped full distribution and individual ESM entries remain available.

### Fixed

- Forced colors: preserve selection markers, switch states, progress and range tracks, close icons, dot navigation, and form control focus indicators. Link arrows, list checks and badges stay visible.
- Quantity controls have a stronger border in normal and focused states. Tender and Toy light accents have improved contrast for text on primary controls.
- `captureFocus()` can restore the replacement root itself. `announce()` shares one status region per host across bundles and handles a single native modal without a focused control.
- Published ESM declarations resolve under TypeScript NodeNext as well as bundler resolution.
- Notifications are hosted in the focused native modal and move to the remaining modal or page when their host closes or automatic DOM cleanup detects its removal. Closing animations preserve any focus moved outside the notification.
- Documentation section URLs redirect to a page in the same language. Apache serves the web manifest as `application/manifest+json`.

## [0.9.0] — 2026-12-05

### Added

- Tests: axe-core now also audits opened components (modal, offcanvas, drop, tooltip, popover, lightbox, datepicker, combobox, notification) and key pages on a phone screen, the mobile menu included.
- Tests: a snapshot of the public interface (components, options with their defaults, events, `data-pl-*` attributes, classes, tokens, style / theme / accent names, the JavaScript API, config, package entry points and files, the Bootstrap adapter's API) — a removed or added name fails the test until it is recorded.
- Docs: the PrestaShop guide explains how to check a third-party module and keeps a list of checked ones.
- `CONTRIBUTING.md`, and a deprecation policy, support rules and the conditions for `1.0` in the README (Versioning and compatibility).
- Docs: a hex → accent converter on the Themes page (gives `--pl-accent-l` / `-c` / `-h` for a brand color and can apply it to the page), and a table of what degrades in Safari 16 and older on the Introduction page.
- **Bootstrap adapter** (`plossy.bootstrap.min.js`, optional and standalone): runs markup written for Bootstrap 4 / 5 JavaScript without Bootstrap — `data-bs-*` and `data-*` attributes, `*.bs.*` events (also through jQuery), `bootstrap.Modal` / `Offcanvas` / `Dropdown` / `Collapse` / `Tab` / `Tooltip` / `Popover` / `Toast` / `Carousel` / `ScrollSpy` / `Alert` and the jQuery plugin calls. Does nothing when real Bootstrap is on the page; when Bootstrap loads later, the adapter stops reacting and closes what it holds open. Widgets whose element leaves the page are disposed (backdrop, tip and scroll lock included), a disposed instance does nothing, focus stays in an open modal, the scroll lock is shared with Plossy's own modal, and HTML read from an attribute is sanitized. `plossy.bootstrap.css` gained the styles of these widgets (`.modal`, `.dropdown-menu`, `.collapse`, `.nav-tabs`, `.tab-pane`, `.offcanvas`, `.accordion-*`, `.tooltip`, `.popover`, `.toast`, `.carousel`, `.navbar`); modal, offcanvas, dropdown, tabs, pills, accordion, tooltip and popover inherit the look of the matching Plossy components.
- `Plossy.stop()` stops watching the document (running components are kept) and `Plossy.destroy(root)` destroys every instance inside a fragment; `Plossy.start()` is now on the `Plossy` object too. Also exported from `plossy/core`.
- `Plossy.config.observeAttributes` (off by default): a `data-pl-*` attribute added to an existing element starts the component, a changed one restarts it with the new options, a removed one destroys it.
- `static schema` rules for `boolean`, `string`, `array`, `object`, `function`, `element`, `date`, `selector`, `target`, `placement` and `class` options, a list of types in `type`, `values` next to `type` (`{ type: 'number', values: ['auto'] }`), and a custom `validate(value, options)` check on any rule.
- Every built-in component now describes its options in `static schema`: a wrong value (a typo in a mode name, text where a number is expected, an invalid selector) is reported in the console and replaced by the default. Boolean options take only `true` or `false`.
- TypeScript declarations for the Bootstrap adapter (`dist/plossy.bootstrap.d.ts`): its classes, options, methods, events and the global `bootstrap` — only what the adapter implements.
- `tabbables(el)` (`Plossy.util` and a named export): the elements the Tab key stops at, in Tab order — positive `tabindex` first, a radio group as one stop, without `tabindex="-1"`.
- `Component` helper `toggleToken(el, attribute, token, force)`: adds or removes one value of a space-separated attribute and is undone in `destroy()`.
- Breakpoints in JavaScript follow the stylesheet: `media: @m` reads the new `--pl-breakpoint-*` tokens generated from Sass `$breakpoints`. `Plossy.config.breakpoints` overrides them from code.
- `Component` helpers `attr()`, `addClass()`, `toggleClass()` and `style()`: changes made through them are undone in `destroy()`.
- TypeScript: `getInstance(el, 'modal')` infers the component class; new `PlossyCoreApi` and `PlossyComponents` types.
- Floating elements (drop, tooltip, popover…) reposition when the visual viewport changes — pinch zoom, the on-screen keyboard.

### Changed

- **`plossy.css` / `plossy.min.css` no longer contain the Bootstrap compatibility layer** — about 14 kB less gzipped. Pages that use Bootstrap class names (`d-flex`, `col-md-6`, `.btn`…) must load `plossy.bootstrap.min.css` after it; in Sass, add `@use 'pkg:plossy/scss/plossy.bootstrap' as bootstrap;` after `@use 'pkg:plossy/scss/plossy';`. Pages that use only `pl-*` classes need no change.
- `plossy.pure.css` is now the same file as `plossy.css`. It stays in the package until 1.0 so existing links keep working — switch to `plossy.min.css`.
- TypeScript: `api` imported from `plossy/core` is typed as `PlossyCoreApi`, without component functions that don't exist until the component's module is imported. Import the function from the component module (`import { modal } from 'plossy/modal'`) or use the full `plossy` entry.
- **`destroy()` contract for all built-in components:** classes, attributes (`role`, `aria-*`, `tabindex`, generated `id`s) and inline styles the component added are removed, and the ones that were in the HTML before return to their values. What the user did stays (open section, active tab, sort order, filter result, field value). Before, most components left their accessibility attributes behind and some cleared attributes written in the HTML.
- Upload: `destroy()` also removes the file input the component created. `configure()` still keeps the selected files.
- Icon: `destroy()` restores the element — its original content, and the `pl-icon` class and `aria-hidden` when the component added them.
- `start`, `stop` and `destroy` are reserved names: `Plossy.register('stop', …)` throws.
- Tooltip, popover, sortable, char-count, password strength and form validation add and remove only their own id in `aria-describedby` (through `toggleToken()`), so they no longer overwrite each other's or the page's values on a shared field.
- Height match (`bottomOffset`), sticky (`boundary`, the `top` marker) and video (`hoverTarget`) look their targets up the same way as other components; an invalid selector no longer throws.
- A plain selector in a target option (`data-pl-toggle="#panel"`) used inside a shadow root is looked up in that shadow root instead of the document.

### Fixed

- Bootstrap adapter Tooltip and Popover remove only their own `aria-describedby` token, preserving application changes while they are open.
- Combobox preserves the selection when a held Escape closes the list. A separate press can still clear a clearable selection.

- `destroy()`: two components that changed the same attribute, class or inline style through `attr()` / `addClass()` / `toggleClass()` / `style()` no longer overwrite each other when destroyed — the remaining one keeps its value and the original returns after the last. An attribute, class or inline style changed by other code in the meantime is left alone (and is what returns after a component that wrote later), and one failing restore no longer blocks the rest.
- `destroy()`: inline styles that share a declaration (`margin` and `margin-top`, `overflow` and `overflow-y`) set by two components are restored correctly in any destroy order; a style with `!important` returns with it; longhands that were set before a component wrote the shorthand come back.
- Scroll lock: two copies of Plossy on one page (the full bundle next to separately bundled modules, or the Bootstrap adapter) now count one lock together — closing one of two open windows no longer unlocks the page.
- Datepicker: Tab now cycles inside the open calendar instead of leaving it — the day buttons outside the Tab order (`tabindex="-1"`) were counted as its last stop. The same in a popover with such controls.
- `focusables(el)` now returns exactly what can take focus: also editable elements, `summary` and any element with `tabindex="-1"`; no longer controls in a disabled `fieldset`, disabled elements with a `tabindex`, `inert` or invisible (`visibility: hidden`) ones, or the content of a closed `details`.
- **Esc closes one element per press** — the open one the press belongs to. A drop, a popover, a visible tooltip or a lightbox inside a modal or offcanvas closes first and the window on the next press (before, a drop or a tooltip closed together with the modal); an active sortable drag is cancelled first, followed by a visible tooltip on the next press. Closing the tooltip leaves focus where it was. A drop and a popover open side by side close one per press, newest first. The same list is shared with the Bootstrap adapter, however Plossy is loaded: an adapter dropdown, tooltip or popover inside a Plossy modal can close with Escape before the modal. A held key counts as one press, and an element that refuses to close (`escClose: false`, `keyboard: false`, a cancelled `beforehide` / `hide.bs.*`) keeps what is under it open.
- The shared Escape handler for modal, offcanvas and lightbox runs during bubbling on `window`. Earlier handlers can cancel the keydown with `preventDefault()`. Window bubble listeners follow registration order.
- Package: source maps of the ES module entry points (`dist/esm/*.js.map`) contained absolute paths of the machine the package was built on. The entries now import relative paths, and the build fails if any file in `dist/` contains a local path.
- A component no longer keeps in memory the elements it changed once they are removed from the document; elements moved within the same task keep the changes.
- `Plossy.stop()` called right after an element was removed left a live instance on it; removals seen so far are now finished first.
- `Plossy.config.observeAttributes`: an element added and changed in the same task started its component twice.
- `static schema`: `validate()` was skipped when the option kept its default value, so a rule that depends on another option never ran.
- Floating elements: placement and the flip to the other side are computed against the visual viewport (pinch zoom, the on-screen keyboard), not only refreshed when it changes.
- Form: error messages (`pl-form-feedback` next to `pl-form-danger`) showed nowhere in Safari older than 16.5, because an unknown `:user-invalid` selector switched off the whole rule.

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

[Unreleased]: https://github.com/plossy-ui/plossy/compare/v0.12.0...HEAD
[0.12.0]: https://github.com/plossy-ui/plossy/compare/v0.11.0...v0.12.0
[0.11.0]: https://github.com/plossy-ui/plossy/compare/v0.10.0...v0.11.0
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
