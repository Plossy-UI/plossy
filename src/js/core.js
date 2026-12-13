/**
 * Plossy core: component registry, auto-initialization, lifecycle and helpers.
 * Components are `Component` subclasses registered with `register(name, Class)`; they start on
 * `data-pl-{name}` elements, including ones added later. A detached element's instance is destroyed
 * and comes back (same instance, init() again) if the element is re-inserted; moving it within
 * the DOM destroys nothing. UI strings come from locale/*.js through `t()` — never hard-coded.
 */
import en from './locale/en.js';
import { lockScroll, unlockScroll } from './scroll-lock.js';
import { captureFocus, focusables, tabbables } from './focus.js';
import { flushDetached } from './detach.js';
import { prefersReducedMotion, transitionHeight } from './height-transition.js';

const registry = new Map();
/** element → Map(name → live instance) */
const store = new WeakMap();
/** instance → { options, declarative, destroyed }, needed to remount */
const meta = new WeakMap();
/** element → Map(name → instance destroyed on detach, waiting for the element to return) */
const dormant = new WeakMap();
// Native registration identity excludes options other than capture, even when
// a once listener needs a wrapper to release its lifecycle bookkeeping.
const listeners = new WeakMap();
let dormantCount = 0;
let liveCount = 0;
// A dormant element that never returns is garbage-collected; keep the counter in sync.
const dormantGone = typeof FinalizationRegistry === 'function' ? new FinalizationRegistry(() => dormantCount--) : null;
let started = false;
let selector = '';
let observer = null;
let observeAttributes = false;

/** Opts out of auto-destroy: on the detached element or on the container its children are taken from. */
const PERSIST = 'data-pl-persist';
const VISUAL_CLONE = '[data-pl-sortable-clone]';
const connected = (node) => Object.getOwnPropertyDescriptor(Node.prototype, 'isConnected').get.call(node);

export const config = {
  /** Destroy instances of elements removed from the document. */
  autoDestroy: true,
  /** UI language, e.g. 'pl'; null = from the closest [lang]. */
  locale: null,
  /** Overrides for '@m'… in `media` options; otherwise --pl-breakpoint-* from the CSS. */
  breakpoints: {},
  get observeAttributes() {
    return observeAttributes;
  },
  set observeAttributes(value) {
    observeAttributes = !!value;
    observe();
  },
};


export const locales = { en };

const languageTags = new Map();

/** A tag `Intl` accepts ('pl_PL' → 'pl-PL'); an invalid one becomes 'en' instead of a RangeError later. */
function languageTag(tag) {
  let valid = languageTags.get(tag);
  if (valid === undefined) {
    try {
      valid = Intl.getCanonicalLocales(tag.trim().replace(/_/g, '-'))[0] || 'en';
    } catch {
      valid = 'en';
    }
    languageTags.set(tag, valid);
  }
  return valid;
}

/** Language tag: config.locale, closest [lang], <html lang>, 'en'. */
export function langOf(el) {
  if (config.locale) return languageTag(String(config.locale));
  const owner = (el instanceof Element && Element.prototype.closest.call(el, '[lang]')) || document.documentElement;
  return languageTag(Element.prototype.getAttribute.call(owner, 'lang') || 'en');
}

/** Exact match ('pt-br'), then base language ('pt'), then 'en'. */
export function localeOf(el) {
  const tag = langOf(el).toLowerCase();
  if (locales[tag]) return tag;
  const base = tag.split('-')[0];
  return locales[base] ? base : 'en';
}

/**
 * UI string: t('combobox.empty', {}, el). Fills {name} from `vars`; plural objects pick a form by `vars.n`.
 * Missing keys fall back to English.
 */
export function t(key, vars = {}, el = null) {
  const lang = localeOf(el);
  let text = locales[lang][key] ?? locales.en[key] ?? key;
  if (typeof text === 'object') {
    const form = new Intl.PluralRules(lang).select(Number(vars.n) || 0);
    text = text[form] ?? text.other;
  }
  return String(text).replace(/\{(\w+)\}/g, (match, name) => (name in vars ? String(vars[name]) : match));
}

export function addLocale(code, messages) {
  const key = String(code).toLowerCase().replace(/_/g, '-');
  locales[key] = { ...(locales[key] || {}), ...messages };
}

/** Public API (window.Plossy). */
export const api = {};


export const $ = (sel, ctx = document) => typeof sel === 'string'
  ? (ctx instanceof Element ? Element.prototype.querySelector.call(ctx, sel) : ctx.querySelector(sel))
  : sel || null;

export const $$ = (sel, ctx = document) =>
  typeof sel === 'string' ? [...ctx.querySelectorAll(sel)] : sel ? (sel instanceof Element ? [sel] : [...sel]) : [];

let uidCounter = 0;
export const uid = (prefix = 'pl') => `${prefix}-${(++uidCounter).toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

export const camel = (str) => str.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());

export { prefersReducedMotion };

const BREAKPOINTS = { s: 640, m: 960, l: 1200, xl: 1600 };

function breakpoint(name) {
  const own = config.breakpoints?.[name];
  if (own != null && own !== '') return own;
  const css = getComputedStyle(document.documentElement).getPropertyValue(`--pl-breakpoint-${name}`).trim();
  return css || BREAKPOINTS[name] || 0;
}

/** `media` option (px number, '@m', media query) → MediaQueryList or null. */
export function mediaQuery(value) {
  if (value === false || value === null || value === undefined || value === '') return null;
  if (typeof value === 'string' && value.startsWith('@')) {
    value = breakpoint(value.slice(1));
    if (typeof value === 'string' && !/^\d+$/.test(value)) return matchMedia(`(min-width: ${value})`);
  }
  if (typeof value === 'number' || /^\d+$/.test(value)) return matchMedia(`(min-width: ${value}px)`);
  return matchMedia(value);
}

export const isRtl = (el) => getComputedStyle(el).direction === 'rtl';

/**
 * Resolves targets relative to `el`: 'next', 'prev', 'parent', '> .child' or a plain selector.
 */
export function queryTargets(el, target) {
  if (!target) return [];
  if (target instanceof Element) return [target];
  target = String(target).trim();
  if (target === 'next') return el.nextElementSibling ? [el.nextElementSibling] : [];
  if (target === 'prev') return el.previousElementSibling ? [el.previousElementSibling] : [];
  if (target === 'parent') return el.parentElement ? [el.parentElement] : [];
  try {
    if (target.startsWith('>')) return [...el.querySelectorAll(`:scope ${target}`)];
    const root = el.getRootNode?.();
    return [...(root instanceof ShadowRoot ? root : document).querySelectorAll(target)];
  } catch {
    return [];
  }
}


function coerce(value, rule, fallback) {
  value = value.trim();
  const quoted = /^(['"])(.*)\1$/.exec(value);
  if (quoted) return quoted[2];
  if (rule?.values?.includes(value)) return value;
  const defaultType = typeof fallback;
  const types = rule?.type ? [].concat(rule.type) : ['string', 'number', 'boolean'].includes(defaultType) ? [defaultType] : [];
  const parsed = value === 'true' ? true : value === 'false' ? false : value === 'null' ? null :
    value !== '' && Number.isFinite(Number(value)) ? Number(value) : value;
  if (rule?.values?.includes(parsed)) return parsed;
  if (parsed === null && (rule?.nullable || fallback === null)) return null;
  return types.length && !types.includes(typeof parsed) ? value : parsed;
}

/**
 * Parses "key: value; other-key: 2" or JSON. Without any known key, the value goes to `primary`.
 */
export function parseOptions(str, defaults = {}, primary = null, schema = {}) {
  const out = {};
  if (!str || !(str = str.trim())) return out;
  if (str.startsWith('{')) {
    let parsed;
    try {
      parsed = JSON.parse(str);
    } catch {
      return out;
    }
    // Same rule as "key: value": only known options.
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      for (const key of Object.keys(parsed)) if (Object.hasOwn(defaults, key)) out[key] = parsed[key];
    }
    return out;
  }
  const parts = str.split(';');
  let known = false;
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    const idx = part.indexOf(':');
    const key = idx > 0 ? camel(part.slice(0, idx).trim()) : null;
    if (key && Object.hasOwn(defaults, key)) {
      out[key] = coerce(part.slice(idx + 1), schema[key], defaults[key]);
      known = true;
    } else if (i === 0 && primary) {
      out[primary] = coerce(part, schema[primary], defaults[primary]);
    }
  }
  // No known key: the whole value (semicolons included) is the primary option.
  const whole = str.replace(/[;\s]+$/, '');
  if (!known && primary && whole.includes(';')) out[primary] = coerce(whole, schema[primary], defaults[primary]);
  return out;
}


export class Component {
  static defaults = {};
  /** Option that receives a bare attribute value (data-pl-toggle="#target"). */
  static primary = null;
  /** Options accepted only from JavaScript, never from data-pl-* (attributes may hold user content). */
  static scriptOnly = [];
  static literalContent = false;
  /** Address options: from data-pl-* only same-origin addresses are accepted, any address from JavaScript. */
  static sameOrigin = [];
  /**
   * Option rules: { key: { type: 'number', min, max, integer } }, { key: { values: [...] } },
   * { key: { type: 'boolean' | 'string' | 'array' | 'object' | 'function' } }; any rule may add `nullable`
   * and `validate(value, options)` returning true or an error text.
   * Invalid values fall back to the default and out-of-range numbers are clamped — with a console warning.
   */
  static schema = {};

  constructor(el, options = {}) {
    const name = this.constructor.componentName;
    if (!name || registry.get(name) !== this.constructor) throw new TypeError(`[Plossy] ${this.constructor.name}: register the class first — Plossy.register('my-name', ${this.constructor.name}).`);
    if (!(el instanceof Element)) throw new TypeError(`[Plossy] ${name}: the first argument must be an element.`);
    if (store.get(el)?.has(name)) throw new Error(`[Plossy] ${name}: already running on this element — use Plossy.getInstance(el, '${name}').`);
    this.el = el;
    meta.set(this, { options, declarative: Element.prototype.hasAttribute.call(el, `data-pl-${name}`), destroyed: false });
    // destroy() runs once, even when a subclass overrides it.
    const destroy = this.destroy;
    Object.defineProperty(this, 'destroy', {
      configurable: true,
      writable: true,
      value: () => {
        const state = meta.get(this);
        forget(this);
        if (state.destroyed) return;
        state.destroyed = true;
        try {
          destroy.call(this);
        } finally {
          // Base cleanup always runs, even if a subclass throws before super.destroy().
          Component.prototype.destroy.call(this);
        }
      },
    });
    mount(this);
  }

  /** Set instance state here, not in class fields (init() runs again on remount). */
  init() {}

  /**
   * Aborted in destroy(), renewed on remount. Pass it to fetch() and check it after every await.
   */
  get signal() {
    return this._life.signal;
  }

  /** Whether the caller supplied this option through the factory or configure(). */
  _hasScriptOption(key) {
    const options = meta.get(this).options;
    return options != null && Object.hasOwn(options, key);
  }

  _scriptOption(key) {
    return this._hasScriptOption(key) ? meta.get(this).options[key] : undefined;
  }

  /** Resolve declarative addresses at the point of use, before a request can follow a changed base URL. */
  _resolveAddress(key, address) {
    return meta.get(this).addressOptions.has(key) ? sameOrigin(address, this.el.ownerDocument) : address;
  }

  /** A nested declarative or programmatic instance owns its own controls. */
  _owns(node) {
    const name = this.constructor.componentName;
    const attribute = `data-pl-${name}`;
    for (let el = node; el; el = el.parentElement) {
      if (el === this.el) return true;
      if (el.hasAttribute(attribute) || getInstance(el, name)) return false;
    }
    return false;
  }

  /** addEventListener removed in destroy(). Returns a remover. */
  on(target, type, handler, options) {
    if (!target || !handler || meta.get(this)?.destroyed) return () => {};
    const cleanup = this._cleanup;
    const capture = typeof options === 'boolean' ? options : Boolean(options?.capture);
    const signal = options?.signal;
    if (signal?.aborted) return () => {};
    let registration = listeners.get(handler);
    while (registration && (registration.target !== target || registration.type !== type || registration.capture !== capture)) {
      registration = registration.next;
    }
    if (!registration) {
      const listener = function (event) {
        // Release one-shot owners before invoking user code, as native once listeners do.
        let owner = registration.owner;
        while (owner) {
          const next = owner.next;
          if (owner.once) owner.off();
          owner = next;
        }
        if (typeof handler === 'function') handler.call(this, event);
        else handler.handleEvent(event);
      };
      registration = { target, type, capture, listener, owner: null, next: listeners.get(handler) };
      const nativeOptions = options?.passive === undefined ? capture : { capture, passive: options.passive };
      const add = typeof target.addEventListener === 'function' ? target.addEventListener : EventTarget.prototype.addEventListener;
      add.call(target, type, listener, nativeOptions);
      listeners.set(handler, registration);
    }
    for (let entry = registration.owner; entry; entry = entry.next) {
      if (entry.instance === this) return entry.off;
    }
    let active = true;
    const off = () => {
      if (!active) return;
      active = false;
      if (registration.owner === owner) registration.owner = owner.next;
      else {
        for (let entry = registration.owner; entry; entry = entry.next) {
          if (entry.next !== owner) continue;
          entry.next = owner.next;
          break;
        }
      }
      owner.next = null;
      signal?.removeEventListener('abort', off);
      const index = cleanup.indexOf(off);
      if (index >= 0) cleanup.splice(index, 1);
      if (registration.owner) return;
      const remove = typeof target.removeEventListener === 'function' ? target.removeEventListener : EventTarget.prototype.removeEventListener;
      remove.call(target, type, registration.listener, capture);
      const first = listeners.get(handler);
      if (first === registration) {
        if (registration.next) listeners.set(handler, registration.next);
        else listeners.delete(handler);
      } else {
        for (let entry = first; entry; entry = entry.next) {
          if (entry.next !== registration) continue;
          entry.next = registration.next;
          break;
        }
      }
      registration.next = null;
    };
    const owner = { instance: this, once: Boolean(options?.once), off, next: registration.owner };
    registration.owner = owner;
    cleanup.push(off);
    signal?.addEventListener('abort', off, { once: true });
    return off;
  }

  /** Cleanup run in destroy() (immediately if already destroyed). */
  onDestroy(fn) {
    if (meta.get(this)?.destroyed) fn();
    else this._cleanup.push(fn);
  }

  /** Sets an attribute (null removes it); destroy() brings back the value from before the component. */
  attr(el, name, value) {
    if (!el || meta.get(this)?.destroyed) return;
    const next = value === null || value === undefined ? null : String(value);
    claim(this, el, `@${name}`, next);
  }

  /** Adds classes; destroy() removes the ones that weren't there before. */
  addClass(el, ...names) {
    if (!el || meta.get(this)?.destroyed) return;
    for (const name of names) claim(this, el, `.${name}`, true);
  }

  /** Toggles a class; destroy() brings back its state from before the component. */
  toggleClass(el, name, force) {
    if (!el || meta.get(this)?.destroyed) return false;
    const next = force === undefined ? !el.classList.contains(name) : Boolean(force);
    claim(this, el, `.${name}`, next);
    return next;
  }

  /**
   * Adds or removes one value of a space-separated attribute (`aria-describedby`, `rel`…), leaving
   * the other values alone; destroy() brings back its state from before the component.
   */
  toggleToken(el, attribute, token, force) {
    if (!el || !token || meta.get(this)?.destroyed) return false;
    const key = `~${attribute} ${token}`;
    const next = force === undefined ? !CHANGES['~'].read(el, key.slice(1)) : Boolean(force);
    claim(this, el, key, next);
    return next;
  }

  /** Sets an inline style property (null removes it); destroy() brings back the previous value. */
  style(el, property, value) {
    if (!el || meta.get(this)?.destroyed) return;
    const next = value === null || value === undefined ? null : [String(value), ''];
    claim(this, el, `:${property}`, next);
  }

  /** Releases selected DOM claims when an operation ends before the mount does. */
  _release(el, ...keys) {
    restore(this, el, keys);
  }

  /**
   * Dispatches a bubbling `pl:{type}`. Returns false if cancelled —
   * also when a listener of a cancelable event destroyed or reconfigured the instance.
   */
  emit(type, detail = {}, cancelable = false) {
    const event = new CustomEvent(`pl:${type}`, {
      bubbles: true,
      cancelable,
      detail: { ...detail, component: this },
    });
    const signal = this._life?.signal;
    const dispatch = typeof this.el.dispatchEvent === 'function' ? this.el.dispatchEvent : EventTarget.prototype.dispatchEvent;
    dispatch.call(this.el, event);
    return !event.defaultPrevented && !(cancelable && signal?.aborted);
  }

  /** Validates a script patch without changing the current mount. */
  _validatedPatch(patch) {
    const C = this.constructor;
    if (!patch || typeof patch !== 'object' || Array.isArray(patch)) {
      console.warn(`[Plossy] ${C.componentName}: options must be an object. Changes were ignored.`, this.el);
      return null;
    }
    const keys = Object.keys(patch);
    const candidate = validateOptions(C, { ...this.options, ...patch }, this.el, new Set(keys));
    return candidate && Object.fromEntries(keys.map((key) => [key, candidate[key]]));
  }

  /**
   * Merges options and restarts the component (destroy + init) on the same instance.
   * Not named update/setOptions: several components already have methods with those names.
   */
  configure(options = {}) {
    const state = meta.get(this);
    if (!state || state.destroyed) return this;
    const { signal } = this;
    const patch = this._validatedPatch(options);
    if (!patch) return this;
    const next = { ...state.options, ...patch };
    // Components can check DOM-dependent constraints before the current mount is disturbed.
    if (this._validateConfiguration) {
      const C = this.constructor;
      const resolved = validateOptions(C, { ...C.defaults, ...attributeOptions(C, this.el), ...next }, this.el);
      if (this._validateConfiguration(resolved) === false) return this;
    }
    if (signal.aborted) return this;
    state.options = next;
    this.destroy();
    mount(this);
    return this;
  }

  destroy() {
    const state = meta.get(this);
    if (state) state.destroyed = true;
    // Signal first, so late continuations (requests, animations) see the instance is dead.
    this._life?.abort();
    clearTimeout(this._pruneTimer);
    this._pruneTimer = 0;
    const name = this.constructor.componentName;
    for (const fn of this._cleanup.splice(0)) {
      // One failing cleanup must not block the others.
      try {
        fn();
      } catch (error) {
        console.error(`[Plossy] ${name}:`, error);
      }
    }
    for (const el of [...(this._undo?.keys() || [])]) restore(this, el);
    const map = store.get(this.el);
    // Only if it still points at this instance (a new one may already exist).
    if (map?.get(name) === this) {
      map.delete(name);
      liveCount--;
    }
  }
}

function validSelector(value) {
  try {
    document.createDocumentFragment().querySelector(value);
    return true;
  } catch {
    return false;
  }
}

const TYPES = {
  boolean: (value) => typeof value === 'boolean',
  string: (value) => typeof value === 'string',
  array: Array.isArray,
  object: (value) => typeof value === 'object' && !Array.isArray(value),
  function: (value) => typeof value === 'function',
  element: (value) => value instanceof Element,
  date: (value) => value instanceof Date,
  // What querySelector() takes.
  selector: (value) => typeof value === 'string' && validSelector(value),
  // A selector the way components take targets: also 'next' / 'prev' / 'parent', '> .child' and '!.ancestor'.
  target: (value) => typeof value === 'string' && (/^(next|prev|parent)$/.test(value.trim()) || validSelector(value.trim().replace(/^[>!]\s*/, ''))),
  placement: (value) => typeof value === 'string' && /^(top|bottom|left|right)(-(start|end|center))?$/.test(value),
  // One class name: classList methods throw on an empty one or one with spaces.
  class: (value) => typeof value === 'string' && /^\S+$/.test(value),
};
const TYPE_NAMES = { array: 'an array', object: 'an object', element: 'an element', selector: 'a valid selector', target: 'a valid target selector', class: 'a single class name' };

// What components changed on elements through attr() / addClass() / toggleClass() / style():
// element → { keys: key → { base, owners: [[instance, value]] }, bare }.
// The DOM holds the last owner's value. When an owner goes, the value of the one before it comes back,
// or the original (`base`) when nobody is left — so two components can share an attribute.
const claims = new WeakMap();

const CHANGES = {
  '@': {
    read: (el, name) => Element.prototype.getAttribute.call(el, name),
    write: (el, name, value) => (value === null ? Element.prototype.removeAttribute.call(el, name) : Element.prototype.setAttribute.call(el, name, value)),
  },
  '.': {
    read: (el, name) => el.classList.contains(name),
    write: (el, name, value) => el.classList.toggle(name, value),
  },
  // One value of a space-separated attribute; the name is "attribute token".
  '~': {
    read(el, name) {
      const [attribute, token] = name.split(' ');
      return (el.getAttribute(attribute) || '').split(/\s+/).includes(token);
    },
    write(el, name, value) {
      if (this.read(el, name) === value) return;
      const [attribute, token] = name.split(' ');
      const list = (el.getAttribute(attribute) || '').split(/\s+/).filter((item) => item && item !== token);
      if (value) list.push(token);
      if (list.length) el.setAttribute(attribute, list.join(' '));
      else el.removeAttribute(attribute);
    },
  },
  // A value is [text, priority], or { parts } — the longhands of a shorthand that can't be read as one.
  ':': {
    read(el, name) {
      const value = el.style.getPropertyValue(name);
      return value ? [value, el.style.getPropertyPriority(name)] : null;
    },
    write(el, name, value) {
      if (!value || value.parts) el.style.removeProperty(name);
      if (value?.parts) for (const [part, text, priority] of value.parts) el.style.setProperty(part, text, priority);
      else if (value) el.style.setProperty(name, value[0], value[1]);
    },
  },
};
const HOLDERS = { '.': 'class', ':': 'style' };

const same = (a, b) => (Array.isArray(a) && Array.isArray(b) ? a[0] === b[0] && a[1] === b[1] : a === b);
const last = (list) => list[list.length - 1];
// Style properties that can share a declaration with another one (custom properties never do).
const shared = (key) => key[0] === ':' && !key.startsWith(':--');

// Longhands of a style property, asked from the browser once per name: `margin` and `margin-top` touch
// the same declaration, so a write to one changes what the other reads.
const longhands = new Map();
let probe = null;
let scratch = null;
let order = 0;

function parts(name) {
  let list = longhands.get(name);
  if (!list) {
    probe ??= document.createElement('div');
    probe.style.cssText = '';
    probe.style.setProperty(name, 'initial');
    longhands.set(name, (list = new Set(Array.from(probe.style))));
  }
  return list;
}

function overlap(a, b) {
  const other = parts(b);
  for (const name of parts(a)) if (other.has(name)) return true;
  return false;
}

// Other tracked style properties that are still as a component left them.
function intact(record, el, key) {
  const list = [];
  for (const [other, entry] of record.keys) {
    if (other !== key && shared(other) && same(CHANGES[':'].read(el, other.slice(1)), entry.seen)) list.push([other.slice(1), entry]);
  }
  return list;
}

/**
 * What to bring back when the last component lets go: the value the element has now. For a style
 * property, the parts that other components hold are taken from what they would bring back.
 */
function original(record, el, key) {
  const kind = CHANGES[key[0]];
  const name = key.slice(1);
  if (!shared(key)) return kind.read(el, name);
  const own = parts(name);
  const held = record.keys.size ? intact(record, el, key).filter(([other]) => overlap(name, other)) : [];
  let source = el;
  if (held.length) {
    source = scratch ??= document.createElement('div');
    source.style.cssText = '';
    const whole = kind.read(el, name);
    if (whole) kind.write(source, name, whole);
    else for (const part of own) kind.write(source, part, kind.read(el, part));
    for (const [other, entry] of held) kind.write(source, other, entry.base);
  }
  const whole = kind.read(source, name);
  if (whole) return whole;
  const set = [];
  for (const part of own) {
    const value = part === name ? null : kind.read(source, part);
    if (value) set.push([part, ...value]);
  }
  return set.length ? { parts: set } : null;
}

/**
 * Writes one tracked value, made at `seq` in the order of all writes. A style write may change what
 * an overlapping tracked property reads (shorthand and longhand): the ones written later than `seq`
 * go on top again, oldest first, and all of them remember what they read now.
 */
function apply(record, el, key, value, seq) {
  const kind = CHANGES[key[0]];
  const name = key.slice(1);
  const others = shared(key) && record.keys.size > 1 ? intact(record, el, key) : [];
  kind.write(el, name, value);
  if (others.length) {
    const written = [name];
    others.sort((a, b) => last(a[1].owners).seq - last(b[1].owners).seq);
    for (const [other, entry] of others) {
      const top = last(entry.owners);
      if (top.seq < seq || !written.some((before) => overlap(before, other))) continue;
      kind.write(el, other, top.value);
      written.push(other);
    }
    for (const [other, entry] of others) entry.seen = kind.read(el, other);
  }
  record.keys.get(key).seen = kind.read(el, name);
}

/** Stops tracking a key that is back at its original. */
function settle(record, el, key) {
  record.keys.delete(key);
  const holder = HOLDERS[key[0]];
  // An element that had no `class` / `style` attribute doesn't keep an empty one.
  // getAttribute() makes the browser write a pending inline style into the attribute first.
  if (holder && record.bare[holder] && !el.getAttribute(holder) && ![...record.keys.keys()].some((other) => other[0] === key[0])) el.removeAttribute(holder);
  if (!record.keys.size) claims.delete(el);
}

/** Writes the change and records who made it. */
function claim(instance, el, key, value) {
  let record = claims.get(el);
  let entry = record?.keys.get(key);
  const now = CHANGES[key[0]].read(el, key.slice(1));
  // Changed by other code (an app framework, a script) since a component wrote it:
  // that value is the original now, and the components before it own nothing here.
  if (entry && !same(now, entry.seen)) entry.owners = [];
  if (!entry?.owners.length) {
    // Already so: nothing to change or to undo. (An overlapping style may still change it, so those stay tracked.)
    if (!shared(key) && same(now, value)) {
      if (entry) settle(record, el, key);
      return;
    }
    if (!record) claims.set(el, (record = { keys: new Map(), bare: { class: !Element.prototype.hasAttribute.call(el, 'class'), style: !Element.prototype.hasAttribute.call(el, 'style') } }));
    const base = original(record, el, key);
    if (entry) entry.base = base;
    else record.keys.set(key, (entry = { base, owners: [], seen: now }));
  }
  const owners = entry.owners;
  const at = owners.findIndex(({ owner }) => owner === instance);
  if (at > -1) owners.splice(at, 1);
  const seq = ++order;
  owners.push({ owner: instance, value, seq });
  apply(record, el, key, value, seq);

  let keys = instance._undo.get(el);
  if (!shared(key) && owners.length === 1 && same(entry.seen, entry.base)) {
    // The only owner put the original back.
    settle(record, el, key);
    keys?.delete(key);
    if (keys && !keys.size) instance._undo.delete(el);
    return;
  }
  if (!keys) {
    instance._undo.set(el, (keys = new Set()));
    // Without the observer (autoDestroy off, stop()) removed children are dropped here.
    if (instance._undo.size % 32 === 0 && !instance._pruneTimer) {
      instance._pruneTimer = setTimeout(() => prune(instance));
    }
  }
  // Last written, first restored.
  keys.delete(key);
  keys.add(key);
}

function prune(instance) {
  instance._pruneTimer = 0;
  if (!connected(instance.el)) return;
  for (const el of [...instance._undo.keys()]) if (!connected(el) && !Element.prototype.closest.call(el, `[${PERSIST}]`)) restore(instance, el);
}

/** Elements that left the document for good are given back by the components that changed them. */
function giveBack(root) {
  if (connected(root)) return;
  for (const el of subtree(root)) {
    const record = claims.get(el);
    if (!record || Element.prototype.closest.call(el, `[${PERSIST}]`)) continue;
    const owners = new Set();
    for (const entry of record.keys.values()) for (const { owner } of entry.owners) owners.add(owner);
    for (const owner of owners) restore(owner, el);
  }
}

/** Gives back everything `instance` changed on `el`. */
function restore(instance, el, selected) {
  const keys = instance._undo.get(el);
  if (!selected) instance._undo.delete(el);
  const record = claims.get(el);
  if (!keys) return;
  for (const key of [...keys].reverse()) {
    if (selected && !selected.includes(key)) continue;
    if (selected) keys.delete(key);
    if (!record) continue;
    try {
      const entry = record.keys.get(key);
      const at = entry ? entry.owners.findIndex(({ owner }) => owner === instance) : -1;
      if (at < 0) continue;
      const top = at === entry.owners.length - 1;
      entry.owners.splice(at, 1);
      const next = last(entry.owners);
      // Changed by other code since then: left as it is.
      if (top && same(CHANGES[key[0]].read(el, key.slice(1)), entry.seen)) apply(record, el, key, next ? next.value : entry.base, next ? next.seq : 0);
      if (!next) settle(record, el, key);
    } catch (error) {
      console.error(`[Plossy] ${instance.constructor.componentName}:`, error);
    }
  }
  if (selected && !keys.size && instance._undo.get(el) === keys) instance._undo.delete(el);
}

/** Applies `static schema` to merged options (see Component.schema). */
function validateOptions(C, options, el, patch) {
  const warn = (message) => console.warn(`[Plossy] ${C.componentName}: ${message}`, el);
  const show = (value) => {
    try {
      return typeof value === 'string' ? JSON.stringify(value) : Array.isArray(value) ? `[${value}]` : String(value);
    } catch {
      return typeof value;
    }
  };
  const invalid = (key, description, value, fallback) => {
    const outcome = patch ? 'changes were ignored' : `using ${show(fallback)}`;
    warn(`"${key}" ${description} — got ${show(value)}, ${outcome}.`);
  };
  const custom = (key, rule, value, fallback) => {
    if (typeof rule.validate !== 'function') return true;
    let result;
    try {
      result = rule.validate(options[key], options);
    } catch (error) {
      result = error?.message || false;
    }
    if (result === true || result === undefined) return true;
    invalid(key, typeof result === 'string' && result ? result : 'is not valid', value, fallback);
    options[key] = fallback;
    return false;
  };
  for (const [key, rule] of Object.entries(C.schema)) {
    if (patch && !patch.has(key)) continue;
    const value = options[key];
    const fallback = C.defaults[key];
    if (value === fallback || (value == null && (rule.nullable || fallback == null))) {
      if (!custom(key, rule, value, fallback) && patch) return null;
      continue;
    }
    if (value == null) {
      if (patch) {
        invalid(key, 'must have a value', value, fallback);
        return null;
      }
      options[key] = fallback;
      continue;
    }
    const types = rule.type ? [].concat(rule.type) : [];
    // An empty attribute value means "not set" — unless the option takes text, where '' is a value.
    if (value === '' && rule.nullable && !types.some((type) => type !== 'number' && TYPES[type](value))) {
      options[key] = null;
      continue;
    }
    if (rule.values?.includes(value)) {
      if (!custom(key, rule, value, fallback) && patch) return null;
      continue;
    }
    if (types.includes('number')) {
      // Only a number or numeric text: Number() would also turn [], [5], true or a Date into a "number".
      // Next to a text type, text stays text.
      const text = typeof value === 'string' && !types.some((type) => type !== 'number' && TYPES[type](value)) ? value.trim() : '';
      let number = typeof value === 'number' ? value : text ? Number(text) : NaN;
      if (Number.isFinite(number)) {
        if (rule.integer) number = Math.round(number);
        const min = rule.min ?? -Infinity;
        const max = rule.max ?? Infinity;
        if (number < min || number > max) {
          const bounded = Math.min(max, Math.max(min, number));
          warn(`"${key}" must be between ${min} and ${max} — got ${value}, using ${bounded}.`);
          number = bounded;
        }
        options[key] = number;
        if (!custom(key, rule, number, fallback) && patch) return null;
        continue;
      }
    }
    if (!types.some((type) => type !== 'number' && TYPES[type](value))) {
      // An attribute turns "12" or "true" into a number / boolean; a text option takes them back as text.
      if (types.includes('string') && (typeof value === 'number' || typeof value === 'boolean')) options[key] = String(value);
      else if (types.length || rule.values) {
        const expected = [types.map((type) => TYPE_NAMES[type] || `a ${type}`).join(' or '), rule.values && `one of ${rule.values.map(show).join(', ')}`].filter(Boolean).join(', or ');
        invalid(key, `must be ${expected}`, value, fallback);
        if (patch) return null;
        options[key] = fallback;
        continue;
      }
    }
    if (!custom(key, rule, value, fallback) && patch) return null;
  }
  return options;
}

function sameOrigin(address, doc) {
  try {
    const url = new URL(String(address), doc.baseURI);
    const origin = doc.defaultView?.origin;
    return origin && origin !== 'null' && /^https?:$/.test(url.protocol) && url.origin === origin ? url.href : null;
  } catch {
    return null;
  }
}

function attributeOptions(C, el) {
  const name = `data-pl-${C.componentName}`;
  const value = CHANGES['@'].read(el, name);
  const fromAttribute = C.literalContent
    ? parseOptions(value === null ? null : CHANGES['@'].read(el, `${name}-options`), C.defaults, null, C.schema)
    : parseOptions(value, C.defaults, C.primary, C.schema);
  if (C.literalContent && value) fromAttribute[C.primary] = value;
  for (const key of C.scriptOnly) {
    if (!Object.hasOwn(fromAttribute, key)) continue;
    delete fromAttribute[key];
    console.warn(`[Plossy] ${C.componentName}: "${key}" can only be set from JavaScript, ignored in data-pl-${C.componentName}.`, el);
  }
  for (const key of C.sameOrigin) {
    if (!Object.hasOwn(fromAttribute, key) || fromAttribute[key] === null || sameOrigin(fromAttribute[key], el.ownerDocument)) continue;
    delete fromAttribute[key];
    console.warn(`[Plossy] ${C.componentName}: "${key}" in data-pl-${C.componentName} must point to this site — set other addresses from JavaScript.`, el);
  }
  return fromAttribute;
}

function mount(instance) {
  const C = instance.constructor;
  const el = instance.el;
  const state = meta.get(instance);
  const fromAttribute = attributeOptions(C, el);
  state.addressOptions = new Set(C.sameOrigin.filter((key) => Object.hasOwn(fromAttribute, key) && !instance._hasScriptOption(key)));
  instance.options = validateOptions(C, { ...C.defaults, ...fromAttribute, ...state.options }, el);
  instance._cleanup = [];
  instance._undo = new Map();
  instance._pruneTimer = 0;
  instance._life = new AbortController();
  state.destroyed = false;
  let map = store.get(el);
  if (!map) store.set(el, (map = new Map()));
  if (!map.has(C.componentName)) liveCount++;
  map.set(C.componentName, instance);
  const { signal } = instance._life;
  let result;
  try {
    result = instance.init();
  } catch (error) {
    rollback(instance);
    throw error;
  }
  if (result && typeof result.then === 'function') {
    result.then(null, (error) => {
      console.error(`[Plossy] ${C.componentName}:`, error);
      if (!signal.aborted) rollback(instance);
    });
  }
}

function rollback(instance) {
  try {
    instance.destroy();
  } catch (error) {
    console.error(`[Plossy] ${instance.constructor.componentName}:`, error);
  }
}


export function getInstance(el, name) {
  return store.get(el)?.get(name) || null;
}

function create(el, name, options) {
  const existing = getInstance(el, name);
  if (existing) {
    if (options && Object.keys(options).length) {
      console.warn(`[Plossy] ${name}: already running on this element, options ignored. Use .configure(options) to change them.`, el);
    }
    return existing;
  }
  const woken = wake(el, name);
  if (woken) {
    if (options && Object.keys(options).length) {
      console.warn(`[Plossy] ${name}: revived with its previous options, the new ones were ignored. Use .configure(options) to change them.`, el);
    }
    return woken;
  }
  return new (registry.get(name))(el, options);
}


/** Keeps an instance destroyed on detach, to bring it back if the element returns. */
function keep(instance) {
  const el = instance.el;
  let map = dormant.get(el);
  if (!map) {
    dormant.set(el, (map = new Map()));
    dormantCount++;
    dormantGone?.register(el, null, map);
  }
  map.set(instance.constructor.componentName, instance);
}

function forget(instance) {
  const map = dormant.get(instance.el);
  const name = instance.constructor.componentName;
  if (map?.get(name) !== instance) return;
  map.delete(name);
  if (!map.size) {
    dormant.delete(instance.el);
    dormantCount--;
    dormantGone?.unregister(map);
  }
}

/**
 * Revives dormant instances of the element (all, or the named one). Returns the last one or null.
 */
function wake(el, only) {
  const map = dormant.get(el);
  if (!map) return null;
  let woken = null;
  for (const [name, instance] of [...map]) {
    if (only && name !== only) continue;
    forget(instance);
    // A declarative component whose attribute was removed meanwhile doesn't come back.
    if (getInstance(el, name) || (meta.get(instance).declarative && !Element.prototype.hasAttribute.call(el, `data-pl-${name}`))) continue;
    try {
      mount(instance);
      woken = instance;
    } catch (error) {
      console.error(`[Plossy] ${name}:`, error);
    }
  }
  return woken;
}

const subtree = (root) => (root instanceof Element ? [root, ...Element.prototype.querySelectorAll.call(root, '*')] : [...root.querySelectorAll('*')]);

/** Destroys instances in a detached subtree, deepest first. */
function release(root) {
  if (!liveCount || connected(root)) return;
  for (const el of subtree(root).reverse()) {
    const map = store.get(el);
    if (!map || connected(el) || Element.prototype.closest.call(el, `[${PERSIST}]`)) continue;
    for (const [name, instance] of [...map]) {
      if (map.get(name) !== instance) continue;
      try {
        instance.destroy();
      } catch (error) {
        console.error(`[Plossy] ${name}:`, error);
      }
      keep(instance);
    }
  }
}

/** Removed subtrees, checked after the current task. */
const removed = new Set();
let releaseTimer = 0;

function flushRemoved() {
  releaseTimer = 0;
  const roots = [...removed];
  removed.clear();
  // Moved (or re-inserted in the same task) — already back in the document.
  if (config.autoDestroy && roots.length) {
    // Let surviving content move out before destroying instances in removed subtrees.
    flushDetached();
    roots.forEach(release);
  }
  roots.forEach(giveBack);
}

export function register(name, Class) {
  if (typeof name !== 'string' || !/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name)) {
    throw new TypeError(`[Plossy] register: invalid name "${name}" — use lowercase words with hyphens, e.g. "my-widget".`);
  }
  if (typeof Class !== 'function' || !(Class.prototype instanceof Component)) {
    throw new TypeError(`[Plossy] register: "${name}" must be a class extending Plossy.Component.`);
  }
  // Registering the same class again is harmless (e.g. a module imported twice).
  if (registry.get(name) === Class) return Class;
  if (registry.has(name)) throw new Error(`[Plossy] register: "${name}" is already registered by another class.`);
  if (Object.hasOwn(Class, 'componentName') && registry.get(Class.componentName) === Class) {
    throw new Error(`[Plossy] register: this class is already registered as "${Class.componentName}" — to use it as "${name}" too, register a subclass: class Other extends ${Class.name || 'Original'} {}.`);
  }
  const key = camel(name);
  // Plossy.version, Plossy.util, Plossy.config… are reserved.
  if (key in api) throw new Error(`[Plossy] register: "${name}" would replace Plossy.${key} — choose another name.`);
  Class.componentName = name;
  registry.set(name, Class);
  selector = [...registry.keys()].map((n) => `[data-pl-${n}]`).join(',');
  api[key] = (target, options) => {
    const el = $(target);
    return el ? create(el, name, options) : null;
  };
  observe();
  if (started) scan(document);
  return Class;
}

/**
 * Initializes components in `root`, reviving instances destroyed on detach first.
 */
export function scan(root = document) {
  const element = root instanceof Element;
  if (element && Element.prototype.closest.call(root, VISUAL_CLONE)) return;
  if (dormantCount) subtree(root).forEach((el) => wake(el));
  if (!selector) return;
  const nodes = element ? [...Element.prototype.querySelectorAll.call(root, selector)] : [...root.querySelectorAll(selector)];
  if (element && Element.prototype.matches.call(root, selector)) nodes.unshift(root);
  for (const el of nodes) {
    if (Element.prototype.closest.call(el, VISUAL_CLONE)) continue;
    for (const name of registry.keys()) {
      if (Element.prototype.hasAttribute.call(el, `data-pl-${name}`) && !getInstance(el, name)) {
        try {
          create(el, name);
        } catch (error) {
          console.error(`[Plossy] ${name}:`, error);
        }
      }
    }
  }
}

function observe() {
  if (!observer) return;
  const options = { childList: true, subtree: true };
  if (observeAttributes && registry.size) {
    options.attributes = true;
    options.attributeOldValue = true;
    options.attributeFilter = [...registry].flatMap(([name, C]) =>
      C.literalContent ? [`data-pl-${name}`, `data-pl-${name}-options`] : [`data-pl-${name}`]);
  }
  observer.observe(document.documentElement, options);
}

function attributeChanged(el, name, { before, values }) {
  if (!connected(el) || Element.prototype.closest.call(el, VISUAL_CLONE)) return;
  const value = CHANGES['@'].read(el, `data-pl-${name}`);
  const instance = getInstance(el, name);
  try {
    if (value === null) {
      if (instance && meta.get(instance).declarative) instance.destroy();
    } else if (!instance) create(el, name);
    else if (instance === before && [...values].some(([attribute, oldValue]) => CHANGES['@'].read(el, attribute) !== oldValue)) instance.configure();
  } catch (error) {
    console.error(`[Plossy] ${name}:`, error);
  }
}

function onMutations(records) {
  const attributes = new Map();
  for (const record of records) {
    if (record.type === 'attributes') {
      let names = attributes.get(record.target);
      if (!names) attributes.set(record.target, (names = new Map()));
      const { target, attributeName, oldValue } = record;
      const attribute = attributeName.slice(8);
      const component = attribute.endsWith('-options') ? attribute.slice(0, -8) : '';
      const name = registry.has(attribute) ? attribute : registry.get(component)?.literalContent ? component : null;
      if (!name) continue;
      if (!names.has(name)) names.set(name, { before: getInstance(target, name), values: new Map() });
      const { values } = names.get(name);
      if (!values.has(attributeName)) values.set(attributeName, oldValue);
    }
  }
  for (const record of records) {
    if (record.type === 'attributes') continue;
    // Children removed from a data-pl-persist container are protected too.
    if (config.autoDestroy && !(record.target instanceof Element && Element.prototype.closest.call(record.target, `[${PERSIST}]`))) {
      for (const node of record.removedNodes) {
        if (node instanceof Element) removed.add(node);
      }
    }
    for (const node of record.addedNodes) {
      // Added and removed again — never initialized.
      if (node instanceof Element && connected(node)) scan(node);
    }
  }
  for (const [el, names] of attributes) {
    for (const [name, change] of names) attributeChanged(el, name, change);
  }
  // Destroy after the task ends: an element moved or re-inserted in the same task (even after awaiting
  // a resolved promise) keeps its instance. Detached across network / timers / events → destroy and
  // revive later, unless data-pl-persist.
  if (removed.size && !releaseTimer) releaseTimer = setTimeout(flushRemoved);
}

export function start() {
  if (started || typeof document === 'undefined') return;
  started = true;
  const boot = () => {
    // stop() before DOMContentLoaded, or start() called twice while loading.
    if (!started || observer) return;
    scan(document);
    observer = new MutationObserver(onMutations);
    observe();
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
}

export function stop() {
  if (!started) return;
  started = false;
  for (const record of observer?.takeRecords() || []) {
    if (record.type !== 'childList' || !config.autoDestroy || record.target.closest?.(`[${PERSIST}]`)) continue;
    for (const node of record.removedNodes) if (node.nodeType === 1) removed.add(node);
  }
  observer?.disconnect();
  observer = null;
  clearTimeout(releaseTimer);
  flushRemoved();
}

export function destroy(root = document) {
  for (const el of subtree(root).reverse()) {
    for (const map of [store.get(el), dormant.get(el)]) {
      if (!map) continue;
      for (const [name, instance] of [...map]) {
        try {
          instance.destroy();
        } catch (error) {
          console.error(`[Plossy] ${name}:`, error);
        }
      }
    }
  }
}


export function animationsDone(el) {
  // Endless animations (a spinner, a shimmer) never finish — waiting for them would block closing forever.
  const finite = el.getAnimations().filter((a) => Number.isFinite(a.effect?.getComputedTiming().endTime ?? 0));
  return Promise.allSettled(finite.map((a) => a.finished));
}

export async function animateClass(el, className) {
  el.classList.add(className);
  await animationsDone(el);
  el.classList.remove(className);
}

/** Smoothly expands or collapses a target. */
export async function toggleHeight(el, show, options) {
  await transitionHeight(el, show, options);
}


/** Top layer: above modals, immune to overflow / z-index. */
export function showLayer(el) {
  el.hidden = false;
  if (typeof el.showPopover === 'function') {
    if (!el.hasAttribute('popover')) el.setAttribute('popover', 'manual');
    try {
      if (!el.matches(':popover-open')) el.showPopover();
    } catch {
      /* detached element */
    }
  }
}

export function hideLayer(el) {
  try {
    if (el.hasAttribute('popover') && el.matches(':popover-open')) el.hidePopover();
  } catch {
    /* noop */
  }
  el.hidden = true;
}


const OPPOSITE = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };

/**
 * Positions `floating` (position: fixed) next to `reference`. placement: side + optional -start/-end.
 * Writes the final placement to data-pl-placement and --pl-arrow-x / --pl-arrow-y.
 */
export function place(floating, reference, options = {}) {
  const { placement = 'bottom', offset = 8, flip = true, shift = true, padding = 8, matchWidth = false } = options;
  const ref = reference instanceof Element ? reference.getBoundingClientRect() : reference;
  if (matchWidth) floating.style.minWidth = `${ref.width}px`;

  const fw = floating.offsetWidth;
  const fh = floating.offsetHeight;
  const view = window.visualViewport;
  const x0 = view?.offsetLeft ?? 0;
  const y0 = view?.offsetTop ?? 0;
  const vw = view?.width ?? document.documentElement.clientWidth;
  const vh = view?.height ?? window.innerHeight;
  let [side, align = 'center'] = placement.split('-');

  const space = {
    top: ref.top - y0 - fh - offset - padding,
    bottom: y0 + vh - ref.bottom - fh - offset - padding,
    left: ref.left - x0 - fw - offset - padding,
    right: x0 + vw - ref.right - fw - offset - padding,
  };
  if (flip && space[side] < 0 && space[OPPOSITE[side]] > space[side]) side = OPPOSITE[side];

  const vertical = side === 'top' || side === 'bottom';
  let x;
  let y;
  if (vertical) {
    y = side === 'top' ? ref.top - fh - offset : ref.bottom + offset;
    // -start / -end follow text direction: in RTL "start" is the right edge.
    const edge = align !== 'center' && isRtl(floating) ? { start: 'end', end: 'start' }[align] : align;
    x = edge === 'start' ? ref.left : edge === 'end' ? ref.right - fw : ref.left + (ref.width - fw) / 2;
    if (shift) x = clamp(x, x0 + padding, Math.max(x0 + padding, x0 + vw - fw - padding));
  } else {
    x = side === 'left' ? ref.left - fw - offset : ref.right + offset;
    y = align === 'start' ? ref.top : align === 'end' ? ref.bottom - fh : ref.top + (ref.height - fh) / 2;
    if (shift) y = clamp(y, y0 + padding, Math.max(y0 + padding, y0 + vh - fh - padding));
  }

  floating.style.left = `${Math.round(x)}px`;
  floating.style.top = `${Math.round(y)}px`;
  floating.dataset.plPlacement = align === 'center' ? side : `${side}-${align}`;
  floating.style.setProperty('--pl-arrow-x', `${Math.round(ref.left + ref.width / 2 - x)}px`);
  floating.style.setProperty('--pl-arrow-y', `${Math.round(ref.top + ref.height / 2 - y)}px`);
  return side;
}

export function autoPlace(floating, reference, options = {}, beforeUpdate) {
  let frame = 0;
  const update = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      if (beforeUpdate?.() !== false) place(floating, reference, options);
    });
  };
  place(floating, reference, options);
  window.addEventListener('scroll', update, { capture: true, passive: true });
  window.addEventListener('resize', update, { passive: true });
  const viewport = window.visualViewport;
  viewport?.addEventListener('resize', update);
  viewport?.addEventListener('scroll', update);
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(update) : null;
  observer?.observe(floating);
  if (reference instanceof Element) observer?.observe(reference);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('scroll', update, { capture: true });
    window.removeEventListener('resize', update);
    viewport?.removeEventListener('resize', update);
    viewport?.removeEventListener('scroll', update);
    observer?.disconnect();
  };
}


export { lockScroll, unlockScroll, captureFocus, focusables, tabbables };

const ANNOUNCEMENTS = Symbol.for('plossy.announcements');

/** Announces plain text without moving focus. A native modal needs its own live region. */
export function announce(message) {
  if (typeof document === 'undefined' || !document.body) return;
  let host = document.activeElement?.closest('dialog:modal');
  if (!host) {
    const dialogs = document.querySelectorAll('dialog:modal');
    // DOM order does not tell us which of several open dialogs is on top.
    if (dialogs.length > 1) return;
    host = dialogs[0] || document.body;
  }
  const announcements = (document[ANNOUNCEMENTS] ??= new WeakMap());
  let state = announcements.get(host);
  clearTimeout(state?.timer);
  if (state?.region.parentNode !== host) {
    const region = document.createElement('div');
    region.setAttribute('role', 'status');
    region.setAttribute('aria-atomic', 'true');
    region.className = 'pl-visually-hidden';
    host.append(region);
    announcements.set(host, (state = { region }));
  }
  state.region.textContent = '';
  if (message) {
    // Give assistive technology time to observe the empty region, including for repeated text.
    state.timer = setTimeout(() => (state.region.textContent = message), 100);
  }
}


export function rafThrottle(fn, signal) {
  let frame = 0;
  const throttled = (...args) => {
    if (frame || signal?.aborted) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!signal?.aborted) fn(...args);
    });
  };
  throttled.cancel = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };
  return throttled;
}

export function debounce(fn, wait = 150) {
  let timer;
  const debounced = (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
  debounced.cancel = () => clearTimeout(timer);
  return debounced;
}

// Set by the build (build/dist.mjs, docs/astro.config.mjs); 'dev' from raw sources.
/* global __PLOSSY_VERSION__ */
export const version = typeof __PLOSSY_VERSION__ === 'string' ? __PLOSSY_VERSION__ : 'dev';

Object.assign(api, {
  version,
  register,
  start,
  stop,
  scan,
  announce,
  captureFocus,
  destroy,
  getInstance,
  config,
  addLocale,
  locales,
  Component,
  util: {
    $,
    $$,
    uid,
    clamp,
    parseOptions,
    t,
    langOf,
    queryTargets,
    focusables,
    tabbables,
    animationsDone,
    animateClass,
    toggleHeight,
    showLayer,
    hideLayer,
    place,
    autoPlace,
    lockScroll,
    unlockScroll,
    rafThrottle,
    debounce,
    prefersReducedMotion,
    isRtl,
  },
});
