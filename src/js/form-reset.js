// Reset listeners run before the browser updates the controls, and a later
// listener can still cancel the reset. Read the native state in the next task.
function deferredReset(component, sync) {
  const pending = new Map();
  component.onDestroy(() => {
    for (const timer of pending.keys()) clearTimeout(timer);
    pending.clear();
  });
  const schedule = (event) => {
    const timer = setTimeout(() => {
      pending.delete(timer);
      if (!event.defaultPrevented) sync(event.target);
    });
    pending.set(timer, event);
  };
  // A write inside a reset listener still precedes the native default action.
  // Only supersede resets whose dispatch has already finished.
  const cancel = () => {
    for (const [timer, event] of pending) {
      if (event.eventPhase !== Event.NONE) continue;
      clearTimeout(timer);
      pending.delete(timer);
    }
  };
  return { schedule, cancel };
}

export function onFormReset(component, form, sync) {
  if (!form) return;
  const { schedule, cancel } = deferredReset(component, sync);
  component.on(form, 'reset', schedule);
  return cancel;
}

// A move can change .form without changing any attribute on the control.
// Share one observer and one capture listener per document.
const documents = new WeakMap();
const resetMounts = new WeakMap();

function watchOwners(component, doc, update) {
  let watch = documents.get(doc);
  if (!watch) {
    const controls = new Set();
    const observer = new MutationObserver(() => {
      for (const control of controls) control();
    });
    observer.observe(doc, { childList: true, subtree: true, attributeFilter: ['id'] });
    const capture = (event) => {
      // A configure() inside reset must not enroll a new mount in this event.
      const mounts = [...controls];
      resetMounts.set(event, new WeakSet(mounts));
      const check = (current) => {
        if (current !== event) return;
        for (const control of mounts) {
          if (controls.has(control)) control(event);
        }
      };
      check(event);
      // Recheck at the target after existing listeners, even if they stop
      // bubbling. Expire any unreachable listeners at the next task.
      const options = { once: true, signal: AbortSignal.timeout(0) };
      EventTarget.prototype.addEventListener.call(event.target, 'reset', check, options);
      doc.defaultView?.addEventListener('reset', check, options);
    };
    doc.addEventListener('reset', capture, true);
    watch = { controls, observer, capture };
    documents.set(doc, watch);
  }
  watch.controls.add(update);
  component.onDestroy(() => {
    watch.controls.delete(update);
    if (watch.controls.size) return;
    watch.observer.disconnect();
    doc.removeEventListener('reset', watch.capture, true);
    documents.delete(doc);
  });
}

// The source can change form without remounting, even in the same task.
export function onControlReset(component, source, proxies, sync) {
  const { schedule, cancel } = deferredReset(component, (form) => {
    if (source.form === form) sync();
  });
  // Native reset also clears unnamed inputs. Keep generated inputs with
  // their source, including a reset immediately after a form= change.
  const align = () => {
    const id = source.getAttribute('form');
    for (const input of proxies) {
      if (id === null) input.removeAttribute('form');
      else input.setAttribute('form', id);
    }
  };
  let owner;
  let off;
  const scheduled = new WeakSet();
  const update = (event) => {
    // A listener installed on the form during capture can receive the same
    // reset at the target. Detached forms have no document snapshot.
    const mounts = resetMounts.get(event);
    if (mounts && !mounts.has(update)) return;
    const form = source.form;
    if (form !== owner) {
      off?.();
      owner = form;
      off = component.on(form, 'reset', update);
    }
    if (!event) return;
    if (proxies.length && proxies[0].form !== form) align();
    if (event.target !== form || scheduled.has(event)) return;
    scheduled.add(event);
    schedule(event);
  };
  const changed = () => {
    if (proxies.length) align();
    update();
  };
  const observer = new MutationObserver(changed);
  observer.observe(source, { attributeFilter: ['form'] });
  component.onDestroy(() => observer.disconnect());
  watchOwners(component, source.ownerDocument, update);
  changed();
  return cancel;
}
