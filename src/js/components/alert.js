import { clamp, Component, register, prefersReducedMotion } from '../core.js';

/**
 * Alert: message with animated closing.
 */
class Alert extends Component {
  static defaults = {
    duration: 320, // closing animation (ms)
    timeout: 0, // auto-close after (ms); 0 = off
    remove: true, // remove from the DOM after closing (false = only `hidden`)
    selClose: '.pl-alert-close',
  };
  static schema = {
    duration: { type: 'number', min: 0, max: 10000 },
    timeout: { type: 'number', min: 0, max: 86400000 },
    remove: { type: 'boolean' },
    selClose: { type: 'selector' },
  };

  init() {
    this.closing = false;
    this.beforeClose = false;
    this.timer = null;

    if (!this.el.hasAttribute('role')) {
      const urgent = this.el.matches('.pl-alert-danger, .pl-alert-warning');
      this.attr(this.el, 'role', urgent ? 'alert' : 'status');
    }

    this.on(this.el, 'click', (event) => {
      const button = event.target.closest(this.options.selClose);
      if (!button || !this._owns(button)) return;
      event.preventDefault();
      this.close();
    });

    if (this.options.timeout > 0) {
      this.start();
      // Hover or focus pauses the timer.
      this.on(this.el, 'pointerenter', () => this.stop());
      this.on(this.el, 'pointerleave', () => this.start());
      this.on(this.el, 'focusin', () => this.stop());
      this.on(this.el, 'focusout', () => this.start());
    }

    this.onDestroy(() => {
      this.stop();
      // Interrupted closing: the element returns to its pre-animation state.
      this.animation?.cancel();
      this.animation = null;
      this.el.classList.remove('pl-alert-leave');
    });
  }

  start() {
    if (this.signal.aborted) return;
    this.stop();
    if (this.options.timeout > 0 && !this.closing) {
      this.timer = setTimeout(() => this.close(), this.options.timeout);
    }
  }

  stop() {
    clearTimeout(this.timer);
    this.timer = null;
  }

  /** Fade + height collapse, then removal from the DOM. */
  async close() {
    const { el, signal } = this;
    if (signal.aborted || this.beforeClose || this.closing || el.hidden) return;
    this.beforeClose = true;
    try {
      if (!this.emit('beforehide', {}, true)) return;
    } finally {
      if (!signal.aborted) this.beforeClose = false;
    }
    this.closing = true;
    this.stop();
    this.emit('hide');
    if (signal.aborted) return;

    const duration = prefersReducedMotion() ? 0 : clamp(Number(this.options.duration) || 0, 0, 10_000);

    if (duration && typeof el.animate === 'function') {
      const cs = getComputedStyle(el);
      el.classList.add('pl-alert-leave');
      this.style(el, 'overflow', 'hidden');
      const from = {
        height: `${el.offsetHeight}px`,
        paddingTop: cs.paddingTop,
        paddingBottom: cs.paddingBottom,
        marginTop: cs.marginTop,
        marginBottom: cs.marginBottom,
        borderTopWidth: cs.borderTopWidth,
        borderBottomWidth: cs.borderBottomWidth,
        opacity: 1,
        transform: 'scale(1)',
      };
      // Fade first, then collapse — neighbours slide in smoothly.
      const faded = { ...from, opacity: 0, transform: 'scale(0.97)', offset: 0.45 };
      const to = {
        height: '0px',
        paddingTop: '0px',
        paddingBottom: '0px',
        marginTop: '0px',
        marginBottom: '0px',
        borderTopWidth: '0px',
        borderBottomWidth: '0px',
        opacity: 0,
        transform: 'scale(0.97)',
      };
      this.animation = el.animate([from, faded, to], { duration, easing: 'cubic-bezier(0.33, 0.5, 0.2, 1)' });
      try {
        await this.animation.finished;
      } catch {
        /* animation interrupted */
      }
      if (signal.aborted) return;
      this.animation = null;
    }

    el.hidden = true;
    el.classList.remove('pl-alert-leave');
    this.style(el, 'overflow', null);
    this.closing = false;
    this.emit('hidden');

    if (!signal.aborted && this.options.remove) {
      const parent = el.parentNode;
      this.destroy();
      parent?.removeChild(el);
    }
  }

  hide() {
    return this.close();
  }
}

register('alert', Alert);
export default Alert;
