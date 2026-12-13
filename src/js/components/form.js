import { Component, register, $, uid, getInstance, queryTargets, t, prefersReducedMotion } from '../core.js';
import { isTextOutput } from '../content-target.js';
import { onFormReset } from '../form-reset.js';

// Wrappers where a control lives together with an icon / buttons.
const WRAPPERS = '.pl-form-icon, .pl-form-affix, .pl-input-group, .pl-form-floating, .pl-form-field';

const formElements = (form) => Object.getOwnPropertyDescriptor(HTMLFormElement.prototype, 'elements').get.call(form);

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
    const target = queryTargets(el, options.target)[0];
    this.counter = isTextOutput(el, target) ? target : el.closest('.pl-form-field')?.querySelector('.pl-form-count');
    if (!isTextOutput(el, this.counter)) this.counter = null;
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
    if (!isTextOutput(el, counter)) return;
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

const groupKey = (field) => (field.type === 'radio' && field.name) || field;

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
    if (!(el instanceof HTMLFormElement)) throw new TypeError('FormValidate requires a form element.');
    this.messages = new Map();
    this._marks = new Map();
    this._shakes = new Map();
    this._observer = new MutationObserver(() => {
      if (this._pending) return;
      this._pending = setTimeout(() => {
        this._prune();
        this._watch();
      });
    });

    this.on(el, 'submit', (event) => {
      let valid;
      try {
        valid = this.validate();
      } finally {
        if (!valid) {
          event.preventDefault();
          event.stopImmediatePropagation();
        }
      }
      if (valid) this.emit('valid', { originalEvent: event });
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
    this.attr(el, 'novalidate', ''); // Take over native validation once the submit guard is installed.
  }

  get fields() {
    return [...formElements(this.el)].filter((field) => this.isField(field));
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

  /** A name only identifies a group for named radios belonging to this form. */
  _groups() {
    const groups = new Map();
    for (const field of this.fields) {
      const key = groupKey(field);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(field);
    }
    return groups;
  }

  /** Returns true when everything is valid. */
  validate() {
    const { signal } = this;
    const groups = this._groups();
    this._prune(groups);
    const invalid = [];
    const shake = this.options.shake && !prefersReducedMotion();
    for (const group of groups.values()) {
      const error = this._validateGroup(group, shake);
      if (error) invalid.push(error);
    }
    this._watch();
    if (!invalid.length) return true;
    if (this.options.focus) (selectCombobox(invalid[0])?.input || invalid[0]).focus({ preventScroll: false });
    // A focus handler can destroy or remount the validator synchronously.
    if (!signal.aborted) this.emit('invalid', { fields: invalid });
    return false;
  }

  validateField(field) {
    field = $(field, this.el);
    if (this._pending || this._observer.takeRecords().length) this._prune();
    const error = field && this.isField(field) && this._validateGroup(this.group(field));
    this._watch();
    return !error;
  }

  _validateGroup(group, shake = false) {
    const error = group.find((item) => !item.validity.valid);
    const key = groupKey(group[0]);
    const node = this.setMessage(key, group, error ? messageFor(error) : '');
    for (const item of group) {
      const combo = selectCombobox(item);
      const target = validationSurface(item);
      const visual = combo ? item : target;
      const success = !error && this.options.success && this.touched(item);
      this.toggleClass(visual, 'pl-form-danger', !!error);
      this.toggleClass(visual, 'pl-form-success', success);
      this.attr(item, 'aria-invalid', error ? 'true' : null);
      if (node) this.toggleToken(item, 'aria-describedby', node.id, true);
      combo?.syncValidation();
      const previous = this._shakes.get(item);
      previous?.();
      if (shake && error) {
        // Let CSS retire a cancelled animation before adding the same class again.
        if (previous) target.getAnimations();
        this._shake(item, target);
      }
      // Remember only owned effects, never reuse membership for validation.
      if (node || this._undo.has(item) || this._undo.has(visual)) this._marks.set(item, { key, visual, node });
      else this._marks.delete(item);
    }
    return error;
  }

  _refreshField(field) {
    if (this._marks.has(field) || this.marked(field) || validationSurface(field).classList.contains('pl-form-success')) {
      this.validateField(field);
    }
  }

  setMessage(key, group, message) {
    let node = this.messages.get(key);
    if (!message) {
      if (node) {
        node.remove();
        this.messages.delete(key);
        for (const item of group) this._release(item, `~aria-describedby ${node.id}`);
      }
      return;
    }
    if (!node) {
      node = document.createElement('div');
      node.className = 'pl-form-help pl-form-help-danger';
      node.id = uid('pl-error');
      node.setAttribute('data-pl-form-message', '');
      this.messages.set(key, node);
    }
    if (!node.parentNode) {
      const holder = group[0].closest('.pl-form-field');
      const last = group[group.length - 1];
      // The message goes after the control's outermost wrapper.
      const anchor =
        ['.pl-input-group', '.pl-form-checks', '.pl-form-floating', '.pl-form-icon', '.pl-form-affix', '.pl-form-check', '.pl-form-card']
          .map((selector) => last.closest(selector))
          .find((node) => node && Node.prototype.contains.call(this.el, node)) || selectCombobox(last)?.wrapper || last;
      if (holder && group.length > 1) holder.append(node);
      else anchor.after(node);
    }
    if (node.textContent !== message) node.textContent = message;
    return node;
  }

  _shake(item, target) {
    this.addClass(target, 'pl-form-shake');
    const animation = target.getAnimations().find((item) => item.animationName === 'pl-form-shake');
    const clear = () => {
      animation?.removeEventListener('finish', clear);
      animation?.removeEventListener('cancel', clear);
      this._shakes.delete(item);
      this._release(target, '.pl-form-shake');
    };
    if (!animation) return clear();
    this._shakes.set(item, clear);
    animation.addEventListener('finish', clear);
    animation.addEventListener('cancel', clear);
  }

  _releaseMark(item, { visual, node }) {
    this._shakes.get(item)?.();
    this._release(visual, '.pl-form-danger', '.pl-form-success');
    this._release(item, '@aria-invalid');
    if (node) this._release(item, `~aria-describedby ${node.id}`);
    selectCombobox(item)?.syncValidation();
    this._marks.delete(item);
  }

  // Defer through microtasks so that moving a control need not discard its error.
  _watch() {
    this._observer.disconnect();
    if (!this._marks.size) return;
    const external = [...this._marks.keys()].some((field) => field.hasAttribute('form'));
    this._observer.observe(external ? Node.prototype.getRootNode.call(this.el) : this.el, {
      subtree: true, childList: true, attributeFilter: ['id', 'form', 'disabled', 'readonly', 'name', 'type', 'data-pl-novalidate'],
    });
  }

  _prune(groups) {
    clearTimeout(this._pending);
    this._pending = 0;
    const changed = new Set();
    for (const [item, mark] of this._marks) {
      const current = this.isField(item) && groupKey(item) === mark.key;
      if (current && mark.visual === (selectCombobox(item) ? item : validationSurface(item))) {
        if (mark.node && mark.node.getRootNode() !== item.getRootNode()) changed.add(mark.key);
        continue;
      }
      this._releaseMark(item, mark);
      changed.add(mark.key);
    }
    const full = !!groups;
    for (const key of changed) {
      const node = this.messages.get(key);
      node?.remove();
      groups ??= this._groups();
      const remaining = groups.get(key);
      if (!remaining) this.messages.delete(key);
      else if (!full) this._validateGroup(remaining);
    }
  }

  reset() {
    clearTimeout(this._pending);
    this._pending = 0;
    this._observer.disconnect();
    for (const clear of this._shakes.values()) clear();
    for (const [item, mark] of this._marks) this._releaseMark(item, mark);
    for (const node of this.messages.values()) node.remove();
    this.messages.clear();
  }
}

register('form-validate', FormValidate);

export { Autosize, PasswordToggle, CharCount, FormClear, FormValidate };
export default FormValidate;
