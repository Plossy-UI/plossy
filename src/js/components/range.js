import { Component, register, $$, clamp, queryTargets, langOf, isRtl } from '../core.js';
import { isTextOutput } from '../content-target.js';
import { onFormReset } from '../form-reset.js';

function exactGap(low, high, gap) {
  const terms = [high, low, gap].map((value) => {
    const [digits, exponent = '0'] = String(value).split('e');
    const [whole, fraction = ''] = digits.split('.');
    return [BigInt(whole + fraction), Number(exponent) - fraction.length];
  });
  const scale = Math.min(...terms.map(([, exponent]) => exponent));
  const [to, from, minimum] = terms.map(([digits, exponent]) => digits * 10n ** BigInt(exponent - scale));
  return to - from >= minimum;
}

function gapFits(low, high, gap) {
  if (gap === 0) return high >= low;
  const difference = high - low;
  const tolerance = Math.max(Math.abs(low), Math.abs(high), Math.abs(gap)) * Number.EPSILON;
  // Compare exact decimal values near the boundary, where subtraction can lose precision.
  return Math.abs(difference - gap) <= tolerance ? exactGap(low, high, gap) : difference >= gap;
}

function rangeBound(attribute, fallback) {
  const value = Number(attribute);
  return /^\s*[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?\s*$/i.test(attribute) && Number.isFinite(value) ? value : fallback;
}

function limits(input) {
  const min = rangeBound(input.min, 0);
  return { min, max: Math.max(min, rangeBound(input.max, 100)) };
}

function nativeEdge(input, upper) {
  const probe = input.cloneNode(false);
  const { min, max } = limits(input);
  probe.value = upper ? max : min;
  return probe.valueAsNumber;
}

function gapBounds([low, high]) {
  return [nativeEdge(low, false), nativeEdge(high, true)];
}


/**
 * Range: slider with fill, value bubble and ticks. `dual: true` on a wrapper with two
 * inputs gives a min–max range on one track.
 */
class Range extends Component {
  static defaults = {
    dual: false, // two thumbs (the element wraps two inputs)
    tooltip: false, // value bubble: true (on hover / focus) or 'always'
    ticks: 0, // number of tick marks under the slider
    gap: 0, // minimum gap between thumbs (dual)
    prefix: '',
    suffix: '',
    output: '', // selector of the element receiving the formatted value
  };
  static schema = {
    ticks: { type: 'number', min: 0, max: 101, integer: true },
    gap: { type: 'number', min: 0 },
    dual: { type: 'boolean' },
    tooltip: { type: 'boolean', values: ['always'] },
    prefix: { type: 'string' },
    suffix: { type: 'string' },
    output: { type: ['string', 'element'] },
  };

  init() {
    const { el, options } = this;
    const single = el.matches('input');
    this.inputs = single ? [el] : $$('input[type="range"]', el).slice(0, 2);
    if (!this.inputs.length) return;
    this.authoredDual = el.classList.contains('pl-range-dual');
    this.dual = !single && this.inputs.length === 2 && (options.dual || this.authoredDual);
    if (!this.dual) this.inputs = [this.inputs[0]];
    if (this.dual && !this.authoredDual) this.addClass(el, 'pl-range-dual');

    this.outputs = queryTargets(el, options.output).filter((node) => isTextOutput(el, node));
    this.bubbles = [];
    this.ticks = null;
    this.created = [];
    // Fresh state on every (re)mount: the language or the surrounding DOM may have changed.
    this._host = null;
    this.numberFormat = null;

    if (options.tooltip) this.buildBubbles();
    if (Number.isFinite(Number(options.ticks)) && options.ticks > 1) this.buildTicks();
    this.ticks ||= this.host?.querySelector('.pl-range-ticks') || (this.dual && el.nextElementSibling?.matches('.pl-range-ticks') ? el.nextElementSibling : null);

    this.inputs.forEach((input, index) => {
      this.on(input, 'input', () => {
        if (this.dual) this.constrain(index);
        this.update();
        this.emit('input', this.detail());
      });
      this.on(input, 'change', () => this.emit('change', this.detail()));
    });
    onFormReset(this, this.inputs[0].form, () => {
      if (this.dual) this.constrain(1);
      this.update();
    });

    if (this.dual) {
      const [low, high] = gapBounds(this.inputs);
      if (!gapFits(low, high, options.gap)) {
        console.warn(`[Plossy] range: gap ${options.gap} is unattainable. Using the greatest attainable difference (${high - low}).`, el);
      }
      this.constrain(1);
      this.on(el, 'pointerdown', (event) => this.jump(event));
      this.on(el, 'pointermove', (event) => {
        if (!event.buttons) this.raise(this.nearest(this.ratioAt(event.clientX)));
      });
    }

    this.onDestroy(() => {
      this.created.forEach((node) => node.remove());
      // Unwrap the wrapper we created; if the input was removed on its own, drop just the wrapper.
      const wrap = this.wrapper;
      if (wrap) {
        if (el.parentNode === wrap) wrap.replaceWith(el);
        else wrap.remove();
        this.wrapper = null;
      }
      this._host = null;
      this.numberFormat = null;
    });
    this.update();
  }

  _validateConfiguration({ gap, dual }) {
    const inputs = $$('input[type="range"]', this.el).slice(0, 2);
    if (inputs.length === 2 && (dual || this.authoredDual) && !gapFits(...gapBounds(inputs), gap)) {
      console.warn(`[Plossy] range: gap ${gap} is unattainable. Configuration was kept.`, this.el);
      return false;
    }
    return true;
  }

  /** Bubble container (the slider wrapper), created on first use. */
  get host() {
    if (this._host) return this._host;
    const { el } = this;
    if (!el.matches('input')) return (this._host = el);
    if (el.parentElement?.classList.contains('pl-range-wrap')) return (this._host = el.parentElement);
    return null;
  }

  ensureHost() {
    if (this.host) return this.host;
    const { el } = this;
    const wrap = document.createElement('div');
    wrap.className = 'pl-range-wrap';
    el.before(wrap);
    wrap.append(el);
    this.wrapper = wrap;
    return (this._host = wrap);
  }

  buildBubbles() {
    const host = this.ensureHost();
    const always = this.options.tooltip === 'always';
    this.bubbles = this.inputs.map(() => {
      const bubble = document.createElement('output');
      bubble.className = 'pl-range-bubble';
      bubble.setAttribute('aria-hidden', 'true');
      if (always) bubble.classList.add('pl-range-bubble-always');
      host.append(bubble);
      this.created.push(bubble);
      return bubble;
    });
  }

  buildTicks() {
    const host = this.ensureHost();
    const { min, max } = this.bounds();
    // A sane maximum: a huge value (e.g. from an attribute) must not build thousands of nodes.
    const count = Math.min(101, Math.round(this.options.ticks));
    const ticks = document.createElement('div');
    ticks.className = 'pl-range-ticks';
    ticks.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < count; i++) {
      const value = this.snap(min + ((max - min) * i) / (count - 1));
      const tick = document.createElement('span');
      tick.dataset.value = value;
      tick.textContent = this.format(value);
      ticks.append(tick);
    }
    if (this.dual) host.after(ticks);
    else host.append(ticks);
    this.created.push(ticks);
    this.ticks = ticks;
  }

  bounds(input = this.inputs[0]) {
    const step = rangeBound(input.step, 1);
    return { ...limits(input), step: input.step.toLowerCase() === 'any' ? 0 : step > 0 ? step : 1 };
  }

  snap(value, input = this.inputs[0]) {
    const { min, max, step } = this.bounds(input);
    if (step) value = Math.round((value - min) / step) * step + min;
    return clamp(Number(value.toFixed(6)), min, max);
  }

  ratio(input) {
    const { min, max } = this.bounds(input);
    return max > min ? clamp((Number(input.value) - min) / (max - min), 0, 1) : 0;
  }

  format(value) {
    this.numberFormat ??= new Intl.NumberFormat(langOf(this.el), { maximumFractionDigits: 6 });
    const text = this.numberFormat.format(value);
    return `${this.options.prefix}${text}${this.options.suffix}`;
  }

  /** A number, or a [from, to] pair in dual mode. */
  get value() {
    const values = this.inputs.map((input) => Number(input.value));
    return this.dual ? values : values[0];
  }

  detail() {
    const values = this.inputs.map((input) => Number(input.value));
    return { value: this.dual ? values : values[0], values };
  }

  /** A number or [from, to]. */
  set(value) {
    const values = Array.isArray(value) ? value : [value];
    this.inputs.forEach((input, index) => {
      if (values[index] !== undefined && values[index] !== null) input.value = values[index];
    });
    if (this.dual) this.constrain(1);
    this.update();
    this.emit('change', this.detail());
  }

  /** Keeps "from" from passing "to" (respecting `gap`). */
  constrain(moved) {
    const [low, high] = this.inputs;
    const gap = this.options.gap;
    const fits = () => gapFits(low.valueAsNumber, high.valueAsNumber, gap);
    if (!fits()) {
      // Assigning value rounds to the nearest native step. Advance one further if it rounded inward.
      const place = (upper) => {
        const input = upper ? high : low;
        const bound = upper ? low.valueAsNumber + gap : high.valueAsNumber - gap;
        const { min, max, step } = this.bounds(input);
        input.value = clamp(bound, min, max);
        if (step && !fits()) {
          if (upper) input.stepUp();
          else input.stepDown();
        }
      };
      place(moved === 1);
      // If the moving thumb reached its edge, make room with the other thumb.
      if (!fits()) place(moved !== 1);
      if (!fits()) {
        const [minimum, maximum] = gapBounds(this.inputs);
        low.value = minimum;
        high.value = maximum;
      }
    }
    this.raise(moved);
  }

  /** Brings the thumb to the front (matters when both overlap). */
  raise(index) {
    if (!this.dual) return;
    this.inputs.forEach((input, i) => {
      this.style(input, 'z-index', i === index ? '2' : null);
    });
  }

  thumbSize() {
    const raw = getComputedStyle(this.inputs[0]).getPropertyValue('--pl-range-thumb').trim();
    const number = parseFloat(raw);
    if (Number.isNaN(number)) return 18;
    return raw.endsWith('rem') ? number * parseFloat(getComputedStyle(document.documentElement).fontSize) : number;
  }

  ratioAt(clientX) {
    const rect = this.el.getBoundingClientRect();
    const thumb = this.thumbSize();
    const usable = rect.width - thumb;
    const offset = isRtl(this.el) ? rect.right - clientX : clientX - rect.left;
    return usable > 0 ? clamp((offset - thumb / 2) / usable, 0, 1) : 0;
  }

  nearest(ratio) {
    const [a, b] = this.inputs.map((input) => this.ratio(input));
    if (a === b) return ratio < a ? 0 : 1;
    return Math.abs(ratio - a) <= Math.abs(ratio - b) ? 0 : 1;
  }

  /** Clicking the track (dual) moves the nearer thumb. */
  jump(event) {
    if (event.target !== this.el || event.button > 0) return;
    const ratio = this.ratioAt(event.clientX);
    const index = this.nearest(ratio);
    const input = this.inputs[index];
    if (input.disabled) return;
    event.preventDefault();
    const { min, max } = this.bounds(input);
    input.value = this.snap(min + ratio * (max - min), input);
    input.focus({ preventScroll: true });
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  /** Syncs CSS variables, bubbles, ticks and output elements. */
  update() {
    if (!this.inputs?.length) return;
    const ratios = this.inputs.map((input) => this.ratio(input));
    const values = this.inputs.map((input) => Number(input.value));
    const texts = values.map((value) => this.format(value));
    const decorated = this.options.prefix || this.options.suffix;

    this.inputs.forEach((input, index) => {
      this.style(input, '--pl-range-ratio', ratios[index].toFixed(4));
      this.style(input, '--pl-range-progress', `${(ratios[index] * 100).toFixed(2)}%`);
      if (decorated) this.attr(input, 'aria-valuetext', texts[index]);
      const bubble = this.bubbles[index];
      if (bubble) {
        bubble.style.setProperty('--pl-range-ratio', ratios[index].toFixed(4));
        bubble.textContent = texts[index];
      }
    });

    if (this.dual) {
      this.style(this.el, '--pl-range-start', ratios[0].toFixed(4));
      this.style(this.el, '--pl-range-end', ratios[1].toFixed(4));
    }

    if (this.ticks) {
      for (const tick of this.ticks.children) {
        if (tick.dataset.value !== undefined) this.toggleClass(tick, 'pl-active', values.includes(Number(tick.dataset.value)));
      }
    }

    const text = this.dual ? `${texts[0]} – ${texts[1]}` : texts[0];
    this.outputs.forEach((node, index) => {
      if (!isTextOutput(this.el, node)) return;
      // In dual mode two output elements get "from" and "to" separately.
      node.textContent = this.dual && this.outputs.length > 1 ? texts[index] ?? '' : text;
    });
  }
}

register('range', Range);
export default Range;
