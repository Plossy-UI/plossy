import { Component, register, uid, debounce, getInstance, tabbables, showLayer, hideLayer, autoPlace, place, animationsDone, t, langOf, isRtl } from '../core.js';
import { composing } from '../dismiss.js';
import icons from '../icons-ui.js';
import { accessibleAnchor, connectLayerContext } from '../layer-context.js';
import { onFormReset } from '../form-reset.js';

const svg = (name) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || ''}</svg>`;

const escapeHtml = (str) => String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const pad = (n, length = 2) => String(n).padStart(length, '0');
function civilDate(year, month, day) {
  const date = new Date(0);
  date.setHours(0, 0, 0, 0);
  date.setFullYear(year, month, day);
  return date;
}
const strip = (date) => civilDate(date.getFullYear(), date.getMonth(), date.getDate());
const today = () => strip(new Date());
const toISO = (date) => (date ? `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` : '');
const same = (a, b) => !!a && !!b && a.getTime() === b.getTime();
const addDays = (date, n) => civilDate(date.getFullYear(), date.getMonth(), date.getDate() + n);
const daysInMonth = (year, month) => civilDate(year, month + 1, 0).getDate();
const addMonths = (date, n) => {
  const first = civilDate(date.getFullYear(), date.getMonth() + n, 1);
  first.setDate(Math.min(date.getDate(), daysInMonth(first.getFullYear(), first.getMonth())));
  return first;
};

/** Date from: Date, 'YYYY-MM-DD', 'today' or a day offset ('+7', '-30'). */
function toDate(value) {
  if (value === null || value === undefined || value === '') return null;
  if (value instanceof Date) {
    const year = value.getFullYear();
    return year >= 0 && year <= 9999 ? strip(value) : null;
  }
  if (typeof value === 'number') {
    const date = addDays(today(), value);
    return toDate(date);
  }
  const text = String(value).trim();
  if (text === 'today') return today();
  if (/^[+-]\d+$/.test(text)) return toDate(Number(text));
  const match = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ].*)?$/);
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const date = civilDate(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
}

function validBound(key) {
  return (value, options) => {
    const date = toDate(value);
    if (!date) return value == null || value === '' || 'must be a valid calendar date or offset';
    const other = toDate(options[key === 'min' ? 'max' : 'min']);
    return !other || (key === 'min' ? date <= other : date >= other) || 'must keep min at or before max';
  };
}

const TOKENS = /yyyy|yy|MMMM|MMM|MM|M|dd|d/g;

/** Calendar UI strings (keys of the `labels` option), from the page language. */
const LABEL_KEYS = ['dialog', 'prevMonth', 'nextMonth', 'prevYear', 'nextYear', 'prevYears', 'nextYears', 'pickMonth', 'pickYear', 'today', 'clear'];

// FormData exposes entries without their originating controls. Locate this
// particular hidden input in form order, including controls linked by form=.
function isoOffset(form, hidden, entries, included) {
  const controls = Object.getOwnPropertyDescriptor(HTMLFormElement.prototype, 'elements').get.call(form);
  let count = 0;
  let offset;
  let possibleSubmitter = false;
  for (const control of controls) {
    if (control === hidden) {
      offset = count;
      if (included) count++;
      continue;
    }
    const { name, type } = control;
    if (!name || control.matches(':disabled, fieldset, output, object') || control.closest('datalist')) continue;
    if (type === 'button' || type === 'reset') continue;
    if ((type === 'checkbox' || type === 'radio') && !control.checked) continue;
    if (type === 'submit') {
      // Only a successful submitter adds an extra entry. Its name and
      // value can both coincide with those of the next ordinary field.
      if (offset == null && entries[count]?.[0] === name && entries[count][1] === control.value) possibleSubmitter = true;
    } else if (control.localName === 'select') {
      count += control.querySelectorAll('option:checked:not(:disabled)').length;
    } else if (type === 'file') {
      count += control.files.length || 1;
    } else {
      count++;
      // count excludes the possible submitter until the final length check.
      // The browser's dirname entry may therefore be one position ahead.
      const direction = control.dirName;
      if (direction && (entries[count]?.[0] === direction ||
        (possibleSubmitter && entries[count + 1]?.[0] === direction))) count++;
    }
  }
  if (offset != null) return offset + Number(possibleSubmitter && entries.length === count + 1);
}

// Keep the ISO input in the same fieldset (including the first legend)
// and copy explicit form ownership and disabled state from the visible field.
function trackIsoField(component, input, hidden) {
  let parent;
  const sync = () => {
    const form = input.getAttribute('form');
    if (form !== hidden.getAttribute('form')) {
      if (form === null) hidden.removeAttribute('form');
      else hidden.setAttribute('form', form);
    }
    if (hidden.disabled !== input.disabled) hidden.disabled = input.disabled;
    if (parent !== input.parentNode) {
      parent = input.parentNode;
      observer.disconnect();
      observer.observe(input, { attributeFilter: ['form', 'disabled'] });
      // Only a detached input needs to watch for reinsertion elsewhere.
      observer.observe(parent || input.ownerDocument, { childList: true, subtree: !parent });
    }
    if (parent !== hidden.parentNode) {
      if (parent) input.after(hidden);
      else hidden.remove();
    }
  };
  const observer = new MutationObserver(sync);
  sync();
  component.onDestroy(() => observer.disconnect());

  // FormData may be constructed in the same task, before the observer runs.
  component.on(input.ownerDocument, 'formdata', ({ target, formData }) => {
    const expected = input.form === target && !input.matches(':disabled');
    const included = hidden.form === target && !hidden.matches(':disabled');
    if (expected === included) return;
    // Insert at the new position or remove at the old one. Sync before
    // returning so another Datepicker sees the same order as the entry list.
    const entries = [...formData];
    if (expected) sync();
    const index = isoOffset(target, hidden, entries, included);
    if (!expected) sync();
    if (index == null) return;
    if (expected) entries.splice(index, 0, [hidden.name, hidden.value]);
    else if (entries[index]?.[0] === hidden.name && entries[index][1] === hidden.value) entries.splice(index, 1);
    else return;

    // set/delete by name alone would also affect the author's duplicates.
    for (const key of new Set(formData.keys())) formData.delete(key);
    for (const [key, value] of entries) formData.append(key, value);
  }, true);
}

/**
 * Datepicker: <input data-pl-datepicker> (popup) or <div data-pl-datepicker="inline: true"> (inline).
 */
class Datepicker extends Component {
  static defaults = {
    inline: false,
    range: false,
    value: '', // ISO; range: "from/to"
    min: null, // 'YYYY-MM-DD', 'today' or a day offset: '+7', '-30'
    max: null,
    disabledDays: '', // weekdays: 0 = Sunday … 6 = Saturday, e.g. "0,6"
    disabledDates: '', // ISO dates, comma-separated
    locale: null, // default: page language (lang attribute)
    format: 'dd.MM.yyyy',
    separator: ' – ',
    weekStart: 1, // 1 = Monday
    name: '', // name of the hidden input with the ISO value
    footer: false, // "Today" and "Clear" buttons
    closeOnSelect: true,
    placement: 'bottom-start',
    offset: 6,
    labels: null, // UI string overrides
  };
  static schema = {
    weekStart: { type: 'number', min: 0, max: 6, integer: true },
    offset: { type: 'number', min: -1000, max: 1000 },
    inline: { type: 'boolean' },
    range: { type: 'boolean' },
    value: { type: 'string', validate: (value) => !value || value.split('/').every((part) => toDate(part)) || 'must contain valid calendar dates' },
    min: { type: ['number', 'string', 'date'], nullable: true, validate: validBound('min') },
    max: { type: ['number', 'string', 'date'], nullable: true, validate: validBound('max') },
    disabledDays: { type: ['number', 'string', 'array'] },
    disabledDates: { type: ['string', 'array'] },
    locale: { type: 'string', nullable: true },
    format: { type: 'string' },
    separator: { type: 'string' },
    name: { type: 'string' },
    footer: { type: 'boolean' },
    closeOnSelect: { type: 'boolean' },
    placement: { type: 'placement' },
    labels: { type: 'object', nullable: true },
  };

  init() {
    const { el, options } = this;
    this.isInput = el.tagName === 'INPUT';
    this.inline = !!options.inline || !this.isInput;
    this.input = this.isInput ? el : null;
    this.hidden = null;
    this.layerContext = null;
    this.stopPlace = null;
    options.locale ??= langOf(el);
    this.isOpen = false;
    this.view = 'days';
    this.start = null;
    this.end = null;
    this.hover = null;
    this.valueOperation = 0;
    this.afterNativeChange = debounce((notify) => notify(), 0);
    this.onDestroy(this.afterNativeChange.cancel);
    this.writing = false;
    this.enterValue = undefined;
    this.setup();

    if (options.name) {
      this.hidden = document.createElement('input');
      this.hidden.type = 'hidden';
      this.hidden.name = options.name;
      if (this.input) trackIsoField(this, this.input, this.hidden);
      else el.after(this.hidden);
    }

    this.build();

    // Initial value: option → data-value → field text.
    const initial = options.value || el.dataset.value || '';
    const initialDates = initial ? String(initial).split('/').map(toDate) : this.parse(this.input?.value);
    if (this.allAllowed(initialDates)) this.assign(initialDates);
    this.cursor = this.clampDate(this.start || today());
    this.write(true);

    if (this.inline) {
      this.picker.classList.add('pl-datepicker-inline');
      if (this.isInput) el.after(this.picker);
      else el.append(this.picker);
      this.render();
    } else {
      this.picker.hidden = true;
      this.picker.setAttribute('role', 'dialog');
      this.picker.setAttribute('aria-label', this.labels.dialog);
      // aria-expanded isn't allowed on a plain text field — a field with a calendar is a combobox.
      if (!this.picker.id) this.picker.id = uid('pl-datepicker');
      this.ownRole = this.isInput && !el.hasAttribute('role');
      if (this.ownRole) this.attr(el, 'role', 'combobox');
      this.attr(el, 'aria-controls', this.picker.id);
      this.attr(el, 'aria-haspopup', 'dialog');
      this.attr(el, 'aria-expanded', 'false');
      if (this.isInput) this.attr(el, 'autocomplete', 'off');
    }
    this.bind();
    this.cancelPendingReset = onFormReset(this, this.input?.form ?? this.hidden?.form, () => {
      this.enterValue = undefined;
      this.valueOperation++;
      const dates = initial ? String(initial).split('/').map(toDate) : this.parse(this.input?.value);
      this.assign(this.allAllowed(dates) ? dates : []);
      this.hover = null;
      this.cursor = this.clampDate(this.start || today());
      this.view = 'days';
      this.write(true);
      if (this.isOpen || this.inline) {
        const focused = this.picker.contains(document.activeElement);
        this.render();
        if (focused) this.focusCursor();
      }
    });

    this.onDestroy(() => {
      this.stopPlace?.();
      this.layerContext?.remove();
      this.stopPlace = null;
      this.layerContext = null;
      this.picker.remove();
      this.hidden?.remove();
    });
  }

  /** Recomputes derived options (bounds, disabled days, Intl names). */
  setup() {
    const { options, el } = this;
    const defaults = Object.fromEntries(LABEL_KEYS.map((key) => [key, t(`datepicker.${key}`, {}, el)]));
    this.labels = { ...defaults, ...options.labels };
    this.min = toDate(options.min) || civilDate(0, 0, 1);
    this.max = toDate(options.max) || civilDate(9999, 11, 31);
    const list = (value) => (Array.isArray(value) ? value : String(value ?? '').split(',')).map((v) => String(v).trim()).filter(Boolean);
    this.disabledDays = new Set(list(options.disabledDays).map(Number));
    this.disabledDates = new Set(list(options.disabledDates).map((v) => toISO(toDate(v))));
    const intl = (opts) => {
      try {
        return new Intl.DateTimeFormat(options.locale, opts);
      } catch {
        return new Intl.DateTimeFormat('en', opts);
      }
    };
    this.fmt = {
      title: intl({ month: 'long', year: 'numeric' }),
      full: intl({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
      month: intl({ month: 'long' }),
      monthShort: intl({ month: 'short' }),
      weekday: intl({ weekday: 'short' }),
      weekdayLong: intl({ weekday: 'long' }),
    };
    this.monthNames = Array.from({ length: 12 }, (_, m) => this.fmt.month.format(new Date(2024, m, 1)));
    // Genitive month name ("14 marca") for dates with a day.
    const dayMonth = intl({ day: 'numeric', month: 'long' });
    this.monthNamesDay = Array.from(
      { length: 12 },
      (_, m) => dayMonth.formatToParts(new Date(2024, m, 1)).find((part) => part.type === 'month')?.value || this.monthNames[m],
    );
    this.monthShort = Array.from({ length: 12 }, (_, m) => this.fmt.monthShort.format(new Date(2024, m, 1)).replace('.', ''));
  }

  build() {
    const { labels } = this;
    const picker = (this.picker = document.createElement('div'));
    picker.className = 'pl-datepicker';
    if (this.options.range) picker.classList.add('pl-datepicker-range');
    this.titleId = uid('pl-datepicker');
    picker.innerHTML =
      `<div class="pl-datepicker-header">` +
      `<button class="pl-datepicker-title" type="button" id="${this.titleId}" aria-live="polite"></button>` +
      `<span class="pl-datepicker-nav">` +
      `<button class="pl-datepicker-prev" type="button" aria-label="${escapeHtml(labels.prevMonth)}">${svg('chevron-left')}</button>` +
      `<button class="pl-datepicker-next" type="button" aria-label="${escapeHtml(labels.nextMonth)}">${svg('chevron-right')}</button>` +
      `</span></div>` +
      `<div class="pl-datepicker-body"></div>` +
      (this.options.footer
        ? `<div class="pl-datepicker-footer"><button class="pl-datepicker-action pl-datepicker-action-today" type="button">${escapeHtml(labels.today)}</button><button class="pl-datepicker-action pl-datepicker-action-clear" type="button">${escapeHtml(labels.clear)}</button></div>`
        : '');
    this.title = picker.querySelector('.pl-datepicker-title');
    this.body = picker.querySelector('.pl-datepicker-body');
    this.prevButton = picker.querySelector('.pl-datepicker-prev');
    this.nextButton = picker.querySelector('.pl-datepicker-next');
  }

  bind() {
    const { picker, input } = this;

    this.on(picker, 'click', (event) => {
      const button = event.target.closest('button');
      if (!button || !picker.contains(button)) return;
      if (button.getAttribute('aria-disabled') === 'true') return;
      if (button === this.prevButton) return this.shift(-1);
      if (button === this.nextButton) return this.shift(1);
      if (button === this.title) return this.setView(this.view === 'days' ? 'months' : this.view === 'months' ? 'years' : 'days');
      if (button.classList.contains('pl-datepicker-action-today')) return this.goToday();
      if (button.classList.contains('pl-datepicker-action-clear')) return this.clear();
      if (button.dataset.date) return this.select(toDate(button.dataset.date));
      const keyboard = event.detail === 0;
      if (button.dataset.month) {
        this.cursor = this.clampDate(civilDate(this.cursor.getFullYear(), Number(button.dataset.month), Math.min(this.cursor.getDate(), daysInMonth(this.cursor.getFullYear(), Number(button.dataset.month)))));
        return this.setView('days', keyboard);
      }
      if (button.dataset.year) {
        const year = Number(button.dataset.year);
        this.cursor = this.clampDate(civilDate(year, this.cursor.getMonth(), Math.min(this.cursor.getDate(), daysInMonth(year, this.cursor.getMonth()))));
        return this.setView('months', keyboard);
      }
    });

    this.on(picker, 'keydown', (event) => this.onKeydown(event));

    // Range preview under the pointer / focus.
    if (this.options.range) {
      const preview = (event) => {
        const date = toDate(event.target.closest?.('[data-date]')?.dataset.date);
        if (!same(date, this.hover) && (date || this.hover)) {
          this.hover = date;
          this.paint();
        }
      };
      this.on(picker, 'pointerover', preview);
      this.on(picker, 'focusin', preview);
      this.on(picker, 'pointerleave', () => {
        this.hover = null;
        this.paint();
      });
    }

    if (input) {
      this.on(input, 'input', () => {
        if (!this.writing) this.enterValue = undefined;
      }, true);
      this.on(input, 'change', (event) => {
        if (this.writing) return;
        if (event.isTrusted && this.enterValue === input.value) {
          this.enterValue = undefined;
          event.stopImmediatePropagation();
          return;
        }
        this.enterValue = undefined;
        this.readInput();
      }, true);
    }

    if (this.inline) return;

    // Clicking the calendar doesn't take focus from the field.
    this.on(picker, 'pointerdown', (event) => {
      if (document.activeElement === input) event.preventDefault();
    });
    this.on(input, 'click', () => this.open());
    this.on(input, 'input', () => {
      if (this.writing) return;
      const dates = this.parse(input.value);
      if (!this.isOpen) this.open();
      if (dates.length && dates.every(Boolean)) {
        this.cursor = this.clampDate(dates[0]);
        this.render();
      }
    });
    this.on(input, 'keydown', (event) => {
      if (composing(event)) return;
      if (event.key === 'ArrowDown' || (event.key === 'ArrowUp' && event.altKey)) {
        event.preventDefault();
        this.open();
        this.focusCursor();
      } else if (event.key === 'Escape' && this.isOpen) {
        event.preventDefault();
        event.stopPropagation();
        if (!event.repeat) this.close();
      } else if (event.key === 'Enter' && this.isOpen) {
        // Commit typed text, don't submit the form.
        event.preventDefault();
        const { signal } = this;
        if (input.value !== this.formattedValue) {
          input.dispatchEvent(new Event('change', { bubbles: true }));
          if (signal.aborted) return;
          this.enterValue = input.value;
        }
        this.close();
      } else if (event.key === 'Tab') {
        this.close();
      }
    });
    this.on(
      document,
      'pointerdown',
      (event) => {
        const { target } = event;
        if (!this.isOpen || picker.contains(target) || target === input) return;
        if ([...(input.labels || [])].some((label) => label.contains(target))) return;
        this.close();
      },
      true,
    );
    this.on(picker, 'focusout', (event) => {
      const next = event.relatedTarget;
      if (this.isOpen && next && !picker.contains(next) && next !== input) this.close();
    });
  }


  isDisabled(date) {
    return (
      !date ||
      (this.min && date < this.min) ||
      (this.max && date > this.max) ||
      this.disabledDays.has(date.getDay()) ||
      this.disabledDates.has(toISO(date))
    );
  }

  allAllowed(dates) {
    return dates.every((date) => date && !this.isDisabled(date));
  }

  clampDate(date) {
    if (this.min && date < this.min) return new Date(this.min);
    if (this.max && date > this.max) return new Date(this.max);
    return date;
  }

  format(date) {
    if (!date) return '';
    const map = {
      yyyy: pad(date.getFullYear(), 4),
      yy: pad(date.getFullYear() % 100),
      MMMM: (/\bd/.test(this.options.format) ? this.monthNamesDay : this.monthNames)[date.getMonth()],
      MMM: this.monthShort[date.getMonth()],
      MM: pad(date.getMonth() + 1),
      M: date.getMonth() + 1,
      dd: pad(date.getDate()),
      d: date.getDate(),
    };
    return this.options.format.replace(TOKENS, (token) => map[token]);
  }

  parseOne(text) {
    text = text.trim();
    if (!text) return null;
    if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(text)) return toDate(text);
    const order = [];
    const source = this.options.format.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(TOKENS, (token) => {
      order.push(token);
      if (token === 'yyyy') return '(\\d{4})';
      if (token === 'yy') return '(\\d{2})';
      if (token === 'MMMM' || token === 'MMM') return '([^\\s\\d.,/-]+)';
      return '(\\d{1,2})';
    });
    const match = text.match(new RegExp(`^${source}$`, 'i'));
    if (!match) return null;
    const now = new Date();
    let year = now.getFullYear();
    let month = now.getMonth();
    let day = 1;
    order.forEach((token, i) => {
      const part = match[i + 1];
      if (token === 'yyyy') year = Number(part);
      else if (token === 'yy') year = 2000 + Number(part);
      else if (token === 'MMMM') {
        const find = (names) => names.findIndex((name) => name.toLowerCase() === part.toLowerCase());
        month = find(this.monthNamesDay) >= 0 ? find(this.monthNamesDay) : find(this.monthNames);
      }
      else if (token === 'MMM') month = this.monthShort.findIndex((name) => name.toLowerCase() === part.toLowerCase().replace('.', ''));
      else if (token === 'MM' || token === 'M') month = Number(part) - 1;
      else day = Number(part);
    });
    if (month < 0 || month > 11 || day < 1 || day > daysInMonth(year, month)) return null;
    return civilDate(year, month, day);
  }

  /** Field text → array of dates ([date] or [from, to]). */
  parse(text) {
    text = String(text || '').trim();
    if (!text) return [];
    if (this.options.range) {
      const separator = this.options.separator.trim() || '–';
      const parts = text.split(new RegExp(`\\s*(?:${separator.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}|–|—|\\s-\\s|/)\\s*`));
      if (parts.length === 2) return parts.map((part) => this.parseOne(part));
      if (text.includes('/')) return text.split('/').map(toDate);
      return [this.parseOne(text)];
    }
    return [this.parseOne(text)];
  }

  assign(dates) {
    dates = (dates || []).filter(Boolean);
    if (this.options.range) {
      const [a = null, b = null] = dates;
      this.start = a && b && b < a ? b : a;
      this.end = a && b && b < a ? a : b;
    } else {
      this.start = dates[0] || null;
      this.end = null;
    }
  }

  /** ISO value: 'YYYY-MM-DD' or 'from/to' for a range. */
  get value() {
    if (this.options.range) return this.start && this.end ? `${toISO(this.start)}/${toISO(this.end)}` : '';
    return toISO(this.start);
  }

  readInput() {
    const text = this.input.value;
    const dates = this.parse(text);
    if (dates.length && this.allAllowed(dates)) {
      this.assign(dates);
      this.cursor = this.clampDate(this.start);
    } else if (!text.trim()) {
      this.assign([]);
      this.hover = null;
    } else {
      this.assign(this.committedValue.split('/').map(toDate));
    }
    this.write(false, true);
    if (this.isOpen || this.inline) this.render();
  }

  /** Updates every representation before notifying a consumer. */
  write(silent = false, nativeChange = false) {
    const { el, input, options, signal } = this;
    const iso = this.value;
    const changed = this.committedValue !== iso;
    if (changed) this.valueOperation++;
    const operation = this.valueOperation;
    const current = () => !signal.aborted && this.valueOperation === operation;
    const text = options.range
      ? (this.start && this.end ? `${this.format(this.start)}${options.separator}${this.format(this.end)}` : '')
      : this.format(this.start);
    this.committedValue = iso;
    this.formattedValue = text;
    this.attr(el, 'data-value', iso || null);
    if (this.hidden) this.hidden.value = iso;
    if (input && input.value !== text) input.value = text;

    if (!changed || silent) return current();
    if (nativeChange) {
      // A native event may run microtasks between listeners. Wait for the next task.
      this.afterNativeChange(() => { if (current()) this.emitChange(); });
      return current();
    }

    const writing = this.writing;
    this.writing = true;
    try {
      el.dispatchEvent(new Event('input', { bubbles: true }));
      if (current()) el.dispatchEvent(new Event('change', { bubbles: true }));
      if (current()) this.emitChange();
    } finally {
      if (!signal.aborted) this.writing = writing;
    }
    return current();
  }

  emitChange() {
    this.emit('change', {
      value: this.value,
      date: this.start ? new Date(this.start) : null,
      start: this.start ? new Date(this.start) : null,
      end: this.end ? new Date(this.end) : null,
      formatted: this.input ? this.input.value : this.options.range ? [this.format(this.start), this.format(this.end)].join(this.options.separator) : this.format(this.start),
    });
  }

  select(date) {
    if (!date || this.isDisabled(date)) return;
    const { options, signal } = this;
    if (signal.aborted) return;
    const operation = this.valueOperation;
    const hadFocus = this.picker.contains(document.activeElement);
    this.cursor = date;
    let done = true;
    if (options.range) {
      if (!this.start || this.end) {
        this.start = date;
        this.end = null;
        done = false;
      } else if (date < this.start) {
        this.end = this.start;
        this.start = date;
      } else {
        this.end = date;
      }
    } else {
      this.start = date;
    }
    this.hover = null;
    if (this.monthOf(date) !== this.shownMonth) this.render(this.monthOf(date) > this.shownMonth ? 'next' : 'prev');
    else this.paint(true);
    if (hadFocus) this.focusCursor();
    if (!done || signal.aborted || this.valueOperation !== operation) return;
    if (this.write() && !this.inline && options.closeOnSelect) this.close(true);
  }

  goToday() {
    const now = today();
    this.view = 'days';
    if (!this.options.range && !this.isDisabled(now)) {
      this.cursor = now;
      this.render();
      return this.select(now);
    }
    this.cursor = this.clampDate(now);
    this.render();
  }

  /** Date / ISO, or [from, to] for a range. `null` clears. */
  setDate(value, silent = false) {
    if (this.signal.aborted) return;
    const dates = value == null || value === '' ? [] : (Array.isArray(value) ? value : [value]).map(toDate);
    if (!this.allAllowed(dates)) return;
    this.cancelPendingReset?.();
    this.assign(dates);
    if (this.start) this.cursor = this.clampDate(this.start);
    if (this.write(silent) && (this.isOpen || this.inline)) this.render();
  }

  /** Date (or null); [from, to] for a range. */
  getDate() {
    const copy = (date) => (date ? new Date(date) : null);
    return this.options.range ? [copy(this.start), copy(this.end)] : copy(this.start);
  }

  clear() {
    this.cancelPendingReset?.();
    this.start = null;
    this.end = null;
    this.hover = null;
    if (this.write() && (this.isOpen || this.inline)) this.paint();
  }

  /** Changes options (e.g. min / max) and refreshes the calendar. */
  update(options = {}) {
    if (this.signal.aborted) return;
    const patch = this._validatedPatch(options);
    if (!patch) return;
    const before = this.committedValue;
    const displayed = this.input?.value;
    if (['inline', 'range', 'name', 'footer'].some((key) => Object.hasOwn(patch, key) && patch[key] !== this.options[key])) {
      const current = patch.range === false ? before.split('/')[0] : before;
      this.configure({ ...this.options, value: current, ...patch });
    } else {
      Object.assign(this.options, patch);
      this.setup();
      const setsValue = Object.hasOwn(patch, 'value');
      const value = setsValue ? patch.value : before;
      const dates = value ? value.split('/').map(toDate) : [];
      const allowed = this.allAllowed(dates);
      if (setsValue && allowed) this.cancelPendingReset?.();
      const pending = !setsValue && allowed && this.options.range && this.start && !this.end
        && !this.isDisabled(this.start) ? this.start : null;
      this.assign(allowed ? dates : []);
      this.write(true);
      if (pending) this.assign([pending]);
      this.hover = null;
      this.cursor = this.clampDate(this.start || this.cursor);
      if (this.isOpen || this.inline) this.render();
    }
    if (this.input && (before !== this.committedValue || displayed !== this.input.value)) {
      getInstance(this.input.form, 'form-validate')?._refreshField(this.input);
    }
  }


  monthOf(date) {
    return date.getFullYear() * 12 + date.getMonth();
  }

  setView(view, focus = this.picker.contains(document.activeElement)) {
    this.view = view;
    this.render('zoom');
    if (focus) this.focusCursor();
  }

  /** Moves the view by a month / year / 12 years. */
  shift(step, focus = false) {
    const { cursor } = this;
    if (this.view === 'days') this.cursor = addMonths(cursor, step);
    else if (this.view === 'months') this.cursor = addMonths(cursor, step * 12);
    else this.cursor = addMonths(cursor, step * 144);
    this.cursor = this.clampDate(this.cursor);
    this.render(step > 0 ? 'next' : 'prev');
    if (focus) this.focusCursor();
  }

  render(animation = '') {
    const { cursor, labels, view } = this;
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const wrap = document.createElement('div');
    wrap.className = `pl-datepicker-view pl-datepicker-${view}`;
    if (animation) wrap.classList.add(`pl-datepicker-anim-${animation}`);
    this.picker.dataset.view = view;

    if (view === 'days') {
      this.shownMonth = this.monthOf(cursor);
      const title = this.fmt.title.format(cursor);
      this.title.textContent = title.charAt(0).toLocaleUpperCase(this.fmt.title.resolvedOptions().locale) + title.slice(1);
      this.title.setAttribute('aria-label', `${this.title.textContent} — ${labels.pickMonth}`);
      this.prevButton.setAttribute('aria-label', labels.prevMonth);
      this.nextButton.setAttribute('aria-label', labels.nextMonth);
      this.setNav(this.min && civilDate(year, month, 0) < this.min, this.max && civilDate(year, month + 1, 1) > this.max);

      const weekStart = Number(this.options.weekStart) || 0;
      const monday = new Date(2024, 0, 1); // a Monday
      let head = '';
      for (let i = 0; i < 7; i++) {
        const ref = addDays(monday, ((weekStart + i + 6) % 7));
        const weekend = ref.getDay() === 0 || ref.getDay() === 6;
        head += `<th scope="col" abbr="${escapeHtml(this.fmt.weekdayLong.format(ref))}"${weekend ? ' class="pl-datepicker-weekend"' : ''}>${escapeHtml(this.fmt.weekday.format(ref).replace('.', ''))}</th>`;
      }
      const first = civilDate(year, month, 1);
      const offset = (first.getDay() - weekStart + 7) % 7;
      let date = addDays(first, -offset);
      let rows = '';
      for (let week = 0; week < 6; week++) {
        rows += '<tr>';
        for (let i = 0; i < 7; i++) {
          rows += `<td role="gridcell"><button class="pl-datepicker-day${date.getMonth() !== month ? ' pl-datepicker-outside' : ''}" type="button" tabindex="-1" data-date="${toISO(date)}" aria-label="${this.fmt.full.format(date)}">${date.getDate()}</button></td>`;
          date = addDays(date, 1);
        }
        rows += '</tr>';
      }
      wrap.innerHTML = `<table class="pl-datepicker-grid" role="grid" aria-labelledby="${this.titleId}"><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table>`;
    } else if (view === 'months') {
      this.title.textContent = String(year);
      this.title.setAttribute('aria-label', `${year} — ${labels.pickYear}`);
      this.prevButton.setAttribute('aria-label', labels.prevYear);
      this.nextButton.setAttribute('aria-label', labels.nextYear);
      this.setNav(this.min && year <= this.min.getFullYear(), this.max && year >= this.max.getFullYear());
      const now = today();
      wrap.innerHTML = this.monthShort
        .map((name, m) => {
          const disabled = (this.min && civilDate(year, m + 1, 0) < this.min) || (this.max && civilDate(year, m, 1) > this.max);
          const selected = [this.start, this.end].some((d) => d && d.getFullYear() === year && d.getMonth() === m);
          const current = now.getFullYear() === year && now.getMonth() === m;
          return `<button class="pl-datepicker-cell${selected ? ' pl-datepicker-selected' : ''}${current ? ' pl-datepicker-current' : ''}" type="button" data-month="${m}" tabindex="${m === month ? 0 : -1}" aria-label="${escapeHtml(this.monthNames[m])} ${year}"${selected ? ' aria-pressed="true"' : ''}${disabled ? ' aria-disabled="true"' : ''}>${escapeHtml(name)}</button>`;
        })
        .join('');
    } else {
      const from = Math.floor(year / 12) * 12;
      this.title.textContent = `${from} – ${from + 11}`;
      this.title.setAttribute('aria-label', this.title.textContent);
      this.prevButton.setAttribute('aria-label', labels.prevYears);
      this.nextButton.setAttribute('aria-label', labels.nextYears);
      this.setNav(this.min && from <= this.min.getFullYear(), this.max && from + 11 >= this.max.getFullYear());
      const now = today().getFullYear();
      let html = '';
      for (let y = from; y < from + 12; y++) {
        const disabled = (this.min && y < this.min.getFullYear()) || (this.max && y > this.max.getFullYear());
        const selected = [this.start, this.end].some((d) => d && d.getFullYear() === y);
        html += `<button class="pl-datepicker-cell${selected ? ' pl-datepicker-selected' : ''}${y === now ? ' pl-datepicker-current' : ''}" type="button" data-year="${y}" tabindex="${y === year ? 0 : -1}"${selected ? ' aria-pressed="true"' : ''}${disabled ? ' aria-disabled="true"' : ''}>${y}</button>`;
      }
      wrap.innerHTML = html;
    }

    this.body.replaceChildren(wrap);
    if (view === 'days') this.paint();
  }

  setNav(prevDisabled, nextDisabled) {
    this.prevButton.disabled = !!prevDisabled;
    this.nextButton.disabled = !!nextDisabled;
  }

  /** Updates day states without rebuilding the grid. */
  paint(pop = false) {
    if (this.view !== 'days') return;
    const { start, end, hover, cursor } = this;
    const now = today();
    const range = this.options.range;
    // Range to highlight: selected or preview (from start to cursor).
    let from = start;
    let to = end;
    const preview = range && start && !end && hover && !same(hover, start);
    if (preview) {
      from = hover < start ? hover : start;
      to = hover < start ? start : hover;
    }
    for (const button of this.body.querySelectorAll('.pl-datepicker-day')) {
      const date = toDate(button.dataset.date);
      const cell = button.parentElement;
      const disabled = this.isDisabled(date);
      const isStart = same(date, start);
      const isEnd = same(date, end);
      const selected = isStart || isEnd;
      const inRange = !!(range && from && to && date && date >= from && date <= to && !same(from, to));
      const wasSelected = button.classList.contains('pl-datepicker-selected');
      button.classList.toggle('pl-datepicker-today', same(date, now));
      button.classList.toggle('pl-datepicker-selected', selected);
      button.classList.toggle('pl-datepicker-pop', pop && selected && !wasSelected);
      button.classList.toggle('pl-disabled', disabled);
      if (disabled) button.setAttribute('aria-disabled', 'true');
      else button.removeAttribute('aria-disabled');
      if (same(date, now)) button.setAttribute('aria-current', 'date');
      button.tabIndex = same(date, cursor) ? 0 : -1;
      cell.setAttribute('aria-selected', String(selected || (inRange && !preview)));
      cell.classList.toggle('pl-datepicker-in-range', inRange);
      cell.classList.toggle('pl-datepicker-preview', inRange && !!preview);
      cell.classList.toggle('pl-datepicker-range-start', inRange && same(date, from));
      cell.classList.toggle('pl-datepicker-range-end', inRange && same(date, to));
    }
  }

  focusCursor() {
    const target =
      this.view === 'days'
        ? this.body.querySelector(`[data-date="${toISO(this.cursor)}"]`)
        : this.body.querySelector('[tabindex="0"]') || this.body.querySelector('button');
    target?.focus();
  }

  /** Moves the keyboard cursor, changing month if needed. */
  moveCursor(date) {
    date = this.clampDate(date);
    const before = this.monthOf(this.cursor);
    const after = this.monthOf(date);
    this.cursor = date;
    if (after !== before || after !== this.shownMonth) this.render(after > before ? 'next' : 'prev');
    else this.paint();
    this.focusCursor();
  }

  onKeydown(event) {
    if (composing(event)) return;
    const { key } = event;
    const target = event.target;

    if (key === 'Escape' && !this.inline) {
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) this.close(true);
      return;
    }
    // The popup is a dialog — Tab cycles inside it.
    if (key === 'Tab' && !this.inline) {
      const items = tabbables(this.picker);
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && target === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && target === last) {
        event.preventDefault();
        first.focus();
      }
      return;
    }

    if (this.view === 'days' && target.dataset?.date) {
      const date = toDate(target.dataset.date);
      if (!date) return;
      const weekStart = Number(this.options.weekStart) || 0;
      const dow = (date.getDay() - weekStart + 7) % 7;
      const back = isRtl(target) ? 1 : -1;
      const moves = {
        ArrowLeft: () => addDays(date, back),
        ArrowRight: () => addDays(date, -back),
        ArrowUp: () => addDays(date, -7),
        ArrowDown: () => addDays(date, 7),
        Home: () => addDays(date, -dow),
        End: () => addDays(date, 6 - dow),
        PageUp: () => addMonths(date, event.shiftKey ? -12 : -1),
        PageDown: () => addMonths(date, event.shiftKey ? 12 : 1),
      };
      if (moves[key]) {
        event.preventDefault();
        this.moveCursor(moves[key]());
      }
      return;
    }

    // Month / year view: 3 × 4 grid.
    if (target.classList?.contains('pl-datepicker-cell')) {
      const cells = [...this.body.querySelectorAll('.pl-datepicker-cell')];
      const index = cells.indexOf(target);
      const back = isRtl(target) ? 1 : -1;
      const step = { ArrowLeft: back, ArrowRight: -back, ArrowUp: -3, ArrowDown: 3 }[key];
      let next = null;
      if (step) next = index + step;
      else if (key === 'Home') next = 0;
      else if (key === 'End') next = cells.length - 1;
      else if (key === 'PageUp' || key === 'PageDown') {
        event.preventDefault();
        this.shift(key === 'PageDown' ? 1 : -1, true);
        return;
      }
      if (next === null) return;
      event.preventDefault();
      if (next < 0 || next >= cells.length) {
        this.shift(next < 0 ? -1 : 1);
        const fresh = [...this.body.querySelectorAll('.pl-datepicker-cell')];
        fresh[(next + cells.length) % cells.length]?.focus();
      } else {
        cells[next].focus();
      }
    }
  }


  open() {
    const { picker, el, options } = this;
    if (this.inline || this.isOpen || el.disabled || el.readOnly || !el.isConnected) return;
    if (!this.emit('beforeopen', {}, true) || !el.isConnected) return;
    this.isOpen = true;
    this.view = 'days';
    this.hover = null;
    this.cursor = this.clampDate(this.start || this.cursor || today());
    const host = () => {
      const parent = el.parentElement?.closest('dialog, .pl-popover, [data-pl-theme], [data-pl-accent]');
      return parent && parent !== document.documentElement ? parent : document.body;
    };
    const position = { placement: options.placement, offset: options.offset };
    this.layerContext = connectLayerContext(picker, el, host(), {
      resolveHost: () => accessibleAnchor(el) ? host() : null,
      onChange: ({ relocated }) => {
        if (!this.isOpen) return;
        // Moving the portal can remove it from the native top layer.
        if (relocated) {
          showLayer(picker);
          if (typeof picker.showPopover === 'function' && !picker.matches(':popover-open')) return this.close();
        }
        place(picker, el, position);
      },
      onDetach: () => this.close(),
    });
    picker.classList.remove('pl-datepicker-out');
    this.render();
    showLayer(picker);
    this.stopPlace?.();
    this.stopPlace = autoPlace(picker, el, position);
    this.attr(el, 'aria-expanded', 'true');
    this.addClass(el, 'pl-datepicker-active');
    this.emit('open');
  }

  /** `focus: true` returns focus to the field. */
  async close(focus = false) {
    const { picker, el, layerContext, signal } = this;
    if (this.inline || !this.isOpen) return;
    this.isOpen = false;
    // An unfinished range reverts to the last complete value.
    if (this.options.range && this.start && !this.end) {
      this.assign((el.dataset.value || '').split('/').map(toDate));
    }
    this.attr(el, 'aria-expanded', 'false');
    this.toggleClass(el, 'pl-datepicker-active', false);
    if (focus || picker.contains(document.activeElement)) el.focus({ preventScroll: true });
    this.emit('close');
    if (signal.aborted || this.layerContext !== layerContext) return;
    picker.classList.add('pl-datepicker-out');
    await animationsDone(picker);
    if (signal.aborted || this.layerContext !== layerContext) return;
    this.stopPlace?.();
    this.stopPlace = null;
    picker.classList.remove('pl-datepicker-out');
    hideLayer(picker);
    layerContext?.remove({ keepNode: true });
    this.layerContext = null;
  }

  toggle() {
    return this.isOpen ? this.close() : this.open();
  }
}

register('datepicker', Datepicker);
export default Datepicker;
