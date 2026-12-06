// Internal callbacks for elements without a component instance, checked by the core observer.
const checks = new Set();

export function onDetach(element, callback) {
  const check = () => {
    if (!element.isConnected) callback();
  };
  checks.add(check);
  return () => checks.delete(check);
}

export function flushDetached() {
  checks.forEach((check) => check());
}
