// Escape closes one thing: the open element the press belongs to. Shared by the core and the Bootstrap
// adapter; depends on nothing. The list lives on the document, so every copy of this code on the page
// (the full bundle, single modules, the adapter) works on the same one.

const KEY = Symbol.for('plossy.dismiss');

const TOP = 'dialog:modal';

// `entry` belongs to `outer`: it sits in it, or was opened later from an element in it. A native modal
// dialog makes everything outside it inert, so only its content and a dialog above it belong to it.
function inside(outer, entry) {
  if (outer === entry) return false;
  if (outer.el.contains(entry.el)) return true;
  if (!entry.anchor || entry.seq < outer.seq || !outer.el.contains(entry.anchor)) return false;
  return !outer.el.matches(TOP) || entry.el.matches(TOP);
}
const innermost = (list) => list.find((entry) => !list.some((other) => inside(entry, other))) || null;
const parentOf = (entries, entry) => innermost(entries.filter((other) => inside(other, entry)));
const newest = (entries, test) => entries.findLast(test) || null;

// `entry` and what it was opened from, innermost first.
function chain(entries, entry) {
  const list = [];
  for (let node = entry; node && !list.includes(node); node = parentOf(entries, node)) list.push(node);
  return list;
}

const layerOf = (entries, entry) => chain(entries, entry).find((node) => node.modal) || null;

function pick(entries, target) {
  const start = innermost(entries.filter((entry) => entry.el.contains(target)));
  // The layer the press belongs to: the modal around the focused element, or the one on top.
  const layer = start ? layerOf(entries, start) : newest(entries, (entry) => entry.modal);
  let entry = newest(entries, (other) => other.first === 2 && layerOf(entries, other) === layer)
    || newest(entries, (other) => other.first && layerOf(entries, other) === layer);
  if (!entry) {
    entry = start || layer;
    const seen = new Set([entry]);
    for (let child; (child = newest(entries, (other) => !seen.has(other) && parentOf(entries, other) === entry)); ) seen.add((entry = child));
  }
  // A native modal dialog nobody registered (the page's own) is closed by the browser.
  const dialog = target.closest?.(TOP);
  if (entry && dialog && !chain(entries, entry).some((node) => dialog.contains(node.el) || Boolean(node.anchor && dialog.contains(node.anchor)))) return null;
  return entry;
}

// Some browsers finish composition before dispatching its final keydown.
export const composing = (event) => event.isComposing || event.keyCode === 229;

function onKeydown(event) {
  if (event.key !== 'Escape' || event.defaultPrevented) return;
  const { entries } = document[KEY];
  const target = event.target instanceof Element ? event.target : document.body;
  if (composing(event)) {
    // A trusted Escape can still request native dialog cancellation during composition.
    const dialog = event.isTrusted && target.closest(TOP);
    if (dialog && entries.some(({ el }) => el === dialog)) event.preventDefault();
    return;
  }
  const entry = pick(entries, target);
  if (!entry) return;
  // Handled also when the element refuses to close: nothing under it closes instead.
  event.preventDefault();
  // A held key is one press.
  if (!event.repeat) entry.close();
}

const stateOf = () => (document[KEY] ??= { entries: [], listener: null, seq: 0 });

/** The active native top layer takes priority over in-document adapter dialogs. */
export function activeModal() {
  const entries = document[KEY]?.entries ?? [];
  const focused = document.activeElement?.closest(TOP);
  if (focused) return focused;
  const dialogs = document.querySelectorAll(TOP);
  if (dialogs.length === 1) return dialogs[0];
  if (dialogs.length > 1) {
    // DOM order cannot tell which unregistered native dialog is physically on top.
    const registered = entries.filter(({ modal, el }) => modal && el.matches(TOP) && el.isConnected);
    return registered.length === dialogs.length ? registered.at(-1).el : null;
  }
  return newest(entries, ({ modal, el }) => modal && el.isConnected && !el.matches('dialog'))?.el || null;
}

export function onModalChange(callback) {
  const state = stateOf();
  const watchers = (state.watchers ??= new Set());
  watchers.add(callback);
  return () => watchers.delete(callback);
}

function modalChanged(state) {
  if (!state.watchers?.size || state.notifying) return;
  state.notifying = true;
  queueMicrotask(() => {
    state.notifying = false;
    for (const callback of [...state.watchers]) {
      if (state.watchers.has(callback)) callback();
    }
  });
}

/**
 * Registers an open element for Escape and returns the function that removes the registration.
 * `anchor` — the element it was opened from, when it sits elsewhere in the DOM; `modal` — it blocks
 * the page around it; `first` — priority within the layer (1 for tooltip, 2 for drag).
 */
export function dismissable(el, close, { anchor = null, modal = false, first = 0 } = {}) {
  const state = stateOf();
  const entry = { el, close, anchor, modal, first, seq: state.seq++ };
  state.entries.push(entry);
  if (modal) modalChanged(state);
  // At window bubble, after handlers on the target and document, in window listener order.
  if (!state.listener) window.addEventListener('keydown', (state.listener = onKeydown));
  return () => {
    const index = state.entries.indexOf(entry);
    if (index < 0) return;
    state.entries.splice(index, 1);
    if (modal) modalChanged(state);
    if (state.entries.length) return;
    window.removeEventListener('keydown', state.listener);
    state.listener = null;
  };
}
