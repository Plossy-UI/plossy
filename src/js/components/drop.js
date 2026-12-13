import { Component, register, $$, uid, queryTargets, animationsDone, showLayer, hideLayer, autoPlace, isRtl } from '../core.js';
import { dismissable } from '../dismiss.js';

/**
 * Drop: floating card / menu attached to a toggle (by default the previous element).
 */

// Open drops in opening order (last = topmost).
const open = [];
let globalsBound = false;

const ALIGN = { left: 'start', top: 'start', right: 'end', bottom: 'end', start: 'start', end: 'end' };

function normalizePlacement(pos) {
  const [side, align] = String(pos).trim().split('-');
  if (!['top', 'bottom', 'left', 'right'].includes(side)) return 'bottom-start';
  return ALIGN[align] ? `${side}-${ALIGN[align]}` : side;
}

function bindGlobals() {
  if (globalsBound) return;
  globalsBound = true;

  // A click outside the drop and its toggle closes it.
  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Node)) return;
    [...open].forEach((drop) => {
      if (drop.el.contains(target) || drop.toggleEl?.contains(target)) return;
      drop.hide();
    });
  });
}

class Drop extends Component {
  static defaults = {
    toggle: null, // default: previous element
    mode: null, // click | hover (default click; hover for submenus)
    pos: null, // default bottom-start; right-start for submenus
    offset: null, // px from the toggle (default 8; 4 for submenus)
    delayShow: 0, // hover mode (ms)
    delayHide: 220, // hover mode (ms)
    closeOnClick: 'auto', // auto | true | false
    matchWidth: false, // at least as wide as the toggle
    flip: true,
    shift: true,
  };
  static schema = {
    mode: { values: ['click', 'hover'], nullable: true },
    delayShow: { type: 'number', min: 0, max: 600000 },
    delayHide: { type: 'number', min: 0, max: 600000 },
    closeOnClick: { values: ['auto', true, false] },
    toggle: { type: ['string', 'element'], nullable: true },
    pos: { type: 'string', nullable: true },
    offset: { type: 'number', nullable: true },
    matchWidth: { type: 'boolean' },
    flip: { type: 'boolean' },
    shift: { type: 'boolean' },
  };

  init() {
    const { el, options } = this;
    this.isOpen = false;
    this.opening = false;
    this.token = 0;
    this.timer = 0;
    this.hovering = false;
    this.stopPlace = null;
    this.parentDrop = el.parentElement?.closest('.pl-drop, [data-pl-drop]') || null;
    this.nested = Boolean(this.parentDrop);
    this.mode = options.mode === 'hover' || (options.mode == null && this.nested) ? 'hover' : 'click';
    this.placement = normalizePlacement(options.pos || (this.nested ? (isRtl(el) ? 'left-start' : 'right-start') : 'bottom-start'));
    this.offset = options.offset ?? (this.nested ? 4 : 8);

    const toggle = options.toggle ? queryTargets(el, options.toggle)[0] : el.previousElementSibling;
    this.toggleEl = toggle || null;

    if (!el.id) this.attr(el, 'id', uid('pl-drop'));
    el.classList.remove('pl-open');
    this.setupMenu();

    if (toggle) {
      const hasMenu = Boolean(this.menu);
      this.attr(toggle, 'aria-haspopup', hasMenu ? 'menu' : 'true');
      this.attr(toggle, 'aria-controls', el.id);
      this.attr(toggle, 'aria-expanded', 'false');
      if (!toggle.matches('button, a[href], input, select, textarea, [tabindex]')) {
        this.attr(toggle, 'role', 'button');
        this.attr(toggle, 'tabindex', '0');
      }

      this.on(toggle, 'click', (event) => this.onToggleClick(event));
      this.on(toggle, 'keydown', (event) => this.onToggleKeydown(event));

      if (this.mode === 'hover') {
        this.on(toggle, 'pointerenter', (event) => {
          if (event.pointerType === 'touch') return;
          this.hovering = true;
          this.schedule(true);
        });
        this.on(toggle, 'pointerleave', (event) => {
          if (event.pointerType === 'touch') return;
          this.hovering = false;
          this.schedule(false);
        });
        this.on(toggle, 'focusin', () => {
          if (!this.suppressFocus && toggle.matches(':focus-visible')) this.schedule(true, 0);
        });
      }
    }

    if (this.mode === 'hover') {
      this.on(el, 'pointerenter', (event) => {
        if (event.pointerType !== 'touch') clearTimeout(this.timer);
      });
      this.on(el, 'pointerleave', (event) => {
        if (event.pointerType !== 'touch') this.schedule(false);
      });
    }

    this.on(el, 'click', (event) => this.onClick(event));
    this.on(el, 'keydown', (event) => this.onKeydown(event));

    // Focus leaving the drop and its toggle (e.g. Tab) closes it.
    const { signal } = this;
    let focusTimer;
    const onFocusOut = () => {
      clearTimeout(focusTimer);
      const { token } = this;
      focusTimer = setTimeout(() => {
        const active = document.activeElement;
        if (signal.aborted || token !== this.token || !this.isOpen || !active || active === document.body) return;
        if (el.contains(active) || this.toggleEl?.contains(active)) return;
        this.hide();
      });
    };
    this.on(el, 'focusout', onFocusOut);
    this.on(toggle, 'focusout', onFocusOut);
    this.onDestroy(() => clearTimeout(focusTimer));

    bindGlobals();
    this.onDestroy(() => this.teardown());
  }

  /** ARIA roles for a menu list (unless the author set their own). */
  setupMenu() {
    this.menu = $$('.pl-dropdown-nav', this.el).find((nav) => this.owns(nav)) || null;
    $$('.pl-dropdown-nav', this.el)
      .filter((nav) => this.owns(nav))
      .forEach((nav) => {
        if (!nav.hasAttribute('role')) this.attr(nav, 'role', 'menu');
        [...nav.children].forEach((li) => {
          if (li.hasAttribute('role')) return;
          this.attr(li, 'role', li.classList.contains('pl-nav-divider') ? 'separator' : 'none');
          const item = li.querySelector(':scope > a, :scope > button');
          if (item && !item.hasAttribute('role')) this.attr(item, 'role', 'menuitem');
        });
      });
  }

  /** Belongs to this drop, not a nested one. */
  owns(node) {
    return node.closest('.pl-drop, [data-pl-drop]') === this.el;
  }

  get items() {
    return $$('.pl-dropdown-nav > li > a, .pl-dropdown-nav > li > button', this.el).filter(
      (item) =>
        this.owns(item) &&
        !item.disabled &&
        !item.parentElement.classList.contains('pl-disabled') &&
        item.getClientRects().length,
    );
  }

  schedule(show, delay) {
    clearTimeout(this.timer);
    delay ??= show ? this.options.delayShow : this.options.delayHide;
    if (!delay) return show ? this.show() : this.hide();
    this.timer = setTimeout(() => (show ? this.show() : this.hide()), delay);
  }

  onToggleClick(event) {
    if (this.toggleEl.matches('a')) event.preventDefault();
    clearTimeout(this.timer);
    if (this.mode === 'hover') {
      // Mouse over the toggle: a click only confirms opening; touch / keyboard toggle.
      if (this.isOpen && !this.hovering) this.hide();
      else this.show();
      return;
    }
    this.toggle();
  }

  onToggleKeydown(event) {
    const side = this.placement.split('-')[0];
    const openKey = side === 'right' ? 'ArrowRight' : side === 'left' ? 'ArrowLeft' : side === 'top' ? 'ArrowUp' : 'ArrowDown';
    if (event.key === openKey || (event.key === 'ArrowDown' && !this.nested)) {
      if (!this.menu && this.isOpen) return;
      event.preventDefault();
      event.stopPropagation();
      this.show();
      this.focusItem(0);
    } else if ((event.key === 'Enter' || event.key === ' ') && this.toggleEl.getAttribute('role') === 'button') {
      event.preventDefault();
      this.toggle();
    }
  }

  onClick(event) {
    const mode = this.options.closeOnClick;
    if (mode === false || mode === 'false') return;
    const item = event.target.closest('a, button');
    if (!item || !this.el.contains(item)) return;
    // A submenu toggle doesn't close the menu.
    if (item.hasAttribute('aria-haspopup') && item.getAttribute('aria-controls')) return;
    const inNav = Boolean(item.closest('.pl-dropdown-nav'));
    if (item.getAttribute('href') === '#') event.preventDefault();
    if (inNav || mode === true || mode === 'true' || item.hasAttribute('data-pl-drop-close')) {
      const refocus = this.el.contains(document.activeElement) && !this.nested;
      this.hide(refocus);
    }
  }

  onKeydown(event) {
    if (!this.owns(event.target) && event.target !== this.el) return;
    const items = this.items;
    const index = items.indexOf(event.target.closest('a, button'));
    const side = this.placement.split('-')[0];

    // In a submenu the "back" arrow returns to the parent item.
    if (this.nested && ((side === 'right' && event.key === 'ArrowLeft') || (side === 'left' && event.key === 'ArrowRight'))) {
      event.preventDefault();
      event.stopPropagation();
      this.hide(true);
      return;
    }
    if (!items.length) return;
    const move = {
      ArrowDown: index + 1,
      ArrowUp: index < 0 ? items.length - 1 : index - 1,
      Home: 0,
      End: items.length - 1,
    }[event.key];
    if (move === undefined) return;
    event.preventDefault();
    event.stopPropagation();
    items[(move + items.length) % items.length].focus();
  }

  focusItem(index) {
    const items = this.items;
    if (!items.length) return;
    items[index < 0 ? items.length + index : index]?.focus();
  }

  toggle() {
    return this.isOpen ? this.hide() : this.show();
  }

  show() {
    clearTimeout(this.timer);
    const { el, toggleEl, signal } = this;
    if (this.isOpen || this.opening || signal.aborted || !el.isConnected) return;
    // Both beforeshow and a sibling's hide handlers can call show() again.
    this.opening = true;
    try {
      if (!this.emit('beforeshow', {}, true) || !el.isConnected) return;
      for (const other of [...open]) {
        if (other === this || other.el.contains(el)) continue;
        other.hide();
        if (signal.aborted || !el.isConnected) return;
      }
    } finally {
      if (!signal.aborted) this.opening = false;
    }

    const token = ++this.token;
    this.isOpen = true;
    open.push(this);
    // Esc: focus returns to the toggle only if it was inside the drop.
    this.undismiss = dismissable(el, () => this.hide(), { anchor: toggleEl });

    el.classList.remove('pl-leave');
    el.classList.add('pl-open');
    this.addClass(toggleEl, 'pl-open');
    this.attr(toggleEl, 'aria-expanded', 'true');
    showLayer(el);
    this.stopPlace?.();
    this.stopPlace = autoPlace(el, toggleEl || el.parentElement || document.body, {
      placement: this.placement,
      offset: this.offset,
      flip: this.options.flip,
      shift: this.options.shift,
      matchWidth: this.options.matchWidth,
    });

    this.emit('show');
    animationsDone(el).then(() => {
      if (!signal.aborted && token === this.token && this.isOpen) this.emit('shown');
    });
  }

  /** `refocus` moves focus back to the toggle. */
  async hide(refocus = false) {
    clearTimeout(this.timer);
    if (!this.isOpen) return;
    if (!this.emit('beforehide', {}, true)) return;

    // Nested drops first.
    [...open].forEach((other) => {
      if (other !== this && this.el.contains(other.el)) other.hide();
    });

    const { el, toggleEl } = this;
    const token = ++this.token;
    const { signal } = this;
    const hadFocus = el.contains(document.activeElement);
    this.isOpen = false;
    this.undismiss?.();
    const index = open.indexOf(this);
    if (index > -1) open.splice(index, 1);

    this.toggleClass(toggleEl, 'pl-open', false);
    this.attr(toggleEl, 'aria-expanded', 'false');
    if (toggleEl && (refocus === true || hadFocus)) {
      this.suppressFocus = true;
      toggleEl.focus({ preventScroll: true });
      this.suppressFocus = false;
    }

    el.classList.add('pl-leave');
    el.classList.remove('pl-open');
    this.emit('hide');
    await animationsDone(el);
    // After destroy() (also before re-init) a late close does nothing.
    if (signal.aborted || token !== this.token) return;
    this.teardown();
    this.emit('hidden');
  }

  teardown() {
    clearTimeout(this.timer);
    this.stopPlace?.();
    this.stopPlace = null;
    this.el.classList.remove('pl-leave', 'pl-open');
    hideLayer(this.el);
    // No hidden attribute needed — visibility is driven by .pl-open.
    this.el.hidden = false;
    this.undismiss?.();
    const index = open.indexOf(this);
    if (index > -1) open.splice(index, 1);
    this.isOpen = false;
  }
}

register('drop', Drop);
export default Drop;
