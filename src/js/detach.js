// Deferred cleanup for elements without an instance, shared by distributions in one document.
const KEY = Symbol.for('plossy.detach');

export function onDetach(element, callback) {
  const checks = (element.ownerDocument[KEY] ??= new Set());
  const check = () => {
    if (!element.isConnected) callback();
  };
  checks.add(check);
  return () => checks.delete(check);
}

export function flushDetached(doc = document) {
  for (const check of [...(doc[KEY] || [])]) {
    if (doc[KEY].has(check)) check();
  }
}
