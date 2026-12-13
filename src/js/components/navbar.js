import { Component, register, $$, uid, rafThrottle } from '../core.js';
import { transitionHeight } from '../height-transition.js';

/**
 * Navbar: reacts to scrolling. Past `offset` it gets `pl-navbar-scrolled`;
 * with `hide` it hides while scrolling down and shows while scrolling up.
 */
class Navbar extends Component {
  static defaults = {
    offset: 16, // scroll distance (px) after which the bar gets `cls`
    cls: 'pl-navbar-scrolled',
    hide: false, // hide while scrolling down
    hideOffset: 240, // scroll distance (px) after which hiding is allowed
    tolerance: 6, // minimum movement (px) that changes state
    container: null, // scroll container selector (default: window)
  };
  static schema = {
    offset: { type: 'number', min: 0 },
    hideOffset: { type: 'number', min: 0 },
    tolerance: { type: 'number', min: 0, max: 1000 },
    cls: { type: 'class' },
    hide: { type: 'boolean' },
    container: { type: 'selector', nullable: true },
  };

  init() {
    const { container } = this.options;
    this.scroller = (container && (this.el.closest(container) || document.querySelector(container))) || null;
    this.last = this.position;
    this.scrolled = false;
    this.hidden = false;

    const update = rafThrottle(() => this.update(), this.signal);
    this.onDestroy(update.cancel);
    this.on(this.scroller || window, 'scroll', update, { passive: true });
    // Keyboard focus inside the hidden bar — show it.
    this.on(this.el, 'focusin', () => this.show());
    this.update();
  }

  get position() {
    return Math.max(0, this.scroller ? this.scroller.scrollTop : window.scrollY);
  }

  /** Something open inside (menu, hamburger) — don't hide. */
  get busy() {
    return Boolean(this.el.querySelector('[aria-expanded="true"], .pl-navbar-toggle.pl-open'));
  }

  update() {
    const { offset, cls, hide, hideOffset, tolerance } = this.options;
    const { signal } = this;
    if (signal.aborted) return;
    const y = this.position;

    const scrolled = y > offset;
    if (scrolled !== this.scrolled) {
      this.scrolled = scrolled;
      this.toggleClass(this.el, cls, scrolled);
      this.emit('scrolled', { scrolled });
      if (signal.aborted) return;
    }

    if (hide) {
      const delta = y - this.last;
      if (y <= hideOffset || delta < -tolerance) this.show();
      else if (delta > tolerance && !this.busy) this.hide();
      if (!signal.aborted && Math.abs(delta) > tolerance) this.last = y;
    } else {
      this.last = y;
    }
  }

  show() {
    if (!this.hidden) return;
    this.hidden = false;
    this.toggleClass(this.el, 'pl-navbar-hidden', false);
    this.emit('show');
  }

  hide() {
    if (this.hidden) return;
    this.hidden = true;
    this.addClass(this.el, 'pl-navbar-hidden');
    this.emit('hide');
  }
}

/**
 * Nav: collapsible submenus in a vertical nav.
 */
class Nav extends Component {
  static defaults = {
    multiple: false, // allow several open submenus
    collapsible: true, // allow closing all
    duration: 340,
  };
  static schema = {
    duration: { type: 'number', min: 0, max: 600000 },
    multiple: { type: 'boolean' },
    collapsible: { type: 'boolean' },
  };

  init() {
    this.operations = new WeakMap();
    this.proposals = new WeakSet();
    this.opening = new WeakMap();
    this.parents.forEach((item) => {
      const { link, sub } = this.parts(item);
      if (!link || !sub) return;
      // A submenu with the active item starts open.
      const open = item.classList.contains('pl-open') || Boolean(sub.querySelector('.pl-active'));
      this.toggleClass(item, 'pl-open', open);
      this.attr(sub, 'hidden', open ? null : '');
      if (!sub.id) this.attr(sub, 'id', uid('pl-nav-sub'));
      this.attr(link, 'aria-controls', sub.id);
      this.attr(link, 'aria-expanded', String(open));
      if (!link.matches('button, a[href]')) {
        this.attr(link, 'role', 'button');
        this.attr(link, 'tabindex', '0');
      }
    });

    this.on(this.el, 'click', (event) => {
      const item = this.parentOf(event.target);
      if (!item) return;
      event.preventDefault();
      this.toggle(item);
    });

    this.on(this.el, 'keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const item = this.parentOf(event.target);
      if (!item || event.target.closest('button, a[href]')) return;
      event.preventDefault();
      this.toggle(item);
    });
  }

  get parents() {
    return $$('.pl-parent', this.el).filter((item) => this._owns(item));
  }

  parts(item) {
    return {
      link: item.querySelector(':scope > a, :scope > button'),
      sub: item.querySelector(':scope > .pl-nav-sub'),
    };
  }

  /** Parent item whose link was clicked (or null). */
  parentOf(target) {
    const link = target.closest?.('a, button, [role="button"]');
    const item = link?.parentElement;
    if (!item?.classList.contains('pl-parent') || !this._owns(item)) return null;
    return this.parts(item).sub ? item : null;
  }

  resolve(item) {
    return typeof item === 'number' ? this.parents[item] : item;
  }

  toggle(item) {
    item = this.resolve(item);
    if (!item) return;
    return item.classList.contains('pl-open') ? this.hide(item) : this.show(item);
  }

  async show(item) {
    const { signal } = this;
    if (signal.aborted) return;
    item = this.resolve(item);
    if (!item || item.classList.contains('pl-open')) return;
    if (!this.accept(item, () => this.emit('beforeshow', { item }, true), signal)) return;
    const operation = {};
    this.operations.set(item, operation);
    const current = () => !signal.aborted && this.operations.get(item) === operation;
    if (!this.options.multiple) {
      const group = item.parentElement || this.el;
      this.opening.set(group, operation);
      // Close siblings on the same level.
      for (const other of this.parents) {
        if (other !== item && other.parentElement === item.parentElement && other.classList.contains('pl-open')) this.hide(other, true);
        if (!current() || this.opening.get(group) !== operation) return;
      }
    }
    const { link, sub } = this.parts(item);
    this.addClass(item, 'pl-open');
    this.attr(link, 'aria-expanded', 'true');
    this.emit('show', { item });
    if (!current()) return;
    const completed = await transitionHeight(sub, true, {
      duration: this.options.duration, signal, setHidden: (value) => this.attr(sub, 'hidden', value ? '' : null),
    });
    if (!current()) return;
    if (completed) this.emit('shown', { item });
    else this.restore(item, link, sub);
  }

  async hide(item, force = false) {
    const { signal } = this;
    if (signal.aborted) return;
    item = this.resolve(item);
    if (!item || !item.classList.contains('pl-open')) return;
    if (!force && !this.options.collapsible) return;
    if (!this.accept(item, () => this.emit('beforehide', { item }, true), signal)) return;
    const operation = {};
    this.operations.set(item, operation);
    const current = () => !signal.aborted && this.operations.get(item) === operation;
    const { link, sub } = this.parts(item);
    this.toggleClass(item, 'pl-open', false);
    this.attr(link, 'aria-expanded', 'false');
    this.emit('hide', { item });
    if (!current()) return;
    const completed = await transitionHeight(sub, false, {
      duration: this.options.duration, signal, setHidden: (value) => this.attr(sub, 'hidden', value ? '' : null),
    });
    if (!current()) return;
    if (completed) this.emit('hidden', { item });
    else this.restore(item, link, sub);
  }

  restore(item, link, sub) {
    this.toggleClass(item, 'pl-open', !sub.hidden);
    this.attr(link, 'aria-expanded', String(!sub.hidden));
  }

  // Skip recursion from a before-event until that proposal has been accepted or rejected.
  accept(item, before, signal) {
    if (this.proposals.has(item)) return false;
    this.proposals.add(item);
    const accepted = before();
    this.proposals.delete(item);
    return accepted && !signal.aborted;
  }
}

register('navbar', Navbar);
register('nav', Nav);

export { Navbar, Nav };
export default Navbar;
