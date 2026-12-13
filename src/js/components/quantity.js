import { Component, register, $, clamp, t } from '../core.js';
import { onFormReset } from '../form-reset.js';

function decimalPlaces(number) {
  const [mantissa, exponent = '0'] = String(number).split('e');
  return Math.max(0, (mantissa.split('.')[1]?.length || 0) - Number(exponent));
}

function roundToStep(value, step, min) {
  const decimals = Math.max(decimalPlaces(step), decimalPlaces(min));
  if (decimals <= 100) return Number(value.toFixed(decimals));
  // toFixed only supports up to 100 fraction digits. Work with significant digits below that scale.
  const scale = Number(value.toExponential().split('e')[1]);
  const digits = scale + decimals + 1;
  if (digits > 0) return digits >= 17 ? value : Number(value.toPrecision(digits));
  return Math.round(value / (10 ** -decimals)) * 10 ** -decimals;
}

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
  static schema = {
    min: { type: 'number', nullable: true },
    max: { type: 'number', nullable: true },
    step: { type: 'number', min: 0, nullable: true },
    repeat: { type: 'boolean' },
    minusLabel: { type: 'string', nullable: true },
    plusLabel: { type: 'string', nullable: true },
  };

  init() {
    const { el, options, signal } = this;
    this.addClass(el, 'pl-quantity');
    this.ownInput = false;
    this.input = $('input', el);
    if (!this.input) {
      this.input = document.createElement('input');
      this.input.type = 'number';
      this.input.value = '1';
      el.append(this.input);
      this.ownInput = true;
    }
    this.addClass(this.input, 'pl-quantity-input');
    if (!this.input.hasAttribute('inputmode')) this.attr(this.input, 'inputmode', 'numeric');
    if (!this.input.hasAttribute('aria-label') && !this.input.labels?.length) this.attr(this.input, 'aria-label', t('quantity.label', {}, el));
    if (this.input.closest('.bootstrap-touchspin')) console.warn('[Plossy] quantity: this field is also handled by Bootstrap TouchSpin — keep only one of them.', el);
    this.pressing = false;
    this.own = false;

    const make = (dir) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `pl-quantity-button ${dir < 0 ? 'pl-quantity-minus' : 'pl-quantity-plus'}`;
      button.setAttribute('aria-label', dir < 0 ? options.minusLabel ?? t('quantity.minus', {}, el) : options.plusLabel ?? t('quantity.plus', {}, el));
      button.tabIndex = -1; // the field handles arrow keys; buttons are for mouse and touch
      this.on(button, 'pointerdown', (event) => {
        if (event.button || this.locked || button.disabled) return;
        event.preventDefault();
        this.input.focus({ preventScroll: true });
        if (signal.aborted) return;
        this.pressing = true;
        this.step(dir, true);
        if (signal.aborted || !this.pressing || button.disabled || !options.repeat) return;
        this.stopRepeat();
        const timer = this.timer = setTimeout(() => {
          if (signal.aborted || this.timer !== timer) return;
          this.timer = setInterval(() => this.step(dir, true), 70);
        }, 420);
      });
      // Activation from keyboard / assistive tech (no pointerdown).
      this.on(button, 'click', (event) => {
        if (event.detail !== 0) return;
        this.step(dir, true);
        if (!signal.aborted) this.commit();
      });
      return button;
    };
    this.minus = make(-1);
    this.plus = make(1);
    this.input.before(this.minus);
    this.input.after(this.plus);

    this.on(document, 'pointerup', () => this.release());
    this.on(document, 'pointercancel', () => this.release());
    const arrow = (event) => event.key === 'ArrowUp' || event.key === 'ArrowDown';
    this.on(this.input, 'keydown', (event) => {
      if (!arrow(event)) return;
      event.preventDefault();
      this.step(event.key === 'ArrowUp' ? 1 : -1, true);
    });
    this.on(this.input, 'keyup', (event) => arrow(event) && this.commit());
    this.on(this.input, 'blur', () => this.commit());
    this.on(this.input, 'focus', () => this.adopt());
    this.on(el, 'pointerenter', () => this.adopt());
    onFormReset(this, this.input.form, () => this.refresh());
    this.on(this.input, 'input', () => this.sync());
    this.on(
      el,
      'change',
      (event) => {
        if (event.target !== this.input || this.own) return;
        this.write(this.input.value, { user: true });
        if (this.last === this.committed) event.stopPropagation();
        else this.committed = this.last;
      },
      true,
    );

    this.onDestroy(() => {
      this.stopRepeat();
      this.minus.remove();
      this.plus.remove();
      this.input.classList.remove('pl-quantity-up', 'pl-quantity-down');
      if (this.ownInput) this.input.remove();
    });

    this.last = this.parse(this.input.value);
    this.set(this.last);
  }

  limit(name, fallback) {
    const option = this.options[name];
    const raw = option !== null && option !== '' ? option : this.input.getAttribute(name);
    const number = Number(raw);
    return raw === null || raw === '' || !Number.isFinite(number) ? fallback : number;
  }

  get min() {
    return this.limit('min', 0);
  }

  get max() {
    return this.limit('max', Infinity);
  }

  get stepSize() {
    const step = this.limit('step', 1);
    return step > 0 ? step : 1;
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

  get locked() {
    return this.input.disabled || this.input.readOnly;
  }

  /** Disables buttons at the range ends. */
  sync() {
    const value = this.parse(this.input.value);
    const off = this.locked;
    this.minus.disabled = off || value <= this.min;
    this.plus.disabled = off || value >= this.max || this.stepTarget(value, 1) <= value;
    if (this.minus.disabled || this.plus.disabled) this.stopRepeat();
  }

  get value() {
    return this.last;
  }

  set value(value) {
    this.set(value);
  }

  set(value, user = false, silentAnimation = false) {
    this.write(value, { user, animate: user && !silentAnimation });
  }

  write(value, { user = false, animate = false } = {}) {
    const { signal, min, max } = this;
    const raw = clamp(this.parse(value), min, max);
    const next = raw === min || raw === max ? raw : clamp(roundToStep(raw, this.stepSize, min), min, max);
    const previous = this.last;
    const shown = this.input.value;
    this.last = next;
    if (shown !== String(next)) this.input.value = String(next);
    this.sync();
    if (!user) this.committed = next;
    if (next === previous) return;
    if (animate) {
      const cls = next > previous ? 'pl-quantity-up' : 'pl-quantity-down';
      this.input.classList.remove('pl-quantity-up', 'pl-quantity-down');
      void this.input.offsetWidth;
      this.input.classList.add(cls);
    }
    if (!user) return;
    if (shown !== String(next)) this.input.dispatchEvent(new Event('input', { bubbles: true }));
    if (!signal.aborted && this.last === next) this.emit('change', { value: next, previous });
  }

  commit() {
    if (this.last === this.committed) return;
    this.committed = this.last;
    this.own = true;
    try {
      this.input.dispatchEvent(new Event('change', { bubbles: true }));
    } finally {
      this.own = false;
    }
  }

  release() {
    this.stopRepeat();
    if (!this.pressing) return;
    this.pressing = false;
    this.commit();
  }

  adopt() {
    const shown = this.parse(this.input.value);
    if (shown === this.last) return;
    this.last = this.committed = shown;
    this.sync();
  }

  refresh() {
    this.write(this.input.value);
  }

  stepTarget(value, direction) {
    const step = this.stepSize;
    const min = this.limit('min', null);
    // Only an explicit minimum defines the step base here. Keep the existing
    // endpoint clamping for fields without one and for custom increments.
    if (min === null || Math.abs(direction) !== 1) return value + direction * step;
    const index = Math.round((value - min) / step);
    const nearest = roundToStep(min + index * step, step, min);
    // A typed value between steps moves to the next point in the requested direction.
    const target = direction * (nearest - value) > 0 ? nearest : roundToStep(nearest + direction * step, step, min);
    return target > this.max && direction > 0 ? value : target;
  }

  step(direction = 1, user = false) {
    if (user && this.locked) return;
    const { signal } = this;
    if (signal.aborted) return;
    this.adopt();
    const value = this.stepTarget(this.last, direction);
    this.write(clamp(value, -Number.MAX_VALUE, Number.MAX_VALUE), { user, animate: user });
    if (!signal.aborted && this.pressing && (direction < 0 ? this.minus : this.plus).disabled) this.release();
  }

  disable(state = true) {
    this.input.disabled = !!state;
    this.toggleClass(this.el, 'pl-disabled', !!state);
    this.sync();
  }
}

register('quantity', Quantity);
export default Quantity;
