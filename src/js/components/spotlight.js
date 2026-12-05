import { Component, register, rafThrottle } from '../core.js';

/**
 * Spotlight: a glow following the pointer. On a container, `target` handles many elements.
 */
class Spotlight extends Component {
  static defaults = {
    target: null, // highlighted elements (default: the element itself)
  };
  static schema = {
    target: { type: 'target', nullable: true, validate: (value) => !String(value ?? '').trim().startsWith('!') || 'must be a selector inside the element' },
  };
  static primary = 'target';

  init() {
    const targets = () => (this.options.target ? [...this.el.querySelectorAll(`:scope ${this.options.target}`)] : [this.el]);

    const move = rafThrottle((event) => {
      for (const node of targets()) {
        const rect = node.getBoundingClientRect();
        this.style(node, '--pl-spot-x', `${event.clientX - rect.left}px`);
        this.style(node, '--pl-spot-y', `${event.clientY - rect.top}px`);
        this.addClass(node, 'pl-spotlight', 'pl-spotlight-active');
      }
    });

    this.on(this.el, 'pointermove', move);
    this.on(this.el, 'pointerleave', () => {
      requestAnimationFrame(() => targets().forEach((node) => this.toggleClass(node, 'pl-spotlight-active', false)));
    });
  }
}

register('spotlight', Spotlight);
export default Spotlight;
