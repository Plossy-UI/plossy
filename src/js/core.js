/**
 * Plossy core: component registry, auto-initialization, lifecycle and helpers.
 * Components are `Component` subclasses registered with `register(name, Class)`; they start on
 * `data-pl-{name}` elements, including ones added later. A detached element's instance is destroyed
 * and comes back (same instance, init() again) if the element is re-inserted; moving it within
 * the DOM destroys nothing. UI strings come from locale/*.js through `t()` — never hard-coded.
 */
import en from './locale/en.js';

const registry = new Map();
/** element → Map(name → live instance) */
const store = new WeakMap();
/** instance → { options, declarative, destroyed }, needed to remount */
const meta = new WeakMap();
/** element → Map(name → instance destroyed on detach, waiting for the element to return) */
const dormant = new WeakMap();
let dormantCount = 0;
let liveCount = 0;
// A dormant element that never returns is garbage-collected; keep the counter in sync.
const dormantGone = typeof FinalizationRegistry === 'function' ? new FinalizationRegistry(() => dormantCount--) : null;
let started = false;
let selector = '';

/** Opts out of auto-destroy: on the detached element or on the container its children are taken from. */
const PERSIST = 'data-pl-persist';

export const config = {
  /** Destroy instances of elements removed from the document. */
  autoDestroy: true,
  /** UI language, e.g. 'pl'; null = from the closest [lang]. */
  locale: null,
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
  const owner = el?.closest?.('[lang]') || document.documentElement;
  return languageTag(owner.getAttribute('lang') || 'en');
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


export const $ = (sel, ctx = document) => (typeof sel === 'string' ? ctx.querySelector(sel) : sel || null);

export const $$ = (sel, ctx = document) =>
  typeof sel === 'string' ? [...ctx.querySelectorAll(sel)] : sel ? (sel instanceof Element ? [sel] : [...sel]) : [];

let uidCounter = 0;
export const uid = (prefix = 'pl') => `${prefix}-${(++uidCounter).toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

export const camel = (str) => str.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());

export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const BREAKPOINTS = { s: 640, m: 960, l: 1200, xl: 1600 };

/** `media` option (px number, '@m', media query) → MediaQueryList or null. */
export function mediaQuery(value) {
  if (value === false || value === null || value === undefined || value === '') return null;
  if (typeof value === 'string' && value.startsWith('@')) value = BREAKPOINTS[value.slice(1)] ?? 0;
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
    return [...document.querySelectorAll(target)];
  } catch {
    return [];
  }
}

export function focusables(el) {
  return $$(
    'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    el,
  ).filter((node) => node.offsetParent !== null || node.getClientRects().length);
}


function coerce(value) {
  value = value.trim();
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (value === 'null') return null;
  if (value !== '' && !Number.isNaN(Number(value))) return Number(value);
  return value.replace(/^(['"])(.*)\1$/, '$2');
}

/**
 * Parses "key: value; other-key: 2" or JSON. Without any known key, the value goes to `primary`.
 */
export function parseOptions(str, defaults = {}, primary = null) {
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
      out[key] = coerce(part.slice(idx + 1));
      known = true;
    } else if (i === 0 && primary) {
      out[primary] = coerce(part);
    }
  }
  // No known key: the whole value (semicolons included) is the primary option.
  const whole = str.replace(/[;\s]+$/, '');
  if (!known && primary && whole.includes(';')) out[primary] = coerce(whole);
  return out;
}


export class Component {
  static defaults = {};
  /** Option that receives a bare attribute value (data-pl-toggle="#target"). */
  static primary = null;
  /** Options accepted only from JavaScript, never from data-pl-* (attributes may hold user content). */
  static scriptOnly = [];
  /** Address options: from data-pl-* only same-origin addresses are accepted, any address from JavaScript. */
  static sameOrigin = [];
  /**
   * Rules for options that must be a number or one of a few values:
   * { key: { type: 'number', min, max, integer, nullable } } or { key: { values: [...] } }.
   * Invalid values fall back to the default and out-of-range numbers are clamped — with a console warning.
   */
  static schema = {};

  constructor(el, options = {}) {
    const name = this.constructor.componentName;
    if (!name || registry.get(name) !== this.constructor) throw new TypeError(`[Plossy] ${this.constructor.name}: register the class first — Plossy.register('my-name', ${this.constructor.name}).`);
    if (!(el instanceof Element)) throw new TypeError(`[Plossy] ${name}: the first argument must be an element.`);
    if (store.get(el)?.has(name)) throw new Error(`[Plossy] ${name}: already running on this element — use Plossy.getInstance(el, '${name}').`);
    this.el = el;
    meta.set(this, { options, declarative: el.hasAttribute(`data-pl-${name}`), destroyed: false });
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

  /** addEventListener removed in destroy(). Returns a remover. */
  on(target, type, handler, options) {
    if (!target || meta.get(this)?.destroyed) return () => {};
    target.addEventListener(type, handler, options);
    const off = () => target.removeEventListener(type, handler, options);
    this._cleanup.push(off);
    return off;
  }

  /** Cleanup run in destroy() (immediately if already destroyed). */
  onDestroy(fn) {
    if (meta.get(this)?.destroyed) fn();
    else this._cleanup.push(fn);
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
    this.el.dispatchEvent(event);
    return !event.defaultPrevented && !(cancelable && signal?.aborted);
  }

  /**
   * Merges options and restarts the component (destroy + init) on the same instance.
   * Not named update/setOptions: several components already have methods with those names.
   */
  configure(options = {}) {
    const state = meta.get(this);
    if (!state || state.destroyed) return this;
    state.options = { ...state.options, ...options };
    this.destroy();
    mount(this);
    return this;
  }

  destroy() {
    const state = meta.get(this);
    if (state) state.destroyed = true;
    // Signal first, so late continuations (requests, animations) see the instance is dead.
    this._life?.abort();
    const name = this.constructor.componentName;
    for (const fn of this._cleanup.splice(0)) {
      // One failing cleanup must not block the others.
      try {
        fn();
      } catch (error) {
        console.error(`[Plossy] ${name}:`, error);
      }
    }
    const map = store.get(this.el);
    // Only if it still points at this instance (a new one may already exist).
    if (map?.get(name) === this) {
      map.delete(name);
      liveCount--;
    }
  }
}

/** Applies `static schema` to merged options (see Component.schema). */
function validateOptions(C, options, el) {
  const warn = (message) => console.warn(`[Plossy] ${C.componentName}: ${message}`, el);
  const show = (value) => {
    try {
      return typeof value === 'string' ? JSON.stringify(value) : Array.isArray(value) ? `[${value}]` : String(value);
    } catch {
      return typeof value;
    }
  };
  for (const [key, rule] of Object.entries(C.schema)) {
    const value = options[key];
    const fallback = C.defaults[key];
    if (value === fallback || (value == null && (rule.nullable || fallback == null))) continue;
    if (value == null) {
      options[key] = fallback;
      continue;
    }
    if (value === '' && rule.nullable) {
      options[key] = null;
      continue;
    }
    if (rule.values) {
      if (!rule.values.includes(value)) {
        warn(`"${key}" must be one of ${rule.values.map(show).join(', ')} — got ${show(value)}, using ${show(fallback)}.`);
        options[key] = fallback;
      }
      continue;
    }
    if (rule.type === 'number') {
      // Only a number or numeric text: Number() would also turn [], [5], true or a Date into a "number".
      const text = typeof value === 'string' ? value.trim() : '';
      let number = typeof value === 'number' ? value : text ? Number(text) : NaN;
      if (!Number.isFinite(number)) {
        warn(`"${key}" must be a number — got ${show(value)}, using ${show(fallback)}.`);
        options[key] = fallback;
        continue;
      }
      if (rule.integer) number = Math.round(number);
      const min = rule.min ?? -Infinity;
      const max = rule.max ?? Infinity;
      if (number < min || number > max) {
        const bounded = Math.min(max, Math.max(min, number));
        warn(`"${key}" must be between ${min} and ${max} — got ${value}, using ${bounded}.`);
        number = bounded;
      }
      options[key] = number;
    }
  }
  return options;
}

function sameOrigin(address) {
  try {
    return new URL(String(address), document.baseURI).origin === location.origin;
  } catch {
    return false;
  }
}

function mount(instance) {
  const C = instance.constructor;
  const el = instance.el;
  const state = meta.get(instance);
  const fromAttribute = parseOptions(el.getAttribute(`data-pl-${C.componentName}`), C.defaults, C.primary);
  for (const key of C.scriptOnly) {
    if (!Object.hasOwn(fromAttribute, key)) continue;
    delete fromAttribute[key];
    console.warn(`[Plossy] ${C.componentName}: "${key}" can only be set from JavaScript, ignored in data-pl-${C.componentName}.`, el);
  }
  for (const key of C.sameOrigin) {
    if (!Object.hasOwn(fromAttribute, key) || sameOrigin(fromAttribute[key])) continue;
    delete fromAttribute[key];
    console.warn(`[Plossy] ${C.componentName}: "${key}" in data-pl-${C.componentName} must point to this site — set other addresses from JavaScript.`, el);
  }
  instance.options = validateOptions(C, { ...C.defaults, ...fromAttribute, ...state.options }, el);
  instance._cleanup = [];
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
    if (getInstance(el, name) || (meta.get(instance).declarative && !el.hasAttribute(`data-pl-${name}`))) continue;
    try {
      mount(instance);
      woken = instance;
    } catch (error) {
      console.error(`[Plossy] ${name}:`, error);
    }
  }
  return woken;
}

const subtree = (root) => (root instanceof Element ? [root, ...root.querySelectorAll('*')] : [...root.querySelectorAll('*')]);

/** Destroys instances in a detached subtree, deepest first. */
function release(root) {
  if (!liveCount || root.isConnected) return;
  for (const el of subtree(root).reverse()) {
    const map = store.get(el);
    if (!map || el.isConnected || el.closest(`[${PERSIST}]`)) continue;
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
  if (config.autoDestroy) roots.forEach(release);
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
  if (started) scan(document);
  return Class;
}

/**
 * Initializes components in `root`, reviving instances destroyed on detach first.
 */
export function scan(root = document) {
  if (dormantCount) subtree(root).forEach((el) => wake(el));
  if (!selector) return;
  const nodes = [...root.querySelectorAll(selector)];
  if (root instanceof Element && root.matches(selector)) nodes.unshift(root);
  for (const el of nodes) {
    for (const name of registry.keys()) {
      if (el.hasAttribute(`data-pl-${name}`) && !getInstance(el, name)) {
        try {
          create(el, name);
        } catch (error) {
          console.error(`[Plossy] ${name}:`, error);
        }
      }
    }
  }
}

export function start() {
  if (started || typeof document === 'undefined') return;
  started = true;
  const boot = () => {
    scan(document);
    new MutationObserver((records) => {
      for (const record of records) {
        // Children removed from a data-pl-persist container are protected too.
        if (config.autoDestroy && !record.target.closest?.(`[${PERSIST}]`)) {
          for (const node of record.removedNodes) {
            if (node.nodeType === 1) removed.add(node);
          }
        }
        for (const node of record.addedNodes) {
          // Added and removed again — never initialized.
          if (node.nodeType === 1 && node.isConnected) scan(node);
        }
      }
      // Destroy after the task ends: an element moved or re-inserted in the same task (even after awaiting
      // a resolved promise) keeps its instance. Detached across network / timers / events → destroy and
      // revive later, unless data-pl-persist.
      if (removed.size && !releaseTimer) releaseTimer = setTimeout(flushRemoved);
    }).observe(document.documentElement, { childList: true, subtree: true });
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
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

const heightAnimations = new WeakMap();
/** element → its own inline overflow, restored when the height animation ends. */
const savedOverflow = new WeakMap();
const restoreOverflow = (el) => {
  if (!savedOverflow.has(el)) return;
  el.style.overflow = savedOverflow.get(el);
  savedOverflow.delete(el);
};

const HEIGHT_PROPS = ['height', 'minHeight', 'paddingTop', 'paddingBottom', 'marginTop', 'marginBottom', 'borderTopWidth', 'borderBottomWidth'];

/**
 * Smoothly expands / collapses (height, padding, margin, border, opacity); sets `hidden` when collapsed.
 */
export function toggleHeight(el, show, { duration = 360, easing = 'cubic-bezier(0.33, 0.5, 0.2, 1)' } = {}) {
  const frame = (cs, height, opacity) => {
    const out = { opacity };
    for (const prop of HEIGHT_PROPS) out[prop] = cs ? cs[prop] : '0px';
    if (height) out.height = height;
    return out;
  };
  const running = heightAnimations.get(el);
  const from = running ? getComputedStyle(el) : null;
  const startFrame = from ? frame(from, null, from.opacity) : null;
  running?.cancel();

  const collapsed = frame(null, null, 0);

  if (prefersReducedMotion() || !duration) {
    el.hidden = !show;
    heightAnimations.delete(el);
    restoreOverflow(el);
    return Promise.resolve();
  }

  // Keep the element's own overflow (an interrupted animation already replaced it).
  if (!savedOverflow.has(el)) savedOverflow.set(el, el.style.overflow);
  el.style.overflow = 'hidden';
  if (show) el.hidden = false;
  const expanded = frame(getComputedStyle(el), `${el.offsetHeight}px`, 1);
  const frames = show ? [startFrame || collapsed, expanded] : [startFrame || expanded, collapsed];
  const animation = el.animate(frames, { duration, easing, fill: 'forwards' });
  heightAnimations.set(el, animation);

  return animation.finished
    .then(() => {
      if (!show) el.hidden = true;
      restoreOverflow(el);
      heightAnimations.delete(el);
      animation.cancel();
    })
    .catch(() => {});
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
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  let [side, align = 'center'] = placement.split('-');

  const space = {
    top: ref.top - fh - offset - padding,
    bottom: vh - ref.bottom - fh - offset - padding,
    left: ref.left - fw - offset - padding,
    right: vw - ref.right - fw - offset - padding,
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
    if (shift) x = clamp(x, padding, Math.max(padding, vw - fw - padding));
  } else {
    x = side === 'left' ? ref.left - fw - offset : ref.right + offset;
    y = align === 'start' ? ref.top : align === 'end' ? ref.bottom - fh : ref.top + (ref.height - fh) / 2;
    if (shift) y = clamp(y, padding, Math.max(padding, vh - fh - padding));
  }

  floating.style.left = `${Math.round(x)}px`;
  floating.style.top = `${Math.round(y)}px`;
  floating.dataset.plPlacement = align === 'center' ? side : `${side}-${align}`;
  floating.style.setProperty('--pl-arrow-x', `${Math.round(ref.left + ref.width / 2 - x)}px`);
  floating.style.setProperty('--pl-arrow-y', `${Math.round(ref.top + ref.height / 2 - y)}px`);
  return side;
}

export function autoPlace(floating, reference, options = {}) {
  let frame = 0;
  const update = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => place(floating, reference, options));
  };
  place(floating, reference, options);
  window.addEventListener('scroll', update, { capture: true, passive: true });
  window.addEventListener('resize', update, { passive: true });
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(update) : null;
  observer?.observe(floating);
  if (reference instanceof Element) observer?.observe(reference);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('scroll', update, { capture: true });
    window.removeEventListener('resize', update);
    observer?.disconnect();
  };
}


let scrollLocks = 0;

export function lockScroll() {
  if (scrollLocks++ > 0) return;
  const root = document.documentElement;
  root.style.setProperty('--pl-scrollbar-w', `${window.innerWidth - root.clientWidth}px`);
  root.classList.add('pl-scroll-lock');
}

export function unlockScroll() {
  if (scrollLocks === 0 || --scrollLocks > 0) return;
  const root = document.documentElement;
  root.classList.remove('pl-scroll-lock');
  root.style.removeProperty('--pl-scrollbar-w');
}


export function rafThrottle(fn) {
  let frame = 0;
  return (...args) => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      fn(...args);
    });
  };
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
  scan,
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
