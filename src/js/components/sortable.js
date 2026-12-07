import { Component, register, getInstance, prefersReducedMotion, t, isRtl } from '../core.js';
import { composing, dismissable } from '../dismiss.js';

const IGNORE = 'input, textarea, select, option, button, [contenteditable]:not([contenteditable="false"]), .pl-sortable-nodrag';
const EASE = 'cubic-bezier(0.33, 0.5, 0.2, 1)';
const HOLD = 260; // touch hold before dragging (without a handle)

const animating = new WeakMap();

/** FLIP: records children's positions, runs the DOM change and animates the difference. */
function flip(containers, mutate, duration) {
  const els = [...new Set(containers)].flatMap((c) => [...c.children]);
  const first = new Map(els.map((el) => [el, el.getBoundingClientRect()]));
  mutate();
  if (!duration || prefersReducedMotion()) return;
  for (const [el, a] of first) {
    animating.get(el)?.cancel();
    if (!el.isConnected || typeof el.animate !== 'function') continue;
    const b = el.getBoundingClientRect();
    const dx = a.left - b.left;
    const dy = a.top - b.top;
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue;
    const anim = el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration, easing: EASE });
    animating.set(el, anim);
    anim.onfinish = anim.oncancel = () => {
      if (animating.get(el) === anim) animating.delete(el);
    };
  }
}

/** moveBefore (where available) keeps focus and state. */
function move(parent, node, ref) {
  if (typeof parent.moveBefore === 'function' && node.isConnected) {
    try {
      parent.moveBefore(node, ref);
      return;
    } catch {
      /* other document / disallowed move — plain insert */
    }
  }
  parent.insertBefore(node, ref);
}

// Shared screen reader elements: instructions + live announcements.
let liveRegion;
let helpText;
const srOnly = 'position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0';

function a11yNodes() {
  if (!helpText || !helpText.isConnected) {
    helpText = document.createElement('div');
    helpText.id = 'pl-sortable-help';
    helpText.hidden = true;
    helpText.textContent = t('sortable.help');
    liveRegion = document.createElement('div');
    liveRegion.setAttribute('aria-live', 'assertive');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.style.cssText = srOnly;
    document.body.append(helpText, liveRegion);
  }
  return { liveRegion, helpText };
}

function announce(text) {
  const { liveRegion: region } = a11yNodes();
  region.textContent = '';
  setTimeout(() => (region.textContent = text), 30);
}

/**
 * Sortable: reorder by dragging (lists and wrapping grids).
 */
class Sortable extends Component {
  static defaults = {
    group: '', // sortables with the same group exchange items
    handle: '', // handle selector; empty = the whole item
    animation: 200,
    clsDrag: 'pl-sortable-drag',
    clsPlaceholder: 'pl-sortable-placeholder',
    clsEmpty: 'pl-sortable-empty',
    threshold: 5,
  };
  static schema = {
    animation: { type: 'number', min: 0, max: 600000 },
    threshold: { type: 'number', min: 0, max: 1000 },
    group: { type: 'string' },
    handle: { type: 'selector' },
    clsDrag: { type: 'class' },
    clsPlaceholder: { type: 'class' },
    clsEmpty: { type: 'class' },
  };
  static primary = 'group';

  init() {
    const { el } = this;
    this.session = null;
    this.kb = null;
    this.kbMoving = false;
    this.suppressClick = 0;
    this.addClass(el, 'pl-sortable');
    this.toggleClass(el, 'pl-sortable-by-handle', Boolean(this.options.handle));

    this.on(el, 'pointerdown', (event) => this.onDown(event));
    this.on(window, 'pointermove', (event) => this.onMove(event), { passive: false });
    this.on(window, 'pointerup', (event) => this.onUp(event));
    this.on(window, 'pointercancel', (event) => this.onUp(event, true));
    this.on(el, 'contextmenu', (event) => {
      if (this.session) event.preventDefault();
    });
    this.on(el, 'dragstart', (event) => event.preventDefault());
    this.on(
      window,
      'click',
      (event) => {
        if (performance.now() < this.suppressClick) {
          event.preventDefault();
          event.stopPropagation();
        }
      },
      true,
    );
    this.on(el, 'keydown', (event) => this.onKey(event));
    this.on(el, 'focusin', (event) => {
      const item = this.itemOf(event.target);
      if (item && event.target === item) this.setTabStop(item);
    });
    this.on(el, 'focusout', (event) => {
      if (this.kb && !this.kbMoving && event.target === this.kb.item) this.dropKey();
    });

    if (typeof MutationObserver === 'function') {
      const mo = new MutationObserver(() => this.refresh());
      mo.observe(el, { childList: true });
      this.onDestroy(() => mo.disconnect());
    }
    this.onDestroy(() => this.finishDrag(true, true));
    this.refresh();
  }

  get items() {
    return [...this.el.children];
  }

  /** Order: attribute values (e.g. 'data-id') or the elements. */
  toArray(attribute) {
    return attribute ? this.items.map((item) => item.getAttribute(attribute)) : this.items;
  }

  itemOf(node) {
    while (node && node.parentElement !== this.el) node = node.parentElement;
    return node || null;
  }

  refresh() {
    const items = this.items.filter((item) => !item.classList.contains(this.options.clsDrag));
    this.toggleClass(this.el, this.options.clsEmpty, !items.length);
    if (!items.length) return;
    const { helpText: help } = a11yNodes();
    const current = items.find((item) => item.dataset.plSortableTab === '0') || items[0];
    for (const item of items) {
      if (!item.dataset.plSortableTab && item.hasAttribute('tabindex')) continue; // author's tabindex
      const stop = item === current ? '0' : '-1';
      this.attr(item, 'data-pl-sortable-tab', stop);
      this.attr(item, 'tabindex', stop);
      this.attr(item, 'aria-roledescription', t('sortable.role', {}, this.el));
      this.toggleToken(item, 'aria-describedby', help.id, true);
    }
  }

  setTabStop(item) {
    for (const other of this.items) {
      if (!other.dataset.plSortableTab) continue;
      this.attr(other, 'data-pl-sortable-tab', other === item ? '0' : '-1');
      this.attr(other, 'tabindex', other === item ? '0' : '-1');
    }
  }


  onDown(event) {
    if (this.session || this.kb) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const item = this.itemOf(event.target);
    if (!item || event.target === this.el) return;
    const { handle } = this.options;
    if (handle) {
      const grip = event.target.closest(handle);
      if (!grip || !item.contains(grip)) return;
    } else if (event.target.closest(IGNORE)) {
      return;
    }
    const touch = event.pointerType === 'touch';
    this.session = {
      id: event.pointerId,
      item,
      x0: event.clientX,
      y0: event.clientY,
      x: event.clientX,
      y: event.clientY,
      started: false,
      touch,
      // Without a handle a finger scrolls first; a hold starts the drag.
      hold: touch && !handle ? setTimeout(() => this.startDrag(), HOLD) : 0,
      needsHold: touch && !handle,
    };
  }

  onMove(event) {
    const s = this.session;
    if (!s || event.pointerId !== s.id) return;
    s.x = event.clientX;
    s.y = event.clientY;
    if (!s.started) {
      const distance = Math.hypot(s.x - s.x0, s.y - s.y0);
      if (s.needsHold) {
        if (distance > 8) this.finishDrag(true); // the user is scrolling
        return;
      }
      if (distance < this.options.threshold) return;
      this.startDrag();
      if (!this.session) return;
    }
    if (event.cancelable) event.preventDefault();
    this.moveClone();
    this.track();
  }

  onUp(event, cancelled = false) {
    const s = this.session;
    if (!s || event.pointerId !== s.id) return;
    this.finishDrag(cancelled);
  }

  startDrag() {
    const s = this.session;
    if (!s || s.started) return;
    clearTimeout(s.hold);
    const { item } = s;
    const index = this.items.indexOf(item);
    if (index < 0 || !this.emit('start', { item, index, from: index }, true)) {
      this.session = null;
      return;
    }
    s.started = true;
    if (s.touch) {
      // Only an active touch drag blocks native scrolling.
      s.stopTouchMove = this.on(document, 'touchmove', (event) => {
        if (event.cancelable) event.preventDefault();
      }, { passive: false });
    }
    // Esc cancels the drag before anything around it closes.
    s.undismiss = dismissable(this.el, () => this.finishDrag(true), { first: 2 });
    s.origin = { parent: this.el, next: item.nextElementSibling, index };
    const rect = item.getBoundingClientRect();
    s.offsetX = s.x0 - rect.left;
    s.offsetY = s.y0 - rect.top;

    const clone = item.cloneNode(true);
    clone.removeAttribute('tabindex');
    clone.setAttribute('inert', '');
    clone.setAttribute('aria-hidden', 'true');
    clone.setAttribute('data-pl-sortable-clone', '');
    const formControl = 'button, fieldset, input, object, output, select, textarea, [form]';
    for (const node of [clone, ...clone.querySelectorAll(`[id], ${formControl}`)]) {
      node.removeAttribute('id');
      if (node.matches(formControl)) {
        // An empty form owner and no name exclude the control from submissions and radio groups.
        node.setAttribute('form', '');
        node.removeAttribute('name');
      }
    }
    clone.classList.add(this.options.clsDrag);
    Object.assign(clone.style, {
      position: 'fixed',
      left: '0',
      top: '0',
      width: `${rect.width}px`,
      height: `${rect.height}px`,
      margin: '0',
      boxSizing: 'border-box',
      pointerEvents: 'none',
    });
    s.clone = clone;
    (item.closest('dialog[open]') || document.body).append(clone);
    this.moveClone();

    item.classList.add(this.options.clsPlaceholder);
    document.documentElement.classList.add('pl-sortable-dragging');
    getSelection?.()?.removeAllRanges();
    try {
      this.el.setPointerCapture(s.id); // events arrive from outside the window too
    } catch {
      /* pointer already released */
    }
    if (s.needsHold) navigator.vibrate?.(8);

    const loop = () => {
      if (this.session !== s) return;
      if (this.autoScroll()) this.track();
      s.frame = requestAnimationFrame(loop);
    };
    s.frame = requestAnimationFrame(loop);
  }

  moveClone() {
    const s = this.session;
    if (s?.clone) s.clone.style.translate = `${s.x - s.offsetX}px ${s.y - s.offsetY}px`;
  }

  /** Sortable under the pointer: the same one or one from the same group. */
  sortableAt(node) {
    const { group } = this.options;
    for (; node; node = node.parentElement) {
      const instance = getInstance(node, 'sortable');
      if (instance && (instance === this || (group !== '' && instance.options.group === group))) return instance;
    }
    return null;
  }

  /** Drop position from the element under the pointer. */
  track() {
    const s = this.session;
    if (!s?.started) return;
    const { item } = s;
    const under = document.elementFromPoint(s.x, s.y);
    const sortable = under && this.sortableAt(under);
    if (!sortable) return;
    const target = under === sortable.el ? null : sortable.itemOf(under);
    if (target === item) return;

    if (!target) {
      // Empty space of another list — append at the end.
      if (item.parentElement !== sortable.el) this.insert(sortable, null);
      return;
    }
    if (animating.has(target)) return; // target still moving — avoids flicker

    const t = target.getBoundingClientRect();
    const r = item.getBoundingClientRect();
    let before;
    if (item.parentElement === sortable.el) {
      before = Boolean(item.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_PRECEDING);
      // A larger target yields only once the pointer enters its far part.
      const sameRow = t.top < r.bottom - 1 && t.bottom > r.top + 1;
      if (sameRow && t.width > r.width + 1) {
        const toStart = before !== isRtl(sortable.el); // target is left of the dragged item
        if (toStart ? s.x > t.left + r.width : s.x < t.right - r.width) return;
      } else if (!sameRow && t.height > r.height + 1) {
        if (before ? s.y > t.top + r.height : s.y < t.bottom - r.height) return;
      }
    } else {
      const sibling = target.nextElementSibling || target.previousElementSibling;
      const sr = sibling?.getBoundingClientRect();
      const horizontal = sr ? sr.top < t.bottom - 1 && sr.bottom > t.top + 1 : false;
      before = horizontal ? s.x < t.left + t.width / 2 !== isRtl(sortable.el) : s.y < t.top + t.height / 2;
    }
    this.insert(sortable, before ? target : target.nextElementSibling);
  }

  insert(sortable, ref) {
    const { item } = this.session;
    if (ref === item || (item.parentElement === sortable.el && item.nextElementSibling === ref)) return;
    const from = item.parentElement;
    flip([from, sortable.el], () => move(sortable.el, item, ref), this.options.animation);
  }

  /** Scrolls the nearest scroll container when the pointer is near its edge. */
  autoScroll() {
    const s = this.session;
    const EDGE = 64;
    const MAX = 20;
    const root = document.scrollingElement || document.documentElement;
    const speed = (pos, start, end) => {
      if (pos < start + EDGE) return -MAX * Math.min(1, (start + EDGE - pos) / EDGE);
      if (pos > end - EDGE) return MAX * Math.min(1, (pos - (end - EDGE)) / EDGE);
      return 0;
    };
    const scrollers = [];
    for (let node = s.item.parentElement; node && node !== document.body && node !== root; node = node.parentElement) {
      const cs = getComputedStyle(node);
      if (/(auto|scroll)/.test(cs.overflowY + cs.overflowX)) scrollers.push(node);
    }
    scrollers.push(root);
    for (const scroller of scrollers) {
      const isRoot = scroller === root;
      const rect = isRoot ? { top: 0, left: 0, bottom: innerHeight, right: innerWidth } : scroller.getBoundingClientRect();
      let dy = speed(s.y, Math.max(rect.top, 0), Math.min(rect.bottom, innerHeight));
      let dx = speed(s.x, Math.max(rect.left, 0), Math.min(rect.right, innerWidth));
      const maxY = scroller.scrollHeight - scroller.clientHeight;
      const maxX = scroller.scrollWidth - scroller.clientWidth;
      if (dy < 0 ? scroller.scrollTop <= 0 : scroller.scrollTop >= maxY - 1) dy = 0;
      if (dx < 0 ? scroller.scrollLeft <= 0 : scroller.scrollLeft >= maxX - 1) dx = 0;
      if (dx || dy) {
        scroller.scrollBy({ left: dx, top: dy, behavior: 'instant' });
        return true;
      }
    }
    return false;
  }

  /** Ends dragging: drop or cancel (back to the original place). */
  finishDrag(cancelled = false, immediate = false) {
    const s = this.session;
    if (!s) return;
    this.session = null;
    clearTimeout(s.hold);
    if (!s.started) return;
    s.stopTouchMove?.();
    s.undismiss();
    cancelAnimationFrame(s.frame);
    const { item, clone, origin } = s;
    const { options } = this;
    document.documentElement.classList.remove('pl-sortable-dragging');
    this.suppressClick = performance.now() + 250;

    if (cancelled && (item.parentElement !== origin.parent || item.nextElementSibling !== origin.next)) {
      const ref = origin.next?.parentElement === origin.parent ? origin.next : null;
      flip([item.parentElement, origin.parent], () => move(origin.parent, item, ref), immediate ? 0 : options.animation);
    }

    const settle = () => {
      clone.remove();
      item.classList.remove(options.clsPlaceholder);
    };
    if (immediate || prefersReducedMotion() || typeof clone.animate !== 'function') {
      settle();
    } else {
      // The clone "lands" in the placeholder's place.
      const rect = item.getBoundingClientRect();
      const cs = getComputedStyle(clone);
      clone.classList.add('pl-sortable-drop');
      clone
        .animate(
          [
            { translate: cs.translate, rotate: cs.rotate, scale: cs.scale },
            { translate: `${rect.left}px ${rect.top}px`, rotate: '0deg', scale: '1' },
          ],
          { duration: Math.max(options.animation, 120) * 1.2, easing: EASE, fill: 'forwards' },
        )
        .finished.then(settle, settle);
    }

    const target = getInstance(item.parentElement, 'sortable') || this;
    const to = target.items.indexOf(item);
    const from = origin.index;
    this.refresh();
    if (target !== this) {
      target.refresh();
      this.emit('removed', { item, from, to, target });
      target.emit('added', { item, from, to, source: this });
    } else if (to !== from) {
      this.emit('moved', { item, from, to });
    }
    this.emit('stop', { item, from, to, target, cancelled });
  }


  label(item) {
    const text = item.getAttribute('aria-label') || item.textContent.replace(/\s+/g, ' ').trim();
    return text.length > 48 ? `${text.slice(0, 48)}…` : text;
  }

  /** Neighbour in the arrow's direction (respects grid rows). */
  neighbor(item, key) {
    const items = this.items;
    const i = items.indexOf(item);
    const back = isRtl(this.el) ? 'ArrowRight' : 'ArrowLeft';
    if (key === back) return items[i - 1];
    if (key === 'ArrowLeft' || key === 'ArrowRight') return items[i + 1];
    const up = key === 'ArrowUp';
    const r = item.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    let best = null;
    let bestScore = Infinity;
    for (const other of items) {
      if (other === item) continue;
      const o = other.getBoundingClientRect();
      if (up ? o.bottom > r.top + 1 : o.top < r.bottom - 1) continue;
      const score = Math.abs(o.top - r.top) * 1e4 + Math.abs(o.left + o.width / 2 - cx);
      if (score < bestScore) {
        bestScore = score;
        best = other;
      }
    }
    return best || (up ? items[i - 1] : items[i + 1]);
  }

  onKey(event) {
    const item = this.itemOf(event.target);
    if (!item || event.target !== item || this.session) return;
    const { key } = event;
    const arrow = key.startsWith('Arrow');
    const count = this.items.length;

    if (!this.kb) {
      if (key === ' ') {
        event.preventDefault();
        const index = this.items.indexOf(item);
        if (!this.emit('start', { item, index, from: index }, true)) return;
        this.kb = { item, next: item.nextElementSibling, index };
        item.classList.add('pl-sortable-grabbed');
        announce(t('sortable.lifted', { label: this.label(item), n: index + 1, count }, this.el));
      } else if (arrow || key === 'Home' || key === 'End') {
        const next = key === 'Home' ? this.items[0] : key === 'End' ? this.items[count - 1] : this.neighbor(item, key);
        if (next) {
          event.preventDefault();
          next.focus();
        }
      }
      return;
    }

    if (arrow) {
      event.preventDefault();
      const other = this.neighbor(item, key);
      if (!other) return;
      const before = key === 'ArrowUp' || key === (isRtl(this.el) ? 'ArrowRight' : 'ArrowLeft');
      this.kbMoving = true;
      flip([this.el], () => move(this.el, item, before ? other : other.nextElementSibling), this.options.animation);
      item.focus({ preventScroll: true });
      this.kbMoving = false;
      item.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      announce(t('sortable.moved', { n: this.items.indexOf(item) + 1, count }, this.el));
    } else if (key === ' ' || key === 'Enter') {
      event.preventDefault();
      this.dropKey();
    } else if (key === 'Escape' && !composing(event)) {
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) this.dropKey(true);
    }
  }

  dropKey(cancelled = false) {
    const k = this.kb;
    if (!k) return;
    this.kb = null;
    const { item } = k;
    item.classList.remove('pl-sortable-grabbed');
    if (cancelled) {
      const hadFocus = document.activeElement === item;
      this.kbMoving = true;
      const ref = k.next?.parentElement === this.el ? k.next : null;
      if (item.nextElementSibling !== ref) flip([this.el], () => move(this.el, item, ref), this.options.animation);
      if (hadFocus) item.focus({ preventScroll: true });
      this.kbMoving = false;
    }
    const to = this.items.indexOf(item);
    const count = this.items.length;
    announce(
      cancelled
        ? t('sortable.cancelled', { label: this.label(item), n: to + 1, count }, this.el)
        : t('sortable.dropped', { label: this.label(item), n: to + 1, count }, this.el),
    );
    if (to !== k.index) this.emit('moved', { item, from: k.index, to });
    this.emit('stop', { item, from: k.index, to, target: this, cancelled });
  }
}

register('sortable', Sortable);
export default Sortable;
