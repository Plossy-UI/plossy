// Bootstrap adapter: runs markup written for Bootstrap 4 / 5 JavaScript (data-bs-* and data-*,
// *.bs.* events, bootstrap.Modal …) without Bootstrap. Standalone — it doesn't need plossy.js.
import { lockScroll, unlockScroll } from './scroll-lock.js';
import { tabbables } from './focus.js';
import { dismissable } from './dismiss.js';
import { connectLayerContext } from './layer-context.js';
import { MAX_TIMER_DELAY } from './timers.js';

const data = (el, name) => el.getAttribute(`data-bs-${name}`) ?? el.getAttribute(`data-${name}`);
const having = (name) => `[data-bs-${name}], [data-${name}]`;
const toggles = (kind) => `[data-bs-toggle="${kind}"], [data-toggle="${kind}"]`;
const disabled = (el) => el.classList.contains('disabled') || el.disabled || el.getAttribute('aria-disabled') === 'true';
const reflow = (el) => el.offsetHeight;
const table = (entries) => Object.assign(Object.create(null), entries);

function jsonObject(value) {
  if (!value) return null;
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

const nonnegativeTime = (value) => Number.isFinite(value) && value >= 0;
const validTime = (value) => nonnegativeTime(value) && value <= MAX_TIMER_DELAY;
const isBoolean = (value) => typeof value === 'boolean';
const isString = (value) => typeof value === 'string';
const oneOf = (...values) => (value) => values.includes(value);
const isSelector = (value) => {
  if (!isString(value)) return false;
  try {
    document.createDocumentFragment().querySelector(value);
    return true;
  } catch {
    return false;
  }
};
function find(selector, closestTo) {
  if (selector instanceof Element) return selector;
  if (typeof selector !== 'string' || !selector) return null;
  try {
    return closestTo?.closest(selector) || document.querySelector(selector);
  } catch {
    return null;
  }
}
const layerOptions = { backdrop: oneOf(true, false, 'static'), keyboard: isBoolean };
const tipOptions = {
  title: isString,
  placement: oneOf('top', 'bottom', 'left', 'right', 'start', 'end'),
  trigger: (value) => isString(value) && (value === 'manual' ||
    (value.trim() !== '' && value.trim().split(/\s+/).every(oneOf('hover', 'focus', 'click')))),
  delay: (value) => validTime(value) || (value && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length > 0 && Object.entries(value).every(([key, time]) =>
      (key === 'show' || key === 'hide') && validTime(time))),
};

function targetsOf(trigger) {
  let selector = data(trigger, 'target');
  if (!selector || selector === '#') {
    const href = trigger.getAttribute('href');
    selector = href && href.length > 1 && /^[#.]/.test(href) ? href : null;
  }
  if (!selector) return [];
  try {
    return [...document.querySelectorAll(selector)];
  } catch {
    return [];
  }
}

// Bootstrap 4 code listens through jQuery, Bootstrap 5 code through addEventListener — both get the event.
function fire(el, type, kind, detail = {}, cancelable = false) {
  const name = `${type}.bs.${kind}`;
  const $ = window.jQuery;
  let prevented = false;
  if (typeof $ === 'function' && typeof $.Event === 'function') {
    const jqEvent = $.Event(name, detail);
    $(el).trigger(jqEvent);
    prevented = jqEvent.isDefaultPrevented();
  }
  const event = new CustomEvent(name, { bubbles: true, cancelable });
  for (const [key, value] of Object.entries(detail)) Object.defineProperty(event, key, { value });
  el.dispatchEvent(event);
  return !prevented && !event.defaultPrevented;
}

function settled(el, done) {
  const style = getComputedStyle(el);
  const longest = (value) => Math.max(0, ...value.split(',').map((part) => parseFloat(part) || 0));
  const time = (longest(style.transitionDuration) + longest(style.transitionDelay)) * 1000;
  if (!time || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    done();
    return 0;
  }
  return setTimeout(done, time + 20);
}

const instances = new WeakMap();

// Instances that hold something outside their element (scroll lock, backdrop, tip, timer, window listeners):
// they are disposed when the element leaves the document, e.g. replaced by an AJAX response.
const live = new Set();
let watcher = null;
let sweep = 0;

function watch(instance, on) {
  if (on) live.add(instance);
  else live.delete(instance);
  if (live.size && !watcher) {
    watcher = new MutationObserver((records) => {
      if (sweep || !records.some((record) => record.removedNodes.length)) return;
      // After the task ends: an element moved or re-inserted keeps its instance.
      sweep = setTimeout(() => {
        sweep = 0;
        for (const item of [...live]) {
          if (!item._element.isConnected) {
            item._gone = true;
            item.dispose();
          } else if (item.tip && !item.tip.isConnected) {
            item.remove();
          }
        }
      });
    });
    watcher.observe(document.documentElement, { childList: true, subtree: true });
  } else if (!live.size && watcher) {
    watcher.disconnect();
    watcher = null;
  }
}

class Base {
  static VERSION = '5.3.3';

  // `new` on an element that already has an instance returns that instance, so listeners are never doubled.
  constructor(element, config = {}) {
    const el = find(element);
    const existing = el && instances.get(el)?.get(new.target);
    if (existing) {
      Object.assign(existing._config, config || {});
      existing.checkPositioning(config);
      existing._fresh = false;
      return existing;
    }
    this._element = el;
    this._config = { ...(config || {}) };
    if (!el) return;
    const raw = jsonObject(el.getAttribute('data-bs-config'));
    this._dataConfig = table({});
    if (raw) {
      // Copy only widget options that are already safe to read from declarative attributes.
      for (const [key, valid] of Object.entries(this.constructor.dataOptions || {})) {
        if (Object.hasOwn(raw, key) && valid(raw[key])) this._dataConfig[key] = raw[key];
      }
    }
    this.checkPositioning(config, raw);
    this._fresh = true;
    this._abort = new AbortController();
    if (!instances.has(el)) instances.set(el, new Map());
    instances.get(el).set(new.target, this);
  }

  // A newer step or dispose() cancels the pending one, so no late events fire.
  after(el, done) {
    clearTimeout(this._step);
    this._step = 0;
    const step = settled(el, done);
    if (step) this._step = step;
  }

  // A cancelable event; a handler may also dispose the instance.
  allow(el, type, kind, detail) {
    if (this._disposed) return false;
    const pending = (this._pendingEvents ??= new Set());
    if (pending.has(type)) return false;
    pending.add(type);
    try {
      return fire(el, type, kind, detail, true) && !this._disposed;
    } finally {
      pending.delete(type);
    }
  }

  listen(target, type, handler, options = {}) {
    target.addEventListener(type, handler, { ...options, signal: this._abort.signal });
  }

  static getInstance(element) {
    const el = find(element);
    return (el && instances.get(el)?.get(this)) || null;
  }

  static getOrCreateInstance(element, config) {
    return this.getInstance(element) || new this(element, config);
  }

  value(name) {
    const key = name.replace(/-(\w)/g, (_, letter) => letter.toUpperCase());
    return this._config[key] ?? data(this._element, name) ?? this._dataConfig[key];
  }

  option(name, fallback) {
    const value = this.value(name);
    if (value === undefined || value === null) return fallback;
    return value === 'true' ? true : value === 'false' ? false : value;
  }

  checkPositioning(config, raw) {
    if (!this.constructor.positionsPopup || this._warnedPopperConfig) return;
    if (config?.popperConfig == null && raw?.popperConfig == null &&
        !this._element.hasAttribute('data-bs-popper-config')) return;
    this._warnedPopperConfig = true;
    console.warn('[Plossy] Bootstrap adapter: popperConfig requires Popper and is unsupported.');
  }

  dispose() {
    if (!this._element || this._disposed) return;
    this._disposed = true;
    clearTimeout(this._step);
    this._step = 0;
    this._abort?.abort();
    watch(this, false);
    const map = instances.get(this._element);
    if (map?.get(this.constructor) === this) map.delete(this.constructor);
  }
}

// ── Collapse
class Collapse extends Base {
  static METHODS = ['show', 'hide', 'toggle', 'dispose'];
  static dataOptions = { parent: isSelector, toggle: isBoolean };

  constructor(element, config) {
    super(element, config);
    if (this._element && this.option('toggle', true) !== false) this.toggle();
  }

  get shown() {
    return this._element.classList.contains('show');
  }

  toggle() {
    if (this.shown) this.hide();
    else this.show();
  }

  sync(open) {
    for (const trigger of document.querySelectorAll(toggles('collapse'))) {
      if (!targetsOf(trigger).includes(this._element)) continue;
      trigger.classList.toggle('collapsed', !open);
      trigger.setAttribute('aria-expanded', String(open));
    }
  }

  show() {
    const el = this._element;
    if (this._busy || this.shown) return;
    const parentSelector = this.option('parent', null);
    const parent = find(parentSelector, el);
    const open = parent ? [...parent.querySelectorAll('.collapse.show')].filter((other) => other !== el && !other.contains(el) && !el.contains(other)) : [];
    if (!this.allow(el, 'show', 'collapse', {})) return;
    open.forEach((other) => Collapse.getOrCreateInstance(other, { toggle: false }).hide());
    this._busy = true;
    el.classList.remove('collapse');
    el.classList.add('collapsing');
    el.style.height = '0px';
    this.sync(true);
    reflow(el);
    el.style.height = `${el.scrollHeight}px`;
    this.after(el, () => {
      this._busy = false;
      el.classList.remove('collapsing');
      el.classList.add('collapse', 'show');
      el.style.height = '';
      fire(el, 'shown', 'collapse');
    });
  }

  hide() {
    const el = this._element;
    if (this._busy || !this.shown) return;
    if (!this.allow(el, 'hide', 'collapse', {})) return;
    this._busy = true;
    el.style.height = `${el.getBoundingClientRect().height}px`;
    reflow(el);
    el.classList.add('collapsing');
    el.classList.remove('collapse', 'show');
    this.sync(false);
    el.style.height = '0px';
    this.after(el, () => {
      this._busy = false;
      el.classList.remove('collapsing');
      el.classList.add('collapse');
      el.style.height = '';
      fire(el, 'hidden', 'collapse');
    });
  }

  dispose() {
    const el = this._element;
    if (this._busy) {
      const opening = el.style.height !== '0px';
      el.classList.remove('collapsing');
      el.classList.add('collapse');
      el.classList.toggle('show', opening);
      el.style.height = '';
      this._busy = false;
    }
    super.dispose();
  }
}

// ── Dropdown
const openDropdowns = new Set();

class Dropdown extends Base {
  static METHODS = ['show', 'hide', 'toggle', 'update', 'dispose'];
  static dataOptions = { autoClose: oneOf(true, false, 'inside', 'outside') };
  static positionsPopup = true;

  get menu() {
    if (this._open) return this._open.menu;
    const toggle = this._element;
    const next = toggle.nextElementSibling;
    return next?.classList.contains('dropdown-menu') ? next : toggle.parentElement?.querySelector('.dropdown-menu') || null;
  }

  get shown() {
    return Boolean(this.menu?.classList.contains('show'));
  }

  toggle() {
    if (this.shown) this.hide();
    else this.show();
  }

  show() {
    const toggle = this._element;
    const menu = this.menu;
    if (!menu || this.shown || disabled(toggle)) return;
    if (!this.allow(toggle, 'show', 'dropdown', { relatedTarget: toggle })) return;
    for (const other of [...openDropdowns]) if (!other.menu?.contains(toggle)) other.hide();
    menu.classList.add('show');
    toggle.classList.add('show');
    toggle.parentElement.classList.add('show');
    toggle.setAttribute('aria-expanded', 'true');
    const undismiss = dismissable(
      menu,
      () => {
        this.hide();
        if (!this._open && !this._disposed) toggle.focus();
      },
      { anchor: toggle },
    );
    this._open = { menu, host: toggle.parentElement, undismiss };
    openDropdowns.add(this);
    watch(this, true);
    this.fit(menu);
    fire(toggle, 'shown', 'dropdown', { relatedTarget: toggle });
  }

  update() {
    if (this.shown) this.fit(this.menu);
  }

  // Keeps the menu inside the viewport: flips it upwards or aligns it to the other edge.
  fit(menu) {
    const rect = menu.getBoundingClientRect();
    const host = this._element.parentElement.getBoundingClientRect();
    if (rect.bottom > innerHeight && host.top > rect.height) {
      menu.style.top = 'auto';
      menu.style.bottom = '100%';
    }
    if (rect.right > innerWidth) {
      menu.style.left = 'auto';
      menu.style.right = '0';
    } else if (rect.left < 0) {
      menu.style.left = '0';
      menu.style.right = 'auto';
    }
  }

  hide() {
    const toggle = this._element;
    if (!this.shown) return;
    if (!this.allow(toggle, 'hide', 'dropdown', { relatedTarget: toggle })) return;
    this.shut();
    fire(toggle, 'hidden', 'dropdown', { relatedTarget: toggle });
  }

  // Works on the menu and container remembered at show(): the toggle may already be out of the page.
  shut() {
    const toggle = this._element;
    const { menu, host, undismiss } = this._open || { menu: this.menu, host: toggle.parentElement };
    this._open = null;
    undismiss?.();
    menu?.classList.remove('show');
    host?.classList.remove('show');
    toggle.classList.remove('show');
    toggle.setAttribute('aria-expanded', 'false');
    for (const side of ['top', 'bottom', 'left', 'right']) menu?.style.removeProperty(side);
    openDropdowns.delete(this);
    watch(this, false);
  }

  dispose() {
    if (this._open) this.shut();
    super.dispose();
  }

  items() {
    return [...(this.menu?.querySelectorAll('.dropdown-item') || [])].filter((item) => !disabled(item) && item.offsetParent);
  }
}

// ── Tab
const TAB_TOGGLES = `${toggles('tab')}, ${toggles('pill')}, ${toggles('list')}`;

class Tab extends Base {
  static METHODS = ['show', 'dispose'];

  show() {
    const el = this._element;
    if (el.classList.contains('active') || disabled(el)) return;
    const list = el.closest('.nav, .list-group, [role="tablist"]');
    const previous = list ? [...list.querySelectorAll('.active')].find((node) => node.matches(TAB_TOGGLES)) || null : null;
    if (previous && !this.allow(previous, 'hide', 'tab', { relatedTarget: el })) return;
    if (!this.allow(el, 'show', 'tab', { relatedTarget: previous })) return;

    if (previous) {
      previous.classList.remove('active');
      previous.setAttribute('aria-selected', 'false');
      previous.setAttribute('tabindex', '-1');
      targetsOf(previous)[0]?.classList.remove('active', 'show');
    }
    el.classList.add('active');
    el.setAttribute('aria-selected', 'true');
    el.removeAttribute('tabindex');
    const pane = targetsOf(el)[0];
    if (pane) {
      pane.classList.add('active');
      reflow(pane);
      pane.classList.add('show');
    }
    if (previous) fire(previous, 'hidden', 'tab', { relatedTarget: el });
    fire(el, 'shown', 'tab', { relatedTarget: previous });
  }
}

// ── Layers shared by Modal and Offcanvas
const layers = [];
let held = 0;

function lock() {
  lockScroll();
  if (!held++) document.body.classList.add('modal-open');
  return () => {
    unlockScroll();
    if (!--held) document.body.classList.remove('modal-open');
  };
}

function addBackdrop(className) {
  const el = document.createElement('div');
  el.className = `${className} fade`;
  document.body.append(el);
  reflow(el);
  el.classList.add('show');
  return el;
}

function removeBackdrop(el) {
  if (!el) return;
  el.classList.remove('show');
  settled(el, () => el.remove());
}

function trapFocus(event, container) {
  const nodes = tabbables(container);
  if (!nodes.length) {
    event.preventDefault();
    container.focus();
    return;
  }
  const first = nodes[0];
  const last = nodes[nodes.length - 1];
  const active = document.activeElement;
  if (event.shiftKey && (active === first || !container.contains(active))) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (active === last || !container.contains(active))) {
    event.preventDefault();
    first.focus();
  }
}

class Layer extends Base {
  static METHODS = ['toggle', 'dispose'];

  get shown() {
    return Boolean(this._shown);
  }

  // Blocks the page behind it (a scrollable offcanvas doesn't): focus stays inside.
  get blocking() {
    return this.shown && Boolean(this._unlock);
  }

  toggle(relatedTarget) {
    if (this.shown) this.hide();
    else this.show(relatedTarget);
  }

  open(relatedTarget, modal = true) {
    const el = this._element;
    this._shown = true;
    this._restore = relatedTarget instanceof Element ? relatedTarget : document.activeElement;
    layers.push(this);
    watch(this, true);
    this._undismiss = dismissable(el, () => this.dismiss(true), { anchor: this._restore, modal });
    el.removeAttribute('aria-hidden');
    if (modal) el.setAttribute('aria-modal', 'true');
    el.setAttribute('role', 'dialog');
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  }

  close() {
    const el = this._element;
    this._shown = false;
    const index = layers.indexOf(this);
    if (index > -1) layers.splice(index, 1);
    watch(this, false);
    this._undismiss?.();
    el.setAttribute('aria-hidden', 'true');
    el.removeAttribute('aria-modal');
    el.removeAttribute('role');
    const restore = this._restore;
    this._restore = null;
    if (restore?.isConnected) restore.focus({ preventScroll: true });
  }

  focus() {
    (this._element.querySelector('[autofocus]') || this._element).focus({ preventScroll: true });
  }

  // Backdrop click or Esc on a layer that must not close this way.
  refuse() {
    const kind = this.constructor.kind;
    fire(this._element, 'hidePrevented', kind);
    if (kind !== 'modal') return;
    this._element.classList.add('modal-static');
    setTimeout(() => this._element.classList.remove('modal-static'), 300);
  }

  dismiss(byKey) {
    const backdrop = this.option('backdrop', true);
    if (!byKey && backdrop === false) return;
    if (byKey ? this.option('keyboard', true) === false : backdrop === 'static') this.refuse();
    else this.hide();
  }

  hold() {
    if (!this._unlock) this._unlock = lock();
  }

  free() {
    this._unlock?.();
    this._unlock = null;
  }

  // Closes at once, without events or a transition: for dispose() and for an element removed from the page.
  release() {
    if (this.shown) {
      this._element.classList.remove('show');
      this._backdrop?.remove();
      this._backdrop = null;
      this.close();
    }
    this.free();
  }

  dispose() {
    this.release();
    super.dispose();
  }
}

// ── Modal
class Modal extends Layer {
  static METHODS = ['show', 'hide', 'toggle', 'handleUpdate', 'dispose'];
  static dataOptions = layerOptions;

  static kind = 'modal';

  afterFocus(operation, done) {
    // Focus handlers can reopen and even close the modal again. A stale
    // operation must not replace the newer timer or complete its transition.
    const current = () => this._operation === operation && !this._disposed;
    if (!current()) return;
    const el = this._element;
    this.after(el.querySelector('.modal-dialog') || el, () => {
      if (current()) done();
    });
  }

  show(relatedTarget) {
    const el = this._element;
    if (this.shown) return;
    if (!this.allow(el, 'show', 'modal', { relatedTarget })) return;
    const operation = (this._operation = {});
    this.open(relatedTarget);
    this.hold();
    el.style.display = 'block';
    el.scrollTop = 0;
    if (this.option('backdrop', true) !== false) this._backdrop = addBackdrop('modal-backdrop');
    reflow(el);
    el.classList.add('show');
    this.focus();
    this.afterFocus(operation, () => fire(el, 'shown', 'modal', { relatedTarget }));
  }

  hide() {
    const el = this._element;
    if (!this.shown) return;
    if (!this.allow(el, 'hide', 'modal', {})) return;
    const operation = (this._operation = {});
    el.classList.remove('show');
    removeBackdrop(this._backdrop);
    this._backdrop = null;
    this.close();
    this.afterFocus(operation, () => {
      this.free();
      el.style.display = 'none';
      fire(el, 'hidden', 'modal');
    });
  }

  release() {
    if (this.shown || this._unlock) this._element.style.display = 'none';
    super.release();
  }

  handleUpdate() {}
}

// ── Offcanvas
class Offcanvas extends Layer {
  static METHODS = ['show', 'hide', 'toggle', 'dispose'];
  static dataOptions = { ...layerOptions, scroll: isBoolean };

  static kind = 'offcanvas';

  show(relatedTarget) {
    const el = this._element;
    if (this.shown) return;
    if (!this.allow(el, 'show', 'offcanvas', { relatedTarget })) return;
    const scroll = this.option('scroll', false) === true;
    const backdrop = this.option('backdrop', true);
    this.open(relatedTarget, !scroll || backdrop !== false);
    if (!scroll) this.hold();
    if (backdrop !== false) {
      this._backdrop = addBackdrop('offcanvas-backdrop');
      this._backdrop.addEventListener('click', () => this.dismiss(false));
    }
    el.classList.add('show');
    this.focus();
    this.after(el, () => fire(el, 'shown', 'offcanvas', { relatedTarget }));
  }

  hide() {
    const el = this._element;
    if (!this.shown) return;
    if (!this.allow(el, 'hide', 'offcanvas', {})) return;
    el.classList.remove('show');
    removeBackdrop(this._backdrop);
    this._backdrop = null;
    this.close();
    this.after(el, () => {
      this.free();
      fire(el, 'hidden', 'offcanvas');
    });
  }
}

// ── Alert
class Alert extends Base {
  static METHODS = ['close', 'dispose'];

  close() {
    const el = this._element;
    if (!this.allow(el, 'close', 'alert', {})) return;
    el.classList.remove('show');
    this.after(el, () => {
      fire(el, 'closed', 'alert');
      el.remove();
      this.dispose();
    });
  }
}

// ── Tooltip and Popover
let tipCount = 0;

// HTML that came from an attribute (a CMS, a user) is reduced to harmless formatting, like in Bootstrap.
const SAFE_TAGS = new Set('a b br code div em h1 h2 h3 h4 h5 h6 hr i img li ol p pre s small span strong sub sup u ul'.split(' '));
const SAFE_ATTRIBUTES = table({ a: ['href', 'target', 'title', 'rel'], img: ['src', 'alt', 'title', 'width', 'height'] });
const SAFE_GLOBAL = ['class', 'dir', 'id', 'lang', 'role'];
const SAFE_URL = /^(?:(?:https?|mailto|tel):|[^#&/:?]*(?:[#/?]|$))/i;

function sanitized(html) {
  const body = new DOMParser().parseFromString(String(html), 'text/html').body;
  for (const el of [...body.querySelectorAll('*')]) {
    const tag = el.localName;
    if (!SAFE_TAGS.has(tag)) {
      el.remove();
      continue;
    }
    for (const { name, value } of [...el.attributes]) {
      const known = SAFE_GLOBAL.includes(name) || /^aria-[\w-]+$/.test(name) || Boolean(SAFE_ATTRIBUTES[tag]?.includes(name));
      const address = name === 'href' || name === 'src';
      if (!known || (address && !SAFE_URL.test(value.trim()))) el.removeAttribute(name);
    }
  }
  return [...body.childNodes];
}

// Elements whose tooltip was disposed from code: the attribute alone doesn't bring it back.
const retired = table({ tooltip: new WeakSet(), popover: new WeakSet() });

function placeTip(tip, reference, wanted, kind) {
  const rtl = getComputedStyle(reference).direction === 'rtl';
  const sides = table({ top: 'top', bottom: 'bottom', left: 'left', right: 'right', start: rtl ? 'right' : 'left', end: rtl ? 'left' : 'right' });
  const opposite = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };
  let side = sides[wanted] || 'top';
  const rect = reference.getBoundingClientRect();
  const width = tip.offsetWidth;
  const height = tip.offsetHeight;
  const gap = 8;
  const room = { top: rect.top, bottom: innerHeight - rect.bottom, left: rect.left, right: innerWidth - rect.right };
  const vertical = (name) => name === 'top' || name === 'bottom';
  if (room[side] < (vertical(side) ? height : width) + gap && room[opposite[side]] > room[side]) side = opposite[side];

  let x = rect.left + rect.width / 2 - width / 2;
  let y = rect.top + rect.height / 2 - height / 2;
  if (side === 'top') y = rect.top - height - gap;
  if (side === 'bottom') y = rect.bottom + gap;
  if (side === 'left') x = rect.left - width - gap;
  if (side === 'right') x = rect.right + gap;
  const left = Math.min(Math.max(x, 4), Math.max(4, innerWidth - width - 4));
  const top = Math.min(Math.max(y, 4), Math.max(4, innerHeight - height - 4));
  const parent = tip.offsetParent;
  const box = parent && getComputedStyle(parent).position !== 'static' ? parent.getBoundingClientRect() : null;
  tip.style.left = `${box ? left - box.left - parent.clientLeft + parent.scrollLeft : left + scrollX}px`;
  tip.style.top = `${box ? top - box.top - parent.clientTop + parent.scrollTop : top + scrollY}px`;
  tip.style.setProperty('--pl-arrow-x', `${rect.left + rect.width / 2 - left}px`);
  tip.style.setProperty('--pl-arrow-y', `${rect.top + rect.height / 2 - top}px`);
  tip.dataset.plPlacement = side;
  const logical = vertical(side) ? side : (side === 'left') !== rtl ? 'start' : 'end';
  for (const name of ['top', 'bottom', 'start', 'end']) tip.classList.toggle(`bs-${kind}-${name}`, name === logical);
  tip.dataset.side = side;
}

class Tooltip extends Base {
  static METHODS = ['show', 'hide', 'toggle', 'enable', 'disable', 'toggleEnabled', 'update', 'setContent', 'dispose'];
  static dataOptions = tipOptions;
  static positionsPopup = true;

  static kind = 'tooltip';
  static trigger = 'hover focus';
  static placement = 'top';

  constructor(element, config) {
    super(element, config);
    const el = this._element;
    if (!el || !this._fresh) return;
    retired[this.constructor.kind].delete(el);
    const title = el.getAttribute('title');
    if (title) {
      el.setAttribute('data-bs-original-title', title);
      el.removeAttribute('title');
      if (!el.hasAttribute('aria-label') && !el.textContent.trim()) el.setAttribute('aria-label', title);
    }
    this._enabled = true;
    const on = (type, handler) => this.listen(el, type, handler);
    if (this.triggers.includes('click')) on('click', () => {
      const active = this._hover || this._focus ? this._click : this._scheduledTip ?? this.shown;
      this.triggerTip('click', !active);
    });
    if (this.triggers.includes('hover')) {
      on('mouseenter', () => this.triggerTip('hover', true));
      on('mouseleave', () => this.triggerTip('hover', false));
    }
    if (this.triggers.includes('focus')) {
      on('focusin', () => this.triggerTip('focus', true));
      on('focusout', () => this.triggerTip('focus', false));
    }
    this._update = () => this.update();
  }

  get triggers() {
    return String(this.option('trigger', this.constructor.trigger)).split(/\s+/);
  }

  get shown() {
    return Boolean(this.tip?.isConnected) && !this._hiding;
  }

  triggerTip(trigger, held) {
    if (held && !this._enabled) return;
    this[`_${trigger}`] = held;
    const show = Boolean(this._hover || this._focus || this._click);
    if (show === this._scheduledTip) return;
    this.cancelTipDelay();
    if (show === this.shown || (show && !this._enabled)) return;

    let delay = this.option('delay', 0);
    if (typeof delay === 'string') delay = jsonObject(delay) ?? Number(delay);
    const state = show ? 'show' : 'hide';
    const duration = delay && typeof delay === 'object'
      ? Object.hasOwn(delay, state) && delay[state]
      : delay;
    if (!validTime(duration) || duration === 0) {
      this[state]();
      return;
    }

    this._scheduledTip = show;
    watch(this, true);
    this._tipDelay = setTimeout(() => {
      this.cancelTipDelay();
      if (this._element.isConnected) this[state]();
      else this.dispose();
    }, duration);
  }

  cancelTipDelay() {
    if (this._scheduledTip === undefined) return;
    this._scheduledTip = undefined;
    clearTimeout(this._tipDelay);
    watch(this, Boolean(this.tip?.isConnected));
  }

  text(name) {
    const value = this.value(name);
    return typeof value === 'function' ? value.call(this._element, this._element) : value;
  }

  tipContent(name, fallback) {
    const fromScript = this._config[name] != null;
    const value = this.text(name);
    return value == null ? { value: fallback() ?? '', trusted: false } : { value, trusted: fromScript };
  }

  title() {
    const el = this._element;
    return this.tipContent('title', () => el.getAttribute('data-bs-original-title') ?? el.getAttribute('data-original-title'));
  }

  hasContent() {
    return Boolean(this.title().value);
  }

  // HTML only with `html: true` set from JavaScript; content read from an attribute is sanitized first.
  fill(node, content, trusted) {
    if (!node) return;
    if (content instanceof Node) return node.replaceChildren(content);
    const text = String(content ?? '');
    if (this._config.html !== true) return node.replaceChildren(text);
    try {
      if (trusted) node.innerHTML = text;
      else node.replaceChildren(...sanitized(text));
    } catch {
      node.replaceChildren(text);
    }
  }

  build() {
    const title = this.title();
    if (!this.canShow()) return null;
    const tip = document.createElement('div');
    tip.className = 'tooltip fade';
    tip.innerHTML = '<div class="tooltip-arrow"></div><div class="tooltip-inner"></div>';
    this.fill(tip.lastChild, title.value, title.trusted);
    return tip;
  }

  canShow() {
    if (this._disposed) return false;
    if (this._element.isConnected) return this._enabled;
    // Let synchronous and microtask DOM moves finish before retiring a detached trigger.
    this._detachCheck ||= setTimeout(() => {
      this._detachCheck = 0;
      if (this._element.isConnected) return;
      this._gone = true;
      this.dispose();
    });
    return false;
  }

  show() {
    if (this._showing || this._disposed || !this._enabled || !this._element?.isConnected) return;
    this._showing = true;
    let tip;
    try {
      tip = this.showTip();
    } finally {
      this._showing = false;
    }
    if (!tip) return;
    const kind = this.constructor.kind;
    this.after(tip, () => this.shown && fire(this._element, 'shown', kind));
  }

  showTip() {
    const el = this._element;
    const kind = this.constructor.kind;
    const hasContent = this.hasContent();
    if (!this.canShow() || !hasContent) return;
    this.cancelTipDelay();
    if (this.tip?.isConnected) {
      if (this._hiding) {
        clearTimeout(this._step);
        this._hiding = false;
        this.tip.classList.add('show');
        this.registerTip(this.tip);
      }
      return;
    }
    this.remove();
    const allowed = this.allow(el, 'show', kind, {});
    if (!this.canShow() || !allowed) return;
    const tip = this.build();
    if (!this.canShow() || !tip) return;
    this.tip = tip;
    tip.id = `${kind}-${++tipCount}`;
    tip.setAttribute('role', 'tooltip');
    const container = this._config.container;
    // Inside a native modal dialog the tip must be in the dialog: the rest of the page is under its layer.
    const explicit = find(container);
    if (explicit) explicit.append(tip);
    else this._layerContext = connectLayerContext(tip, el, el.closest('dialog[open]') || document.body, { onChange: () => this.update() });
    if (!this.canShow()) {
      this.remove();
      return;
    }
    watch(this, true);
    this._descriptionId = tip.id;
    el.setAttribute('aria-describedby', [el.getAttribute('aria-describedby'), this._descriptionId].filter(Boolean).join(' '));
    addEventListener('scroll', this._update, { capture: true, passive: true });
    addEventListener('resize', this._update);
    this.registerTip(tip);
    fire(el, 'inserted', kind);
    if (!this.canShow()) {
      this.remove();
      return;
    }
    if (this.tip !== tip || !this.shown) return;
    this.update();
    if (!this.canShow()) {
      this.remove();
      return;
    }
    if (this.tip !== tip || !this.shown) return;
    reflow(tip);
    tip.classList.add('show');
    return tip;
  }

  registerTip(tip) {
    const anchor = this._element;
    const dialog = anchor.closest('dialog:modal');
    const el = dialog && !dialog.contains(tip) ? anchor : tip;
    this._undismiss = dismissable(el, () => this.hide(), { anchor, first: this.constructor.kind === 'tooltip' ? 1 : 0 });
  }

  hide() {
    this.cancelTipDelay();
    const el = this._element;
    const kind = this.constructor.kind;
    const tip = this.tip;
    if (!tip?.isConnected || this._hiding) {
      this._click = false;
      return;
    }
    if (!this.allow(el, 'hide', kind, {})) return;
    this._hover = this._focus = this._click = false;
    this._hiding = true;
    this._undismiss?.();
    this._undismiss = null;
    tip.classList.remove('show');
    this.after(tip, () => {
      if (!this._hiding) return;
      this.remove();
      fire(el, 'hidden', kind);
    });
  }

  remove() {
    const el = this._element;
    this._hiding = false;
    const tip = this.tip;
    if (!tip) return;
    this.tip = null;
    this._undismiss?.();
    this._undismiss = null;
    watch(this, this._scheduledTip !== undefined);
    const descriptions = (el.getAttribute('aria-describedby') || '').match(/[^\t\n\f\r ]+/g) || [];
    if (descriptions.includes(this._descriptionId)) {
      const remaining = descriptions.filter((id) => id !== this._descriptionId);
      if (remaining.length) el.setAttribute('aria-describedby', remaining.join(' '));
      else el.removeAttribute('aria-describedby');
    }
    this._descriptionId = null;
    removeEventListener('scroll', this._update, { capture: true });
    removeEventListener('resize', this._update);
    this._layerContext?.remove();
    this._layerContext = null;
    tip.remove();
  }

  toggle() {
    if (this.shown) this.hide();
    else this.show();
  }

  update() {
    const tip = this.tip;
    if (!tip?.isConnected) return;
    const placement = String(this.text('placement') ?? this.constructor.placement);
    if (this.tip === tip && tip.isConnected && this._element.isConnected) {
      placeTip(tip, this._element, placement, this.constructor.kind);
    }
  }

  enable() {
    this._enabled = true;
  }

  disable() {
    this._enabled = false;
    if (this._scheduledTip === true) this.cancelTipDelay();
    if (!this.shown) this._click = false;
  }

  toggleEnabled() {
    if (this._enabled) this.disable();
    else this.enable();
  }

  setContent(content) {
    const names = table({ '.tooltip-inner': 'title', '.popover-header': 'title', '.popover-body': 'content' });
    for (const [selector, value] of Object.entries(content || {})) {
      if (names[selector]) this._config[names[selector]] = value;
      this.fill(this.tip?.querySelector(selector), value, true);
    }
    this.update();
  }

  dispose() {
    const el = this._element;
    clearTimeout(this._detachCheck);
    this.cancelTipDelay();
    if (!this._gone) retired[this.constructor.kind].add(el);
    this.remove();
    const original = el.getAttribute('data-bs-original-title');
    if (original) {
      el.setAttribute('title', original);
      el.removeAttribute('data-bs-original-title');
    }
    super.dispose();
  }
}

class Popover extends Tooltip {
  static dataOptions = { ...tipOptions, content: isString };
  static kind = 'popover';
  static trigger = 'click';
  static placement = 'right';

  content() {
    return this.tipContent('content', () => '');
  }

  hasContent() {
    return Boolean(this.title().value || (this.canShow() && this.content().value));
  }

  build() {
    const title = this.title();
    if (!this.canShow()) return null;
    const content = this.content();
    if (!this.canShow()) return null;
    const tip = document.createElement('div');
    tip.className = 'popover fade';
    tip.innerHTML = '<div class="popover-arrow"></div><h3 class="popover-header"></h3><div class="popover-body"></div>';
    const [, header, body] = tip.children;
    if (title.value) this.fill(header, title.value, title.trusted);
    else header.remove();
    this.fill(body, content.value, content.trusted);
    return tip;
  }
}

const TIPS = table({ tooltip: Tooltip, popover: Popover });

// Bootstrap needs `new bootstrap.Tooltip(el)` for every element; here the first hover, focus or click is enough.
function lazyTip(event, trigger) {
  const el = event.target instanceof Element ? event.target.closest(`${toggles('tooltip')}, ${toggles('popover')}`) : null;
  const Class = el && TIPS[data(el, 'toggle')];
  if (!Class || Class.getInstance(el) || retired[Class.kind].has(el)) return;
  const instance = new Class(el);
  if (!instance.triggers.includes(trigger)) return;
  instance.triggerTip(trigger, true);
}

// ── Toast
class Toast extends Base {
  static METHODS = ['show', 'hide', 'isShown', 'dispose'];
  static dataOptions = { autohide: isBoolean, delay: validTime };

  get shown() {
    return this._element.classList.contains('show');
  }

  isShown() {
    return this.shown;
  }

  show() {
    const el = this._element;
    if (!this.allow(el, 'show', 'toast', {})) return;
    clearTimeout(this._timer);
    if (!this._bound) {
      this._bound = true;
      for (const type of ['mouseenter', 'focusin']) this.listen(el, type, () => clearTimeout(this._timer));
      for (const type of ['mouseleave', 'focusout']) this.listen(el, type, () => this.schedule());
    }
    watch(this, true);
    el.classList.remove('hide');
    el.classList.add('show', 'showing');
    reflow(el);
    el.classList.remove('showing');
    this.after(el, () => {
      fire(el, 'shown', 'toast');
      this.schedule();
    });
  }

  schedule() {
    clearTimeout(this._timer);
    if (!this.shown || this.option('autohide', true) === false) return;
    const delay = Number(this.option('delay', 5000));
    this._timer = setTimeout(() => this.hide(), validTime(delay) ? delay : 5000);
  }

  hide() {
    const el = this._element;
    if (!this.shown || !this.allow(el, 'hide', 'toast', {})) return;
    clearTimeout(this._timer);
    el.classList.add('showing');
    this.after(el, () => {
      el.classList.remove('show', 'showing');
      el.classList.add('hide');
      watch(this, false);
      fire(el, 'hidden', 'toast');
    });
  }

  dispose() {
    clearTimeout(this._timer);
    this._element.classList.remove('showing');
    super.dispose();
  }
}

// ── Carousel
const SLIDE_TO = '[data-bs-slide-to], [data-slide-to]';

class Carousel extends Base {
  static METHODS = ['next', 'prev', 'nextWhenVisible', 'pause', 'cycle', 'to', 'dispose'];
  static dataOptions = {
    interval: (value) => value === false || nonnegativeTime(value),
    keyboard: isBoolean, pause: oneOf(false, 'hover'), ride: oneOf(true, false, 'carousel'),
    touch: isBoolean, wrap: isBoolean,
  };

  constructor(element, config) {
    super(element, config);
    const el = this._element;
    if (!el || !this._fresh) return;
    this._interval = null;
    watch(this, true);
    if (this.option('pause', 'hover') === 'hover') {
      this.listen(el, 'mouseenter', () => this._riding && this.stop());
      this.listen(el, 'mouseleave', () => this._riding && this.cycle());
    }
    if (this.option('keyboard', true) !== false) {
      this.listen(el, 'keydown', (event) => {
        if (event.target.closest('input, textarea, select')) return;
        if (event.key === 'ArrowLeft') this.turn(-1);
        if (event.key === 'ArrowRight') this.turn(1);
      });
    }
    if (this.option('touch', true) !== false) {
      let startX = null;
      this.listen(el, 'pointerdown', (event) => (startX = event.pointerType === 'mouse' ? null : event.clientX));
      this.listen(el, 'pointercancel', () => (startX = null));
      this.listen(el, 'pointerup', (event) => {
        const moved = startX === null ? 0 : event.clientX - startX;
        startX = null;
        if (Math.abs(moved) > 40) this.turn(moved < 0 ? 1 : -1);
      });
    }
    const ride = this.option('ride', false);
    if (ride === 'carousel' || ride === true) this.cycle();
  }

  get items() {
    return [...this._element.querySelectorAll('.carousel-item')].filter((item) => item.closest('.carousel') === this._element);
  }

  // Arrow keys and swipes follow the reading direction.
  turn(step) {
    this.slide(getComputedStyle(this._element).direction === 'rtl' ? -step : step);
  }

  next() {
    this.slide(1);
  }

  prev() {
    this.slide(-1);
  }

  nextWhenVisible() {
    if (!document.hidden && this._element.offsetParent) this.next();
  }

  to(index) {
    const target = Number(index);
    if (Number.isInteger(target) && target >= 0 && target < this.items.length) this.slide(0, target);
  }

  stop() {
    clearInterval(this._interval);
    this._interval = null;
  }

  pause() {
    this._riding = false;
    this.stop();
  }

  cycle() {
    this.stop();
    this._riding = true;
    const active = this.items.find((item) => item.classList.contains('active'));
    const interval = (active && data(active, 'interval')) ?? this.option('interval', 5000);
    const delay = Number(interval);
    if (nonnegativeTime(delay) && delay > 0) this._interval = setInterval(() => this.nextWhenVisible(), Math.min(delay, MAX_TIMER_DELAY));
  }

  slide(step, target) {
    const el = this._element;
    const items = this.items;
    if (this._sliding || items.length < 2) return;
    const current = items.find((item) => item.classList.contains('active')) || items[0];
    const from = items.indexOf(current);
    let to = target ?? from + step;
    if (to < 0 || to >= items.length) {
      if (this.option('wrap', true) === false) return;
      to = (to + items.length) % items.length;
    }
    if (to === from) return;
    const forward = target === undefined ? step > 0 : to > from;
    const next = items[to];
    const detail = { relatedTarget: next, direction: forward ? 'left' : 'right', from, to };
    if (!this.allow(el, 'slide', 'carousel', detail)) return;

    for (const indicator of el.querySelectorAll(SLIDE_TO)) {
      const on = Number(data(indicator, 'slide-to')) === to;
      indicator.classList.toggle('active', on);
      if (on) indicator.setAttribute('aria-current', 'true');
      else indicator.removeAttribute('aria-current');
    }

    const finish = () => {
      current.classList.remove('active');
      next.classList.add('active');
      fire(el, 'slid', 'carousel', detail);
      if (this._interval) this.cycle();
    };
    if (!el.classList.contains('slide') || matchMedia('(prefers-reduced-motion: reduce)').matches) return finish();

    const order = forward ? 'carousel-item-next' : 'carousel-item-prev';
    const way = forward ? 'carousel-item-start' : 'carousel-item-end';
    this._sliding = true;
    next.classList.add(order);
    reflow(next);
    current.classList.add(way);
    next.classList.add(way);
    const land = () => {
      next.classList.remove(order, way);
      current.classList.remove(way);
      this._sliding = false;
      this._land = null;
    };
    this._land = () => {
      land();
      current.classList.remove('active');
      next.classList.add('active');
    };
    this.after(current, () => {
      land();
      finish();
    });
  }

  dispose() {
    this.pause();
    this._land?.();
    super.dispose();
  }
}

// ── ScrollSpy
class ScrollSpy extends Base {
  static METHODS = ['refresh', 'dispose'];
  static dataOptions = { target: isSelector, offset: Number.isFinite };

  constructor(element, config) {
    super(element, config);
    const el = this._element;
    if (!el || !this._fresh) return;
    this._scroller = el === document.body || el === document.documentElement ? window : el;
    this._queue = () => {
      if (this._frame) return;
      this._frame = requestAnimationFrame(() => {
        this._frame = 0;
        this.refresh();
      });
    };
    this.listen(this._scroller, 'scroll', this._queue, { passive: true });
    this.listen(window, 'resize', this._queue);
    watch(this, true);
    this.refresh();
  }

  refresh() {
    const el = this._element;
    const target = this.option('target', null);
    const nav = find(target);
    if (!nav) return;
    const page = this._scroller === window;
    const base = page ? 0 : el.getBoundingClientRect().top;
    const box = page ? document.documentElement : el;
    // A section scrolled to by its link stops below the scroll padding, not at the very top.
    const offset = (Number(this.option('offset', 10)) || 10) + (parseFloat(getComputedStyle(box).scrollPaddingTop) || 0);
    const atEnd = Math.ceil((page ? scrollY + innerHeight : el.scrollTop + el.clientHeight) + 1) >= box.scrollHeight;

    let current = null;
    let best = -Infinity;
    for (const link of nav.querySelectorAll('a[href*="#"]')) {
      let section = null;
      try {
        section = link.hash.length > 1 ? document.getElementById(decodeURIComponent(link.hash.slice(1))) : null;
      } catch {
        section = null;
      }
      if (!section || !section.getClientRects().length) continue;
      const top = section.getBoundingClientRect().top - base;
      if (atEnd ? top >= best : top <= offset + 1 && top >= best) {
        best = top;
        current = link;
      }
    }
    if (current === this._active) return;
    this._active = current;
    for (const node of nav.querySelectorAll('.active')) node.classList.remove('active');
    if (!current) return;
    current.classList.add('active');
    current.closest('.dropdown')?.querySelector('.dropdown-toggle')?.classList.add('active');
    fire(el, 'activate', 'scrollspy', { relatedTarget: current });
  }

  dispose() {
    cancelAnimationFrame(this._frame);
    super.dispose();
  }
}

function autoInit() {
  bridge(window.jQuery);
  for (const el of document.querySelectorAll('[data-bs-ride], [data-ride]')) Carousel.getOrCreateInstance(el);
  for (const el of document.querySelectorAll('[data-bs-spy="scroll"], [data-spy="scroll"]')) ScrollSpy.getOrCreateInstance(el);
}

const LAYERS = table({ modal: Modal, offcanvas: Offcanvas });

function onClick(event) {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;

  const dismiss = target.closest(having('dismiss'));
  if (dismiss) {
    const kind = data(dismiss, 'dismiss');
    if (LAYERS[kind]) {
      if (dismiss.matches('a, area')) event.preventDefault();
      LAYERS[kind].getInstance(targetsOf(dismiss)[0] || dismiss.closest(`.${kind}`))?.hide();
      return;
    }
    if (kind === 'alert') {
      const alert = targetsOf(dismiss)[0] || dismiss.closest('.alert');
      if (alert) Alert.getOrCreateInstance(alert).close();
      return;
    }
    if (kind === 'toast') {
      const toast = targetsOf(dismiss)[0] || dismiss.closest('.toast');
      if (toast) Toast.getOrCreateInstance(toast).hide();
      return;
    }
  }

  const slider = target.closest(`[data-bs-slide], [data-slide], ${SLIDE_TO}`);
  if (slider) {
    const carousel = targetsOf(slider)[0] || slider.closest('.carousel');
    if (carousel?.classList.contains('carousel')) {
      event.preventDefault();
      const instance = Carousel.getOrCreateInstance(carousel, { ride: false });
      const index = data(slider, 'slide-to');
      if (index !== null) instance.to(index);
      else if (data(slider, 'slide') === 'prev') instance.prev();
      else instance.next();
      return;
    }
  }

  const trigger = target.closest(having('toggle'));
  const kind = trigger && data(trigger, 'toggle');

  for (const dropdown of [...openDropdowns]) {
    if (kind === 'dropdown' && trigger === dropdown._element) continue;
    const inside = dropdown.menu?.contains(target);
    const auto = dropdown.option('auto-close', true);
    if (auto === false || (inside && auto === 'outside') || (!inside && auto === 'inside')) continue;
    if (inside && target.closest('form, input, select, textarea')) continue;
    dropdown.hide();
  }

  if (!trigger || disabled(trigger)) return;
  if (LAYERS[kind]) {
    if (trigger.matches('a, area')) event.preventDefault();
    const targets = targetsOf(trigger);
    if (!targets.length) return;
    if (kind === 'modal') for (const other of [...layers]) if (other instanceof Modal && !targets.includes(other._element)) other.hide();
    for (const el of targets) LAYERS[kind].getOrCreateInstance(el).toggle(trigger);
  } else if (kind === 'collapse') {
    if (trigger.matches('a') || target.closest('a')) event.preventDefault();
    for (const el of targetsOf(trigger)) Collapse.getOrCreateInstance(el, { toggle: false }).toggle();
  } else if (kind === 'dropdown') {
    event.preventDefault();
    Dropdown.getOrCreateInstance(trigger).toggle();
  } else if (kind === 'tab' || kind === 'pill' || kind === 'list') {
    event.preventDefault();
    Tab.getOrCreateInstance(trigger).show();
  } else if (kind === 'button') {
    trigger.setAttribute('aria-pressed', String(trigger.classList.toggle('active')));
  } else if (kind === 'tooltip' || kind === 'popover') {
    lazyTip(event, 'click');
  }
}

const linkedTo = (id) => `[aria-describedby~="${id}"], [aria-controls~="${id}"], [aria-owns~="${id}"], [popovertarget="${id}"]`;

// What belongs to a blocking layer although it sits outside it in the DOM: a native modal dialog above it,
// and a tip or popup — also one opened from another popup — whose trigger is inside the layer.
function belongs(layer, target, seen = new Set()) {
  if (layer.contains(target) || target.closest('dialog:modal')) return true;
  for (let node = target.closest('[id]'); node; node = node.parentElement?.closest('[id]')) {
    if (!node.id || seen.has(node)) continue;
    seen.add(node);
    for (const trigger of document.querySelectorAll(linkedTo(CSS.escape(node.id)))) {
      if (!node.contains(trigger) && belongs(layer, trigger, seen)) return true;
    }
  }
  return false;
}

function onFocusIn(event) {
  const target = event.target instanceof Node ? event.target : null;
  const top = layers[layers.length - 1];
  if (top?.blocking && target instanceof Element && !belongs(top._element, target)) top.focus();
  for (const dropdown of [...openDropdowns]) {
    if (!target || dropdown._element.contains(target) || dropdown.menu?.contains(target)) continue;
    const auto = dropdown.option('auto-close', true);
    if (auto !== false && auto !== 'inside') dropdown.hide();
  }
}

// A press that starts inside the dialog and ends on the backdrop (text selection) must not close it.
let pressed = null;

function onBackdropClick(event) {
  const top = layers[layers.length - 1];
  if (top instanceof Modal && event.target === top._element && pressed === top._element) top.dismiss(false);
}

function onKeydown(event) {
  const target = event.target instanceof Element ? event.target : null;
  const top = layers[layers.length - 1];
  if (top?.blocking && event.key === 'Tab') {
    // A popup that belongs to the layer moves focus on its own.
    if (!target || top._element.contains(target) || !belongs(top._element, target)) trapFocus(event, top._element);
    return;
  }

  // Esc goes through dismissable().
  if (!target || event.key === 'Escape') return;

  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    const toggle = target.closest(toggles('dropdown'));
    const dropdown = toggle ? Dropdown.getOrCreateInstance(toggle) : [...openDropdowns].find((item) => item.menu?.contains(target));
    if (!dropdown || target.closest('input, textarea, select')) return;
    event.preventDefault();
    dropdown.show();
    const items = dropdown.items();
    if (!items.length) return;
    const step = event.key === 'ArrowDown' ? 1 : -1;
    const index = items.indexOf(document.activeElement);
    items[index < 0 ? (step > 0 ? 0 : items.length - 1) : (index + step + items.length) % items.length].focus();
    return;
  }

  const keys = table({ ArrowLeft: -1, ArrowRight: 1, Home: 'first', End: 'last' });
  if (event.key in keys && target.matches(TAB_TOGGLES)) {
    const tabs = [...(target.closest('.nav, .list-group, [role="tablist"]')?.querySelectorAll(TAB_TOGGLES) || [])].filter((tab) => !disabled(tab));
    if (tabs.length < 2) return;
    event.preventDefault();
    const move = keys[event.key];
    const rtl = getComputedStyle(target).direction === 'rtl' ? -1 : 1;
    const next = move === 'first' ? tabs[0] : move === 'last' ? tabs[tabs.length - 1] : tabs[(tabs.indexOf(target) + move * rtl + tabs.length) % tabs.length];
    next.focus();
    Tab.getOrCreateInstance(next).show();
  }
}

const plugins = {
  modal: [Modal, (instance, config) => config.show !== false && instance.show()],
  collapse: [Collapse],
  dropdown: [Dropdown],
  tab: [Tab],
  offcanvas: [Offcanvas],
  alert: [Alert],
  tooltip: [Tooltip],
  popover: [Popover],
  toast: [Toast],
  scrollspy: [ScrollSpy],
  carousel: [Carousel, (instance) => instance.cycle()],
};
const pluginNames = Object.keys(plugins);
const bridged = new WeakSet();

// Bootstrap assigns its class's own jQuery interface, with the constructor attached.
function hasBootstrapPlugins($) {
  const fn = typeof $ === 'function' && $.fn;
  return !!fn && pluginNames.some((name) => {
    const plugin = fn[name];
    if (typeof plugin !== 'function') return false;
    const Class = plugin.Constructor;
    return typeof Class === 'function' &&
      ((Class._jQueryInterface === plugin && /^4\./.test(Class.VERSION)) ||
        (Class.jQueryInterface === plugin && /^5\./.test(Class.VERSION)));
  });
}

// $('#id').modal('show') and friends — the Bootstrap 4 way.
function bridge($) {
  if (typeof $ !== 'function' || !$.fn || bridged.has($.fn)) return;
  bridged.add($.fn);
  const plugin = (Class, initial) =>
    function (argument, ...rest) {
      if (!active()) return this;
      return this.each(function () {
        const config = typeof argument === 'object' && argument ? argument : {};
        const fresh = !Class.getInstance(this);
        const instance = Class.getOrCreateInstance(this, typeof argument === 'string' ? { ...config, toggle: false } : config);
        const method = argument === 'destroy' ? 'dispose' : argument;
        if (typeof argument === 'string') Class.METHODS.includes(method) && instance[method](...rest);
        else if (typeof argument === 'number') instance.to?.(argument);
        else if (fresh) initial?.(instance, config);
      });
    };
  for (const name of pluginNames) {
    if (name in $.fn) continue;
    const [Class, initial] = plugins[name];
    const fn = plugin(Class, initial);
    fn.Constructor = Class;
    fn.plossy = true;
    fn.noConflict = () => {
      if ($.fn[name] === fn) delete $.fn[name];
      return fn;
    };
    $.fn[name] = fn;
  }
}

// A missing target has no registration or resources. It uses the same inert public surface as a disposed instance.
for (const Class of [Alert, Carousel, Collapse, Dropdown, Layer, Modal, Offcanvas, ScrollSpy, Tab, Toast, Tooltip]) {
  for (const name of Class.METHODS) {
    if (!Object.hasOwn(Class.prototype, name)) continue;
    const method = Class.prototype[name];
    Class.prototype[name] = function (...args) {
      if (this._element && !this._disposed) return method.apply(this, args);
      if (name === 'isShown') return false;
    };
  }
}

const adapter = { Alert, Carousel, Collapse, Dropdown, Modal, Offcanvas, Popover, ScrollSpy, Tab, Toast, Tooltip, plossy: true };

// Real Bootstrap on the page (5: window.bootstrap, 4: jQuery plugins) keeps handling its own markup —
// also when it loads after the adapter.
const present = typeof window !== 'undefined' && (
  (Object.hasOwn(window, 'bootstrap') && window.bootstrap &&
    !(window.bootstrap instanceof Element) && !(window.bootstrap instanceof HTMLCollection)) ||
  hasBootstrapPlugins(window.jQuery)
);
const active = () => window.bootstrap === adapter && !hasBootstrapPlugins(window.jQuery);
// Bootstrap took over: what the adapter still holds open is closed, the rest is Bootstrap's.
const release = () => {
  for (const item of [...live]) item.dispose();
};
const guarded = (handler) => (event) => {
  if (active()) {
    bridge(window.jQuery);
    return handler(event);
  }
  release();
};

if (typeof window !== 'undefined' && !present) {
  window.bootstrap = adapter;
  document.addEventListener('click', () => {
    // Bootstrap 5 handles data API clicks in capture. Clear any Plossy widgets first.
    if (live.size && !active()) release();
  }, true);
  document.addEventListener('click', guarded(onClick));
  document.addEventListener('click', guarded(onBackdropClick));
  document.addEventListener('mousedown', (event) => (pressed = event.target), true);
  // On window: after every handler on the document, so a key they handled is seen as handled.
  addEventListener('keydown', guarded(onKeydown));
  document.addEventListener('mouseover', guarded((event) => lazyTip(event, 'hover')));
  document.addEventListener('focusin', guarded((event) => lazyTip(event, 'focus')));
  document.addEventListener('focusin', guarded(onFocusIn));
  bridge(window.jQuery);
  const ready = () => active() && autoInit();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready);
  else ready();
  const syncLibraries = () => active() ? bridge(window.jQuery) : release();
  addEventListener('load', syncLibraries);
  // Dynamically loaded jQuery or Bootstrap may arrive after the page's load event.
  document.addEventListener('load', (event) => {
    if (event.target instanceof HTMLScriptElement) syncLibraries();
  }, true);
}

export default adapter;
