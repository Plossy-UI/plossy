import { Component, register, $$, parseOptions, prefersReducedMotion, langOf } from '../core.js';

const EASE = 'cubic-bezier(0.33, 0.5, 0.2, 1)';
const CONTROL = '[data-pl-filter-control]';

/** Parses a control's attribute into { filter, group, sort, order }. */
function parseControl(control) {
  const raw = control.getAttribute('data-pl-filter-control') || '';
  const parsed = parseOptions(raw, { filter: '', group: '', sort: '', order: 'asc' }, 'filter');
  for (const key of Object.keys(parsed)) parsed[key] = parsed[key] === null ? '' : String(parsed[key]);
  if (!('filter' in parsed) && !('sort' in parsed)) parsed.filter = '';
  return parsed;
}

/**
 * Filter: filters and sorts items with a FLIP animation.
 */
class Filter extends Component {
  static defaults = {
    target: '', // selector of the items container
    selActive: false, // selector of controls active at start
    animation: 'slide', // slide | fade | delayed-fade | false
    duration: 250,
  };
  static schema = {
    animation: { values: ['slide', 'fade', 'delayed-fade', false] },
    duration: { type: 'number', min: 0, max: 600000 },
    target: { type: ['selector', 'element', 'array', 'object'] },
    selActive: { type: 'selector', values: [false], nullable: true },
  };
  static primary = 'target';

  init() {
    this.state = { filter: { '': '' }, sort: [] };
    this.pending = null;

    const { selActive } = this.options;
    const initial = selActive ? $$(String(selActive), this.el) : this.controls.filter((c) => c.classList.contains('pl-active'));
    initial.forEach((control) => this.merge(control));

    for (const control of this.controls) {
      if (!control.matches('a, button') && !control.querySelector('a, button')) {
        this.attr(control, 'role', 'button');
        if (!control.hasAttribute('tabindex')) this.attr(control, 'tabindex', '0');
      }
    }

    this.on(this.el, 'click', (event) => {
      const control = event.target.closest(CONTROL);
      if (!control || !this.el.contains(control)) return;
      event.preventDefault();
      this.apply(control);
    });
    this.on(this.el, 'keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const target = event.target;
      if (target.matches?.(`${CONTROL}[role="button"]`)) {
        event.preventDefault();
        this.apply(target);
      } else if (event.key === ' ' && target.matches?.('a[role="button"]') && target.closest(CONTROL)) {
        // A link acting as a button must react to Space too.
        event.preventDefault();
        this.apply(target.closest(CONTROL));
      }
    });
    this.onDestroy(() => this.finishAnimations());

    this.setState(this.state, false);
  }

  get controls() {
    return $$(CONTROL, this.el);
  }

  get targets() {
    const { target } = this.options;
    if (!target) return [];
    const inside = $$(target, this.el);
    return inside.length ? inside : $$(target);
  }

  /** Items visible after the last filtering. */
  get visible() {
    return this.targets.flatMap((target) => [...target.children].filter((el) => !el.hidden));
  }

  getState() {
    return { filter: { ...this.state.filter }, sort: [...this.state.sort] };
  }

  /** Merges a control's settings into the state. */
  merge(control, state = this.state) {
    const o = parseControl(control);
    if ('filter' in o) {
      if (o.group) {
        delete state.filter[''];
        state.filter[o.group] = o.filter;
      } else {
        state.filter = { '': o.filter };
      }
    }
    if ('sort' in o) state.sort = o.sort ? [o.sort, o.order === 'desc' ? 'desc' : 'asc'] : [];
    return state;
  }

  isActive(control) {
    const o = parseControl(control);
    const { filter, sort } = this.state;
    let ok = true;
    if ('filter' in o) {
      const group = o.group || '';
      ok = group in filter ? filter[group] === o.filter : !o.filter && group !== '' && !filter[''];
    }
    if (ok && 'sort' in o) ok = sort[0] === o.sort && (sort[1] || 'asc') === (o.order === 'desc' ? 'desc' : 'asc');
    return ok;
  }

  /** Applies a control (element), like a click. */
  apply(control) {
    return this.setState(this.merge(control, this.getState()));
  }

  reset() {
    return this.setState({ filter: { '': '' }, sort: this.state.sort });
  }

  /** { filter: { group: selector }, sort: [attribute, 'asc'|'desc'] }. */
  setState(state, animate = true) {
    state = { filter: { ...(state.filter || { '': '' }) }, sort: [...(state.sort || [])] };
    if (!this.emit('beforefilter', { state }, true)) return Promise.resolve();
    this.state = state;

    for (const control of this.controls) {
      const active = this.isActive(control);
      control.classList.toggle('pl-active', active);
      const button = control.matches('a, button, [role="button"]') ? control : control.querySelector('a, button');
      if (!button) continue;
      // aria-pressed is only allowed on buttons — a link control gets the button role.
      if (button.matches('a') && !button.hasAttribute('role')) this.attr(button, 'role', 'button');
      this.attr(button, 'aria-pressed', String(active));
    }

    this.finishAnimations();
    const animation = animate && !prefersReducedMotion() && this.options.duration > 0 ? this.options.animation : false;
    const jobs = this.targets.map((target) => this.filterTarget(target, animation));
    const { signal } = this;
    return Promise.all(jobs).then(() => {
      if (signal.aborted || this.state !== state) return;
      const items = this.visible;
      for (const empty of $$('.pl-filter-empty', this.el)) empty.hidden = items.length > 0;
      this.emit('afterfilter', { state, items });
    });
  }

  filterTarget(target, animation) {
    const children = [...target.children];
    const selectors = Object.values(this.state.filter).filter(Boolean);
    const matches = (el) =>
      selectors.every((selector) => {
        try {
          return el.matches(selector);
        } catch {
          return true; // an invalid selector hides nothing
        }
      });
    const [attribute, order] = this.state.sort;
    let sorted = children;
    if (attribute) {
      const collator = new Intl.Collator(langOf(this.el), { numeric: true, sensitivity: 'base' });
      const compare = (a, b) => collator.compare(a, b);
      sorted = [...children].sort(
        (a, b) => compare(a.getAttribute(attribute) || '', b.getAttribute(attribute) || '') * (order === 'desc' ? -1 : 1),
      );
    }
    const mutate = () => {
      for (const el of children) el.hidden = !matches(el);
      if (sorted.some((el, i) => el !== children[i])) target.append(...sorted);
    };

    if (!animation || typeof target.animate !== 'function') {
      mutate();
      return Promise.resolve();
    }
    return animation === 'slide' ? this.slide(target, children, mutate) : this.fade(target, children, mutate, animation === 'delayed-fade');
  }

  /** Finishes running animations immediately (e.g. on fast clicking). */
  finishAnimations() {
    const pending = this.pending;
    this.pending = null;
    pending?.forEach((finish) => finish());
  }

  track(animations, cleanup) {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      animations.forEach((animation) => animation.cancel());
      cleanup?.();
    };
    (this.pending ||= []).push(finish);
    return Promise.allSettled(animations.map((animation) => animation.finished)).then(finish);
  }

  /** FLIP: staying items glide to new places, new ones enter, removed ones fade in place. */
  slide(target, children, mutate) {
    const { duration } = this.options;
    const before = new Map(children.filter((el) => !el.hidden).map((el) => [el, el.getBoundingClientRect()]));
    const heightBefore = target.offsetHeight;
    mutate();
    const heightAfter = target.offsetHeight;
    const after = new Map(children.filter((el) => !el.hidden).map((el) => [el, el.getBoundingClientRect()]));
    const box = target.getBoundingClientRect();
    const animations = [];
    const restore = [];

    const targetCss = target.style.cssText;
    if (getComputedStyle(target).position === 'static') target.style.position = 'relative';
    restore.push(() => (target.style.cssText = targetCss));

    for (const el of children) {
      const a = before.get(el);
      const b = after.get(el);
      if (a && b) {
        const dx = a.left - b.left;
        const dy = a.top - b.top;
        if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue;
        animations.push(el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration, easing: EASE }));
      } else if (b) {
        animations.push(
          el.animate(
            [
              { opacity: 0, transform: 'scale(0.9)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration, delay: duration * 0.2, easing: EASE, fill: 'backwards' },
          ),
        );
      } else if (a) {
        // A leaving item stays pinned in its old place, out of flow, for a moment.
        const css = el.style.cssText;
        el.hidden = false;
        Object.assign(el.style, {
          position: 'absolute',
          left: `${a.left - box.left - target.clientLeft + target.scrollLeft}px`,
          top: `${a.top - box.top - target.clientTop + target.scrollTop}px`,
          width: `${a.width}px`,
          height: `${a.height}px`,
          margin: '0',
          boxSizing: 'border-box',
          pointerEvents: 'none',
        });
        restore.push(() => {
          el.style.cssText = css;
          el.hidden = true;
        });
        animations.push(
          el.animate(
            [
              { opacity: 1, transform: 'none' },
              { opacity: 0, transform: 'scale(0.88)' },
            ],
            { duration: duration * 0.8, easing: EASE, fill: 'forwards' },
          ),
        );
      }
    }
    if (Math.abs(heightBefore - heightAfter) > 1) {
      animations.push(target.animate([{ height: `${heightBefore}px` }, { height: `${heightAfter}px` }], { duration, easing: EASE }));
    }
    return this.track(animations, () => restore.forEach((fn) => fn()));
  }

  /** Old layout fades out, new one fades in (optionally staggered). */
  async fade(target, children, mutate, delayed) {
    const { duration } = this.options;
    const half = duration / 2;
    const step = delayed ? Math.min(45, duration / 4) : 0;
    const state = this.state;
    const { signal } = this;
    const out = children
      .filter((el) => !el.hidden)
      .map((el, i) =>
        el.animate([{ opacity: 1 }, { opacity: 0, transform: delayed ? 'translateY(-6px)' : 'none' }], {
          duration: half,
          delay: i * step,
          easing: EASE,
          fill: 'forwards',
        }),
      );
    await this.track(out);
    // Interrupted by a new filtering — that run sets visibility itself.
    if (signal.aborted || this.state !== state) return;
    mutate();
    const into = [...target.children]
      .filter((el) => !el.hidden)
      .map((el, i) =>
        el.animate([{ opacity: 0, transform: delayed ? 'translateY(8px)' : 'none' }, { opacity: 1, transform: 'none' }], {
          duration: half,
          delay: i * step,
          easing: EASE,
          fill: 'backwards',
        }),
      );
    await this.track(into);
  }
}

register('filter', Filter);
export default Filter;
