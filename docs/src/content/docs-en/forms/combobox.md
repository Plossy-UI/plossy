---
title: Combobox
description: A select field with search. It upgrades a native select (multiple ones too, with chips), suggests values in a text input, and can fetch results asynchronously.
---

## Basic usage

Add `data-pl-combobox` to a regular `<select>`. The element stays in the form (it submits its value and respects `required` and `<label for>`), while the component replaces it with a field and a filtered list. An option with an empty value becomes the placeholder.

```html example narrow tall
<div class="pl-form-field">
  <label class="pl-form-label" for="demo-combo-city">Delivery city</label>
  <select class="pl-select" id="demo-combo-city" name="miasto" data-pl-combobox>
    <option value="">Choose a city…</option>
    <option value="bialystok">Białystok</option>
    <option value="bydgoszcz">Bydgoszcz</option>
    <option value="gdansk">Gdańsk</option>
    <option value="gdynia">Gdynia</option>
    <option value="katowice">Katowice</option>
    <option value="krakow" selected>Kraków</option>
    <option value="lublin">Lublin</option>
    <option value="lodz">Łódź</option>
    <option value="poznan">Poznań</option>
    <option value="rzeszow">Rzeszów</option>
    <option value="szczecin">Szczecin</option>
    <option value="warszawa">Warsaw</option>
    <option value="wroclaw">Wrocław</option>
  </select>
</div>
```

Search ignores letter case and diacritics, so "lodz" finds "Łódź". Keyboard: <kbd>↓</kbd> <kbd>↑</kbd> move through the list, <kbd>Home</kbd> / <kbd>End</kbd> jump to the start and end, <kbd>Enter</kbd> selects, <kbd>Esc</kbd> closes.

## Groups and disabled items

`<optgroup>` elements become group headings, and the `disabled` attribute turns an item off (the keyboard skips it).

```html example narrow tall
<select class="pl-select" aria-label="Subscription plan" data-pl-combobox>
  <optgroup label="For individuals">
    <option value="free">Free</option>
    <option value="plus" selected>Plus — $5 / mo</option>
    <option value="family">Family — $10 / mo</option>
  </optgroup>
  <optgroup label="For business">
    <option value="team">Team — $25 / mo</option>
    <option value="business">Business — $60 / mo</option>
    <option value="enterprise" disabled>Enterprise (coming soon)</option>
  </optgroup>
</select>
```

## Multiple selection

With `<select multiple>`, selected items show up in the field as chips. The list stays open after you pick something, and <kbd>Backspace</kbd> in an empty field removes the last chip.

```html example narrow tall
<div class="pl-form-field">
  <label class="pl-form-label" for="demo-combo-skills">Project tech stack</label>
  <select class="pl-select" id="demo-combo-skills" name="technologie[]" multiple data-pl-combobox="placeholder: Add a technology…">
    <option selected>Astro</option>
    <option>Django</option>
    <option>Laravel</option>
    <option>Next.js</option>
    <option selected>PostgreSQL</option>
    <option>Redis</option>
    <option>Sass</option>
    <option>Svelte</option>
    <option selected>TypeScript</option>
    <option>Vue</option>
  </select>
  <span class="pl-form-help">Pick as many as you like.</span>
</div>
```

## Clearing the selection

`clearable: true` adds a clear button (<kbd>Esc</kbd> also works while the list is closed).

```html example narrow tall
<select class="pl-select" aria-label="Ticket assignee" data-pl-combobox="clearable: true">
  <option value="">Unassigned</option>
  <option value="1" selected>Grażyna Kowalska</option>
  <option value="2">Janusz Kowalski</option>
  <option value="3">Grażyna Nowak</option>
  <option value="4">Janusz Nowak</option>
</select>
```

## Items with an icon, image and description

The `data-icon`, `data-image` and `data-description` attributes on `<option>` elements enrich the list items. The description is searchable too.

```html example tall
<div class="pl-grid pl-child-width-1-2@s">
  <div>
    <select class="pl-select" aria-label="Delivery method" data-pl-combobox>
      <option value="kurier" data-icon="truck" data-description="1–2 business days · $9.99" selected>Courier</option>
      <option value="paczkomat" data-icon="package" data-description="24/7 pickup · $6.99">Parcel locker</option>
      <option value="sklep" data-icon="store" data-description="Ready in 2 hours · free">In-store pickup</option>
      <option value="zagranica" data-icon="globe" data-description="Not available for this order" disabled>International shipping</option>
    </select>
  </div>
  <div>
    <select class="pl-select" aria-label="Person" data-pl-combobox="clearable: true">
      <option value="">Assign someone…</option>
      <option value="1" data-image="/img/avatar-1.svg" data-description="Product designer">Grażyna Nowak</option>
      <option value="2" data-image="/img/avatar-2.svg" data-description="Frontend developer">Janusz Nowak</option>
      <option value="3" data-image="/img/avatar-3.svg" data-description="Data analyst">Grażyna Kowalska</option>
      <option value="4" data-image="/img/avatar-4.svg" data-description="Project manager">Janusz Kowalski</option>
    </select>
  </div>
</div>
```

## Creating your own items

With `creatable: true`, text that isn't on the list can be added as a new item, which is handy for labels and tags.

```html example narrow tall
<div class="pl-form-field">
  <label class="pl-form-label" for="demo-combo-tags">Post labels</label>
  <select class="pl-select" id="demo-combo-tags" multiple data-pl-combobox="creatable: true; placeholder: Type a label…">
    <option selected>tutorial</option>
    <option>review</option>
    <option>news</option>
    <option>interview</option>
    <option>behind the scenes</option>
  </select>
  <span class="pl-form-help">Type e.g. "podcast" and press Enter.</span>
</div>
```

## Text input with suggestions

On an `<input>` element the component works as autocomplete: users can type anything, and the list (from a `<datalist>` or the `options` option) only makes suggestions.

```html example tall
<div class="pl-grid pl-child-width-1-2@s">
  <div class="pl-form-field">
    <label class="pl-form-label" for="demo-combo-job">Job title</label>
    <input class="pl-input" id="demo-combo-job" name="stanowisko" list="demo-combo-jobs" placeholder="e.g. UX designer" data-pl-combobox>
    <datalist id="demo-combo-jobs">
      <option value="Data analyst"></option>
      <option value="DevOps engineer"></option>
      <option value="Product manager"></option>
      <option value="Backend developer"></option>
      <option value="Frontend developer"></option>
      <option value="UX designer"></option>
      <option value="Software tester"></option>
    </datalist>
  </div>
  <div class="pl-form-field">
    <label class="pl-form-label" for="demo-combo-domain">Email domain</label>
    <input class="pl-input" id="demo-combo-domain" placeholder="yourcompany.com" data-pl-combobox="options: gmail.com, outlook.com, yahoo.com, icloud.com, hotmail.com, proton.me; clearable: true">
  </div>
</div>
```

## Without search

`search: false` turns the field into a plain dropdown with custom styling. Typing the first letters jumps to a matching item (typeahead), and Space opens the list.

```html example narrow tall
<select class="pl-select" aria-label="Sort by" data-pl-combobox="search: false">
  <option value="popular" selected>Most popular</option>
  <option value="new">Newest</option>
  <option value="cheap">Price: low to high</option>
  <option value="expensive">Price: high to low</option>
  <option value="rating">Top rated</option>
</select>
```

## Sizes and states

The `.pl-form-small`, `.pl-form-large`, `.pl-form-danger` and `.pl-form-success` classes on the source element carry over to the control. The `disabled` attribute disables the field.

```html example tall
<div class="pl-grid pl-child-width-1-3@m">
  <div>
    <select class="pl-select pl-form-small" aria-label="Small" data-pl-combobox>
      <option>Small size</option><option>Second item</option><option>Third item</option>
    </select>
  </div>
  <div>
    <select class="pl-select" aria-label="Default" data-pl-combobox>
      <option>Default size</option><option>Second item</option><option>Third item</option>
    </select>
  </div>
  <div>
    <select class="pl-select pl-form-large" aria-label="Large" data-pl-combobox>
      <option>Large size</option><option>Second item</option><option>Third item</option>
    </select>
  </div>
  <div>
    <select class="pl-select pl-form-danger" aria-label="Error" data-pl-combobox>
      <option value="">Choose a country (required)</option><option>Poland</option><option>Czechia</option>
    </select>
  </div>
  <div>
    <select class="pl-select pl-form-success" aria-label="Valid" data-pl-combobox>
      <option>Poland</option><option>Czechia</option>
    </select>
  </div>
  <div>
    <select class="pl-select" aria-label="Disabled" disabled data-pl-combobox>
      <option>Disabled field</option>
    </select>
  </div>
</div>
```

## Async source

Pass a `source` function. It receives the typed text and returns (asynchronously) an array of strings or `{ value, label, group, description, icon, image, disabled }` objects. The second argument is `{ signal }`: pass it to `fetch()` and the request is aborted when the field leaves the page. Requests are debounced (`delay`), stale responses are dropped, and a loading spinner spins in the field. `source` can also be a URL: the component appends the query to it and expects JSON back.

```html example narrow tall
<div class="pl-form-field">
  <label class="pl-form-label" for="demo-combo-async">Find a book</label>
  <select class="pl-select" id="demo-combo-async" name="ksiazka">
    <option value="">Type a title or author…</option>
  </select>
  <span class="pl-form-help">Try: "lem", "pan", "tokarczuk".</span>
</div>
```

```js example-js
const books = [
  { value: 'solaris', label: 'Solaris', description: 'Stanisław Lem · 1961' },
  { value: 'cyberiada', label: 'The Cyberiad', description: 'Stanisław Lem · 1965' },
  { value: 'lalka', label: 'The Doll', description: 'Bolesław Prus · 1890' },
  { value: 'pan-tadeusz', label: 'Pan Tadeusz', description: 'Adam Mickiewicz · 1834' },
  { value: 'pan-wolodyjowski', label: 'Pan Wołodyjowski', description: 'Henryk Sienkiewicz · 1888' },
  { value: 'bieguni', label: 'Flights', description: 'Olga Tokarczuk · 2007' },
  { value: 'ksiegi-jakubowe', label: 'The Books of Jacob', description: 'Olga Tokarczuk · 2014' },
  { value: 'ferdydurke', label: 'Ferdydurke', description: 'Witold Gombrowicz · 1937' },
  { value: 'wesele', label: 'The Wedding', description: 'Stanisław Wyspiański · 1901' },
];

Plossy.combobox('#demo-combo-async', {
  clearable: true,
  minLength: 2,
  // Simulated API request (600 ms).
  source: (query) =>
    new Promise((resolve) => {
      const q = query.toLowerCase();
      setTimeout(() => resolve(books.filter((b) => `${b.label} ${b.description}`.toLowerCase().includes(q))), 600);
    }),
});
```

## Events and methods

When Combobox changes the value, the source element receives bubbling `input`, `change`, and `pl:change` events in that order. Editing a text field preserves its native events and adds only `pl:change` after the new value is committed. A reset, a silent write, and setting the same value again produce no additional events. You can get the instance with `Plossy.combobox(element)`.

```html example narrow tall
<select class="pl-select" id="demo-combo-api" aria-label="Currency" data-pl-combobox="clearable: true">
  <option value="">Choose a currency…</option>
  <option value="PLN">Polish zloty (PLN)</option>
  <option value="EUR">Euro (EUR)</option>
  <option value="USD">US dollar (USD)</option>
  <option value="CHF">Swiss franc (CHF)</option>
  <option value="GBP">British pound (GBP)</option>
</select>
<p class="pl-margin-small-top">
  <button class="pl-button pl-button-small" type="button" id="demo-combo-set">Set EUR</button>
  <button class="pl-button pl-button-small" type="button" id="demo-combo-open">Open list</button>
  <button class="pl-button pl-button-small" type="button" id="demo-combo-clear">Clear</button>
</p>
<p class="pl-text-muted" id="demo-combo-log">Value: —</p>
```

```js example-js
const select = document.querySelector('#demo-combo-api');
const combo = Plossy.combobox(select);
const log = document.querySelector('#demo-combo-log');

select.addEventListener('pl:change', (event) => {
  log.textContent = `Value: ${event.detail.value || '—'}`;
});
document.querySelector('#demo-combo-set').addEventListener('click', () => combo.setValue('EUR'));
document.querySelector('#demo-combo-open').addEventListener('click', () => { combo.input.focus(); combo.open(); });
document.querySelector('#demo-combo-clear').addEventListener('click', () => combo.clear());
```

When FormValidate checks a select-based Combobox, the native select supplies the validity and submitted value. Errors, focus and the error description reach the visible control. An unsuccessful HTTP response triggers `pl:error` even if it contains valid JSON.

## API

### Options

Pass options in the attribute, `data-pl-combobox="clearable: true; placeholder: Search…"`, or in JS: `Plossy.combobox(el, { … })`.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `placeholder` | string | `''` | Placeholder text (by default taken from the `placeholder` attribute or the empty option). |
| `clearable` | boolean | `false` | Button that clears the selection. |
| `creatable` | boolean | `false` | Lets users add the typed text as a new item. |
| `search` | boolean | `true` | Filter by typing; `false` = a list with typeahead. |
| `highlight` | boolean | `true` | Highlights the matched part of the name. |
| `close-on-select` | boolean | auto | Closes the list after a pick (defaults to `true` for single selection, `false` for `multiple`). |
| `options` | array / string | `null` | List of items; in the attribute, comma-separated strings. |
| `source` | function / string | `null` | Async source: `async (q, { signal }) => [...]` or a URL the query is appended to. In the attribute only an HTTP(S) address on the same origin is accepted; set another one from JavaScript. |
| `min-length` | number | `0` | Minimum query length for `source`. |
| `delay` | number | `220` | Debounce for `source` requests (ms). |
| `placement` | string | `'bottom-start'` | List position; flips when there isn't enough room. |
| `offset` | number | `6` | Gap between the list and the field (px). |
| `empty-text` | string | page language: `'No results'` | Empty list text. |
| `loading-text` | string | page language: `'Searching…'` | Text shown while loading. |
| `create-text` | string | page language: `'Add'` | Label of the create item. |

Comma-separated `options` work for both a select and a text field. For a URL `source`, Combobox appends the encoded search text to the configured prefix, for example `/search?q=`.

### Methods

| Method | Description |
| --- | --- |
| `open()` | Opens the list. |
| `close()` | Closes the list. |
| `toggle()` | Toggles the list. |
| `setValue(value)` | Sets the selection: a string, or an array of values for `multiple`. |
| `clear()` | Clears the selection. |
| `value` | Getter: the value (a string) or an array of values (`multiple`). |
| `setOptions(list)` | Replaces the list items. |
| `refresh()` | Reloads the items from the `<select>` (after its options change). |

### Events

| Event | Description |
| --- | --- |
| `pl:change` | Value changed. `detail.value`, `detail.item` (the item clicked last), `detail.items` (selected items). |
| `pl:beforeopen` | Before the list opens; cancelable. |
| `pl:open` | List opened. |
| `pl:close` | List closed. |
| `pl:create` | A new item was created (`creatable`). `detail.item`. |
| `pl:error` | Async source error. `detail.error`. |

### Classes

The markup is generated by JS; the classes come in handy for your own styles.

| Class | Description |
| --- | --- |
| `.pl-combobox` | Wrapper; `.pl-open` while the list is open, `.pl-combobox-multiple`, `.pl-combobox-loading`. |
| `.pl-combobox-control` | The control (field frame). |
| `.pl-combobox-input` | Text input (`role="combobox"`). |
| `.pl-combobox-chip` | Chip for a selected item (`multiple`). |
| `.pl-combobox-clear` | Clear button. |
| `.pl-combobox-list` | Floating list (`role="listbox"`). |
| `.pl-combobox-group`, `.pl-combobox-group-label` | Item group and its heading. |
| `.pl-combobox-option` | Item; `.pl-active` = highlighted, `aria-selected="true"` = selected, `.pl-disabled`. |
| `.pl-combobox-empty` | Empty / loading state. |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-combobox-h` | `var(--pl-control-h)` | Field height. |
| `--pl-combobox-radius` | `var(--pl-radius-md)` | Corner radius. |
| `--pl-combobox-image` | `1.75rem` | Size of an item's image. |
| `--pl-combobox-image-radius` | `50%` | Corner radius of an item's image (`50%` = circle). |
