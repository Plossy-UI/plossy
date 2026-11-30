import { Component, register, api, $, uid, getInstance, scan, lockScroll, unlockScroll, animateClass, t } from '../core.js';

/**
 * Modal on a native <dialog>. Open with <button data-pl-modal-open="#id"> or data-pl-toggle.
 */

/** Open overlays (modal, offcanvas) in opening order. */
const opened = new Set();

/** Waits for the elements' animations, with a time limit. */
export function settle(nodes, limit = 1500) {
  const animations = nodes.filter(Boolean).flatMap((node) => node.getAnimations());
  if (!animations.length) return Promise.resolve();
  return Promise.race([
    Promise.allSettled(animations.map((animation) => animation.finished)),
    new Promise((resolve) => setTimeout(resolve, limit)),
  ]);
}

/**
 * Base for overlays on a native <dialog>: showModal(), animated closing,
 * Esc, backdrop click, scroll lock and focus return.
 */
export class Overlay extends Component {
  static defaults = {
    backdropClose: true,
    escClose: true,
    static: false, // backdrop click shakes the dialog instead of closing
    stack: false, // allow opening on top of another overlay
  };

  /** Visible panel inside the <dialog>. */
  static panel = '.pl-modal-dialog';
  /** Title selector (aria-labelledby). */
  static title = '.pl-modal-title';

  init() {
    const el = this.el;
    const name = this.constructor.componentName;
    this.state = 'closed';
    this.opener = null;
    this.closing = null;
    this.pressed = null;

    if (!(el instanceof HTMLDialogElement) || typeof el.showModal !== 'function') {
      console.warn(`[Plossy] ${name}: requires a <dialog> element.`, el);
    }

    const title = el.querySelector(this.constructor.title);
    if (title && !el.hasAttribute('aria-labelledby') && !el.hasAttribute('aria-label')) {
      title.id ||= uid(`pl-${name}-title`);
      el.setAttribute('aria-labelledby', title.id);
    }

    this.setup();

    this.on(el, 'pointerdown', (event) => {
      // Pressing on the layer's scrollbar is not a backdrop click.
      const onScrollbar = event.target === el && (event.offsetX >= el.clientWidth || event.offsetY >= el.clientHeight);
      this.pressed = onScrollbar ? false : event.target;
    });

    this.on(el, 'click', (event) => {
      const closer = event.target.closest(`[data-pl-${name}-close]`);
      if (closer && closer.closest('dialog') === el) {
        event.preventDefault();
        this.hide();
        return;
      }
      // The backdrop is the <dialog> itself; the press must also start there
      // (dragging a text selection out of the panel doesn't close it).
      if (event.target === el && (this.pressed === el || this.pressed === null)) this.dismiss('backdrop');
      this.pressed = null;
    });

    this.on(el, 'keydown', (event) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      this.dismiss('esc');
    });

    // Closed by the browser (e.g. the back gesture).
    this.on(el, 'cancel', (event) => {
      if (event.target !== el) return;
      event.preventDefault();
      this.dismiss('esc');
    });

    this.on(el, 'close', (event) => {
      if (event.target === el && this.state !== 'closed') this.finish();
    });

    this.onDestroy(() => this.finish(true));
  }

  /** Hook for subclasses. */
  setup() {}

  get panel() {
    return this.el.querySelector(`:scope > ${this.constructor.panel}`) || this.el.firstElementChild;
  }

  get isOpen() {
    return this.state === 'open';
  }

  /** Close attempt by the user (backdrop / Esc). */
  dismiss(reason) {
    if (this.state !== 'open') return;
    const { backdropClose, escClose, static: isStatic } = this.options;
    if (reason === 'backdrop' && isStatic) return this.nope();
    if (reason === 'backdrop' ? backdropClose : escClose) return this.hide();
    if (isStatic) this.nope();
  }

  nope() {
    const panel = this.panel;
    if (!panel || panel.classList.contains('pl-modal-shake')) return;
    animateClass(panel, 'pl-modal-shake');
  }

  toggle(opener) {
    return this.state === 'open' ? this.hide() : this.show(opener);
  }

  async show(opener) {
    const el = this.el;
    if (this.state === 'closing') await this.closing;
    if (this.state !== 'closed' || typeof el.showModal !== 'function') return;

    // An instance destroyed on detach is revived before its state is set.
    if (!alive(this)) scan(el);
    if (!alive(this)) return;
    if (!el.isConnected) document.body.append(el);
    if (!this.emit('beforeshow', {}, true)) return;

    if (!this.options.stack) {
      [...opened].filter((other) => other !== this && !other.el.contains(el)).forEach((other) => other.hide());
    }

    this.opener = opener instanceof Element ? opener : document.activeElement;
    el.classList.remove('pl-closing');
    if (el.open) el.close(); // opened with the `open` attribute — switch to modal mode
    this.state = 'open';
    opened.add(this);
    lockScroll();
    try {
      el.showModal();
      // Native focus can scroll the dialog to a panel still sliding in, making the animation jump.
      el.scrollTop = 0;
      el.scrollLeft = 0;
    } catch (error) {
      this.state = 'closed';
      opened.delete(this);
      unlockScroll();
      console.error('[Plossy] modal:', error);
      return;
    }
    el.classList.add('pl-open');
    el.scrollTop = 0;
    const opening = (this.opening = {});
    this.emit('show');
    await settle([el, this.panel]);
    if (this.opening === opening && this.state === 'open') this.emit('shown');
  }

  hide() {
    if (!alive(this)) return Promise.resolve();
    if (this.state === 'closing') return this.closing;
    if (this.state !== 'open') return Promise.resolve();
    if (!this.emit('beforehide', {}, true)) return Promise.resolve();
    this.state = 'closing';
    this.el.classList.add('pl-closing');
    this.emit('hide');
    const { signal } = this;
    // After destroy() the dialog was finished in finish(true); a late close must not close a new opening.
    this.closing = settle([this.el, this.panel]).then(() => {
      if (!signal.aborted) this.finish();
    });
    return this.closing;
  }

  /** Finishes after the animation (or immediately when the browser closed it). */
  finish(silent = false) {
    if (this.state === 'closed') return;
    const el = this.el;
    this.state = 'closed';
    this.closing = null;
    opened.delete(this);
    if (el.open) el.close();
    el.classList.remove('pl-closing', 'pl-open');
    unlockScroll();
    const opener = this.opener;
    this.opener = null;
    if (opener?.isConnected && opener !== document.body) opener.focus?.({ preventScroll: true });
    if (!silent) this.emit('hidden');
  }
}

const alive = (instance) => !instance.signal.aborted && getInstance(instance.el, instance.constructor.componentName) === instance;

/** Delegated opening: <button data-pl-{name}-open="#target">. */
export function delegateOpen(name) {
  if (typeof document === 'undefined') return;
  const attr = `data-pl-${name}-open`;
  document.addEventListener('click', (event) => {
    const opener = event.target.closest?.(`[${attr}]`);
    if (!opener || opener.disabled || opener.classList.contains('pl-disabled')) return;
    const selector = opener.getAttribute(attr) || opener.getAttribute('href');
    let target = null;
    try {
      target = selector ? document.querySelector(selector) : null;
    } catch {
      /* invalid selector */
    }
    if (!target) return;
    event.preventDefault();
    api[name](target)?.show(opener);
  });
}

class Modal extends Overlay {
  static defaults = { ...Overlay.defaults };
}

register('modal', Modal);
delegateOpen('modal');


// Global label overrides (Plossy.modal.labels.cancel = 'Back'); otherwise the page language.
const labels = {};

const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/**
 * Creates a modal from content (HTML or an element), shows it and removes it after closing.
 * Options: cls (classes of the <dialog>) and modal options (static, backdropClose, escClose, stack).
 */
function dialog(content, options = {}) {
  const { cls = '', ...rest } = options;
  const el = document.createElement('dialog');
  el.className = `pl-modal ${cls}`.trim();
  const panel = document.createElement('div');
  panel.className = 'pl-modal-dialog';
  if (content instanceof Node) panel.append(content);
  else panel.innerHTML = content ?? '';
  el.append(panel);
  document.body.append(el);

  const instance = new Modal(el, { stack: true, ...rest });
  el.addEventListener('pl:hidden', (event) => {
    if (event.target !== el) return;
    instance.destroy();
    el.remove();
  });
  instance.show();
  return instance;
}

/** Shared skeleton of alert / confirm / prompt. Returns a Promise with the result. */
function ask(kind, message, options = {}, value = '') {
  const {
    title = '',
    html = false,
    ok = labels.ok ?? t('modal.ok'),
    cancel = labels.cancel ?? t('modal.cancel'),
    tone = 'primary',
    cls = 'pl-modal-small pl-modal-center',
    placeholder = '',
    type = 'text',
    ...rest
  } = options;
  const text = html ? String(message ?? '') : escapeHtml(message);
  const inputId = uid('pl-modal-input');
  const withCancel = kind !== 'alert';

  const body =
    kind === 'prompt'
      ? `<label class="pl-modal-prompt-label pl-modal-message" for="${inputId}">${text}</label>
         <input class="pl-input" id="${inputId}" type="${escapeHtml(type)}" placeholder="${escapeHtml(placeholder)}" autocomplete="off" autofocus>`
      : `<div class="pl-modal-message">${text}</div>`;

  const markup = `
    <form method="dialog" novalidate>
      ${title ? `<div class="pl-modal-header"><h2 class="pl-modal-title">${escapeHtml(title)}</h2></div>` : ''}
      <div class="pl-modal-body">${body}</div>
      <div class="pl-modal-footer pl-modal-footer-plain">
        ${withCancel ? `<button class="pl-button" type="button" data-pl-modal-close>${escapeHtml(cancel)}</button>` : ''}
        <button class="pl-button pl-button-${escapeHtml(tone)}" type="submit"${kind === 'prompt' ? '' : ' autofocus'}>${escapeHtml(ok)}</button>
      </div>
    </form>`;

  return new Promise((resolve) => {
    let result = kind === 'confirm' ? false : kind === 'prompt' ? null : undefined;
    const instance = dialog(markup, { cls, ...rest });
    const el = instance.el;
    const input = el.querySelector('input');
    el.setAttribute('role', kind === 'prompt' ? 'dialog' : 'alertdialog');
    if (!title) el.setAttribute('aria-label', t(`modal.${kind}`, {}, el));
    if (input) {
      input.value = value ?? '';
      input.select();
    }
    el.querySelector('form').addEventListener('submit', (event) => {
      event.preventDefault();
      result = kind === 'confirm' ? true : kind === 'prompt' ? input.value : undefined;
      instance.hide();
    });
    el.addEventListener('pl:hidden', (event) => {
      if (event.target === el) resolve(result);
    });
    // Destroyed from outside (e.g. SPA navigation): the promise must still settle.
    instance.onDestroy(() => resolve(result));
  });
}

Object.assign(api.modal, {
  /** Plossy.modal.dialog(html, options) → modal instance (removed after closing). */
  dialog,
  /** Plossy.modal.alert('Text', options) → Promise<void>. */
  alert: (message, options) => ask('alert', message, options),
  /** Plossy.modal.confirm('Text', options) → Promise<boolean>. */
  confirm: (message, options) => ask('confirm', message, options),
  /** Plossy.modal.prompt('Question', 'value', options) → Promise<string|null>. */
  prompt: (message, value = '', options) => ask('prompt', message, options, value),
  /** Default button labels — can be overridden globally. */
  labels,
});

export default Modal;
