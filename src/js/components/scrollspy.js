import { Component, register, $$, queryTargets, rafThrottle } from '../core.js';
import { scrollTo, scrollParent, focusTarget, decodeHash } from './scroll.js';

const fire = (target, type, detail) =>
  target.dispatchEvent(new CustomEvent(`pl:${type}`, { bubbles: true, detail }));

const classList = (value) => String(value || '').split(/[\s,]+/).filter(Boolean);

/**
 * Scrollspy: animates elements when they enter the viewport.
 */
class Scrollspy extends Component {
  static defaults = {
    cls: 'pl-animation-fade', // class(es) added on entering the viewport
    target: null, // observed elements; default: the element itself
    hidden: true, // hide (.pl-invisible) until it enters
    offsetTop: 0, // grows (+) or shrinks (−) the viewport vertically, px
    offsetLeft: 0, // same, horizontally
    repeat: false,
    delay: 0, // delay between consecutive elements, ms
  };
  static schema = {
    offsetTop: { type: 'number' },
    offsetLeft: { type: 'number' },
    delay: { type: 'number', min: 0, max: 600000 },
    cls: { type: 'string' },
    target: { type: 'string', nullable: true },
    hidden: { type: 'boolean' },
    repeat: { type: 'boolean' },
  };

  static primary = 'cls';

  init() {
    const { options } = this;
    this.state = new WeakMap();
    this.timers = new Set();
    this.waiting = new Set();
    this.lastTime = 0;

    if (typeof IntersectionObserver !== 'function') return;

    this.observer = new IntersectionObserver(
      (entries) => {
        // Document order, so delays cascade.
        entries
          .slice()
          .sort((a, b) => (a.target.compareDocumentPosition(b.target) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
          .forEach((entry) => (entry.isIntersecting ? this.enter(entry.target) : this.leave(entry.target)));
      },
      { rootMargin: `${Number(options.offsetTop) || 0}px ${Number(options.offsetLeft) || 0}px` },
    );

    this.observe();

    // Elements added later (e.g. a lazy-loaded list).
    if (options.target) {
      const mutations = new MutationObserver(() => {
        for (const target of this.waiting) {
          if (target.isConnected) continue;
          this.waiting.delete(target);
          this.state.delete(target);
          this.observer.unobserve(target);
        }
        this.observe();
      });
      mutations.observe(this.el, { childList: true, subtree: true });
      this.onDestroy(() => mutations.disconnect());
    }

    this.onDestroy(() => {
      this.observer.disconnect();
      this.timers.forEach(clearTimeout);
      this.waiting.clear();
    });
  }

  conceal(target) {
    if (!this.options.hidden) return;
    this.addClass(target, 'pl-invisible');
    this.waiting.add(target);
  }

  get targets() {
    const selector = String(this.options.target || '').trim();
    if (!selector) return [this.el];
    // Selector is scoped to the element ('> .x' is relative to it).
    if (selector.startsWith('>')) return queryTargets(this.el, selector);
    try {
      return [...this.el.querySelectorAll(selector)];
    } catch {
      return [];
    }
  }

  classesFor(target) {
    return classList(target.getAttribute('data-pl-scrollspy-class') || this.options.cls);
  }

  observe() {
    for (const target of this.targets) {
      if (this.state.has(target)) continue;
      this.state.set(target, { inview: false, timer: 0 });
      this.conceal(target);
      this.observer.observe(target);
    }
  }

  enter(target) {
    const state = this.state.get(target);
    if (!state || state.inview) return;
    state.inview = true;

    const { delay, repeat } = this.options;
    const now = performance.now();
    const at = delay ? Math.max(now, this.lastTime + delay) : now;
    this.lastTime = at;

    const run = () => {
      this.timers.delete(state.timer);
      state.timer = 0;
      this.toggleClass(target, 'pl-invisible', false);
      this.waiting.delete(target);
      target.classList.add(...this.classesFor(target));
      fire(target, 'inview', { component: this, target });
    };

    if (at - now < 1) run();
    else {
      state.timer = setTimeout(run, at - now);
      this.timers.add(state.timer);
    }
    if (!repeat) this.observer.unobserve(target);
  }

  leave(target) {
    const state = this.state.get(target);
    if (!state || !state.inview || !this.options.repeat) return;
    state.inview = false;
    if (state.timer) {
      clearTimeout(state.timer);
      this.timers.delete(state.timer);
      state.timer = 0;
    }
    target.classList.remove(...this.classesFor(target));
    this.conceal(target);
    fire(target, 'outview', { component: this, target });
  }
}

const navigationByScroller = new WeakMap();

/**
 * Scrollspy-nav: highlights the link of the section in view.
 */
class ScrollspyNav extends Component {
  static defaults = {
    cls: 'pl-active',
    closest: 'li', // link ancestor that gets the class (false → the link)
    scroll: false, // smooth scrolling on click
    offset: 0, // offset from the top, px
    overflow: true, // first item active even before the first section
    duration: 'auto',
  };
  static schema = {
    cls: { type: 'string' },
    closest: { type: ['selector', 'boolean'] },
    scroll: { type: 'boolean' },
    offset: { type: 'number' },
    overflow: { type: 'boolean' },
    duration: { type: 'number', min: 0, values: ['auto'] },
  };

  init() {
    const { signal } = this;
    this.active = null;
    this.scrollOperation = null;
    this.update = rafThrottle(() => this.refresh(), signal);
    this.onDestroy(() => {
      this.update.cancel();
      this.scrollOperation?.abort();
      this.scrollOperation = null;
    });

    this.on(document, 'scroll', this.update, { capture: true, passive: true });
    this.on(window, 'resize', this.update, { passive: true });
    this.on(window, 'load', this.update);

    this.on(this.el, 'click', async (event) => {
      if (!this.options.scroll || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
      const link = event.target.closest('a[href*="#"]');
      if (!link || !this.el.contains(link)) return;
      const target = this.targetOf(link);
      if (!target) return;
      event.preventDefault();
      const container = scrollParent(target);
      const previous = this.scrollOperation;
      const previousInContainer = navigationByScroller.get(container);
      const operation = this.scrollOperation = new AbortController();
      navigationByScroller.set(container, operation);
      previous?.abort();
      if (previousInContainer !== previous) previousInContainer?.abort();

      const hash = link.hash;
      const attached = () => link.isConnected && this.el.contains(link) && link.hash === hash && this.targetOf(link) === target;
      const current = () => !signal.aborted && !operation.signal.aborted && this.scrollOperation === operation;
      let done = false;
      try {
        this.setActive(link);
        if (!current() || !attached() || scrollParent(target) !== container) return;
        done = await scrollTo(target, { container, offset: this.options.offset, duration: this.options.duration, signal: operation.signal });
      } finally {
        if (navigationByScroller.get(container) === operation) navigationByScroller.delete(container);
        if (this.scrollOperation === operation) {
          this.scrollOperation = null;
          if (!signal.aborted) {
            if (done && !operation.signal.aborted && attached()) {
              if (hash !== location.hash) history.replaceState(history.state, '', hash);
              focusTarget(target);
            } else this.refresh();
          }
        }
      }
    });

    this.refresh();
  }

  get links() {
    return $$('a[href*="#"]', this.el).filter((link) => this.targetOf(link));
  }

  targetOf(link) {
    const href = link.getAttribute('href') || '';
    const hash = href.slice(href.indexOf('#') + 1);
    if (!hash) return null;
    // A link to another page isn't a section here.
    if (!href.startsWith('#') && (link.origin !== location.origin || link.pathname !== location.pathname || link.search !== location.search)) return null;
    return document.getElementById(decodeHash(hash));
  }

  refresh() {
    if (this.signal.aborted || this.scrollOperation) return;
    const links = this.links;
    if (!links.length) return;
    const { offset, overflow } = this.options;
    const root = document.scrollingElement || document.documentElement;

    let current = null;
    let scroller = root;
    for (const link of links) {
      const target = this.targetOf(link);
      if (!target.getClientRects().length) continue;
      scroller = scrollParent(target);
      const base = scroller === root ? 0 : scroller.getBoundingClientRect().top + scroller.clientTop;
      if (target.getBoundingClientRect().top - base <= offset + 2) current = link;
      else break;
    }

    // End of scroll — the last section may never reach the top edge.
    const viewport = scroller === root ? window.innerHeight : scroller.clientHeight;
    const scrollable = scroller.scrollHeight - viewport;
    if (scrollable > 0 && scroller.scrollTop >= scrollable - 2) current = links[links.length - 1];
    if (!current && overflow) current = links[0];

    this.setActive(current);
  }

  holder(link) {
    const { closest } = this.options;
    return (closest && link.closest(String(closest))) || link;
  }

  setActive(link) {
    if (link === this.active) return;
    const mark = (node, on) => classList(this.options.cls).forEach((name) => this.toggleClass(this.holder(node), name, on));
    if (this.active) {
      mark(this.active, false);
      this.attr(this.active, 'aria-current', null);
    }
    // Also remove classes written in the HTML.
    for (const other of $$('a[href*="#"]', this.el)) {
      if (other !== link) mark(other, false);
    }
    this.active = link;
    if (!link) return;
    mark(link, true);
    this.attr(link, 'aria-current', 'location');
    this.emit('active', { link, target: this.targetOf(link) });
  }
}

register('scrollspy', Scrollspy);
register('scrollspy-nav', ScrollspyNav);
export { Scrollspy, ScrollspyNav };
export default Scrollspy;
