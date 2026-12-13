import { Component, register, queryTargets, rafThrottle } from '../core.js';

/**
 * Height match: equalizes the heights of elements.
 */
class HeightMatch extends Component {
  static defaults = {
    target: '> *', // elements to equalize
    row: true, // equalize each visual row separately
  };
  static schema = {
    target: { type: 'string' },
    row: { type: 'boolean' },
  };

  static primary = 'target';

  init() {
    const { signal } = this;
    const update = this.update = rafThrottle(() => this.match(), signal);
    this.observed = new Set();
    this.onDestroy(() => {
      update.cancel();
      this.observed.clear();
      this.observer?.disconnect();
      this.observer = null;
    });

    if (typeof ResizeObserver === 'function') {
      this.observer = new ResizeObserver(this.update);
      this.observer.observe(this.el);
    }
    // Content added or changed later.
    const mutations = new MutationObserver(this.update);
    mutations.observe(this.el, { childList: true, subtree: true, characterData: true });
    this.onDestroy(() => mutations.disconnect());

    this.on(window, 'resize', this.update, { passive: true });
    this.on(window, 'load', this.update);
    document.fonts?.ready.then(() => !signal.aborted && update()).catch(() => {});

    this.match();
  }

  get targets() {
    // Selector is scoped to the element ('> .x' is relative to it).
    const selector = String(this.options.target || '> *').trim();
    let targets;
    try {
      targets = selector.startsWith('>') ? queryTargets(this.el, selector) : [...this.el.querySelectorAll(selector)];
    } catch {
      targets = [];
    }
    return targets.filter((target) => target.getClientRects().length);
  }

  match() {
    if (this.signal.aborted) return;
    const targets = this.targets;

    const current = new Set(targets);
    for (const target of this.observed) {
      if (current.has(target)) continue;
      this.observer?.unobserve(target);
      this.observed.delete(target);
      this._release(target, ':min-height');
    }
    for (const target of targets) {
      if (this.observed.has(target)) continue;
      this.observed.add(target);
      this.observer?.observe(target);
    }

    // Measure natural heights (without the previous equalization).
    targets.forEach((target) => this._release(target, ':min-height'));
    const measured = targets.map((target) => {
      const rect = target.getBoundingClientRect();
      return { target, top: Math.round(rect.top), height: target.offsetHeight };
    });

    const groups = [];
    if (this.options.row) {
      for (const item of measured) {
        const group = groups.find((entry) => Math.abs(entry.top - item.top) <= 2);
        if (group) group.items.push(item);
        else groups.push({ top: item.top, items: [item] });
      }
    } else {
      groups.push({ top: 0, items: measured });
    }

    for (const { items } of groups) {
      if (items.length < 2) continue;
      const max = Math.max(...items.map((item) => item.height));
      for (const { target, height } of items) {
        if (height === max) continue;
        let value = max;
        const style = getComputedStyle(target);
        if (style.boxSizing !== 'border-box') {
          value -= parseFloat(style.paddingTop) + parseFloat(style.paddingBottom) + parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
        }
        this.style(target, 'min-height', `${value}px`);
      }
    }
    this.emit('match', { targets });
  }
}

/** Viewport height unit immune to collapsing mobile browser bars. */
const VH = typeof CSS !== 'undefined' && CSS.supports?.('height', '100svh') ? 'svh' : 'vh';

/**
 * Height viewport: minimum height relative to the viewport.
 */
class HeightViewport extends Component {
  static defaults = {
    offsetTop: false, // true → subtract the element's offset from the top; number → px
    offsetBottom: false, // true → subtract the next element's height; 1–100 → % of viewport; >100 → px; '80px', '10vh' or a selector
    expand: false, // stretch so the page fills the whole viewport
    min: 0, // minimum in px
  };
  static schema = {
    offsetTop: { type: ['boolean', 'number'] },
    offsetBottom: { type: ['boolean', 'number', 'string'], nullable: true },
    expand: { type: 'boolean' },
    min: { type: 'number' },
  };

  init() {
    const { signal } = this;
    const update = this.update = rafThrottle(() => this.resize(), signal);
    this.onDestroy(update.cancel);
    this.on(window, 'resize', this.update, { passive: true });
    this.on(window, 'load', this.update);
    document.fonts?.ready.then(() => !signal.aborted && update()).catch(() => {});
    if (typeof ResizeObserver === 'function' && this.options.expand) {
      const observer = new ResizeObserver(this.update);
      observer.observe(document.body);
      this.onDestroy(() => observer.disconnect());
    }
    this.resize();
  }

  /** Part of the calc() expression to subtract. */
  bottomOffset() {
    const { el } = this;
    const value = this.options.offsetBottom;
    if (value === false || value === null || value === '') return '';
    if (value === true) return `${el.nextElementSibling?.offsetHeight || 0}px`;
    if (typeof value === 'number') return value <= 100 ? `${value}${VH}` : `${value}px`;
    if (/^-?[\d.]+(px|vh|svh|dvh|rem|em)$/.test(value)) return value;
    return `${queryTargets(el, value)[0]?.offsetHeight || 0}px`;
  }

  resize() {
    if (this.signal.aborted) return;
    const { el, options } = this;
    if (!el.getClientRects().length) return;
    const min = Number(options.min) || 0;
    let height;

    if (options.expand) {
      // Add as much as the page lacks to fill the viewport.
      this.style(el, 'min-height', null);
      const missing = window.innerHeight - document.documentElement.offsetHeight;
      height = missing > 0 ? `${el.offsetHeight + missing}px` : '';
      if (min && (!height || parseFloat(height) < min)) height = `${min}px`;
    } else {
      const parts = [];
      if (options.offsetTop === true) {
        const top = el.getBoundingClientRect().top + window.scrollY;
        // Subtract only for elements starting in the first screen.
        if (top < window.innerHeight / 2) parts.push(`${Math.round(top)}px`);
      } else if (typeof options.offsetTop === 'number' && options.offsetTop) {
        parts.push(`${options.offsetTop}px`);
      }
      const bottom = this.bottomOffset();
      if (bottom) parts.push(bottom);
      const expression = parts.length ? `calc(100${VH} - ${parts.join(' - ')})` : `100${VH}`;
      height = min ? `max(${min}px, ${expression})` : expression;
    }

    if (el.style.minHeight !== height) this.style(el, 'min-height', height || null);
    this.emit('resize', { height: el.offsetHeight });
  }
}

register('height-match', HeightMatch);
register('height-viewport', HeightViewport);
export { HeightMatch, HeightViewport };
export default HeightMatch;
