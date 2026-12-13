import { register, $, clamp, isRtl } from '../core.js';
import { Carousel, spring, rubber, velocityTracker } from './slider.js';

const tx = (value) => `translate3d(${(value * 100).toFixed(3)}%, 0, 0)`;
const sc = (value) => `scale(${value.toFixed(4)})`;

/**
 * Transitions: (progress 0–1, direction ±1) → [outgoing styles, incoming styles],
 * so a transition can follow the finger and finish with a spring.
 */
const ANIMATIONS = {
  slide: (p, dir) => [{ transform: tx(-dir * p) }, { transform: tx(dir * (1 - p)) }],
  fade: (p) => [{ opacity: 1 }, { opacity: p, 'z-index': 1 }],
  scale: (p) => [
    { opacity: 1 - p, transform: sc(1 - 0.12 * p) },
    { opacity: p, transform: sc(1.12 - 0.12 * p), 'z-index': 1 },
  ],
  zoom: (p) => [
    { opacity: 1 - p, transform: sc(1 + 0.45 * p), 'z-index': 1 },
    { transform: sc(0.86 + 0.14 * p) },
  ],
  push: (p, dir) => [
    { transform: tx(-dir * p * 0.3), filter: `brightness(${(1 - 0.45 * p).toFixed(3)})` },
    { transform: tx(dir * (1 - p)), 'z-index': 1 },
  ],
  pull: (p, dir) => [
    { transform: tx(-dir * p), 'z-index': 1 },
    { transform: tx(dir * (1 - p) * 0.3), filter: `brightness(${(0.55 + 0.45 * p).toFixed(3)})` },
  ],
};

const NO_DRAG = 'input, textarea, select, [contenteditable]:not([contenteditable="false"]), .pl-drag-ignore';
const TRANSITION_CLAIMS = [':transform', ':opacity', ':z-index', ':filter', '.pl-transition-active'];

/**
 * Slideshow: one slide at a time with animated transitions.
 */
class Slideshow extends Carousel {
  static prefix = 'slideshow';
  static defaults = {
    animation: 'slide', // slide | fade | scale | push | pull | zoom
    autoplay: false,
    autoplayInterval: 6000,
    pauseOnHover: true,
    ratio: '16:9', // false = height from min-height only
    minHeight: '',
    maxHeight: '',
    finite: false,
    draggable: true,
    kenburns: false,
    progress: true, // autoplay progress bar
    index: 0,
    velocity: 1,
  };
  static schema = {
    animation: { values: ['slide', 'fade', 'scale', 'push', 'pull', 'zoom'] },
    autoplayInterval: { type: 'number', min: 100, max: 600000 },
    index: { type: 'number', min: 0, integer: true },
    velocity: { type: 'number', min: 0.1, max: 10 },
    autoplay: { type: 'boolean' },
    pauseOnHover: { type: 'boolean' },
    ratio: { type: 'string', values: [false] },
    minHeight: { type: ['number', 'string'] },
    maxHeight: { type: ['number', 'string'] },
    finite: { type: 'boolean' },
    draggable: { type: 'boolean' },
    kenburns: { type: 'boolean' },
    progress: { type: 'boolean' },
  };

  init() {
    if (!this.setup()) return;
    const { options, list, el } = this;
    this.tr = null;
    this.navigation = 0;
    this.drag = null;
    this.suppressClick = 0;

    const ratio = String(options.ratio).match(/^\s*([\d.]+)\s*[:/]\s*([\d.]+)\s*$/);
    if (options.ratio === false || options.ratio === 'false') this.style(list, '--pl-slideshow-ratio', 'auto');
    else if (ratio) this.style(list, '--pl-slideshow-ratio', `${ratio[1]} / ${ratio[2]}`);
    const size = (value) => (typeof value === 'number' ? `${value}px` : value);
    if (options.minHeight) this.style(list, '--pl-slideshow-min-height', size(options.minHeight));
    if (options.maxHeight) this.style(list, '--pl-slideshow-max-height', size(options.maxHeight));
    if (options.kenburns) this.addClass(el, 'pl-slideshow-kenburns');
    this.toggleClass(el, 'pl-slideshow-draggable', Boolean(options.draggable));

    this.index = clamp(Number(options.index) || 0, 0, Math.max(0, this.slides.length - 1));
    this.setupDrag();
    this.update();
    this.addClass(el, 'pl-slideshow-ready');
    this.onDestroy(() => {
      if (this.tr) this.clearTransition(this.tr);
      if (this.drag && list.hasPointerCapture?.(this.drag.id)) list.releasePointerCapture(this.drag.id);
      this.drag = null;
      el.classList.remove('pl-slideshow-dragging');
      this.ownBar?.remove();
      this.ownBar = null;
      this.progress = null;
    });
    this.tick(true);
  }

  update() {
    const { signal } = this;
    if (signal.aborted || !this.list) return;
    const navigation = ++this.navigation;
    if (this.tr) this.finish();
    if (signal.aborted || navigation !== this.navigation) return;
    const slides = this.slides;
    this.index = clamp(this.index, 0, Math.max(0, slides.length - 1));
    slides.forEach((slide, i) => this.toggleClass(slide, 'pl-active', i === this.index));
    this.labelSlides();
    this.buildNav();

    let bar = $('.pl-slideshow-progress', this.el);
    if (!bar && this.options.autoplay && this.options.progress) {
      bar = document.createElement('div');
      bar.className = 'pl-slideshow-progress';
      this.el.append(bar);
      this.ownBar = bar;
    }
    if (bar) {
      bar.setAttribute('aria-hidden', 'true');
      if (bar.children.length !== slides.length) bar.innerHTML = '<span></span>'.repeat(slides.length);
    }
    this.progress = bar;
    this.updateNav();
    if (slides.length < 2) this.tick(false);
  }

  updateNav() {
    super.updateNav();
    [...(this.progress?.children || [])].forEach((segment, i) => {
      segment.classList.toggle('pl-done', i < this.index);
      segment.classList.toggle('pl-active', i === this.index);
    });
  }

  canMove() {
    const n = this.slides.length;
    if (!this.options.finite) return [n > 1, n > 1];
    return [n > 1 && this.index > 0, this.index < n - 1];
  }

  /** Target slide index, or -1 when no move is possible. */
  resolve(target) {
    const n = this.slides.length;
    if (n < 2) return -1;
    const to = this.index + (target === 'next' ? 1 : -1);
    if (to >= 0 && to < n) return to;
    return this.options.finite ? -1 : (to + n) % n;
  }

  /** Index, 'next' or 'previous'. */
  show(target, { velocity = 0 } = {}) {
    const { signal } = this;
    if (signal.aborted || !this.slides.length) return;
    const navigation = ++this.navigation;
    if (this.tr) this.finish();
    if (signal.aborted || navigation !== this.navigation || !this.slides.length) return;
    if (this.index >= this.slides.length) {
      this.update();
      if (signal.aborted || this.navigation !== navigation + 1 || !this.slides.length) return;
    }
    let index;
    let dir;
    if (target === 'next' || target === 'previous') {
      dir = target === 'next' ? 1 : -1;
      index = this.resolve(target);
      if (index < 0) {
        // End — a small bounce of the current slide.
        if (this.slides.length) {
          this.begin(-1, dir);
          this.run(0, 700);
        }
        return;
      }
    } else {
      index = clamp(Math.round(Number(target)) || 0, 0, this.slides.length - 1);
      if (index === this.index) return;
      dir = index > this.index ? 1 : -1;
    }
    this.begin(index, dir);
    const tr = this.tr;
    if (this.commit()) this.run(1, velocity);
    else if (!signal.aborted && this.tr === tr) this.finish();
  }

  begin(toIndex, dir) {
    const slides = this.slides;
    const from = slides[this.index];
    const to = toIndex >= 0 ? slides[toIndex] : null;
    this.tr = { from, to, fromIndex: this.index, toIndex, dir, sign: isRtl(this.el) ? -1 : 1, p: 0, committed: false, anim: null };
    this.addClass(from, 'pl-transition-active');
    if (to) this.addClass(to, 'pl-transition-active');
    this.renderTransition();
  }

  /** Commits the transition: the target becomes active. */
  commit() {
    const { signal, tr } = this;
    const current = () => !signal.aborted && this.tr === tr;
    const detail = { index: tr.toIndex, item: tr.to, previous: tr.fromIndex };
    if (!this.emit('beforeitemshow', detail, true) || !current()) return false;
    tr.committed = true;
    this.toggleClass(tr.from, 'pl-active', false);
    this.addClass(tr.to, 'pl-active');
    this.index = tr.toIndex;
    this.updateNav();
    this.emit('itemhide', { index: tr.fromIndex, item: tr.from });
    if (!current()) return false;
    this.emit('itemshow', detail);
    if (!current()) return false;
    this.tick(true);
    return true;
  }

  run(end, velocity = 0) {
    const { signal, tr } = this;
    if (!tr || signal.aborted) return;
    const width = this.list.offsetWidth || 1;
    const speed = Math.max(Number(this.options.velocity) || 1, 0.1);
    tr.anim = spring({
      from: tr.p * width,
      to: end * width,
      velocity,
      stiffness: 210 * speed * speed,
      damping: 29 * speed,
      update: (x) => {
        tr.p = x / width;
        if (!signal.aborted && this.tr === tr) this.renderTransition();
      },
      done: () => {
        if (!signal.aborted && this.tr === tr) this.finish();
      },
    });
  }

  renderTransition() {
    const { from, to, p } = this.tr;
    const dir = this.tr.dir * this.tr.sign;
    if (!to) {
      this.style(from, 'transform', tx(-dir * Math.max(p, 0)));
      return;
    }
    const animation = ANIMATIONS[this.options.animation] || ANIMATIONS.slide;
    const [out, into] = animation(clamp(p, 0, 1), dir);
    for (const [slide, styles] of [[from, out], [to, into]]) {
      for (const [property, value] of Object.entries(styles)) this.style(slide, property, value);
    }
  }

  clearTransition(tr) {
    this.tr = null;
    tr.anim?.stop();
    for (const slide of [tr.from, tr.to]) if (slide) this._release(slide, ...TRANSITION_CLAIMS);
  }

  /** Finishes (or abandons) the current transition and cleans up styles. */
  finish() {
    const tr = this.tr;
    if (!tr) return;
    this.clearTransition(tr);
    if (!tr.committed) return;
    tr.from.querySelectorAll('video').forEach((video) => video.pause());
    tr.to.querySelectorAll('video[autoplay]').forEach((video) => video.play?.()?.catch?.(() => {}));
    this.emit('itemshown', { index: tr.toIndex, item: tr.to, previous: tr.fromIndex });
  }

  // Dragging: the transition follows the pointer.

  setupDrag() {
    const c = this.list;
    const { signal } = this;

    this.on(c, 'pointerdown', (event) => {
      if (!this.options.draggable || this.drag || !this.slides.length) return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      if (event.target.closest(NO_DRAG) || !this.owns(event.target)) return;
      this.drag = { id: event.pointerId, x0: event.clientX, y0: event.clientY, sign: isRtl(this.el) ? -1 : 1, active: false, tracker: velocityTracker() };
    });

    this.on(window, 'pointermove', (event) => {
      const d = this.drag;
      if (!d || event.pointerId !== d.id) return;
      const dy = event.clientY - d.y0;
      let dx = (event.clientX - d.x0) * d.sign;
      if (!d.active) {
        if (Math.abs(dx) < 5 && Math.abs(dy) < 5) return;
        if (event.pointerType !== 'mouse' && Math.abs(dy) > Math.abs(dx)) {
          this.drag = null;
          return;
        }
        if (Math.abs(dx) < 5) return;
        const navigation = this.navigation;
        if (this.tr) this.finish();
        if (signal.aborted || this.drag !== d || this.navigation !== navigation || !this.slides.length) return;
        d.active = true;
        d.x0 = event.clientX;
        d.width = c.offsetWidth || 1;
        dx = 0;
        try {
          c.setPointerCapture(d.id);
        } catch {
          /* pointer already released */
        }
        this.el.classList.add('pl-slideshow-dragging');
        this.pause('drag');
      }
      const dir = dx <= 0 ? 1 : -1;
      if (!this.tr || this.tr.dir !== dir) {
        const navigation = this.navigation;
        this.finish();
        if (signal.aborted || this.drag !== d || this.navigation !== navigation || !this.slides.length) return;
        this.begin(this.resolve(dir > 0 ? 'next' : 'previous'), dir);
      }
      const distance = Math.abs(dx);
      this.tr.p = this.tr.to ? clamp(distance / d.width, 0, 1) : rubber(distance, d.width) / d.width / 2.5;
      d.tracker.add(event.clientX * d.sign, event.timeStamp);
      this.renderTransition();
    });

    const release = (event) => {
      const d = this.drag;
      if (!d || event.pointerId !== d.id) return;
      this.drag = null;
      if (!d.active) return;
      try {
        c.releasePointerCapture(d.id);
      } catch {
      }
      this.el.classList.remove('pl-slideshow-dragging');
      this.suppressClick = performance.now() + 250;
      this.resume('drag');
      const tr = this.tr;
      if (!tr) return;
      // Velocity towards completing the transition (px/s).
      const v = event.type === 'pointercancel' ? 0 : -d.tracker.get(event.timeStamp) * tr.dir;
      const forward = tr.to && (v > 320 || (tr.p > 0.5 && v > -320));
      if (forward && this.commit()) this.run(1, v);
      else if (!signal.aborted && this.tr === tr) this.run(0, v);
    };
    this.on(window, 'pointerup', release);
    this.on(window, 'pointercancel', release);

    this.on(
      c,
      'click',
      (event) => {
        if (performance.now() < this.suppressClick) {
          event.preventDefault();
          event.stopPropagation();
        }
      },
      true,
    );
    this.on(c, 'dragstart', (event) => event.preventDefault());
  }
}

register('slideshow', Slideshow);
export default Slideshow;
