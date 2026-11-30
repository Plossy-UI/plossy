import { Component, register, rafThrottle } from '../core.js';

/**
 * Spotlight: a glow following the pointer. On a container, `target` handles many elements.
 */
class Spotlight extends Component {
  static defaults = {
    target: null, // highlighted elements (default: the element itself)
  };
  static primary = 'target';

  init() {
    const targets = () => (this.options.target ? [...this.el.querySelectorAll(`:scope ${this.options.target}`)] : [this.el]);

    const move = rafThrottle((event) => {
      for (const node of targets()) {
        const rect = node.getBoundingClientRect();
        node.style.setProperty('--pl-spot-x', `${event.clientX - rect.left}px`);
        node.style.setProperty('--pl-spot-y', `${event.clientY - rect.top}px`);
        node.classList.add('pl-spotlight', 'pl-spotlight-active');
      }
    });

    this.on(this.el, 'pointermove', move);
    this.on(this.el, 'pointerleave', () => {
      requestAnimationFrame(() => targets().forEach((node) => node.classList.remove('pl-spotlight-active')));
    });
  }
}

register('spotlight', Spotlight);
export default Spotlight;
