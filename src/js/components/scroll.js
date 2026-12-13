import { Component, register, api, clamp, prefersReducedMotion } from '../core.js';

const EASINGS = {
  linear: (t) => t,
  'ease-in': (t) => t * t * t,
  'ease-out': (t) => 1 - (1 - t) ** 4,
  'ease-in-out': (t) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2),
  // Slight overshoot and return.
  spring: (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2,
};

const running = new WeakMap();

/** decodeURIComponent that returns the text unchanged for a malformed sequence ('#100%') instead of throwing. */
export function decodeHash(text) {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}

/** Nearest scrollable ancestor or the document scroller. */
export function scrollParent(el) {
  const root = document.scrollingElement || document.documentElement;
  for (let node = el?.parentElement; node && node !== document.body && node !== root; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if ((overflowY === 'auto' || overflowY === 'scroll') && node.scrollHeight > node.clientHeight) return node;
  }
  return root;
}

/**
 * Smoothly scrolls to an element (or a px position).
 * Options: offset, duration (ms or 'auto'), easing (name or function), container.
 * Resolves true when done, false when interrupted by the user.
 */
export function scrollTo(target, options = {}) {
  const { offset = 0, duration = 'auto', easing = 'ease-in-out', signal } = options;
  if (signal?.aborted) return Promise.resolve(false);
  const root = document.scrollingElement || document.documentElement;
  const { element: el, fragment } = resolveTarget(target);
  if (typeof target !== 'number' && !el && !isTop(fragment)) return Promise.resolve(false);

  const container = resolveTarget(options.container).element || (el ? scrollParent(el) : root);
  const isRoot = container === root;
  const start = container.scrollTop;
  let end;
  if (el) {
    const base = isRoot ? 0 : container.getBoundingClientRect().top + container.clientTop;
    end = start + el.getBoundingClientRect().top - base - offset;
  } else {
    end = typeof target === 'number' ? target - offset : 0;
  }
  const viewport = isRoot ? window.innerHeight : container.clientHeight;
  end = clamp(Math.round(end), 0, Math.max(0, container.scrollHeight - viewport));

  running.get(container)?.(false);

  const distance = end - start;
  const time = duration === 'auto' || duration === null ? clamp(Math.abs(distance) * 0.45, 280, 1100) : Number(duration) || 0;
  const ease = typeof easing === 'function' ? easing : EASINGS[easing] || EASINGS['ease-in-out'];

  if (!distance || !time || prefersReducedMotion()) {
    container.scrollTo({ top: end, behavior: 'instant' });
    return Promise.resolve(true);
  }

  return new Promise((resolve) => {
    let frame = 0;
    const startTime = performance.now();
    // Our animation must not fight CSS scroll-behavior: smooth.
    const hadStyle = container.hasAttribute('style');
    const behavior = container.style.getPropertyValue('scroll-behavior');
    const priority = container.style.getPropertyPriority('scroll-behavior');
    container.style.setProperty('scroll-behavior', 'auto', 'important');
    const abortEvents = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    const finish = (done) => {
      if (running.get(container) !== finish) return;
      cancelAnimationFrame(frame);
      abortEvents.forEach((type) => window.removeEventListener(type, abort, true));
      signal?.removeEventListener('abort', stop);
      if (container.style.scrollBehavior === 'auto' && container.style.getPropertyPriority('scroll-behavior') === 'important') {
        container.style.setProperty('scroll-behavior', behavior, priority);
        if (!hadStyle && !container.style.length) container.removeAttribute('style');
      }
      running.delete(container);
      resolve(done);
    };
    const stop = () => finish(false);
    const abort = (event) => {
      if (event.type === 'keydown' && !/^(Arrow|Page|Home|End| |Escape)/.test(event.key)) return;
      finish(false);
    };
    const step = (now) => {
      if (running.get(container) !== finish) return;
      const t = clamp((now - startTime) / time, 0, 1);
      const progress = ease(t);
      if (running.get(container) !== finish) return;
      container.scrollTop = start + distance * progress;
      if (t < 1) frame = requestAnimationFrame(step);
      else {
        container.scrollTop = end;
        finish(true);
      }
    };
    abortEvents.forEach((type) => window.addEventListener(type, abort, { capture: true, passive: true }));
    running.set(container, finish);
    signal?.addEventListener('abort', stop, { once: true });
    frame = requestAnimationFrame(step);
  });
}

/** Moves focus to the scroll target (keyboard and screen readers). */
export function focusTarget(target) {
  if (!target || target === document.body || target === document.documentElement) return;
  if (!target.matches('a[href], button, input, select, textarea, [tabindex]')) {
    target.setAttribute('tabindex', '-1');
    target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
  }
  target.focus({ preventScroll: true });
}

/**
 * Scroll: smooth scrolling for anchor links.
 */
class Scroll extends Component {
  static defaults = {
    offset: 0, // offset from the top (e.g. a sticky header's height)
    duration: 'auto', // ms or 'auto' (based on distance)
    easing: 'ease-in-out', // linear | ease-in | ease-out | ease-in-out | spring
    hash: true, // update the URL
    focus: true, // move focus to the target
  };
  static schema = {
    offset: { type: 'number' },
    duration: { type: 'number', min: 0, values: ['auto'] },
    easing: { type: 'function', values: ['linear', 'ease-in', 'ease-out', 'ease-in-out', 'spring'] },
    hash: { type: 'boolean' },
    focus: { type: 'boolean' },
  };

  static primary = 'offset';

  init() {
    this.on(this.el, 'click', (event) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
      const link = this.el.matches('a[href]') ? this.el : event.target.closest('a[href]');
      const href = link?.getAttribute('href') || '';
      const target = this.el.getAttribute('data-pl-scroll-target') || fragmentOf(href);
      if (!target) return;
      event.preventDefault();
      this.scrollTo(target);
    });
  }

  /** Scrolls to a target (selector / element); without one — to the href target. */
  async scrollTo(target = this.el.getAttribute('data-pl-scroll-target') || fragmentOf(this.el.getAttribute('href'))) {
    const { offset, duration, easing, hash, focus } = this.options;
    const { element: el, fragment } = resolveTarget(target);
    if (!el && !isTop(fragment)) return false;
    if (!this.emit('beforescroll', { target: el }, true)) return false;

    const { signal } = this;
    const done = await scrollTo(el || 0, { offset: el ? offset : 0, duration, easing });
    if (signal.aborted) return done;
    if (done && hash && fragment?.length > 1 && fragment !== location.hash) {
      const address = new URL(location.href);
      address.hash = fragment;
      history.pushState(history.state, '', address);
    }
    if (done && focus && el) focusTarget(el);
    this.emit('scrolled', { target: el, completed: done });
    return done;
  }
}

const isTop = (fragment) => fragment === '#' || fragment === '#top';

function fragmentOf(href) {
  if (!href) return '';
  if (href.startsWith('#')) return href;
  const index = href.indexOf('#');
  if (index < 0) return '';
  try {
    const address = new URL(href, document.baseURI);
    address.hash = '';
    const current = new URL(location.href);
    current.hash = '';
    return address.href === current.href ? href.slice(index) : '';
  } catch {
    return '';
  }
}

function resolveTarget(target) {
  if (target instanceof Element) return { element: target };
  if (typeof target !== 'string') return {};
  const selector = target.trim();
  if (selector.startsWith('#')) {
    const element = document.getElementById(decodeHash(selector.slice(1)));
    if (element || isTop(selector)) return { element, fragment: selector };
  }
  try {
    return { element: document.querySelector(selector) };
  } catch {
    return {};
  }
}

register('scroll', Scroll);
api.scroll.to = scrollTo;
export default Scroll;
