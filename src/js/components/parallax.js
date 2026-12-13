import { Component, register, mediaQuery, queryTargets, clamp, rafThrottle, prefersReducedMotion } from '../core.js';

// Property → [rest value, default unit].
const PROPS = {
  x: [0, 'px'],
  y: [0, 'px'],
  scale: [1, ''],
  rotate: [0, 'deg'],
  opacity: [1, ''],
  blur: [0, 'px'],
  grayscale: [0, '%'],
  saturate: [100, '%'],
  brightness: [100, '%'],
  hue: [0, 'deg'],
  bgx: [0, 'px'],
  bgy: [0, 'px'],
};

const FILTERS = { blur: 'blur', grayscale: 'grayscale', saturate: 'saturate', brightness: 'brightness', hue: 'hue-rotate' };

/** "-80" → [rest, -80]; "1,1.2" → [1, 1.2]; any number of stops, optional units. */
function parseStops(value, name) {
  const [rest, defaultUnit] = PROPS[name];
  const parts = String(value)
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
  let unit = defaultUnit;
  const stops = parts.map((part) => {
    const match = part.match(/^(-?[\d.]+)([a-z%]*)$/i);
    if (!match) return 0;
    if (match[2]) unit = match[2];
    return parseFloat(match[1]);
  });
  if (stops.length === 1) stops.unshift(rest);
  return { stops, unit };
}

function valueAt(stops, progress) {
  const last = stops.length - 1;
  const position = progress * last;
  const index = Math.min(Math.floor(position), last - 1);
  const from = stops[index];
  return from + (stops[index + 1] - from) * (position - index);
}

/** start/end length: px, vh or % of the target's height. */
function toPx(value, height) {
  if (typeof value === 'number') return value;
  const number = parseFloat(value);
  if (Number.isNaN(number)) return 0;
  if (String(value).endsWith('vh')) return (window.innerHeight * number) / 100;
  if (String(value).endsWith('%')) return (height * number) / 100;
  return number;
}

/** Position in the document ignoring transforms (own and ancestors'). */
function documentTop(el) {
  let top = 0;
  for (let node = el; node; node = node.offsetParent) top += node.offsetTop + (node !== el ? node.clientTop : 0);
  return top;
}

/**
 * Parallax: animates properties (y, scale, opacity…) with scroll progress.
 */
class Parallax extends Component {
  static defaults = {
    x: null,
    y: null,
    scale: null,
    rotate: null,
    opacity: null,
    blur: null,
    grayscale: null,
    saturate: null,
    brightness: null,
    hue: null,
    bgx: null,
    bgy: null,
    easing: 1, // curve exponent: 1 linear, >1 slow start, <1 fast start
    start: 0, // start offset (px, vh, % of target height)
    end: 0, // end offset
    media: false, // active from this width
    target: false, // element whose pass through the viewport drives progress ('!.x' → closest ancestor)
  };
  static schema = {
    easing: { type: 'number', min: 0.01, max: 10 },
    x: { type: ['number', 'string'], nullable: true },
    y: { type: ['number', 'string'], nullable: true },
    scale: { type: ['number', 'string'], nullable: true },
    rotate: { type: ['number', 'string'], nullable: true },
    opacity: { type: ['number', 'string'], nullable: true },
    blur: { type: ['number', 'string'], nullable: true },
    grayscale: { type: ['number', 'string'], nullable: true },
    saturate: { type: ['number', 'string'], nullable: true },
    brightness: { type: ['number', 'string'], nullable: true },
    hue: { type: ['number', 'string'], nullable: true },
    bgx: { type: ['number', 'string'], nullable: true },
    bgy: { type: ['number', 'string'], nullable: true },
    start: { type: ['number', 'string'] },
    end: { type: ['number', 'string'] },
    media: { type: ['number', 'string'], values: [false], nullable: true },
    target: { type: 'target', values: [false], nullable: true },
  };

  init() {
    const { options, signal } = this;
    this.props = {};
    for (const name of Object.keys(PROPS)) {
      if (options[name] !== null && options[name] !== '') this.props[name] = parseStops(options[name], name);
    }
    this.media = mediaQuery(options.media);
    this.visible = true;
    this.progress = -1;
    this.applied = false;
    this.image = null;

    if (!Object.keys(this.props).length) return;

    this.update = rafThrottle(() => this.refresh(), signal);
    this.onDestroy(this.update.cancel);
    this.on(window, 'scroll', () => this.visible && this.update(), { passive: true });
    this.on(window, 'resize', () => this.refresh(true), { passive: true });
    this.on(window, 'load', () => this.refresh(true));
    this.on(this.media, 'change', () => this.refresh(true));
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    this.on(motion, 'change', () => this.refresh(true));

    if (typeof IntersectionObserver === 'function') {
      // Nothing to compute off-screen; the margin covers transform offsets.
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (signal.aborted) return;
          this.visible = entry.isIntersecting;
          if (this.visible) this.refresh();
        },
        { rootMargin: '50% 0px' },
      );
      observer.observe(this.target);
      this.onDestroy(() => observer.disconnect());
    }

    if ('bgx' in this.props || 'bgy' in this.props) this.prepareBackground();

    this.onDestroy(() => this.reset());
    this.refresh(true);
  }

  get target() {
    const { el, options } = this;
    if (!options.target) return el;
    const selector = String(options.target);
    if (selector.startsWith('!')) return el.closest(selector.slice(1).trim()) || el;
    return queryTargets(el, selector)[0] || el;
  }

  get enabled() {
    return (!this.media || this.media.matches) && !prefersReducedMotion();
  }

  /** Enlarges the background so moving it never reveals empty edges. */
  prepareBackground() {
    const { el, signal } = this;
    const source = getComputedStyle(el).backgroundImage.match(/url\(["']?(.*?)["']?\)/)?.[1];
    if (!source) return;
    const image = new Image();
    image.onload = () => {
      if (signal.aborted) return;
      this.image = { width: image.naturalWidth, height: image.naturalHeight };
      this.refresh(true);
    };
    this.onDestroy(() => { image.onload = null; });
    image.src = source;
  }

  sizeBackground() {
    const { el, image, props } = this;
    if (!image || !image.width || !image.height) return;
    const range = (name) => (props[name] && props[name].unit === 'px' ? Math.max(...props[name].stops) - Math.min(...props[name].stops) : 0);
    const width = el.offsetWidth + range('bgx');
    const height = el.offsetHeight + range('bgy');
    const scale = Math.max(width / image.width, height / image.height);
    this.style(el, 'background-size', `${Math.ceil(image.width * scale)}px ${Math.ceil(image.height * scale)}px`);
    this.style(el, 'background-repeat', 'no-repeat');
  }

  refresh(force = false) {
    const { el, options, props } = this;
    if (!this.enabled) {
      this.reset();
      return;
    }
    if (force) {
      this.progress = -1;
      this.sizeBackground();
    }

    const target = this.target;
    const height = target.offsetHeight;
    const viewport = window.innerHeight;
    const root = document.scrollingElement || document.documentElement;
    const top = documentTop(target);
    const maxScroll = Math.max(0, root.scrollHeight - viewport);
    // Progress 0 → target enters at the bottom; 1 → leaves at the top (clamped to the page's scroll range).
    const from = Math.max(0, top - viewport + toPx(options.start, height));
    const to = Math.min(maxScroll, top + height - toPx(options.end, height));
    let progress = to > from ? clamp((window.scrollY - from) / (to - from), 0, 1) : 0;
    const easing = Number(options.easing);
    if (easing > 0 && easing !== 1) progress **= easing;
    if (Math.abs(progress - this.progress) < 0.0005) return;
    this.progress = progress;

    const value = (name) => valueAt(props[name].stops, progress);
    const unit = (name) => props[name].unit;

    const transform = [];
    if (props.x || props.y) {
      const x = props.x ? `${value('x').toFixed(2)}${unit('x')}` : '0';
      const y = props.y ? `${value('y').toFixed(2)}${unit('y')}` : '0';
      transform.push(`translate3d(${x}, ${y}, 0)`);
    }
    if (props.rotate) transform.push(`rotate(${value('rotate').toFixed(3)}${unit('rotate')})`);
    if (props.scale) transform.push(`scale(${value('scale').toFixed(4)})`);
    if (transform.length) this.style(el, 'transform', transform.join(' '));

    if (props.opacity) this.style(el, 'opacity', value('opacity').toFixed(3));

    const filter = Object.keys(FILTERS)
      .filter((name) => props[name])
      .map((name) => `${FILTERS[name]}(${value(name).toFixed(2)}${unit(name)})`);
    if (filter.length) this.style(el, 'filter', filter.join(' '));

    if (props.bgx || props.bgy) {
      // Offset centred on the range — the extra background is split evenly on both sides.
      const centered = (name) => {
        const { stops } = props[name];
        return (value(name) - (Math.max(...stops) + Math.min(...stops)) / 2).toFixed(2);
      };
      const bgx = props.bgx ? `calc(50% + ${centered('bgx')}${unit('bgx')})` : '50%';
      const bgy = props.bgy ? `calc(50% + ${centered('bgy')}${unit('bgy')})` : '50%';
      this.style(el, 'background-position', `${bgx} ${bgy}`);
    }

    if (!this.applied) {
      this.applied = true;
      const hints = [];
      if (transform.length) hints.push('transform');
      if (props.opacity) hints.push('opacity');
      if (filter.length) hints.push('filter');
      if (hints.length) this.style(el, 'will-change', hints.join(', '));
    }
  }

  /** Restores the element without the effect. */
  reset() {
    if (!this.applied) return;
    this.applied = false;
    this.progress = -1;
    for (const prop of ['transform', 'opacity', 'filter', 'will-change', 'background-position', 'background-size', 'background-repeat']) {
      this.style(this.el, prop, null);
    }
  }
}

register('parallax', Parallax);
export default Parallax;
