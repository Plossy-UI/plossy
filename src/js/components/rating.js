import { Component, register, $, uid, clamp, t } from '../core.js';
import { onFormReset } from '../form-reset.js';

/**
 * Rating: star rating built from radio inputs (arrows, forms and screen readers work natively).
 * Display only needs no JS: <span class="pl-rating" style="--pl-rating-value: 4.5"></span>
 */
class Rating extends Component {
  static defaults = {
    value: 0,
    max: 5,
    name: '', // radio inputs' name (submitted with the form)
    readonly: false,
    clearable: true, // clicking the selected star again clears the rating
    label: null, // default: page language
    star: null, // custom ARIA forms "one|few|many"; default: page language
  };
  static schema = {
    value: { type: 'number', min: 0, max: 20 },
    max: { type: 'number', min: 1, max: 20, integer: true },
    name: { type: 'string' },
    readonly: { type: 'boolean' },
    clearable: { type: 'boolean' },
    label: { type: 'string', nullable: true },
    star: { type: 'string', nullable: true },
  };
  static primary = 'value';

  init() {
    const { el, options } = this;
    const max = clamp(Math.round(Number(options.max)) || 5, 1, 20);
    options.max = max;
    this.current = 0;
    this.addClass(el, 'pl-rating');
    this.toggleClass(el, 'pl-rating-readonly', !!options.readonly);
    this.style(el, '--pl-rating-max', max);
    this.attr(el, 'role', 'radiogroup');
    if (!el.hasAttribute('aria-label') && !el.hasAttribute('aria-labelledby')) this.attr(el, 'aria-label', options.label ?? t('rating.label', {}, el));

    const initial = clamp(Math.round(Number(options.value)) || 0, 0, max);
    const name = options.name || uid('pl-rating');
    const make = (value) => {
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = name;
      // Keep native radio grouping while keeping unnamed ratings out of surrounding forms.
      if (!options.name) input.setAttribute('form', '');
      input.value = String(value);
      input.defaultChecked = value === initial;
      input.className = value ? 'pl-rating-star' : 'pl-rating-zero';
      input.setAttribute('aria-label', value ? this.starLabel(value) : t('rating.none', {}, el));
      if (options.readonly) input.disabled = true;
      return input;
    };
    this.zero = make(0);
    this.stars = Array.from({ length: max }, (_, i) => make(i + 1));
    el.append(this.zero, ...this.stars);
    this.onDestroy(() => [this.zero, ...this.stars].forEach((node) => node.remove()));

    this.on(el, 'change', (event) => {
      if (event.target !== this.zero && !this.stars.includes(event.target)) return;
      this.set(Number(event.target.value), true);
    });
    // Clicking the checked star again clears the rating.
    this.on(el, 'click', (event) => {
      const star = event.target.closest('.pl-rating-star');
      if (!star || !options.clearable || options.readonly) return;
      // click fires before change, so matching the current value means a repeated click.
      if (Number(star.value) === this.current) this.set(0, true);
    });
    this.on(el, 'pointerover', (event) => {
      const star = event.target.closest('.pl-rating-star');
      if (star && !options.readonly) this.paint(Number(star.value), true);
    });
    this.on(el, 'pointerleave', () => this.paint(this.current));

    onFormReset(this, this.zero.form, () => this.set(this.value));
    this.set(initial);
  }

  starLabel(n) {
    return this.options.star ? `${n} ${this.plural(n)}` : t('rating.star', { n }, this.el);
  }

  plural(n) {
    const [one, few, many] = String(this.options.star).split('|');
    if (n === 1) return one;
    const d = n % 10;
    const h = n % 100;
    return d >= 2 && d <= 4 && !(h >= 12 && h <= 14) ? few || one : many || few || one;
  }

  /** Paints stars up to `value` (preview = hover preview). */
  paint(value, preview = false) {
    this.stars.forEach((star, i) => {
      const on = i < value;
      star.classList.toggle('pl-active', on && !(preview && i >= this.current));
      star.classList.toggle('pl-rating-preview', preview && on && i >= this.current);
    });
  }

  get value() {
    return Number(this.stars.find((star) => star.checked)?.value || 0);
  }

  set value(value) {
    this.set(value);
  }

  set(value, user = false) {
    const next = clamp(Math.round(Number(value)) || 0, 0, this.options.max);
    const changed = next !== this.current;
    this.current = next;
    const target = next ? this.stars[next - 1] : this.zero;
    target.checked = true;
    this.style(this.el, '--pl-rating-value', next);
    this.paint(next);
    if (changed && user) {
      this.stars.forEach((star, i) => {
        star.classList.remove('pl-rating-pop');
        if (i < next) {
          star.style.animationDelay = `${i * 35}ms`;
          void star.offsetWidth;
          star.classList.add('pl-rating-pop');
        }
      });
    }
    if (changed) this.emit('change', { value: next });
  }

  clear() {
    this.set(0);
  }

  disable(state = true) {
    this.toggleClass(this.el, 'pl-disabled', !!state);
    [this.zero, ...this.stars].forEach((input) => (input.disabled = !!state || !!this.options.readonly));
  }
}

register('rating', Rating);
export default Rating;
