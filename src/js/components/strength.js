import { Component, register, $, uid, t } from '../core.js';

const RULES = ['length', 'case', 'digit', 'symbol'];

/**
 * Strength: password strength meter. Builds the meter, label and rules list
 * (or uses existing .pl-strength-meter / .pl-strength-label / .pl-strength-rules).
 */
class Strength extends Component {
  static defaults = {
    minLength: 8,
    rules: false, // requirements list checked off live
    label: true, // text label
    labels: null, // four levels; default: page language
    input: '', // field selector when it lies outside the component
    emptyLabel: '',
  };
  static schema = {
    minLength: { type: 'number', min: 0, max: 1000, integer: true },
    rules: { type: 'boolean' },
    label: { type: 'boolean' },
    labels: { type: ['string', 'array'], nullable: true },
    input: { type: ['selector', 'element'] },
    emptyLabel: { type: 'string' },
  };

  init() {
    const { el, options } = this;
    this.addClass(el, 'pl-strength');
    this.input = (options.input && $(options.input)) || $('input', el);
    options.labels ??= t('strength.levels', {}, el);
    if (typeof options.labels === 'string') options.labels = options.labels.split(',').map((label) => label.trim());
    this.created = [];
    this.score = 0;

    this.meter = $('.pl-strength-meter', el);
    let bar = this.meter?.closest('.pl-strength-bar');
    if (!this.meter) {
      bar = this.make('div', 'pl-strength-bar');
      this.meter = this.make('div', 'pl-strength-meter');
      bar.append(this.meter);
      el.append(bar);
      this.created.push(bar);
    }
    if (!this.meter.children.length) {
      for (let i = 0; i < 4; i++) {
        const segment = this.make('span', 'pl-strength-segment');
        this.meter.append(segment);
        this.created.push(segment);
      }
    }
    this.attr(this.meter, 'role', 'meter');
    this.attr(this.meter, 'aria-label', t('strength.meter', {}, el));
    this.attr(this.meter, 'aria-valuemin', '0');
    this.attr(this.meter, 'aria-valuemax', '4');

    this.labelEl = $('.pl-strength-label', el);
    if (!this.labelEl && options.label) {
      this.labelEl = this.make('span', 'pl-strength-label');
      (bar || el).append(this.labelEl);
      if (!bar) this.created.push(this.labelEl);
    }
    this.attr(this.labelEl, 'aria-live', 'polite');

    this.rulesEl = $('.pl-strength-rules', el);
    if (!this.rulesEl && options.rules) {
      this.rulesEl = this.make('ul', 'pl-strength-rules');
      el.append(this.rulesEl);
      this.created.push(this.rulesEl);
    }
    if (this.rulesEl && !this.rulesEl.children.length) {
      for (const rule of RULES) {
        const item = this.make('li', 'pl-strength-rule');
        item.dataset.rule = rule;
        item.textContent = t(`strength.rule.${rule}`, { n: options.minLength }, el);
        this.rulesEl.append(item);
        this.created.push(item);
      }
    }
    if (this.rulesEl && this.input) {
      if (!this.rulesEl.id) this.attr(this.rulesEl, 'id', uid('pl-strength'));
      this.toggleToken(this.input, 'aria-describedby', this.rulesEl.id, true);
    }

    this.on(this.input, 'input', () => this.update());
    const { signal } = this;
    this.on(this.input?.form, 'reset', () => setTimeout(() => !signal.aborted && this.update()));
    this.onDestroy(() => this.created.forEach((node) => node.remove()));
    this.update(true);
  }

  make(tag, className) {
    const node = document.createElement(tag);
    node.className = className;
    return node;
  }

  /** { score: 0–4, rules: { length, case, digit, symbol } }. */
  check(value = this.input?.value || '') {
    const min = this.options.minLength;
    const rules = {
      length: value.length >= min,
      case: /\p{Ll}/u.test(value) && /\p{Lu}/u.test(value),
      digit: /\d/.test(value),
      symbol: /[^\p{L}\d\s]/u.test(value),
    };
    let score = 0;
    if (value) {
      const variety = [rules.case, rules.digit, rules.symbol].filter(Boolean).length;
      // Repetitions and obvious sequences lower the score.
      const weak = /^(.)\1+$/.test(value) || /^(?:0?123456789?|abcdef|qwerty|haslo|hasło|password)/i.test(value);
      score = 1;
      if (rules.length) {
        score = 1 + variety;
        if (variety < 3 && value.length >= min + 6) score++;
        if (weak) score = Math.min(score, 1);
      }
      score = Math.min(4, score);
    }
    return { score, rules };
  }

  update(silent = false) {
    const value = this.input?.value || '';
    const { score, rules } = this.check(value);
    const label = score ? this.options.labels[score - 1] || '' : this.options.emptyLabel;
    this.attr(this.el, 'data-score', score);
    [...this.meter.children].forEach((segment, i) => this.toggleClass(segment, 'pl-active', i < score));
    this.attr(this.meter, 'aria-valuenow', score);
    this.attr(this.meter, 'aria-valuetext', label || t('strength.empty', {}, this.el));
    if (this.labelEl) this.labelEl.textContent = label;
    if (this.rulesEl) {
      for (const item of this.rulesEl.querySelectorAll('[data-rule]')) {
        const met = !!rules[item.dataset.rule];
        this.toggleClass(item, 'pl-active', met);
        this.attr(item, 'aria-label', `${item.textContent} — ${t(met ? 'strength.met' : 'strength.unmet', {}, this.el)}`);
      }
    }
    const changed = score !== this.score;
    this.score = score;
    this.rules = rules;
    if (!silent) this.emit('change', { score, label, rules, changed });
  }
}

register('strength', Strength);
export default Strength;
