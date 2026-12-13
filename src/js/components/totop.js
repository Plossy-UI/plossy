import { Component, register, clamp, rafThrottle, prefersReducedMotion, t } from '../core.js';

/**
 * Totop: smooth return to the top. The .pl-totop-fixed variant gets .pl-active past `offset`;
 * --pl-totop-progress (0…1) holds the page scroll progress.
 */
class Totop extends Component {
  static defaults = {
    offset: 400, // scroll distance (px) after which the button becomes active
    target: '', // element to return to (default: top of the page / href target)
    focus: true, // move focus to the target after scrolling (accessibility)
    cls: 'pl-active',
  };
  static schema = {
    offset: { type: 'number', min: 0 },
    target: { type: 'string' },
    focus: { type: 'boolean' },
    cls: { type: 'class' },
  };
  static primary = 'offset';

  init() {
    const { el } = this;
    this.active = null;

    if (!el.hasAttribute('aria-label') && !el.textContent.trim()) {
      this.attr(el, 'aria-label', t('totop.label', {}, el));
    }
    // A non-link / non-button element must be keyboard reachable.
    if (!el.matches('a[href], button')) {
      if (!el.hasAttribute('role')) this.attr(el, 'role', 'button');
      if (!el.hasAttribute('tabindex')) this.attr(el, 'tabindex', '0');
      this.on(el, 'keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          this.scroll();
        }
      });
    }

    this.on(el, 'click', (event) => {
      event.preventDefault();
      this.scroll();
    });

    this.update = rafThrottle(() => this.refresh(), this.signal);
    this.onDestroy(this.update.cancel);
    this.on(window, 'scroll', this.update, { passive: true });
    this.on(window, 'resize', this.update, { passive: true });
    this.refresh();
  }

  /** Target (`target` option or href anchor), or null = top of the page. */
  get target() {
    const { target } = this.options;
    const hash = this.el.getAttribute('href');
    const selector = target || (hash && hash.length > 1 && hash.startsWith('#') ? hash : '');
    if (!selector) return null;
    try {
      return document.querySelector(selector);
    } catch {
      return null;
    }
  }

  /** Updates visibility (.pl-active) and scroll progress. */
  refresh() {
    const root = document.scrollingElement || document.documentElement;
    const top = window.scrollY;
    const max = Math.max(root.scrollHeight - window.innerHeight, 0);
    const progress = max ? clamp(top / max, 0, 1) : 0;
    this.style(this.el, '--pl-totop-progress', progress.toFixed(4));

    const active = top > this.options.offset;
    if (active !== this.active) {
      this.active = active;
      this.toggleClass(this.el, this.options.cls, active);
      this.emit(active ? 'show' : 'hide');
    }
  }

  /** `pl:beforescroll` can be cancelled. */
  scroll() {
    if (!this.emit('beforescroll', {}, true)) return;
    const target = this.target;
    const behavior = prefersReducedMotion() ? 'auto' : 'smooth';

    if (target) target.scrollIntoView({ behavior, block: 'start' });
    else window.scrollTo({ top: 0, left: 0, behavior });

    if (this.options.focus) {
      // Focus goes back to the start of the document so Tab starts from the top.
      const node = target || document.body;
      const had = node.hasAttribute('tabindex');
      if (!had) node.setAttribute('tabindex', '-1');
      // <body> shouldn't show a focus ring around the whole page.
      const quiet = node === document.body;
      if (quiet) node.style.outline = 'none';
      node.focus({ preventScroll: true });
      node.addEventListener(
        'blur',
        () => {
          if (!had) node.removeAttribute('tabindex');
          if (quiet) node.style.outline = '';
        },
        { once: true },
      );
    }
    this.emit('scroll', { target });
  }
}

register('totop', Totop);
export default Totop;
