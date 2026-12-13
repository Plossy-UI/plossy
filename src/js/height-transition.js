export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const running = new WeakMap();
const sizes = ['height', 'minHeight', 'paddingTop', 'paddingBottom', 'marginTop', 'marginBottom', 'borderTopWidth', 'borderBottomWidth'];

function keyframe(style, opacity, height) {
  const values = { opacity };
  for (const property of sizes) values[property] = style ? style[property] : '0px';
  if (height) values.height = height;
  return values;
}

/** Resolves true only when this operation reaches its final state. */
export function transitionHeight(el, show, { duration = 360, easing = 'cubic-bezier(0.33, 0.5, 0.2, 1)', signal,
  setHidden = (value) => { el.hidden = value; },
} = {}) {
  if (signal?.aborted) return Promise.resolve(false);

  const previous = running.get(el);
  const style = previous ? getComputedStyle(el) : null;
  const from = style ? keyframe(style, style.opacity) : null;
  previous?.(false, true);

  if (prefersReducedMotion() || !duration) {
    setHidden(!show);
    return Promise.resolve(true);
  }

  const hadStyle = el.hasAttribute('style');
  const overflow = ['overflow-x', 'overflow-y'].map((property) => [
    property, el.style.getPropertyValue(property), el.style.getPropertyPriority(property),
  ]);
  const wasHidden = el.hidden;
  el.style.setProperty('overflow', 'hidden');
  if (show) setHidden(false);
  const expanded = keyframe(getComputedStyle(el), 1, `${el.offsetHeight}px`);
  const collapsed = keyframe(null, 0);

  const restore = () => {
    for (const [property, value, priority] of overflow) {
      if (el.style.getPropertyValue(property) === 'hidden' && !el.style.getPropertyPriority(property)) {
        el.style.setProperty(property, value, priority);
      }
    }
    if (!hadStyle && !el.style.length) el.removeAttribute('style');
  };

  let animation;
  try {
    animation = el.animate(show ? [from || collapsed, expanded] : [from || expanded, collapsed], {
      duration, easing, fill: 'forwards',
    });
  } catch (error) {
    if (show) setHidden(wasHidden);
    restore();
    throw error;
  }

  return new Promise((resolve) => {
    const abort = () => finish(false);
    const finish = (completed, replaced = false) => {
      if (running.get(el) !== finish) return;
      running.delete(el);
      signal?.removeEventListener('abort', abort);
      if (completed) setHidden(!show);
      else if (!replaced && show && !el.hidden) setHidden(wasHidden);
      restore();
      animation.cancel();
      resolve(completed);
    };
    running.set(el, finish);
    signal?.addEventListener('abort', abort, { once: true });
    animation.finished.then(() => finish(true), abort);
    if (signal?.aborted) abort();
  });
}
