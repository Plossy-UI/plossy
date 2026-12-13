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
    const { el, signal } = this;
    const target = this.options.target;
    let pointer = null;
    const update = rafThrottle(() => {
      const targets = target ? el.querySelectorAll(`:scope ${target}`) : [el];
      for (const node of targets) {
        if (pointer) {
          const rect = node.getBoundingClientRect();
          this.style(node, '--pl-spot-x', `${pointer.clientX - rect.left}px`);
          this.style(node, '--pl-spot-y', `${pointer.clientY - rect.top}px`);
          this.addClass(node, 'pl-spotlight');
        }
        this.toggleClass(node, 'pl-spotlight-active', Boolean(pointer));
      }
    }, signal);
    this.onDestroy(update.cancel);
    this.on(el, 'pointermove', (event) => {
      pointer = event;
      update();
    });
    this.on(el, 'pointerleave', () => {
      pointer = null;
      update();
    });
  }
}

register('spotlight', Spotlight);
export default Spotlight;
