import { Component, register, api } from '../core.js';
import icons from '../icons.js';

/**
 * Icon: inserts an SVG from the built-in set (Lucide, ISC license).
 */
class Icon extends Component {
  static defaults = {
    name: '',
    stroke: 1.75,
  };
  static schema = {
    stroke: { type: 'number', min: 0.1, max: 10 },
    name: { type: 'string' },
  };
  static primary = 'name';

  init() {
    const original = this.el.innerHTML;
    this.onDestroy(() => {
      this.el.innerHTML = original;
    });
    this.render();
  }

  render(name = this.options.name) {
    const body = icons[name];
    this.addClass(this.el, 'pl-icon');
    if (!body) {
      if (name) console.warn(`[Plossy] icon: unknown icon "${name}".`, this.el);
      return;
    }
    this.options.name = name;
    if (!this.el.hasAttribute('aria-label')) this.attr(this.el, 'aria-hidden', 'true');
    // Stroke width always as a number — an attribute value must not inject anything into the SVG.
    const stroke = Number.parseFloat(this.options.stroke);
    const strokeWidth = Number.isFinite(stroke) && stroke > 0 ? stroke : Icon.defaults.stroke;
    this.el.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  }
}

register('icon', Icon);

/** Icon registry: Plossy.icons.add({ name: '<path d="…"/>' }), Plossy.icons.names() */
api.icons = {
  add(map) {
    Object.assign(icons, map);
  },
  names() {
    return Object.keys(icons).sort();
  },
  get(name) {
    return icons[name] || null;
  },
};

export default Icon;
