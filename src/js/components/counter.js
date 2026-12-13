import { Component, register, prefersReducedMotion, langOf } from '../core.js';

/** Finite number within [min, max], or the fallback. */
const bounded = (value, min, max, fallback) => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
};

const EASINGS = {
  linear: (t) => t,
  'ease-out': (t) => 1 - (1 - t) ** 4,
  'ease-in-out': (t) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2),
};

/**
 * Counter: animates a number up to its value when it enters the viewport.
 */
class Counter extends Component {
  static defaults = {
    to: null, // end value; default: the number in the element
    from: 0,
    duration: 1600,
    delay: 0,
    decimals: 0,
    separator: null, // thousands separator; default by language
    decimal: null, // decimal separator; default by language
    prefix: '',
    suffix: '',
    locale: null, // default: page language (lang attribute)
    easing: 'ease-out', // linear | ease-out | ease-in-out
    once: true, // animate only on the first entry
    autostart: true, // start on entering the viewport
  };
  static schema = {
    to: { type: 'number', nullable: true },
    from: { type: 'number' },
    duration: { type: 'number', min: 0, max: 600000 },
    delay: { type: 'number', min: 0, max: 600000 },
    decimals: { type: 'number', min: 0, max: 20, integer: true },
    easing: { values: ['linear', 'ease-out', 'ease-in-out'] },
    separator: { type: 'string', nullable: true },
    decimal: { type: 'string', nullable: true },
    prefix: { type: 'string' },
    suffix: { type: 'string' },
    locale: { type: 'string', nullable: true },
    once: { type: 'boolean' },
    autostart: { type: 'boolean' },
  };

  static primary = 'to';

  init() {
    this.operation = 0;
    const { el, options, signal } = this;
    this.frame = 0;
    this.timer = 0;
    this.done = false;

    const text = el.textContent.trim();
    options.locale ??= langOf(el);
    if (options.to === null || options.to === '') {
      // Number in the language's notation: "12 500,5" (pl) or "12,500.5" (en) → 12500.5
      const decimal = (() => {
        try {
          return new Intl.NumberFormat(options.locale).format(1.5).replace(/\d/g, '') || '.';
        } catch {
          return '.';
        }
      })();
      const digits = text.replace(new RegExp(`[^\\d\\-${decimal === '.' ? '\\.' : decimal}]`, 'g'), '');
      const parsed = parseFloat(decimal === '.' ? digits : digits.replace(decimal, '.'));
      this.to = Number.isNaN(parsed) ? 0 : parsed;
    } else {
      this.to = Number(options.to) || 0;
    }
    this.from = Number(options.from) || 0;
    // Invalid values must not throw in Intl.NumberFormat (also in the fallback below).
    const decimals = Math.round(bounded(options.decimals, 0, 20, 0));

    try {
      this.formatter = new Intl.NumberFormat(options.locale || 'en', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
        useGrouping: 'always',
      });
    } catch {
      this.formatter = new Intl.NumberFormat('en', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    }

    // Screen readers get the final value at once; the animated part is hidden from them.
    this.visual = document.createElement('span');
    this.visual.setAttribute('aria-hidden', 'true');
    this.label = document.createElement('span');
    this.label.textContent = this.format(this.to);
    Object.assign(this.label.style, {
      position: 'absolute',
      width: '1px',
      height: '1px',
      overflow: 'hidden',
      clipPath: 'inset(50%)',
      whiteSpace: 'nowrap',
    });
    // The original content comes back in destroy(): a remount reads the number again from it.
    const original = [...el.childNodes];
    el.replaceChildren(this.visual, this.label);
    this.style(el, 'font-variant-numeric', 'tabular-nums');
    this.onDestroy(() => el.replaceChildren(...original));

    this.render(this.from);

    if (options.autostart && typeof IntersectionObserver === 'function') {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (signal.aborted) return;
          if (entry.isIntersecting) {
            if (options.once) observer.disconnect();
            this.start();
          } else if (!options.once) {
            this.reset();
          }
        },
        { threshold: 0.2 },
      );
      observer.observe(el);
      this.onDestroy(() => observer.disconnect());
    }

    this.onDestroy(() => this.stop());
  }

  format(value) {
    const { separator, decimal, prefix, suffix } = this.options;
    let text;
    if (separator === null && decimal === null) text = this.formatter.format(value);
    else {
      text = this.formatter
        .formatToParts(value)
        .map((part) => {
          if (part.type === 'group' && separator !== null) return String(separator);
          if (part.type === 'decimal' && decimal !== null) return String(decimal);
          return part.value;
        })
        .join('');
    }
    return `${prefix ?? ''}${text}${suffix ?? ''}`;
  }

  render(value) {
    this.visual.textContent = this.format(value);
  }

  stop() {
    this.operation++;
    cancelAnimationFrame(this.frame);
    clearTimeout(this.timer);
    this.frame = 0;
    this.timer = 0;
  }

  reset() {
    if (this.signal.aborted) return;
    this.stop();
    this.done = false;
    this.render(this.from);
  }

  start(to) {
    const { options, signal } = this;
    if (signal.aborted) return;
    if (Number.isFinite(to)) {
      this.to = to;
      this.label.textContent = this.format(to);
    }
    this.stop();
    const operation = this.operation;
    const current = () => !signal.aborted && operation === this.operation;
    this.emit('start', { value: this.from });
    if (!current()) return;

    const finish = () => {
      this.render(this.to);
      this.done = true;
      this.emit('complete', { value: this.to });
    };

    const duration = bounded(options.duration, 0, 600_000, 0);
    if (!duration || prefersReducedMotion()) {
      finish();
      return;
    }

    const ease = EASINGS[options.easing] || EASINGS['ease-out'];
    const { from, to: end } = this;
    const run = () => {
      if (!current()) return;
      this.timer = 0;
      const startTime = performance.now();
      const step = (now) => {
        if (!current()) return;
        const t = Math.min((now - startTime) / duration, 1);
        if (t < 1) {
          this.render(from + (end - from) * ease(t));
          this.frame = requestAnimationFrame(step);
        } else {
          this.frame = 0;
          finish();
        }
      };
      this.frame = requestAnimationFrame(step);
    };
    const delay = bounded(options.delay, 0, 600_000, 0);
    if (delay) this.timer = setTimeout(run, delay);
    else run();
  }
}

register('counter', Counter);
export default Counter;
