// Page scroll lock. The count lives on the document, not in this module: plossy.js, plossy.bootstrap.js
// and the ESM chunks each carry their own copy of the code and must still share one lock.
const KEY = Symbol.for('plossy.scrollLock');

export function lockScroll() {
  const state = (document[KEY] ??= { count: 0 });
  if (state.count++ > 0) return;
  const root = document.documentElement;
  root.style.setProperty('--pl-scrollbar-w', `${window.innerWidth - root.clientWidth}px`);
  root.classList.add('pl-scroll-lock');
}

export function unlockScroll() {
  const state = document[KEY];
  if (!state?.count || --state.count > 0) return;
  const root = document.documentElement;
  root.classList.remove('pl-scroll-lock');
  root.style.removeProperty('--pl-scrollbar-w');
}
