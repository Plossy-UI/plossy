---
title: Localization
description: The texts Plossy adds on its own — button labels, validation messages, screen reader descriptions — follow the page language. English and Polish are built in, and you can add any other language with one function.
---

## How it works

Components add a bit of text themselves: "No results" in the combobox, "Today" and "Clear" buttons in the datepicker, form validation messages, and labels for screen readers ("Next slide", "Password strength"). Plossy picks their language like this:

1. **A component option** or a `data-pl-message-*` attribute — always wins (e.g. `data-pl-combobox="empty-text: Nothing found"`).
2. **`Plossy.config.locale`** — a language set for the whole page from code.
3. **The `lang` attribute** of the element's closest ancestor, usually `<html lang="en">`. Regions count too: `pl-PL` → Polish.
4. **English** when there's no translation for the language.

So a correct `lang` on the page is all you need:

```html
<html lang="en">   <!-- English messages (also without lang, and for languages without a translation) -->
<html lang="pl">   <!-- Polish messages -->
```

It also works for parts of a page — for example, a section in another language:

```html example
<div class="pl-flex pl-gap pl-flex-wrap">
  <div lang="en"><div class="pl-quantity" data-pl-quantity><input type="number" value="2" aria-label="Quantity (English)"></div></div>
  <div lang="pl"><div class="pl-quantity" data-pl-quantity><input type="number" value="2" aria-label="Ilość (polski)"></div></div>
</div>
```

The − and + buttons are labeled "Decrease" / "Increase" in the English part and "Mniej" / "Więcej" in the Polish one (check with a screen reader or your browser's dev tools).

### Importing single components

The full package (`plossy.min.js` or `import 'plossy'`) includes English and Polish. If you import only selected components (`import 'plossy/modal'`), English is built in — add Polish with one line:

```js
import 'plossy/modal';
import 'plossy/locale/pl';
```

## Language from code

```js
// The whole page in Polish, whatever the lang attribute says
Plossy.config.locale = 'pl';

// Back to detecting it from the lang attribute
Plossy.config.locale = null;
```

Set it before components start (e.g. right after loading the script). Components that are already running pick up the new language when they restart; messages created on the fly (validation, upload, sortable announcements) switch right away.

## Your own language

`Plossy.addLocale(code, texts)` adds a language or replaces selected texts of an existing one. Missing keys stay in English, so you can start with just the most important ones.

```js
Plossy.addLocale('de', {
  'combobox.empty': 'Keine Ergebnisse',
  'datepicker.today': 'Heute',
  'datepicker.clear': 'Löschen',
  'validation.required': 'Dieses Feld ist erforderlich.',
  'upload.count': { one: 'Höchstens {n} Datei.', other: 'Höchstens {n} Dateien.' },
});

// Change a single English text
Plossy.addLocale('en', { 'combobox.empty': 'Nothing found' });
```

- `{name}` in a text is a placeholder for a value (e.g. `{n}`, `{count}`, `{name}`).
- Texts that depend on a number are objects with plural forms: `one`, `few`, `many`, `other` — Plossy picks the form with `Intl.PluralRules` for the language (in English: 1 file, 2 files).
- See the full list of keys in `Plossy.locales.en` (in the browser console) or in `src/js/locale/en.js` in the repository.

## Numbers and dates

Number formatting (counter, range slider, file sizes), month names in the datepicker and text sorting in the filter also follow the page language — through the browser's `Intl`. Each of these components has a `locale` option for when you need a format other than the page language. The datepicker's week starts on Monday by default (the `week-start` option).

## In your own components

`Plossy.util.t(key, values, element)` returns a text in the element's language — just like the built-in components do:

```js
const label = Plossy.util.t('close', {}, this.el); // "Close" or "Zamknij"
```

## API

| Item | Description |
| --- | --- |
| `Plossy.config.locale` | Text language for the whole page (`'en'`, `'pl'`…); `null` — from the `lang` attribute. |
| `Plossy.addLocale(code, texts)` | Adds a language or overrides selected texts. |
| `Plossy.locales` | Built-in texts: `{ en: {…}, pl: {…} }`. |
| `Plossy.util.t(key, values?, element?)` | A text in the element's language, with values filled in. |
| `Plossy.util.langOf(element)` | The element's language tag (e.g. `en-US`) — by the same rules. |
