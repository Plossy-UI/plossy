// Which elements take focus. Shared by the core and the Bootstrap adapter; depends on nothing.

const CANDIDATES =
  'a[href], button, input:not([type="hidden"]), select, textarea, details > summary:first-of-type, [contenteditable]:not([contenteditable="false"]), [tabindex]';

const rendered = (node) => node.offsetParent !== null || node.getClientRects().length > 0;

// Inside a closed <details> only its own summary shows (browsers keep the rest in the layout tree).
function collapsed(node) {
  const details = node.parentElement?.closest('details:not([open])');
  if (!details) return false;
  return node.parentElement === details && node.matches('summary:first-of-type') ? collapsed(details) : true;
}

export const canFocus = (node) =>
  !node.matches(':disabled') && !node.closest('[inert]') && rendered(node) && !collapsed(node) && getComputedStyle(node).visibility === 'visible';

/** A usable focus destination outside the dialog being closed. */
export function canRestoreFocus(dialog, node) {
  const doc = dialog.ownerDocument;
  return node?.isConnected && node !== doc.body && node !== doc.documentElement &&
    !dialog.contains(node) && !node.closest('[aria-hidden="true"]') && canFocus(node);
}

/**
 * Elements inside `el` that can take focus — from the keyboard or from code (also tabindex="-1").
 * Left out: disabled controls (also through a disabled fieldset), inert, not rendered and invisible ones.
 */
export function focusables(el) {
  return [...el.querySelectorAll(CANDIDATES)].filter(canFocus);
}

/** Captures the active control in a fragment for an application-managed DOM replacement. */
export function captureFocus(container) {
  const tree = container.getRootNode();
  const { ownerDocument: doc } = container;
  const active = tree.activeElement;
  if (!active || !container.contains(active)) return () => false;

  const key = active.getAttribute('data-pl-focus-key');
  const { id, localName, name, type, value } = active;
  const matches = (node) => {
    if (key) return node.getAttribute('data-pl-focus-key') === key;
    if (id) return node.id === id;
    return Boolean(name && node.localName === localName && node.name === name && node.type === type && node.value === value);
  };

  return (replacement = container) => {
    if (!replacement.isConnected || replacement.getRootNode() !== tree) return false;
    const current = tree.activeElement;
    if (current === active) return replacement.contains(active);
    if (current && current !== doc.body && current !== doc.documentElement) return false;
    // A shadow root can have no active element when focus moved outside it.
    if (!current && doc.activeElement && doc.activeElement !== tree.host && doc.activeElement !== doc.body) return false;

    const candidates = focusables(replacement).filter(matches);
    if (replacement.matches(CANDIDATES) && matches(replacement) && canFocus(replacement)) candidates.push(replacement);
    if (candidates.length !== 1) return false;
    const [target] = candidates;
    target.focus({ preventScroll: true });
    return tree.activeElement === target;
  };
}

/**
 * The focusable elements the Tab key stops at, in Tab order: positive tabindex values first, then
 * document order; without tabindex="-1". A group of radio buttons is one stop: the checked one,
 * otherwise the one that has focus (browsers enter an unchecked group at different ends), otherwise the first.
 */
export function tabbables(el) {
  // An editable element has no tabindex of its own in some browsers, and Tab still stops at it.
  const stops = focusables(el).filter((node) => node.tabIndex >= 0 || (node.isContentEditable && !node.hasAttribute('tabindex')));
  const active = el.getRootNode().activeElement;
  const groups = new Map();
  const groupOf = (node) => {
    if (node.localName !== 'input' || node.type !== 'radio' || !node.name) return null;
    const owner = node.form || el;
    let names = groups.get(owner);
    if (!names) groups.set(owner, (names = new Map()));
    let group = names.get(node.name);
    if (!group) names.set(node.name, (group = { first: node, checked: null, focused: null }));
    return group;
  };
  for (const node of stops) {
    const group = groupOf(node);
    if (!group) continue;
    if (node.checked) group.checked = node;
    if (node === active) group.focused = node;
  }
  const list = stops.filter((node) => {
    const group = groupOf(node);
    return !group || node === (group.checked || group.focused || group.first);
  });
  return [...list.filter((node) => node.tabIndex > 0).sort((a, b) => a.tabIndex - b.tabIndex), ...list.filter((node) => node.tabIndex <= 0)];
}
