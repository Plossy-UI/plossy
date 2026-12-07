// Reset listeners run before the browser updates the controls, and a later
// listener can still cancel the reset. Read the native state in the next task.
export function onFormReset(component, form, sync) {
  if (!form) return;
  const pending = new Set();
  component.on(form, 'reset', (event) => {
    const timer = setTimeout(() => {
      pending.delete(timer);
      if (!event.defaultPrevented) sync();
    });
    pending.add(timer);
  });
  component.onDestroy(() => {
    for (const timer of pending) clearTimeout(timer);
    pending.clear();
  });
}
