// Page scroll lock. The count lives on the document, not in this module: plossy.js, plossy.bootstrap.js
// and the ESM chunks each carry their own copy of the code and must still share one lock.
const KEY = Symbol.for('plossy.scrollLock');
const CLASS = 'pl-scroll-lock';
const WIDTH = '--pl-scrollbar-w';

export function lockScroll() {
  const state = (document[KEY] ??= { count: 0 });
  if (state.count++ > 0) return;
  const root = document.documentElement;
  state.root = root;
  state.ownClass = !root.classList.contains(CLASS);
  if (!state.ownClass) return;
  state.previousWidth = root.style.getPropertyValue(WIDTH);
  state.previousPriority = root.style.getPropertyPriority(WIDTH);
  state.width = `${window.innerWidth - root.clientWidth}px`;
  root.style.setProperty(WIDTH, state.width);
  root.classList.add(CLASS);
}

export function unlockScroll() {
  const state = document[KEY];
  if (!state?.count || --state.count > 0) return;
  const { root, ownClass, width, previousWidth, previousPriority } = state;
  if (ownClass) {
    root.classList.remove(CLASS);
    if (root.style.getPropertyValue(WIDTH) === width && !root.style.getPropertyPriority(WIDTH)) {
      root.style.setProperty(WIDTH, previousWidth, previousPriority);
    }
  }
  delete document[KEY];
}
