import { Component, register, animationsDone, showLayer, hideLayer, autoPlace, place } from '../core.js';
import { dismissable } from '../dismiss.js';
import { accessibleAnchor, connectLayerContext } from '../layer-context.js';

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

function getTip() {
  if (!tip) {
    tip = document.createElement('div');
    tip.id = TIP_ID;
    tip.setAttribute('role', 'tooltip');
    tip.className = 'pl-tooltip';
  }
  return tip;
}

function parkTip(node, context) {
  if (!node) return;
  node.classList.remove('pl-open', 'pl-leave');
  hideLayer(node);
  context?.remove();
  // Keep the shared hidden bubble reusable without retaining a previous host.
  if (node.parentNode !== node.ownerDocument.body) node.ownerDocument.body.append(node);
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

function anchorVisible(el) {
  if (!el.isConnected || el.matches(':disabled, .pl-disabled') || getComputedStyle(el).visibility !== 'visible') return false;
  const { top, right, bottom, left, width, height } = el.getBoundingClientRect();
  const viewport = window.visualViewport;
  const x = viewport?.offsetLeft ?? 0;
  const y = viewport?.offsetTop ?? 0;
  return width > 0 && height > 0 && right > x && bottom > y &&
    left < x + (viewport?.width ?? window.innerWidth) && top < y + (viewport?.height ?? window.innerHeight);
}

function inHoverArea(anchor, bubble, side, x, y) {
  if (x >= bubble.left && x <= bubble.right && y >= bubble.top && y <= bubble.bottom) return true;

  // The facing edges form a corridor that can narrow or shift on the way to the bubble.
  const vertical = side === 'top' || side === 'bottom';
  const forward = side === 'bottom' || side === 'right';
  const start = vertical ? (forward ? anchor.bottom : anchor.top) : (forward ? anchor.right : anchor.left);
  const end = vertical ? (forward ? bubble.top : bubble.bottom) : (forward ? bubble.left : bubble.right);
  if (forward ? end <= start : end >= start) return false;
  const distance = ((vertical ? y : x) - start) * (forward ? 1 : -1);
  const near = Math.abs(end - start);
  const far = near + (vertical ? bubble.height : bubble.width);
  if (distance < 0 || distance > far) return false;
  const min = vertical ? anchor.left : anchor.top;
  const max = vertical ? anchor.right : anchor.bottom;
  const bubbleMin = vertical ? bubble.left : bubble.top;
  const bubbleMax = vertical ? bubble.right : bubble.bottom;
  // Use the outer corners. A diagonal path may enter through the bubble's side.
  const lower = min + (bubbleMin - min) * Math.min(1, distance / (bubbleMin < min ? near : far));
  const upper = max + (bubbleMax - max) * Math.min(1, distance / (bubbleMax > max ? near : far));
  const cross = vertical ? x : y;
  return cross >= lower - 1 && cross <= upper + 1;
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
  static literalContent = true;

  init() {
    const { el, options } = this;
    this.timer = 0;
    this.pressTimer = 0;
    this.lingerTimer = 0;
    this.opening = null;
    this.visible = false;
    this.manual = false;
    this.pressed = false;
    this.hovering = false;
    this.focused = false;
    this.stopPlace = null;
    this.stopTracking = null;
    this.layerContext = null;

    // Native title → option (otherwise two bubbles would show).
    const native = el.getAttribute('title');
    this.scriptTitle = this._hasScriptOption('title') && Boolean(options.title);
    if (native != null) {
      if (!options.title) options.title = native;
      this.attr(el, 'title', null);
    }

    // An element without text (e.g. an icon) gets its accessible name from the hint.
    this.labelled = false;
    if (
      options.title &&
      !(options.html && this.scriptTitle) &&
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
      this.showHint();
    });
    this.on(el, 'focusout', (event) => {
      if (el.contains(event.relatedTarget)) return;
      this.focused = false;
      this.hideIfIdle();
    });

    bindGlobals();
    this.onDestroy(() => {
      clearTimeout(this.pressTimer);
      this.hide(true);
      this.layerContext?.remove();
      this.layerContext = null;
    });
  }

  leave(event) {
    if (event.pointerType === 'touch' || this.el.contains(event.relatedTarget)) return;
    if (this.visible && event.relatedTarget && this.overBubble(event)) return;
    this.hovering = false;
    this.hideIfIdle();
  }

  hideIfIdle() {
    if (!this.hovering && !this.focused && !this.manual && !this.pressed) this.hide();
  }

  overBubble(event) {
    return inHoverArea(this.el.getBoundingClientRect(), tip.getBoundingClientRect(),
      tip.dataset.plPlacement.split('-')[0], event.clientX, event.clientY);
  }

  track(ensureAnchor, reposition) {
    const pointer = this.on(document, 'pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      if (this.el.contains(event.target) || this.overBubble(event)) this.hovering = true;
      else if (this.hovering) {
        this.hovering = false;
        this.hideIfIdle();
      }
    }, { capture: true, passive: true });
    const leave = this.on(document.documentElement, 'pointerleave', (event) => {
      if (this.hovering) this.leave(event);
    });
    // The trigger can move while this tooltip is open.
    const close = this.on(document, 'close', (event) => {
      if (event.target === this.el.closest('dialog')) ensureAnchor();
    }, true);
    const shown = this.on(document, 'pl:shown', (event) => {
      // The modal's entrance transform can move the trigger without resizing it.
      if (event.target === this.el.closest('dialog')) reposition();
    }, true);
    const attributes = new MutationObserver(ensureAnchor);
    attributes.observe(this.el, { attributeFilter: ['class', 'disabled', 'hidden', 'style'] });
    const intersection = new IntersectionObserver(([entry]) => {
      if (this.stopTracking === stopTracking &&
        (!entry.isIntersecting || !entry.intersectionRect.width || !entry.intersectionRect.height)) this.hide(true);
    });
    const stopTracking = () => {
      for (const off of [pointer, leave, close, shown]) off();
      attributes.disconnect();
      intersection.disconnect();
    };
    intersection.observe(this.el);
    return stopTracking;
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
      this.showHint();
    }, PRESS);
  }

  touchEnd() {
    clearTimeout(this.pressTimer);
    if (this.pressed) {
      this.lingerTimer = setTimeout(() => this.hide(), LINGER);
    } else if (!this.el.closest(INTERACTIVE)) {
      if (this.wasVisible) this.hide();
      else this.showHint();
    }
  }

  schedule() {
    clearTimeout(this.timer);
    const grouped = current || performance.now() - lastHidden < GROUP_WINDOW;
    const delay = grouped ? 0 : this.options.delay;
    if (!delay) return this.showHint(Boolean(grouped));
    this.timer = setTimeout(() => this.showHint(), delay);
  }

  /** Changes the text (also while visible). */
  setTitle(title) {
    this.options.title = title;
    this.scriptTitle = true;
    if (this.labelled) this.attr(this.el, 'aria-label', String(title));
    if (this.visible) this.render();
  }

  render() {
    const { options } = this;
    const node = getTip();
    if (options.html && this.scriptTitle) node.innerHTML = String(options.title);
    else node.textContent = String(options.title);
    return node;
  }

  show(instant = false) {
    this.showHint(instant, true);
  }

  showHint(instant = false, manual = false) {
    clearTimeout(this.timer);
    const { el, options, signal } = this;
    if (signal.aborted) return;
    if (this.visible) {
      this.manual ||= manual;
      return;
    }
    if (this.opening) {
      this.opening.manual ||= manual;
      return;
    }
    const canOpen = () => options.title && anchorVisible(el) && accessibleAnchor(el);
    if (!canOpen()) return;

    const previous = current;
    const opening = (this.opening = { manual });
    const pending = () => this.opening === opening && !signal.aborted;
    try {
      if (!this.emit('beforeshow', {}, true) || !pending() || (current && current !== previous)) return;
      if (current) {
        if (!canOpen()) return;
        // The former owner's hide callback can open another tooltip.
        current.hide(true);
      }
      if (!pending() || current || !canOpen()) return;
    } finally {
      if (this.opening === opening) this.opening = null;
    }

    current = this;
    this.visible = true;
    this.manual = opening.manual;
    // Esc hides the hint first and leaves focus alone.
    this.undismiss = dismissable(el, () => this.hide(), { first: 1 });
    const mine = ++token;
    const ownsTip = () => token === mine && !signal.aborted;

    const node = this.render();
    if (!ownsTip()) return;
    node.className = `pl-tooltip ${options.cls || ''} ${instant ? 'pl-tooltip-instant' : ''}`.trim();
    node.classList.add('pl-open');
    const ensureAnchor = () => {
      if (!ownsTip()) return false;
      if (anchorVisible(el)) return true;
      this.hide(true);
      return false;
    };
    const position = { placement: options.pos, offset: options.offset };
    const reposition = () => {
      if (ensureAnchor()) place(node, el, position);
    };
    // Inside a modal the bubble must be its descendant (the rest of the document is inert).
    const host = () => el.closest('dialog, .pl-popover') || el.ownerDocument.body;
    const layerContext = connectLayerContext(node, el, host(), {
      resolveHost: () => accessibleAnchor(el) ? host() : null,
      onChange: ({ relocated }) => {
        if (!ensureAnchor()) return;
        // Moving the bridge can remove its bubble from the native top layer.
        if (relocated && typeof node.showPopover === 'function' && !node.matches(':popover-open')) {
          showLayer(node);
          if (!ownsTip()) return;
          if (!node.matches(':popover-open')) return this.hide(true);
        }
        place(node, el, position);
      },
      onDetach: () => this.hide(true),
    });
    if (!ownsTip()) {
      layerContext.remove();
      return;
    }
    this.layerContext = layerContext;
    showLayer(node);
    if (!ownsTip()) return;
    this.stopPlace = autoPlace(node, el, position, ensureAnchor);
    this.stopTracking = this.track(ensureAnchor, reposition);
    if (!this.labelled) this.toggleToken(el, 'aria-describedby', TIP_ID, true);
    this.emit('show');
  }

  /** `immediate` skips the animation (switching to another tooltip). */
  async hide(immediate = false) {
    clearTimeout(this.timer);
    clearTimeout(this.pressTimer);
    clearTimeout(this.lingerTimer);
    this.opening = null;
    this.pressed = false;
    if (!this.visible) return;
    this.visible = false;
    this.hovering = false;
    this.manual = false;
    this.undismiss?.();
    this.undismiss = null;
    this.stopPlace?.();
    this.stopPlace = null;
    this.stopTracking?.();
    this.stopTracking = null;
    const { el } = this;
    const layerContext = this.layerContext;
    layerContext?.stop();
    if (!this.labelled) this.toggleToken(el, 'aria-describedby', TIP_ID, false);
    if (current === this) current = null;
    lastHidden = performance.now();
    const mine = ++token;
    const { signal } = this;
    const releaseContext = () => {
      if (this.layerContext === layerContext) this.layerContext = null;
    };
    this.emit('hide');
    if (mine !== token) return releaseContext();

    if (immediate || !tip) {
      parkTip(tip, layerContext);
      releaseContext();
      return;
    }
    tip.classList.add('pl-leave');
    tip.classList.remove('pl-open');
    await animationsDone(tip);
    if (mine !== token) return releaseContext();
    parkTip(tip, layerContext);
    releaseContext();
    if (!signal.aborted) this.emit('hidden');
  }
}

register('tooltip', Tooltip);
export default Tooltip;
