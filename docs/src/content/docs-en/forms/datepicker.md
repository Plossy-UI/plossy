---
title: Datepicker
description: A calendar for picking a date or a date range, in a popup next to the field or embedded in the page. Names come from Intl in the page language, weeks start on Monday, and the keyboard works everywhere.
---

## Basic usage

Add `data-pl-datepicker` to a text input. A click (or <kbd>↓</kbd>) opens the calendar; the picked date goes into the field in `dd.MM.yyyy` format, and its ISO form (`2026-03-14`) goes into the `data-value` attribute. You can also just type the date in.

```html example narrow tall
<div class="pl-form-field">
  <label class="pl-form-label" for="demo-date-basic">Date of birth</label>
  <div class="pl-form-icon">
    <span data-pl-icon="calendar"></span>
    <input class="pl-input" id="demo-date-basic" placeholder="dd.mm.yyyy" data-pl-datepicker>
  </div>
</div>
```

Today is marked with a lime dot. Clicking the title (e.g. "March 2026") switches to a quick month picker, and clicking again to a year picker.

### Keyboard

| Key | Action |
| --- | --- |
| <kbd>↓</kbd> in the field | Opens the calendar and moves focus to the day grid. |
| <kbd>←</kbd> <kbd>→</kbd> <kbd>↑</kbd> <kbd>↓</kbd> | Previous / next day, one week back / forward. |
| <kbd>Home</kbd> / <kbd>End</kbd> | Start / end of the week. |
| <kbd>PageUp</kbd> / <kbd>PageDown</kbd> | Previous / next month (with <kbd>Shift</kbd>, year). |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Picks the day. |
| <kbd>Esc</kbd> | Closes the calendar and returns to the field. |

## Initial value and hidden field

Set the starting value in the field's `value` (in the display format) or as ISO in the `value` option. The `name` option creates a hidden form field holding the ISO date, so the server always gets an unambiguous format no matter what the user sees.

```html example narrow tall
<form id="demo-date-form">
  <div class="pl-form-field">
    <label class="pl-form-label" for="demo-date-value">Payment due date</label>
    <input class="pl-input" id="demo-date-value" data-pl-datepicker="value: 2026-12-24; name: termin; footer: true">
    <span class="pl-form-help" id="demo-date-value-out">The form will send: termin=2026-12-24</span>
  </div>
</form>
```

```js example-js
const input = document.querySelector('#demo-date-value');

input.addEventListener('pl:change', (event) => {
  const data = new FormData(document.querySelector('#demo-date-form'));
  document.querySelector('#demo-date-value-out').textContent = `The form will send: termin=${data.get('termin') || '(empty)'}`;
});
```

The `footer: true` option adds "Today" and "Clear" buttons.

## Date format

`format` accepts the tokens `d`, `dd`, `M`, `MM`, `MMM`, `MMMM`, `yy`, `yyyy`. The same format is used to parse dates typed in by hand.

```html example tall
<div class="pl-grid pl-child-width-1-3@m">
  <div class="pl-form-field">
    <label class="pl-form-label" for="demo-date-f1">dd.MM.yyyy</label>
    <input class="pl-input" id="demo-date-f1" data-pl-datepicker="value: today">
  </div>
  <div class="pl-form-field">
    <label class="pl-form-label" for="demo-date-f2">d MMMM yyyy</label>
    <input class="pl-input" id="demo-date-f2" data-pl-datepicker="value: today; format: d MMMM yyyy">
  </div>
  <div class="pl-form-field">
    <label class="pl-form-label" for="demo-date-f3">yyyy-MM-dd</label>
    <input class="pl-input" id="demo-date-f3" data-pl-datepicker="value: today; format: yyyy-MM-dd">
  </div>
</div>
```

## Allowed date range

`min` and `max` take an ISO date, the word `today`, or an offset in days from today (`+30`, `-7`). Days outside the range are struck through, and navigation doesn't go past the limits.

```html example narrow tall
<div class="pl-form-field">
  <label class="pl-form-label" for="demo-date-min">Appointment date</label>
  <input class="pl-input" id="demo-date-min" placeholder="Pick a day" data-pl-datepicker="min: today; max: +45">
  <span class="pl-form-help">You can book up to 45 days ahead.</span>
</div>
```

## Disabled days

`disabled-days` blocks days of the week (0 = Sunday … 6 = Saturday), and `disabled-dates` blocks specific ISO dates.

```html example narrow tall
<div class="pl-form-field">
  <label class="pl-form-label" for="demo-date-days">Delivery day</label>
  <input class="pl-input" id="demo-date-days" placeholder="Business days" data-pl-datepicker="min: +1; disabled-days: 0,6; disabled-dates: 2026-12-24,2026-12-25,2027-01-01,2027-01-06">
  <span class="pl-form-help">The courier doesn't deliver on weekends and holidays.</span>
</div>
```

## Range selection

With `range: true`, the first click sets the start and the second sets the end. While you pick, the range lights up under the cursor. The ISO value looks like `from/to`.

```html example narrow tall
<div class="pl-form-field">
  <label class="pl-form-label" for="demo-date-range">Dates of stay</label>
  <div class="pl-form-icon">
    <span data-pl-icon="calendar"></span>
    <input class="pl-input" id="demo-date-range" placeholder="Check-in – check-out" data-pl-datepicker="range: true; min: today; footer: true">
  </div>
  <span class="pl-form-help" id="demo-date-range-out">Pick your check-in and check-out days.</span>
</div>
```

```js example-js
document.querySelector('#demo-date-range').addEventListener('pl:change', (event) => {
  const { start, end } = event.detail;
  const out = document.querySelector('#demo-date-range-out');
  if (!start || !end) return (out.textContent = 'Pick your check-in and check-out days.');
  const nights = Math.round((end - start) / 86400000);
  out.textContent = `Nights: ${nights}.`;
});
```

## Embedded calendar

`inline: true` (or putting the attribute on an element other than `<input>`) shows the calendar permanently in the page content. The `name` option adds a hidden field with the value.

```html example center
<div data-pl-datepicker="inline: true; value: today; name: dzien"></div>
<div data-pl-datepicker="inline: true; range: true; value: +3/+9; footer: true"></div>
```

## Embedded calendar variants

`.pl-datepicker-large` makes the cells bigger, and `.pl-datepicker-plain` on the container removes the border and background, e.g. inside a card.

```html example center
<div class="pl-datepicker-large" data-pl-datepicker="inline: true; value: today"></div>
<div class="pl-card pl-card-body">
  <h3 class="pl-card-title">Book a call</h3>
  <p class="pl-text-muted pl-margin-small-bottom">Open slots: Tuesdays and Thursdays.</p>
  <div class="pl-datepicker-plain" data-pl-datepicker="inline: true; min: today; disabled-days: 0,1,3,5,6"></div>
</div>
```

## Other languages

Month and day names come from `Intl.DateTimeFormat`. The `locale` option switches the language, `week-start` sets the first day of the week (0 = Sunday), and `labels` (in JS) sets the button texts.

```html example center
<div data-pl-datepicker="inline: true; locale: en-US; week-start: 0; value: today"></div>
<div data-pl-datepicker="inline: true; locale: de; value: today"></div>
```

## Events and methods

```html example narrow tall
<div class="pl-form-field">
  <label class="pl-form-label" for="demo-date-api">Publish date</label>
  <input class="pl-input" id="demo-date-api" data-pl-datepicker>
</div>
<p class="pl-margin-small-top">
  <button class="pl-button pl-button-small" type="button" id="demo-date-tomorrow">Tomorrow</button>
  <button class="pl-button pl-button-small" type="button" id="demo-date-week">In a week</button>
  <button class="pl-button pl-button-small" type="button" id="demo-date-open">Open</button>
  <button class="pl-button pl-button-small" type="button" id="demo-date-reset">Clear</button>
</p>
<p class="pl-text-muted" id="demo-date-log">No date selected.</p>
```

```js example-js
const field = document.querySelector('#demo-date-api');
const picker = Plossy.datepicker(field);
const log = document.querySelector('#demo-date-log');

field.addEventListener('pl:change', (event) => {
  const { date, value } = event.detail;
  log.textContent = date
    ? `Selected: ${date.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' })} (${value})`
    : 'No date selected.';
});

document.querySelector('#demo-date-tomorrow').addEventListener('click', () => picker.setDate('+1'));
document.querySelector('#demo-date-week').addEventListener('click', () => picker.setDate('+7'));
document.querySelector('#demo-date-open').addEventListener('click', () => picker.open());
document.querySelector('#demo-date-reset').addEventListener('click', () => picker.clear());
```

## API

### Options

Pass options in the attribute: `data-pl-datepicker="range: true; min: today"`.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `inline` | boolean | `false` | Calendar embedded in the page instead of a popup. |
| `range` | boolean | `false` | Date range selection. |
| `value` | string | `''` | Initial value: ISO, `today`, an offset (`+7`); `from/to` for a range. |
| `min` | string | `null` | Earliest date: ISO, `today`, or an offset in days. |
| `max` | string | `null` | Latest date. |
| `disabled-days` | string | `''` | Disabled days of the week, e.g. `0,6`. |
| `disabled-dates` | string | `''` | Comma-separated disabled ISO dates. |
| `locale` | string | page language | Language for month and day names (`Intl.DateTimeFormat`). |
| `format` | string | `'dd.MM.yyyy'` | Display and parse format. |
| `separator` | string | `' – '` | Separator between the dates in a range. |
| `week-start` | number | `1` | First day of the week (0 = Sunday, 1 = Monday). |
| `name` | string | `''` | Name of the hidden field holding the ISO value. |
| `footer` | boolean | `false` | "Today" and "Clear" buttons. |
| `close-on-select` | boolean | `true` | Closes the popup after a pick. |
| `placement` | string | `'bottom-start'` | Popup position; flips when there isn't enough room. |
| `offset` | number | `6` | Gap between the popup and the field (px). |
| `labels` | object | `null` | Overrides for texts (`today`, `clear`, `prevMonth`, `nextMonth`, `dialog` …), JS only. |

### Methods

| Method | Description |
| --- | --- |
| `open()` | Opens the popup. |
| `close()` | Closes the popup. |
| `toggle()` | Toggles the popup. |
| `setDate(date)` | Sets the date (`Date`, ISO, `today`, `+7`); an array `[from, to]` for a range; `null` clears. |
| `getDate()` | Returns a `Date` or `null`; `[from, to]` for a range. |
| `value` | Getter: the ISO value (`2026-03-14` or `from/to`). |
| `clear()` | Clears the selection. |
| `update(options)` | Changes options on the fly (e.g. `{ min: '2026-06-01' }`) and refreshes the view. |

`setDate()` preserves the current value when a date or range endpoint violates `min`, `max`, `disabledDays`, or `disabledDates`. Range checks apply to its endpoints. A disallowed initial selection leaves the field empty on mount and form reset. Applying tighter constraints with `update()` clears a disallowed value from the field and the submitted data without user events. FormValidate refreshes any existing validation state. Calendar dates support four-digit years.

### Events

| Event | Description |
| --- | --- |
| `pl:change` | Date changed. `detail.value` (ISO), `detail.date`, `detail.start`, `detail.end` (`Date` objects), `detail.formatted`. |
| `pl:beforeopen` | Before the popup opens; cancelable. |
| `pl:open` | Popup opened. |
| `pl:close` | Popup closed. |

A value changed by Datepicker emits `input`, `change`, and `pl:change` on the source element in that order. Committing a typed date preserves the field events and adds `pl:change` after `change`. A reset, a silent write, and setting the same date again produce no additional events.

### Classes

| Class | Description |
| --- | --- |
| `.pl-datepicker` | The calendar (created by JS). |
| `.pl-datepicker-inline` | Embedded calendar. |
| `.pl-datepicker-large` | Bigger cells (on the embedded calendar's container). |
| `.pl-datepicker-plain` | No border or background (on the container). |
| `.pl-datepicker-day` | Day; states `.pl-datepicker-today`, `.pl-datepicker-selected`, `.pl-datepicker-outside`, `.pl-disabled`. |
| `.pl-datepicker-in-range` | Cell inside the range; `.pl-datepicker-range-start`, `.pl-datepicker-range-end`. |
| `.pl-datepicker-cell` | Month / year in the quick picker view. |
