# Changelog

All notable changes to Plossy are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/) (see [Versioning and compatibility](./README.md#versioning-and-compatibility)).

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
