// Fixed-position and top-layer widgets can be rendered outside the source's
// DOM ancestry. Give inherited declarations an ancestor of their own so
// declarations on the widget itself continue to win in the ordinary cascade.
const bridges = new WeakMap();

export function accessibleAnchor(el) {
  if (el.closest('dialog:not([open]), [inert]')) return false;
  const doc = el.ownerDocument;
  const focusedModal = doc.activeElement?.closest('dialog:modal');
  if (focusedModal) return focusedModal.contains(el);
  const modals = doc.querySelectorAll('dialog:modal');
  return !modals.length || (modals.length === 1 && modals[0].contains(el));
}

function addCustomNames(style, names) {
  const count = style.length;
  for (let index = 0; index < count; index++) {
    const name = style.item(index);
    if (name.startsWith('--')) names.add(name);
  }
}

function addComputedNames(style, names) {
  // CSSOM appends custom properties after standard properties in getComputedStyle().
  const count = style.length;
  let start = 0;
  let end = count;
  while (start < end) {
    const middle = Math.floor((start + end) / 2);
    if (style.item(middle).startsWith('--')) end = middle;
    else start = middle + 1;
  }
  for (let index = start; index < count; index++) names.add(style.item(index));
}

export function connectLayerContext(node, source, host, { onChange, onDetach, resolveHost, rehost } = {}) {
  let bridge = bridges.get(node);
  if (!bridge) {
    const parent = node.ownerDocument.createElement('div');
    parent.style.display = 'contents';
    bridge = { parent, binding: null };
    bridges.set(node, bridge);
  }
  bridge.binding?.stop();
  const { parent } = bridge;
  if (parent.parentNode !== host) host.append(parent);
  if (node.parentNode !== parent) parent.append(node);

  let frame = 0;
  let detachTimer = 0;
  let moved = false;
  let ancestry = new Set();
  const properties = new Map();
  // A reused bridge must start with the live host and source, not a previous trigger.
  parent.style.cssText = 'display: contents';
  const refresh = () => {
    const from = getComputedStyle(source);
    const base = getComputedStyle(host);
    const next = new Map();
    const names = new Set();
    // Gecko can return an inherited custom property by name without enumerating
    // it on the descendant. Collect names along both paths, then resolve values
    // on the source and host so the browser still controls the cascade.
    for (const element of ancestry) {
      // Read author-set declarations directly as well. They remain discoverable
      // even when a browser leaves them out of its computed property index.
      if (element.style) addCustomNames(element.style, names);
      const style = element === source ? from : element === host ? base : getComputedStyle(element);
      addComputedNames(style, names);
    }
    const compare = (name) => {
      const value = from.getPropertyValue(name);
      if (value !== base.getPropertyValue(name)) next.set(name, value || 'initial');
    };
    for (const name of names) compare(name);
    compare('color-scheme');
    compare('writing-mode');
    const direction = from.direction;

    let changed = parent.dir !== direction;
    for (const name of properties.keys()) {
      if (!next.has(name)) {
        parent.style.removeProperty(name);
        properties.delete(name);
        changed = true;
      }
    }
    for (const [name, value] of next) {
      if (properties.get(name) !== value) {
        parent.style.setProperty(name, value);
        properties.set(name, value);
        changed = true;
      }
    }
    if (parent.dir !== direction) parent.dir = direction;
    return changed;
  };
  const chain = () => {
    const nodes = new Set();
    for (const start of [source, host]) {
      for (let el = start; el && !nodes.has(el); el = el.parentElement || el.getRootNode().host) nodes.add(el);
    }
    return nodes;
  };
  const update = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!source.isConnected) return;
      const relocated = moved;
      moved = false;
      if (relocated) {
        if (resolveHost) {
          const nextHost = resolveHost();
          if (!nextHost) {
            onDetach?.();
            return;
          }
          if (host !== nextHost) {
            host = nextHost;
            const move = () => host.append(parent);
            if (rehost) rehost(move);
            else move();
            if (bridge.binding !== binding) return;
          }
        }
        observe(chain());
      }
      if (!node.isConnected) return;
      const changed = refresh();
      if (changed || relocated) onChange?.({ relocated });
    });
  };
  const observer = new MutationObserver((records) => {
    // When the source is moved, follow its new ancestry. Ordinary descendant
    // edits do not require resolving every token again.
    const next = chain();
    const changedPath = next.size !== ancestry.size || Array.from(next).some((el) => !ancestry.has(el));
    const relocated = changedPath || records.some(({ addedNodes, removedNodes }) =>
      [...addedNodes, ...removedNodes].some((el) => ancestry.has(el) && el.contains(source)));
    if (changedPath) observe(next);
    if (relocated) {
      moved = true;
      binding.moves++;
    }
    // Let synchronous DOM transfers and microtasks complete before treating
    // the anchor as removed, even in a tab that isn't painting frames.
    if (!source.isConnected && onDetach && !detachTimer) {
      detachTimer = setTimeout(() => {
        detachTimer = 0;
        if (!source.isConnected) onDetach();
        else update();
      });
    }
    if (relocated || records.some(({ type }) => type === 'attributes')) update();
  });
  const observe = (nodes) => {
    observer.disconnect();
    ancestry = nodes;
    for (const el of nodes) observer.observe(el, { attributes: true, childList: true });
  };

  const view = node.ownerDocument.defaultView;
  const media = ['(prefers-color-scheme: dark)', '(prefers-reduced-motion: reduce)', '(forced-colors: active)'].map((query) => view.matchMedia(query));
  for (const query of media) query.addEventListener('change', update);
  view.addEventListener('resize', update);
  const binding = {
    moves: 0,
    stop() {
      if (bridge.binding !== binding) return;
      observer.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(detachTimer);
      frame = 0;
      detachTimer = 0;
      for (const query of media) query.removeEventListener('change', update);
      view.removeEventListener('resize', update);
    },
    remove({ keepNode = false } = {}) {
      if (bridge.binding !== binding) return;
      binding.stop();
      bridge.binding = null;
      bridges.delete(node);
      // Some widgets keep a hidden node for their existing aria-controls link.
      if (keepNode && parent.isConnected && node.parentNode === parent) parent.replaceWith(node);
      else parent.remove();
    },
  };
  bridge.binding = binding;
  observe(chain());
  refresh();
  return binding;
}
