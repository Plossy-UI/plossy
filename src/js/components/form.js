import { Component, register, $, $$, uid, getInstance, queryTargets, t } from '../core.js';
import { onFormReset } from '../form-reset.js';

// Wrappers where a control lives together with an icon / buttons.
const WRAPPERS = '.pl-form-icon, .pl-form-affix, .pl-input-group, .pl-form-floating, .pl-form-field';

function selectCombobox(field) {
  const instance = getInstance(field, 'combobox');
  return instance?.isSelect ? instance : null;
}

function validationSurface(field) {
  return selectCombobox(field)?.wrapper || field.closest('.pl-form-affix') || field;
}

/** Sets the value and notifies listeners like user input. */
function setValue(input, value) {
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

/**
 * Autosize: textarea grows with its content.
 */
class Autosize extends Component {
  static defaults = {
    minRows: 0, // 0 = from the rows attribute / CSS
    maxRows: 0, // scrolls beyond this (0 = no limit)
  };
  static schema = { minRows: { type: 'number', min: 0, max: 1000, integer: true }, maxRows: { type: 'number', min: 0, max: 1000, integer: true } };

  init() {
    const { el } = this;
    this.style(el, 'resize', 'none');
    if (this.options.minRows) this.attr(el, 'rows', this.options.minRows);

    this.update = this.update.bind(this);
    this.on(el, 'input', this.update);
    onFormReset(this, el.form, () => this.update());
    this.on(window, 'resize', this.update, { passive: true });
    // May start hidden (tab, modal) — recalculate once it gets a size.
    if (typeof ResizeObserver === 'function') {
      let width = el.offsetWidth;
      const observer = new ResizeObserver(() => {
        if (el.offsetWidth !== width) {
          width = el.offsetWidth;
          this.update();
        }
      });
      observer.observe(el);
      this.onDestroy(() => observer.disconnect());
    }
    this.update();
  }

  update() {
    const { el } = this;
    if (!el.offsetParent && !el.getClientRects().length) return;
    const cs = getComputedStyle(el);
    const extra = el.offsetHeight - el.clientHeight; // borders
    this.style(el, 'height', 'auto');
    let height = el.scrollHeight + extra;
    let overflow = 'hidden';
    if (this.options.maxRows) {
      const line = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.5;
      const max = line * this.options.maxRows + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + extra;
      if (height > max) {
        height = max;
        overflow = 'auto';
      }
    }
    this.style(el, 'overflow-y', overflow);
    this.style(el, 'height', `${height}px`);
  }
}

register('autosize', Autosize);

/**
 * Password toggle: shows / hides the password.
 */
class PasswordToggle extends Component {
  static defaults = {
    target: '', // default: the password field in the same wrapper
    iconShow: 'eye',
    iconHide: 'eye-off',
    labelShow: null, // default: page language
    labelHide: null,
  };
  static schema = {
    target: { type: ['string', 'element'] },
    iconShow: { type: 'string' },
    iconHide: { type: 'string' },
    labelShow: { type: 'string', nullable: true },
    labelHide: { type: 'string', nullable: true },
  };
  static primary = 'target';

  init() {
    const { el } = this;
    this.input = this.options.target
      ? queryTargets(el, this.options.target)[0]
      : el.closest(WRAPPERS)?.querySelector('input[type="password"], input[data-pl-password]');
    if (!this.input) return;
    if (el.matches('button') && !el.hasAttribute('type')) this.attr(el, 'type', 'button');
    if (!el.matches('button, a[href]')) {
      this.attr(el, 'role', 'button');
      this.attr(el, 'tabindex', '0');
    }
    if (this.input.id) this.attr(el, 'aria-controls', this.input.id);

    this.on(el, 'click', (event) => {
      event.preventDefault();
      this.toggle();
    });
    this.on(el, 'keydown', (event) => {
      if ((event.key === 'Enter' || event.key === ' ') && !el.matches('button, a[href]')) {
        event.preventDefault();
        this.toggle();
      }
    });
    // Hide the password again before the form is submitted.
    this.on(this.input.form, 'submit', () => this.hide());
    this.onDestroy(() => {
      if (this.visible) this.input.type = 'password';
    });
    this.sync();
  }

  get visible() {
    return !!this.input && this.input.type !== 'password';
  }

  sync() {
    const { el, options } = this;
    const visible = this.visible;
    this.attr(el, 'aria-pressed', String(visible));
    this.attr(el, 'aria-label', visible ? options.labelHide ?? t('password.hide', {}, el) : options.labelShow ?? t('password.show', {}, el));
    this.toggleClass(el, 'pl-active', visible);
    const icon = el.matches('[data-pl-icon]') ? el : $('[data-pl-icon]', el);
    if (icon) {
      const name = visible ? options.iconHide : options.iconShow;
      const instance = getInstance(icon, 'icon');
      if (instance) instance.render(name);
      else this.attr(icon, 'data-pl-icon', name);
    }
  }

  show() {
    this.set(true);
  }

  hide() {
    this.set(false);
  }

  toggle() {
    this.set(!this.visible);
  }

  set(visible) {
    if (!this.input || visible === this.visible) return;
    this.input.type = visible ? 'text' : 'password';
    this.sync();
    this.emit(visible ? 'show' : 'hide', { input: this.input });
  }
}

register('password-toggle', PasswordToggle);

/**
 * Char count: live character counter.
 */
class CharCount extends Component {
  static defaults = {
    max: 0, // default: the maxlength attribute (0 = counter only)
    target: '', // default: .pl-form-count in the field or a new element
    warn: 0.9, // fraction of the limit at which it warns
    template: '{count} / {max}',
  };
  static schema = {
    max: { type: 'number', min: 0, max: 10000000, integer: true },
    warn: { type: 'number', min: 0, max: 1 },
    target: { type: ['string', 'element'] },
    template: { type: 'string' },
  };
  static primary = 'max';

  init() {
    const { el, options } = this;
    this.max = Number(options.max) || (el.maxLength > 0 ? el.maxLength : 0);
    this.counter =
      (options.target && queryTargets(el, options.target)[0]) || el.closest('.pl-form-field')?.querySelector('.pl-form-count');
    if (!this.counter) {
      this.counter = document.createElement('span');
      this.counter.className = 'pl-form-help pl-form-count';
      (el.closest('.pl-form-icon, .pl-form-affix, .pl-input-group, .pl-form-floating') || el).after(this.counter);
      this.onDestroy(() => this.counter.remove());
    }
    if (!this.counter.id) this.attr(this.counter, 'id', uid('pl-count'));
    this.toggleToken(el, 'aria-describedby', this.counter.id, true);

    this.update = this.update.bind(this);
    this.on(el, 'input', this.update);
    onFormReset(this, el.form, () => this.update());
    this.update();
  }

  update() {
    const { el, counter, max, options } = this;
    const count = el.value.length;
    const left = max - count;
    counter.textContent = max
      ? options.template.replace('{count}', count).replace('{max}', max).replace('{left}', left)
      : String(count);
    const over = !!max && count > max;
    const warn = !!max && !over && count >= max * options.warn;
    counter.classList.toggle('pl-form-count-warning', warn);
    counter.classList.toggle('pl-form-count-danger', over || (!!max && count === max));
    if (over !== this.over) {
      this.over = over;
      this.emit(over ? 'exceed' : 'within', { count, max });
    }
  }
}

register('char-count', CharCount);

/**
 * Form clear: button that clears a field.
 */
class FormClear extends Component {
  static defaults = { target: '' };
  static schema = {
    target: { type: ['string', 'element'] },
  };
  static primary = 'target';

  init() {
    const { el } = this;
    if (el.matches('button') && !el.hasAttribute('type')) this.attr(el, 'type', 'button');
    if (!el.hasAttribute('aria-label') && !el.textContent.trim()) this.attr(el, 'aria-label', t('clear', {}, el));
    this.on(el, 'click', (event) => {
      event.preventDefault();
      this.clear();
    });
  }

  get input() {
    return this.options.target
      ? queryTargets(this.el, this.options.target)[0]
      : this.el.closest(WRAPPERS)?.querySelector('input:not([type="hidden"]), textarea');
  }

  clear() {
    const { input } = this;
    if (!input || input.disabled || input.readOnly) return;
    setValue(input, '');
    input.focus();
    this.emit('clear', { input });
  }
}

register('form-clear', FormClear);


/** Message (in the page language) for the field's first failed constraint. */
function messageFor(field) {
  const v = field.validity;
  const custom = (key) => field.getAttribute(`data-pl-message-${key}`);
  const text = (key, vars) => t(`validation.${key}`, vars, field);
  if (v.valueMissing) {
    if (custom('required')) return custom('required');
    if (field.type === 'checkbox') return text('checkbox');
    if (field.type === 'radio') return text('radio');
    if (field.type === 'file') return text('file');
    if (field.matches('select')) return text('select');
    return text('required');
  }
  if (v.typeMismatch) {
    if (custom('type')) return custom('type');
    if (field.type === 'email') return text('email');
    if (field.type === 'url') return text('url');
    return text('type');
  }
  if (v.patternMismatch) return custom('pattern') || field.title || text('pattern');
  if (v.tooShort) return custom('minlength') || text('minlength', { n: field.minLength, length: field.value.length });
  if (v.tooLong) return custom('maxlength') || text('maxlength', { n: field.maxLength, length: field.value.length });
  if (v.rangeUnderflow) return custom('min') || text('min', { min: field.min });
  if (v.rangeOverflow) return custom('max') || text('max', { max: field.max });
  if (v.stepMismatch) return custom('step') || text('step');
  if (v.badInput) return custom('type') || text('bad');
  if (v.customError) return field.validationMessage;
  return '';
}

/**
 * Form validate: Constraint Validation API with localized messages.
 */
class FormValidate extends Component {
  static defaults = {
    live: true, // validate on blur, re-check while typing
    success: false, // mark valid fields with .pl-form-success
    shake: true,
    focus: true,
  };
  static schema = {
    live: { type: 'boolean' },
    success: { type: 'boolean' },
    shake: { type: 'boolean' },
    focus: { type: 'boolean' },
  };

  init() {
    const { el } = this;
    this.attr(el, 'novalidate', ''); // no browser bubbles — messages are drawn by us
    this.messages = new Map();

    this.on(el, 'submit', (event) => {
      if (this.validate()) {
        this.emit('valid', { originalEvent: event });
        return;
      }
      event.preventDefault();
      event.stopImmediatePropagation();
    });

    this.on(el, 'focusout', (event) => {
      if (!this.options.live) return;
      const wrapper = event.target.closest('.pl-combobox');
      const combobox = wrapper && selectCombobox(wrapper.previousElementSibling);
      const field = combobox?.input === event.target ? combobox.el : event.target;
      if (!this.isField(field) || combobox?.wrapper.contains(event.relatedTarget)) return;
      // Don't judge empty, untouched fields on a mere focus pass.
      if (!this.touched(field) && field.validity.valueMissing) return;
      this.validateField(field);
    });

    const revalidate = (event) => {
      const field = event.target;
      if (!this.isField(field)) return;
      if (this.marked(field) || (this.options.live && event.type === 'change')) this.validateField(field);
    };
    this.on(el, 'input', revalidate);
    this.on(el, 'change', revalidate);
    onFormReset(this, el, () => this.reset());
    this.onDestroy(() => this.reset());
  }

  get fields() {
    return [...this.el.elements].filter((field) => this.isField(field));
  }

  isField(field) {
    return (
      field instanceof Element &&
      field.matches('input, select, textarea') &&
      field.form === this.el &&
      field.willValidate &&
      !field.matches('[type="hidden"], [type="submit"], [type="reset"], [type="button"], [data-pl-novalidate]')
    );
  }

  touched(field) {
    return field.type === 'checkbox' || field.type === 'radio' ? field.checked : field.value !== '';
  }

  marked(field) {
    return this.group(field).some((item) => validationSurface(item).classList.contains('pl-form-danger') || item.classList.contains('pl-form-danger'));
  }

  /** Radios with the same name are one group. */
  group(field) {
    if (field.type === 'radio' && field.name) {
      return this.fields.filter((item) => item.type === 'radio' && item.name === field.name);
    }
    return [field];
  }

  /** Returns true when everything is valid. */
  validate() {
    const seen = new Set();
    const invalid = [];
    for (const field of this.fields) {
      const first = this.group(field)[0];
      if (seen.has(first)) continue;
      seen.add(first);
      if (!this.validateField(first)) invalid.push(first);
    }
    if (!invalid.length) return true;

    if (this.options.shake) {
      for (const field of invalid) {
        for (const item of this.group(field)) {
          const target = validationSurface(item);
          target.classList.remove('pl-form-shake');
          void target.offsetWidth; // restart the animation
          target.classList.add('pl-form-shake');
          target.addEventListener('animationend', () => target.classList.remove('pl-form-shake'), { once: true });
        }
      }
    }
    if (this.options.focus) (selectCombobox(invalid[0])?.input || invalid[0]).focus({ preventScroll: false });
    this.emit('invalid', { fields: invalid });
    return false;
  }

  validateField(field) {
    field = $(field, this.el);
    if (!field || !this.isField(field)) return true;
    const group = this.group(field);
    const first = group[0];
    const valid = first.validity.valid;
    const message = valid ? '' : messageFor(first);

    for (const item of group) {
      const combo = selectCombobox(item);
      const success = valid && this.options.success && this.touched(item);
      if (combo) {
        this.toggleClass(item, 'pl-form-danger', !valid);
        this.toggleClass(item, 'pl-form-success', success);
      } else {
        const visual = validationSurface(item);
        visual.classList.toggle('pl-form-danger', !valid);
        visual.classList.toggle('pl-form-success', success);
      }
      this.attr(item, 'aria-invalid', valid ? null : 'true');
      combo?.syncValidation();
    }
    this.setMessage(first, group, message);
    return valid;
  }

  setMessage(field, group, message) {
    let node = this.messages.get(field);
    if (!message) {
      if (node) {
        node.remove();
        this.messages.delete(field);
        for (const item of group) this.describe(item, node.id, false);
      }
      return;
    }
    if (!node) {
      node = document.createElement('div');
      node.className = 'pl-form-help pl-form-help-danger';
      node.id = uid('pl-error');
      node.setAttribute('data-pl-form-message', '');
      this.messages.set(field, node);
      const holder = field.closest('.pl-form-field');
      const last = group[group.length - 1];
      // The message goes after the control's outermost wrapper.
      const anchor =
        ['.pl-input-group', '.pl-form-checks', '.pl-form-floating', '.pl-form-icon', '.pl-form-affix', '.pl-form-check', '.pl-form-card']
          .map((selector) => last.closest(selector))
          .find((node) => node && this.el.contains(node)) || selectCombobox(last)?.wrapper || last;
      if (holder && group.length > 1) holder.append(node);
      else anchor.after(node);
    }
    for (const item of group) this.describe(item, node.id, true);
    if (node.textContent !== message) node.textContent = message;
  }

  describe(field, id, show) {
    this.toggleToken(field, 'aria-describedby', id, show);
    selectCombobox(field)?.syncValidation();
  }

  destroy() {
    super.destroy();
    // Core has now restored the source attributes. Update live proxies before
    // callers can use them again, without waiting for their attribute observer.
    for (const field of this.el.elements || []) selectCombobox(field)?.syncValidation();
  }

  reset() {
    for (const [field, node] of this.messages) {
      node.remove();
      for (const item of this.group(field)) this.describe(item, node.id, false);
    }
    this.messages.clear();
    for (const node of $$('.pl-form-danger, .pl-form-success', this.el)) {
      if (node.matches('input, select, textarea, .pl-form-affix') && !selectCombobox(node)) node.classList.remove('pl-form-danger', 'pl-form-success');
    }
    for (const field of this.fields) {
      this.attr(field, 'aria-invalid', null);
      const combo = selectCombobox(field);
      if (combo) {
        this.toggleClass(field, 'pl-form-danger', false);
        this.toggleClass(field, 'pl-form-success', false);
        combo.syncValidation();
      }
    }
  }
}

register('form-validate', FormValidate);

export { Autosize, PasswordToggle, CharCount, FormClear, FormValidate };
export default FormValidate;
