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

/**
 * Elements inside `el` that can take focus — from the keyboard or from code (also tabindex="-1").
 * Left out: disabled controls (also through a disabled fieldset), inert, not rendered and invisible ones.
 */
export function focusables(el) {
  return [...el.querySelectorAll(CANDIDATES)].filter(
    (node) => !node.matches(':disabled') && !node.closest('[inert]') && rendered(node) && !collapsed(node) && getComputedStyle(node).visibility === 'visible',
  );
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
