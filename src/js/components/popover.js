import { Component, register, uid, queryTargets, focusables, tabbables, captureFocus, animationsDone, showLayer, hideLayer, autoPlace, place, t } from '../core.js';
import { isContentTarget } from '../content-target.js';
import { dismissable } from '../dismiss.js';
import { accessibleAnchor, connectLayerContext } from '../layer-context.js';

/**
 * Popover: a card with an arrow attached to its trigger. Content from title / content,
 * or `target` (an element on the page). Elements with data-pl-popover-close inside close it.
 */

const open = [];
let globalsBound = false;

function bindGlobals() {
  if (globalsBound) return;
  globalsBound = true;

  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Node)) return;
    [...open].forEach((popover) => {
      if (!popover.options.dismiss) return;
      if (popover.el.contains(target) || popover.pop?.contains(target)) return;
      // A click in a nested popover (opened from inside this one) doesn't close the parent.
      if (open.some((other) => other !== popover && popover.pop?.contains(other.el) && other.pop?.contains(target))) return;
      popover.hide();
    });
  });
}

class Popover extends Component {
  static scriptOnly = ['html'];

  static defaults = {
    title: '',
    content: '',
    target: null, // selector of an element that becomes the content
    pos: 'top',
    mode: 'click', // click | hover | focus
    offset: 12,
    close: false, // close button
    dismiss: true, // close on click outside
    html: false, // insert title / content as HTML (JavaScript only)
    cls: '', // extra classes, e.g. pl-popover-large
    delayShow: 80,
    delayHide: 200,
    focus: true, // move focus inside if it has interactive elements
  };
  static schema = {
    mode: { values: ['click', 'hover', 'focus'] },
    offset: { type: 'number', min: -1000, max: 1000 },
    delayShow: { type: 'number', min: 0, max: 600000 },
    delayHide: { type: 'number', min: 0, max: 600000 },
    title: { type: 'string' },
    content: { type: 'string' },
    target: { type: ['target', 'element'], nullable: true },
    pos: { type: 'placement' },
    close: { type: 'boolean' },
    dismiss: { type: 'boolean' },
    html: { type: 'boolean' },
    cls: { type: 'string' },
    focus: { type: 'boolean' },
  };
  static primary = 'content';
  static literalContent = true;

  init() {
    const { el, options } = this;
    this.isOpen = false;
    this.opening = null;
    this.hiding = false;
    this.suppressFocus = false;
    this.token = 0;
    this.timer = 0;
    this.pop = null;
    this.stopPlace = null;
    this.id = uid('pl-popover');

    // Native title as a fallback title.
    const native = el.getAttribute('title');
    this.scriptTitle = this._hasScriptOption('title') && Boolean(options.title);
    this.scriptContent = this._hasScriptOption('content') && Boolean(options.content);
    this.scriptTarget = this._hasScriptOption('target') && options.target === this._scriptOption('target');
    if (native != null) {
      if (!options.title && !options.content) options.content = native;
      else if (!options.title) options.title = native;
      this.attr(el, 'title', null);
    }

    // Form fields can't have aria-expanded / aria-haspopup — only aria-describedby.
    this.expandable = !el.matches('input, select, textarea');
    if (this.expandable) {
      this.attr(el, 'aria-haspopup', 'dialog');
      this.attr(el, 'aria-expanded', 'false');
    }
    if (!el.matches('button, a[href], input, select, textarea, [tabindex]')) {
      this.attr(el, 'role', 'button');
      this.attr(el, 'tabindex', '0');
      this.on(el, 'keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          this.toggle();
        }
      });
    }

    const { mode } = options;
    if (mode === 'hover') {
      let pointerType;
      this.on(el, 'pointerdown', (event) => { pointerType = event.pointerType; });
      this.on(el, 'pointercancel', () => { pointerType = undefined; });
      this.on(el, 'pointerenter', (event) => {
        if (event.pointerType !== 'touch') this.schedule(true);
      });
      this.on(el, 'pointerleave', (event) => {
        if (event.pointerType !== 'touch') this.schedule(false);
      });
      this.on(el, 'focusin', () => {
        if (!this.suppressFocus && el.matches(':focus-visible')) this.schedule(true, 0);
      });
      this.on(el, 'focusout', () => this.onFocusOut());
      this.on(el, 'click', (event) => {
        if (el.matches('a')) event.preventDefault();
        const mouse = event.detail > 0 && (pointerType || event.pointerType) === 'mouse';
        pointerType = undefined;
        if (mouse) this.show();
        else this.toggle();
      });
    } else if (mode === 'focus') {
      this.on(el, 'focusin', () => {
        if (!this.suppressFocus) this.show();
      });
      this.on(el, 'focusout', () => this.onFocusOut());
    } else {
      this.on(el, 'click', (event) => {
        if (el.matches('a')) event.preventDefault();
        this.toggle();
      });
    }

    bindGlobals();
    this.onDestroy(() => {
      this.teardown();
      this.restoreTarget();
      this.pop?.remove();
    });
  }

  onFocusOut() {
    if (this.rehosting || !this.isOpen) return;
    const { signal, layerContext } = this;
    const moves = layerContext?.moves;
    clearTimeout(this.focusOutTimer);
    this.focusOutTimer = setTimeout(() => {
      const active = document.activeElement;
      if (signal.aborted || !this.isOpen || !this.el.isConnected || this.layerContext !== layerContext ||
        layerContext?.moves !== moves || this.el.contains(active) || this.pop?.contains(active)) return;
      this.hide();
    });
  }

  schedule(show, delay) {
    clearTimeout(this.timer);
    delay ??= show ? this.options.delayShow : this.options.delayHide;
    if (!delay) return show ? this.show() : this.hide();
    this.timer = setTimeout(() => (show ? this.show() : this.hide()), delay);
  }

  /** Builds the popover element (once) and fills it. */
  build() {
    const { el, options } = this;
    let pop = this.pop;
    if (!pop) {
      pop = this.pop = document.createElement('div');
      pop.id = this.id;
      pop.setAttribute('role', options.mode === 'click' ? 'dialog' : 'tooltip');
      pop.tabIndex = -1;

      pop.addEventListener('click', (event) => {
        if (event.target.closest('[data-pl-popover-close]')) this.hide(true);
      });
      pop.addEventListener('keydown', (event) => this.onKeydown(event));
      pop.addEventListener('focusout', () => {
        if (options.mode !== 'click' || options.dismiss) this.onFocusOut();
      });
      if (options.mode === 'hover') {
        pop.addEventListener('pointerenter', () => clearTimeout(this.timer));
        pop.addEventListener('pointerleave', (event) => {
          if (event.pointerType !== 'touch') this.schedule(false);
        });
      }
    }

    pop.className = `pl-popover ${options.cls || ''}`.trim();
    this.restoreTarget();
    pop.replaceChildren();
    pop.removeAttribute('aria-labelledby');

    const closeButton = () => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'pl-close';
      button.setAttribute('aria-label', t('close', {}, this.el));
      button.setAttribute('data-pl-popover-close', '');
      return button;
    };

    const hasTitle = options.title !== '' && options.title != null;
    if (hasTitle) {
      const header = document.createElement('div');
      header.className = 'pl-popover-header';
      const title = document.createElement('div');
      title.className = 'pl-popover-title';
      title.id = `${this.id}-title`;
      if (options.html && this.scriptTitle) title.innerHTML = String(options.title);
      else title.textContent = String(options.title);
      header.append(title);
      if (options.close) header.append(closeButton());
      pop.append(header);
      pop.setAttribute('aria-labelledby', title.id);
    }

    const body = document.createElement('div');
    body.className = 'pl-popover-body';
    if (!hasTitle && options.close) body.append(closeButton());

    const target = this.contentTarget;
    if (target) {
      // Move the target element into the popover (it returns in destroy()).
      this.targetEl = target;
      this.targetHome = document.createComment('pl-popover');
      this.targetHidden = Element.prototype.getAttribute.call(target, 'hidden');
      Element.prototype.before.call(target, this.targetHome);
      Element.prototype.removeAttribute.call(target, 'hidden');
      body.append(target);
    } else if (options.html && this.scriptContent) body.insertAdjacentHTML('beforeend', String(options.content));
    else body.append(String(options.content));
    pop.append(body);
    if (!hasTitle && !pop.hasAttribute('aria-label')) pop.setAttribute('aria-label', el.textContent.trim() || t('popover.label', {}, el));
    else if (hasTitle) pop.removeAttribute('aria-label');

    return pop;
  }

  restoreTarget() {
    if (!this.targetEl) return;
    if (this.targetHidden === null) Element.prototype.removeAttribute.call(this.targetEl, 'hidden');
    else Element.prototype.setAttribute.call(this.targetEl, 'hidden', this.targetHidden);
    this.targetHome.replaceWith(this.targetEl);
    this.targetEl = this.targetHome = null;
  }

  get contentTarget() {
    const target = this.targetEl || queryTargets(this.el, this.options.target)[0];
    if (!isContentTarget(this.el, target) || !isContentTarget(this.pop, target) ||
        (this.pop && target !== this.targetEl && this.pop.contains(target))) return null;
    return this.scriptTarget || Element.prototype.hasAttribute.call(target, 'data-pl-popover-content') ? target : null;
  }

  onKeydown(event) {
    if (event.key !== 'Tab' || this.options.mode !== 'click') return;
    // Tab at the content's edges returns to the trigger (the popover is outside the DOM order).
    const items = tabbables(this.pop);
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    const leaving = event.shiftKey ? active === first || active === this.pop : active === last || (!items.length && active === this.pop);
    if (leaving) {
      event.preventDefault();
      this.el.focus();
    }
  }

  /** Updates options (title, content…) and refreshes an open popover. */
  update(options = {}) {
    if (this.signal.aborted) return;
    const patch = this._validatedPatch(options);
    if (!patch) return;
    if (Object.hasOwn(patch, 'title')) this.scriptTitle = true;
    if (Object.hasOwn(patch, 'content')) this.scriptContent = true;
    if (Object.hasOwn(patch, 'target')) this.scriptTarget = true;
    Object.assign(this.options, patch);
    if (this.isOpen) this.build();
  }

  toggle() {
    return this.isOpen ? this.hide() : this.show();
  }

  show() {
    clearTimeout(this.timer);
    const { el, options, signal } = this;
    if (this.isOpen || this.opening || signal.aborted || !el.isConnected) return;
    if (!this.contentTarget && options.content === '' && options.title === '') return;
    const opening = (this.opening = {});
    try {
      if (!this.emit('beforeshow', {}, true) || this.opening !== opening || signal.aborted || !el.isConnected) return;
    } finally {
      if (this.opening === opening) this.opening = null;
    }

    const pop = this.build();

    // One popover at a time — except those we open from inside.
    [...open].forEach((other) => {
      if (other !== this && !other.pop?.contains(el)) other.hide();
    });

    const token = ++this.token;
    this.isOpen = true;
    open.push(this);
    this.undismiss = dismissable(pop, () => this.hide(true), { anchor: el });

    pop.classList.remove('pl-leave');
    pop.classList.add('pl-open');
    this.addClass(el, 'pl-open');
    if (this.expandable) this.attr(el, 'aria-expanded', 'true');
    if (options.mode === 'click') this.attr(el, 'aria-controls', pop.id);
    else this.toggleToken(el, 'aria-describedby', pop.id, true);
    // A nested popup must remain inside the dialog and its parent popover.
    const position = { placement: options.pos, offset: options.offset };
    const host = () => (pop.contains(el) ? pop.parentElement : el)?.closest('dialog, .pl-popover') || el.ownerDocument.body;
    this.layerContext = connectLayerContext(pop, el, host(), {
      resolveHost: () => accessibleAnchor(el) ? host() : null,
      rehost: (move) => {
        const restoreFocus = captureFocus(pop);
        this.rehosting = true;
        try {
          move();
          if (this.isOpen && pop === this.pop) {
            showLayer(pop);
            if (typeof pop.showPopover === 'function' && !pop.matches(':popover-open')) this.teardown({ detached: true });
            else restoreFocus();
          }
        } finally {
          this.rehosting = false;
        }
      },
      onChange: ({ relocated }) => {
        if (!this.isOpen) return;
        if (relocated && typeof pop.showPopover === 'function' && !pop.matches(':popover-open')) {
          showLayer(pop);
          if (!pop.matches(':popover-open')) {
            this.teardown({ detached: true });
            return;
          }
        }
        place(pop, el, position);
      },
      onDetach: () => this.teardown({ detached: true }),
    });
    showLayer(pop);
    this.stopPlace?.();
    this.stopPlace = autoPlace(pop, el, position);

    if (options.mode === 'click' && options.focus && focusables(pop).length) {
      pop.focus({ preventScroll: true });
    }

    this.emit('show');
    animationsDone(pop).then(() => {
      if (!signal.aborted && token === this.token && this.isOpen) this.emit('shown');
    });
  }

  /** `refocus` forces focus back to the trigger. */
  async hide(refocus = false) {
    clearTimeout(this.timer);
    this.opening = null;
    const { el, pop, signal } = this;
    if (!this.isOpen || this.hiding || signal.aborted) return;

    // A reentrant hide must share the pending beforehide decision.
    this.hiding = true;
    try {
      if (!this.emit('beforehide', {}, true)) return;

      // Popovers opened from inside this one first.
      for (const other of [...open]) {
        if (other === this || !pop.contains(other.el)) continue;
        other.hide();
        if (signal.aborted || !this.isOpen) return;
      }
    } finally {
      if (!signal.aborted) this.hiding = false;
    }

    const token = ++this.token;
    const hadFocus = pop.contains(document.activeElement);
    this.isOpen = false;
    this.undismiss?.();
    const index = open.indexOf(this);
    if (index > -1) open.splice(index, 1);

    this.toggleClass(el, 'pl-open', false);
    if (this.expandable) this.attr(el, 'aria-expanded', 'false');
    this.toggleToken(el, 'aria-describedby', pop.id, false);
    if (hadFocus || (refocus === true && this.options.mode === 'click')) {
      this.suppressFocus = true;
      el.focus({ preventScroll: true });
      if (signal.aborted) return;
      this.suppressFocus = false;
      if (token !== this.token) return;
    }

    pop.classList.add('pl-leave');
    pop.classList.remove('pl-open');
    this.emit('hide');
    if (signal.aborted || token !== this.token) return;
    await animationsDone(pop);
    // After destroy() (also before re-init) a late close does nothing.
    if (signal.aborted || token !== this.token) return;
    this.teardown();
    this.emit('hidden');
  }

  teardown({ detached = false } = {}) {
    clearTimeout(this.timer);
    clearTimeout(this.focusOutTimer);
    this.stopPlace?.();
    this.stopPlace = null;
    this.undismiss?.();
    this.undismiss = null;
    const index = open.indexOf(this);
    if (index > -1) open.splice(index, 1);
    if (detached) {
      ++this.token;
      this.toggleClass(this.el, 'pl-open', false);
      if (this.expandable) this.attr(this.el, 'aria-expanded', 'false');
      if (this.options.mode === 'click') this.attr(this.el, 'aria-controls', null);
      this.toggleToken(this.el, 'aria-describedby', this.pop?.id, false);
    }
    this.isOpen = false;
    if (!this.pop) return;
    this.pop.classList.remove('pl-open', 'pl-leave');
    hideLayer(this.pop);
    this.layerContext?.remove({ keepNode: !detached });
    this.layerContext = null;
    this.pop.hidden = false;
    if (detached) {
      this.restoreTarget();
      this.pop.remove();
    }
  }
}

register('popover', Popover);
export default Popover;
