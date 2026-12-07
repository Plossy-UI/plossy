import { Component, register, animationsDone, showLayer, hideLayer, autoPlace, isRtl } from '../core.js';
import { dismissable } from '../dismiss.js';

/**
 * Tooltip: short hint on hover or focus; on touch after a tap (element without an action)
 * or a long press (button, link). Uses the native title when there is no value.
 */

// One shared bubble for the whole page.
const TIP_ID = 'pl-tooltip';
const GROUP_WINDOW = 400; // ms — within this time the next tooltip shows without delay
const PRESS = 500; // ms — a long press on a button or link shows the hint
const LINGER = 1500; // ms — how long a long-press hint stays after release
// Elements where a tap performs an action — there only a long press shows the hint.
const INTERACTIVE = 'a[href], button, input, select, textarea, summary, label, [role="button"], [role="link"], [contenteditable=""], [contenteditable="true"]';
let tip = null;
let current = null;
let token = 0;
let lastHidden = -Infinity;
let globalsBound = false;

function getTip(host) {
  if (!tip) {
    tip = document.createElement('div');
    tip.id = TIP_ID;
    tip.setAttribute('role', 'tooltip');
    tip.className = 'pl-tooltip';
    tip.addEventListener('pointerenter', (event) => {
      if (current && event.pointerType !== 'touch') current.hovering = true;
    });
    tip.addEventListener('pointerleave', (event) => current?.leave(event));
  }
  // Inside a modal the bubble must be its descendant (the rest of the document is inert).
  if (tip.parentElement !== host) host.appendChild(tip);
  return tip;
}

function bindGlobals() {
  if (globalsBound) return;
  globalsBound = true;
  document.addEventListener(
    'pointerdown',
    (event) => {
      if (current && !current.el.contains(event.target) && !tip?.contains(event.target)) current.hide();
    },
    { capture: true, passive: true },
  );
}

class Tooltip extends Component {
  static scriptOnly = ['html'];

  static defaults = {
    title: '',
    pos: 'top',
    offset: 10,
    delay: 120, // show delay (ms)
    cls: '', // extra bubble classes, e.g. pl-tooltip-light
    html: false, // insert the title as HTML (JavaScript only)
  };
  static schema = {
    offset: { type: 'number', min: -1000, max: 1000 },
    delay: { type: 'number', min: 0, max: 600000 },
    title: { type: 'string' },
    pos: { type: 'placement' },
    cls: { type: 'string' },
    html: { type: 'boolean' },
  };
  static primary = 'title';

  init() {
    const { el, options } = this;
    this.timer = 0;
    this.pressTimer = 0;
    this.lingerTimer = 0;
    this.visible = false;
    this.pressed = false;
    this.hovering = false;
    this.focused = false;
    this.stopPlace = null;

    // Native title → option (otherwise two bubbles would show).
    const native = el.getAttribute('title');
    if (native != null) {
      if (!options.title) options.title = native;
      this.attr(el, 'title', null);
    }

    // An element without text (e.g. an icon) gets its accessible name from the hint.
    this.labelled = false;
    if (
      options.title &&
      !options.html &&
      !el.hasAttribute('aria-label') &&
      !el.hasAttribute('aria-labelledby') &&
      !el.textContent.trim() &&
      !el.matches('input, select, textarea')
    ) {
      // aria-label needs a role: an element without one (e.g. an icon <span>) becomes an image.
      if (!el.hasAttribute('role') && !el.matches('a[href], button, summary, img, svg')) {
        this.attr(el, 'role', 'img');
      }
      this.attr(el, 'aria-label', String(options.title));
      this.labelled = true;
    }

    this.on(el, 'pointerenter', (event) => {
      if (event.pointerType === 'touch') return;
      this.hovering = true;
      this.schedule();
    });
    this.on(el, 'pointerleave', (event) => this.leave(event));
    this.on(el, 'pointerdown', (event) => {
      if (event.pointerType === 'touch') this.touchStart();
      else this.hide();
    });
    this.on(el, 'pointerup', (event) => {
      if (event.pointerType === 'touch') this.touchEnd();
    });
    this.on(el, 'pointercancel', () => clearTimeout(this.pressTimer));
    // The long press showed the hint — releasing doesn't trigger the action or open a menu.
    this.on(el, 'contextmenu', (event) => {
      if (this.pressed) event.preventDefault();
    });
    this.on(
      el,
      'click',
      (event) => {
        if (!this.pressed) return;
        this.pressed = false;
        event.preventDefault();
        event.stopImmediatePropagation();
      },
      { capture: true },
    );
    this.on(el, 'focusin', () => {
      if (!el.matches(':focus-visible') && !el.querySelector(':focus-visible')) return;
      this.focused = true;
      this.show();
    });
    this.on(el, 'focusout', (event) => {
      if (el.contains(event.relatedTarget)) return;
      this.focused = false;
      if (!this.hovering) this.hide();
    });

    bindGlobals();
    this.onDestroy(() => {
      clearTimeout(this.pressTimer);
      this.hide(true);
    });
  }

  leave(event) {
    if (event.pointerType === 'touch' || this.el.contains(event.relatedTarget) ||
      (this.visible && current === this && tip?.contains(event.relatedTarget))) return;
    this.hovering = false;
    if (!this.focused) this.hide();
  }

  touchStart() {
    clearTimeout(this.pressTimer);
    clearTimeout(this.lingerTimer);
    this.pressed = false;
    this.wasVisible = this.visible;
    if (!this.el.closest(INTERACTIVE)) return;
    this.hide();
    this.pressTimer = setTimeout(() => {
      this.pressed = true;
      this.show();
    }, PRESS);
  }

  touchEnd() {
    clearTimeout(this.pressTimer);
    if (this.pressed) {
      this.lingerTimer = setTimeout(() => this.hide(), LINGER);
    } else if (!this.el.closest(INTERACTIVE)) {
      if (this.wasVisible) this.hide();
      else this.show();
    }
  }

  schedule() {
    clearTimeout(this.timer);
    const grouped = current || performance.now() - lastHidden < GROUP_WINDOW;
    const delay = grouped ? 0 : this.options.delay;
    if (!delay) return this.show(Boolean(grouped));
    this.timer = setTimeout(() => this.show(), delay);
  }

  /** Changes the text (also while visible). */
  setTitle(title) {
    this.options.title = title;
    if (this.labelled) this.attr(this.el, 'aria-label', String(title));
    if (this.visible) this.render();
  }

  render() {
    const { el, options } = this;
    const host = el.closest('dialog') || document.body;
    const node = getTip(host);
    if (options.html) node.innerHTML = String(options.title);
    else node.textContent = String(options.title);
    return node;
  }

  show(instant = false) {
    clearTimeout(this.timer);
    const { el, options } = this;
    if (this.visible || !options.title || !el.isConnected || el.matches(':disabled, .pl-disabled')) return;
    if (!this.emit('beforeshow', {}, true) || !el.isConnected) return;

    if (current && current !== this) current.hide(true);
    current = this;
    this.visible = true;
    // Esc hides the hint first and leaves focus alone.
    this.undismiss = dismissable(el, () => this.hide(), { first: 1 });
    ++token;

    const node = this.render();
    node.className = `pl-tooltip ${options.cls || ''} ${instant ? 'pl-tooltip-instant' : ''}`.trim();
    node.classList.add('pl-open');
    node.dir = isRtl(el) ? 'rtl' : 'ltr';
    node.style.setProperty('--_pl-tooltip-bridge', `${Math.max(0, options.offset) + 2}px`);
    showLayer(node);
    this.stopPlace = autoPlace(node, el, { placement: options.pos, offset: options.offset });
    if (!this.labelled) this.toggleToken(el, 'aria-describedby', TIP_ID, true);
    this.emit('show');
  }

  /** `immediate` skips the animation (switching to another tooltip). */
  async hide(immediate = false) {
    clearTimeout(this.timer);
    clearTimeout(this.lingerTimer);
    this.pressed = false;
    if (!this.visible) return;
    this.visible = false;
    this.hovering = false;
    this.undismiss?.();
    this.stopPlace?.();
    this.stopPlace = null;
    const { el } = this;
    if (!this.labelled) this.toggleToken(el, 'aria-describedby', TIP_ID, false);
    if (current === this) current = null;
    lastHidden = performance.now();
    const mine = ++token;
    const { signal } = this;
    this.emit('hide');
    if (mine !== token) return;

    if (immediate || !tip) {
      tip?.classList.remove('pl-open', 'pl-leave');
      if (tip) hideLayer(tip);
      return;
    }
    tip.classList.add('pl-leave');
    tip.classList.remove('pl-open');
    await animationsDone(tip);
    if (mine !== token) return;
    tip.classList.remove('pl-leave');
    hideLayer(tip);
    if (!signal.aborted) this.emit('hidden');
  }
}

register('tooltip', Tooltip);
export default Tooltip;
