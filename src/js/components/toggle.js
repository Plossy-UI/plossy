import { Component, register, mediaQuery, api, getInstance, queryTargets, uid, prefersReducedMotion } from '../core.js';
import { transitionHeight } from '../height-transition.js';

const targets = new WeakMap();

function stateFor(target, key) {
  let states = targets.get(target);
  if (!states) targets.set(target, states = new Map());
  if (!states.has(key)) states.set(key, {});
  return states.get(key);
}

function waitForAnimations(animations, signal) {
  const finite = animations.filter((animation) => Number.isFinite(animation.effect?.getComputedTiming().endTime));
  if (!finite.length) return Promise.resolve(!signal.aborted);
  return new Promise((resolve) => {
    const abort = () => settle(false);
    const settle = (completed) => {
      signal.removeEventListener('abort', abort);
      resolve(completed);
    };
    signal.addEventListener('abort', abort, { once: true });
    Promise.all(finite.map((animation) => animation.finished)).then(() => settle(true), abort);
    if (signal.aborted) abort();
  });
}

const fire = (target, type, detail, cancelable = false) => {
  const event = new CustomEvent(`pl:${type}`, { bubbles: true, cancelable, detail });
  target.dispatchEvent(event);
  return !event.defaultPrevented;
};

/**
 * Toggle: shows / hides targets (hidden attribute, a class or an animation).
 */
class Toggle extends Component {
  static defaults = {
    target: null, // selector, 'next', 'prev', 'parent', '> .x'; default: href or the next element
    cls: '', // class toggled on the target; without it the hidden attribute is toggled
    animation: false, // true → smooth height; an animation class (optionally "enter, leave")
    mode: 'click', // click | hover (can be combined: "click, hover")
    queued: false, // several targets shown in turn
    media: false, // active only from this width (px, '@m' or a media query)
    duration: 360,
  };
  static schema = {
    duration: { type: 'number', min: 0, max: 600000 },
    target: { type: ['string', 'element'], nullable: true },
    cls: { type: 'string' },
    animation: { type: ['boolean', 'string'] },
    mode: { type: 'string' },
    queued: { type: 'boolean' },
    media: { type: ['number', 'string'], values: [false], nullable: true },
  };

  static primary = 'target';

  init() {
    const { el, options, signal } = this;
    this.media = mediaQuery(options.media);
    this.hoverTimer = 0;
    this.busy = false;
    const modes = String(options.mode).split(',').map((mode) => mode.trim());

    if (!el.matches('button, a[href], input, summary')) {
      this.attr(el, 'role', 'button');
      if (!el.hasAttribute('tabindex')) this.attr(el, 'tabindex', '0');
      this.on(el, 'keydown', (event) => {
        if (!this.enabled || (event.key !== 'Enter' && event.key !== ' ')) return;
        event.preventDefault();
        this.toggle();
      });
    }

    let pointerType;
    if (modes.includes('hover')) {
      this.on(el, 'pointerdown', (event) => { pointerType = event.pointerType; });
      this.on(el, 'pointercancel', () => { pointerType = undefined; });
    }
    this.on(el, 'click', (event) => {
      // WebKit can report a synthesized touch click as a mouse click.
      const mouse = event.detail > 0 && (pointerType || event.pointerType) === 'mouse';
      pointerType = undefined;
      if (!this.enabled) return;
      if (el.matches('a[href^="#"]') || this.targets.length) event.preventDefault();
      // In hover mode a mouse click doesn't toggle (state follows the pointer).
      if (modes.includes('hover') && !modes.includes('click') && mouse) return;
      this.toggle();
    });

    if (modes.includes('hover')) {
      const enter = (event) => {
        if (event.pointerType !== 'mouse' || !this.enabled) return;
        clearTimeout(this.hoverTimer);
        if (!this.isToggled()) this.toggle();
      };
      const leave = (event) => {
        if (event.pointerType !== 'mouse' || !this.enabled) return;
        clearTimeout(this.hoverTimer);
        this.hoverTimer = setTimeout(() => {
          if (signal.aborted) return;
          const hovered = [el, ...this.targets].some((node) => node.matches(':hover'));
          if (!hovered && this.isToggled()) this.toggle();
        }, 160);
      };
      this.on(el, 'pointerenter', enter);
      this.on(el, 'pointerleave', leave);
      // Targets may appear later — delegated listener.
      this.on(document, 'pointerout', (event) => {
        const target = this.targets.find((node) => node.contains(event.target));
        if (target && !target.contains(event.relatedTarget)) leave(event);
      });
      this.onDestroy(() => clearTimeout(this.hoverTimer));
    }

    // State may have been changed elsewhere (another toggle, Esc in a modal) — sync ARIA.
    const sync = (event) => {
      if (event.detail?.component !== this && this.targets.includes(event.target)) queueMicrotask(() => { if (!signal.aborted) this.sync(); });
    };
    for (const type of ['pl:show', 'pl:shown', 'pl:hide', 'pl:hidden']) this.on(document, type, sync);
    this.on(document, 'close', sync, true);

    this.sync();
  }

  get enabled() {
    return !this.media || this.media.matches;
  }

  /** Targets, resolved live (works for content added later). */
  get targets() {
    const { el, options } = this;
    let target = options.target;
    if (!target) {
      const href = el.getAttribute('href');
      target = href && href.length > 1 && href.startsWith('#') ? href : 'next';
    }
    return queryTargets(el, target);
  }

  overlay(target) {
    for (const name of ['modal', 'offcanvas']) {
      if (!target.hasAttribute(`data-pl-${name}`)) continue;
      return getInstance(target, name) || api[name]?.(target) || null;
    }
    return getInstance(target, 'modal') || getInstance(target, 'offcanvas');
  }

  shown(target) {
    if (this.overlay(target)) return target.matches('dialog') ? target.open : target.classList.contains('pl-open');
    const operation = targets.get(target)?.get(this.classKey)?.operation;
    if (operation && !operation.controller.signal.aborted) return operation.show;
    return this.options.cls ? this.classes.every((cls) => target.classList.contains(cls)) : !target.hidden;
  }

  get classes() {
    return String(this.options.cls).split(/[\s,]+/).filter(Boolean);
  }

  get classKey() {
    return [...new Set(this.classes)].sort().join(' ');
  }

  isToggled() {
    return this.targets.some((target) => this.shown(target));
  }

  /** Syncs aria-expanded, aria-controls and .pl-active with the targets' state. */
  sync() {
    const targets = this.targets;
    if (!targets.length) return;
    const active = targets.some((target) => this.shown(target));
    for (const target of targets) if (!target.id) this.attr(target, 'id', uid('pl-toggle'));
    this.attr(this.el, 'aria-expanded', String(active));
    this.attr(this.el, 'aria-controls', targets.map((target) => target.id).join(' '));
    this.toggleClass(this.el, 'pl-active', active);
  }

  async toggle() {
    const { signal } = this;
    const targets = this.targets;
    if (signal.aborted || !targets.length || this.busy) return;

    if (this.options.queued && targets.length > 1) {
      const current = targets.findIndex((target) => this.shown(target));
      const next = targets[(current + 1) % targets.length];
      this.busy = true;
      try {
        if (current > -1) await this.set(targets[current], false);
        if (!signal.aborted) await this.set(next, true);
      } finally {
        if (!signal.aborted) this.busy = false;
      }
    } else {
      await Promise.all(targets.map((target) => {
        if (!signal.aborted) return this.set(target, !this.shown(target));
      }));
    }
    if (!signal.aborted) this.sync();
  }

  async set(target, show) {
    const { signal } = this;
    if (signal.aborted) return;
    const overlay = this.overlay(target);
    if (overlay) {
      if (typeof overlay.toggle === 'function') overlay.toggle(this.el);
      return;
    }

    if (this.shown(target) === show) return;
    const key = this.classKey;
    const state = stateFor(target, key);
    const prune = () => {
      if (!state.proposal && !state.operation) targets.get(target).delete(key);
    };
    if (state.proposal) return;
    state.proposal = true;
    const detail = { component: this, toggle: this.el };
    const accepted = fire(target, show ? 'beforeshow' : 'beforehide', detail, true);
    state.proposal = false;
    if (!accepted || signal.aborted) {
      prune();
      return;
    }

    const { cls, animation, duration } = this.options;
    const previous = state.operation;
    const controller = new AbortController();
    const height = !cls && animation === true;
    const operation = { show, controller, height };
    state.operation = operation;
    const abort = () => controller.abort();
    signal.addEventListener('abort', abort, { once: true });
    const current = () => state.operation === operation && !controller.signal.aborted;
    const handoff = height && previous?.height;
    if (!handoff) previous?.controller.abort();

    let completed = false;
    let clean = () => {};
    try {
      const classAnimations = cls && new Set(target.getAnimations());
      if (cls) this.classes.forEach((name) => target.classList.toggle(name, show));
      else if (!animation) target.hidden = !show;
      this.sync();
      fire(target, show ? 'show' : 'hide', detail);
      if (!current()) return;

      if (height) {
        const transition = transitionHeight(target, show, { duration, signal: controller.signal });
        previous?.controller.abort();
        completed = await transition;
      } else if (animation && !cls && !prefersReducedMotion()) {
        const [enter, leave] = String(animation).split(',').map((name) => name.trim().split(/\s+/).filter(Boolean));
        const classes = show ? enter : leave?.length ? leave : [...enter, 'pl-animation-reverse'];
        const added = classes.filter((name) => !target.classList.contains(name));
        const existing = new Set(target.getAnimations());
        if (show) target.hidden = false;
        target.classList.add(...added);
        clean = () => target.classList.remove(...added);
        controller.signal.addEventListener('abort', clean, { once: true });
        completed = await waitForAnimations(target.getAnimations().filter((item) => !existing.has(item)), controller.signal);
        if (completed && current()) target.hidden = !show;
      } else {
        if (!cls) target.hidden = !show;
        completed = cls && !prefersReducedMotion()
          ? await waitForAnimations(target.getAnimations().filter((item) => !classAnimations.has(item)), controller.signal)
          : true;
      }
    } finally {
      if (handoff) previous.controller.abort();
      signal.removeEventListener('abort', abort);
      controller.signal.removeEventListener('abort', clean);
      if (current()) clean();
      if (state.operation === operation) {
        state.operation = null;
        prune();
        if (!signal.aborted) {
          this.sync();
          if (completed && !controller.signal.aborted) fire(target, show ? 'shown' : 'hidden', detail);
        }
      }
    }
  }
}

register('toggle', Toggle);
export default Toggle;
