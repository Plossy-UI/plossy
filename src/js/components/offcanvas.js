import { register, t, isRtl } from '../core.js';
import { Overlay, delegateOpen } from './modal.js';

/**
 * Offcanvas: side panel on a native <dialog>. Open with data-pl-offcanvas-open="#id" or data-pl-toggle.
 */

const SIDES = ['left', 'right', 'top', 'bottom'];

class Offcanvas extends Overlay {
  static defaults = {
    ...Overlay.defaults,
    side: 'left', // left | right | top | bottom | start | end (start/end follow text direction)
    overlay: true, // false = no backdrop dimming
    swipe: true, // close with a swipe (side panels, touch)
    anchorClose: true, // clicking an anchor link (#section) closes the panel
  };
  static schema = {
    ...Overlay.schema,
    side: { values: ['left', 'right', 'top', 'bottom', 'start', 'end'] },
    overlay: { type: 'boolean' },
    swipe: { type: 'boolean' },
    anchorClose: { type: 'boolean' },
  };

  static primary = 'side';
  static panel = '.pl-offcanvas-bar';
  static title = '.pl-offcanvas-title';

  setup() {
    const el = this.el;
    const requested = this.options.side;
    let side = SIDES.includes(requested) ? requested : 'left';
    if (requested === 'start' || requested === 'end') {
      side = isRtl(el) === (requested === 'start') ? 'right' : 'left';
    }
    this.side = side;
    SIDES.forEach((name) => this.toggleClass(el, `pl-offcanvas-${name}`, name === side));
    this.toggleClass(el, 'pl-offcanvas-no-overlay', !this.options.overlay);
    if (!el.hasAttribute('aria-labelledby') && !el.hasAttribute('aria-label')) this.attr(el, 'aria-label', t('offcanvas.label', {}, el));

    this.on(el, 'click', (event) => {
      if (!this.options.anchorClose) return;
      const link = event.target.closest('a[href^="#"]');
      if (link && link.getAttribute('href').length > 1 && !link.hasAttribute('data-pl-toggle')) this.hide();
    });

    this.bindSwipe();
  }

  /** Swipe-to-close towards the edge (touch only, left / right). */
  bindSwipe() {
    if (!this.options.swipe || (this.side !== 'left' && this.side !== 'right')) return;
    const { signal } = this;
    const sign = this.side === 'left' ? -1 : 1;
    let drag = null;
    let panel = null;

    const end = (event) => {
      if (!drag || drag.pointerId !== event.pointerId) return;
      const { bar, dx, active, startTime } = drag;
      drag = null;
      if (!active) return;
      const velocity = Math.abs(dx) / Math.max(event.timeStamp - startTime, 1);
      const far = dx * sign > 0 && (Math.abs(dx) > bar.offsetWidth * 0.35 || (Math.abs(dx) > 24 && velocity > 0.5));
      this._release(bar, '.pl-dragging');
      if (far && event.type !== 'pointercancel') {
        // The exit animation starts from the current offset.
        this.hide();
        if (signal.aborted || this.state === 'closing') return;
        this._release(bar, '.pl-offcanvas-snap');
      } else {
        this.addClass(bar, 'pl-offcanvas-snap');
      }
      this._release(bar, ':translate');
    };

    this.on(this.el, 'pl:hide', (event) => {
      if (event.target !== this.el) return;
      drag = null;
      if (panel) this._release(panel, '.pl-dragging');
    });
    this.on(this.el, 'pl:hidden', (event) => {
      if (event.target !== this.el) return;
      drag = null;
      if (panel) this._release(panel, '.pl-offcanvas-snap', '.pl-dragging', ':translate');
      panel = null;
    });

    this.on(this.el, 'pointerdown', (event) => {
      const bar = this.panel;
      if (drag || event.pointerType !== 'touch' || this.state !== 'open' || !bar?.contains(event.target)) return;
      drag = { bar, pointerId: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, active: false, startTime: event.timeStamp };
    });

    this.on(this.el, 'pointermove', (event) => {
      if (!drag || drag.pointerId !== event.pointerId || this.state !== 'open') return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (!drag.active) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) return void (drag = null); // vertical scrolling
        if (Math.abs(dx) < 10) return;
        drag.active = true;
        if (panel && panel !== drag.bar) this._release(panel, '.pl-offcanvas-snap');
        panel = drag.bar;
        this.toggleClass(panel, 'pl-offcanvas-snap', false);
        this.addClass(panel, 'pl-dragging');
      }
      // Towards the edge 1:1, away from it with resistance.
      drag.dx = dx * sign > 0 ? dx : dx * 0.15;
      this.style(drag.bar, 'translate', `${drag.dx}px 0px`);
    });

    this.on(this.el, 'pointerup', end);
    this.on(this.el, 'pointercancel', end);
  }
}

register('offcanvas', Offcanvas);
delegateOpen('offcanvas');

export default Offcanvas;
