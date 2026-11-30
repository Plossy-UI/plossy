import { Component, register, $, clamp, t } from '../core.js';

/**
 * Quantity: number field with − / + buttons (created by JS).
 * Range and step from the input's min / max / step or from options.
 */
class Quantity extends Component {
  static defaults = {
    min: null,
    max: null,
    step: null,
    repeat: true, // holding a button repeats the change
    minusLabel: null, // default: page language
    plusLabel: null,
  };
  static schema = { min: { type: 'number', nullable: true }, max: { type: 'number', nullable: true }, step: { type: 'number', min: 0, nullable: true } };

  init() {
    const { el, options } = this;
    el.classList.add('pl-quantity');
    this.ownInput = false;
    this.input = $('input', el);
    if (!this.input) {
      this.input = document.createElement('input');
      this.input.type = 'number';
      this.input.value = '1';
      el.append(this.input);
      this.ownInput = true;
    }
    this.input.classList.add('pl-quantity-input');
    if (!this.input.hasAttribute('inputmode')) this.input.inputMode = 'numeric';
    if (!this.input.hasAttribute('aria-label') && !this.input.labels?.length) this.input.setAttribute('aria-label', t('quantity.label', {}, el));

    const make = (dir) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `pl-quantity-button ${dir < 0 ? 'pl-quantity-minus' : 'pl-quantity-plus'}`;
      button.setAttribute('aria-label', dir < 0 ? options.minusLabel ?? t('quantity.minus', {}, el) : options.plusLabel ?? t('quantity.plus', {}, el));
      button.tabIndex = -1; // the field handles arrow keys; buttons are for mouse and touch
      this.on(button, 'pointerdown', (event) => {
        if (event.button) return;
        event.preventDefault();
        this.input.focus({ preventScroll: true });
        this.step(dir, true);
        if (!options.repeat) return;
        this.stopRepeat();
        this.timer = setTimeout(() => {
          this.timer = setInterval(() => this.step(dir, true), 70);
        }, 420);
      });
      // Activation from keyboard / assistive tech (no pointerdown).
      this.on(button, 'click', (event) => {
        if (event.detail === 0) this.step(dir, true);
      });
      return button;
    };
    this.minus = make(-1);
    this.plus = make(1);
    this.input.before(this.minus);
    this.input.after(this.plus);

    this.on(document, 'pointerup', () => this.stopRepeat());
    this.on(document, 'pointercancel', () => this.stopRepeat());
    this.on(this.input, 'keydown', (event) => {
      if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
      event.preventDefault();
      this.step(event.key === 'ArrowUp' ? 1 : -1, true);
    });
    this.on(this.input, 'input', () => this.sync());
    this.on(this.input, 'change', (event) => {
      this.set(this.input.value, true, true);
    });

    this.onDestroy(() => {
      this.stopRepeat();
      this.minus.remove();
      this.plus.remove();
      this.input.classList.remove('pl-quantity-input', 'pl-quantity-up', 'pl-quantity-down');
      if (this.ownInput) this.input.remove();
    });

    this.last = this.parse(this.input.value);
    this.set(this.last);
  }

  limit(name, fallback) {
    const option = this.options[name];
    const raw = option !== null && option !== '' ? option : this.input.getAttribute(name);
    const number = Number(raw);
    return raw === null || raw === '' || Number.isNaN(number) ? fallback : number;
  }

  get min() {
    return this.limit('min', 0);
  }

  get max() {
    return this.limit('max', Infinity);
  }

  get stepSize() {
    return this.limit('step', 1) || 1;
  }

  parse(value) {
    const number = Number(String(value).replace(',', '.'));
    return Number.isFinite(number) ? number : this.min;
  }

  stopRepeat() {
    clearTimeout(this.timer);
    clearInterval(this.timer);
    this.timer = null;
  }

  /** Disables buttons at the range ends. */
  sync() {
    const value = this.parse(this.input.value);
    const off = this.input.disabled;
    this.minus.disabled = off || value <= this.min;
    this.plus.disabled = off || value >= this.max;
    if (this.minus.disabled || this.plus.disabled) this.stopRepeat();
  }

  get value() {
    return this.last;
  }

  set value(value) {
    this.set(value);
  }

  set(value, user = false, silentAnimation = false) {
    const step = this.stepSize;
    const decimals = (String(step).split('.')[1] || '').length;
    const next = Number(clamp(this.parse(value), this.min, this.max).toFixed(decimals));
    const previous = this.last;
    this.last = next;
    this.input.value = String(next);
    this.sync();
    if (next === previous) return;
    if (user && !silentAnimation) {
      const cls = next > previous ? 'pl-quantity-up' : 'pl-quantity-down';
      this.input.classList.remove('pl-quantity-up', 'pl-quantity-down');
      void this.input.offsetWidth;
      this.input.classList.add(cls);
    }
    if (user) {
      this.input.dispatchEvent(new Event('input', { bubbles: true }));
      this.emit('change', { value: next, previous });
    }
  }

  step(direction = 1, user = false) {
    this.set(this.last + direction * this.stepSize, user);
  }

  disable(state = true) {
    this.input.disabled = !!state;
    this.el.classList.toggle('pl-disabled', !!state);
    this.sync();
  }
}

register('quantity', Quantity);
export default Quantity;
