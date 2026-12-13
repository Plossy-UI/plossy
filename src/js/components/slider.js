import { Component, register, $, $$, clamp, uid, getInstance, prefersReducedMotion, t, isRtl } from '../core.js';


/**
 * rAF spring (damped oscillator, fixed integration step). Returns { stop(), velocity }.
 */
export function spring({ from, to, velocity = 0, stiffness = 170, damping = 20, precision = 0.35, update, done }) {
  if (prefersReducedMotion() || typeof requestAnimationFrame !== 'function') {
    update(to, 0);
    done?.();
    return { stop() {}, velocity: 0 };
  }
  let x = from;
  let v = velocity;
  let last = performance.now();
  let frame = 0;
  let active = true;
  const handle = {
    stop() {
      active = false;
      cancelAnimationFrame(frame);
    },
    get velocity() {
      return v;
    },
  };
  const step = (now) => {
    if (!active) return;
    let dt = clamp((now - last) / 1000, 0, 0.064);
    last = now;
    while (dt > 1e-5) {
      const h = Math.min(dt, 1 / 240);
      v += (-stiffness * (x - to) - damping * v) * h;
      x += v * h;
      dt -= h;
    }
    if (Math.abs(x - to) < precision && Math.abs(v) < precision * 25) {
      active = false;
      v = 0;
      update(to, 0);
      done?.();
      return;
    }
    update(x, v);
    if (active) frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
  return handle;
}

/** Rubber-band resistance past the edges: the further, the heavier. */
export function rubber(distance, dimension, factor = 0.55) {
  if (!(dimension > 0)) return 0;
  const d = Math.abs(distance);
  return Math.sign(distance) * (1 - 1 / ((d * factor) / dimension + 1)) * dimension;
}

/** Pointer velocity over the last ~100 ms (px/s). */
export function velocityTracker() {
  let samples = [];
  return {
    add(x, t) {
      samples.push({ x, t });
      while (samples.length > 2 && t - samples[0].t > 100) samples.shift();
    },
    get(now) {
      if (samples.length < 2) return 0;
      const first = samples[0];
      const last = samples[samples.length - 1];
      if (now - last.t > 80 || last.t === first.t) return 0; // pointer stood still
      return ((last.x - first.x) / (last.t - first.t)) * 1000;
    },
  };
}

const NO_DRAG = 'input, textarea, select, [contenteditable]:not([contenteditable="false"]), .pl-drag-ignore';


/**
 * Base for carousels (slider, slideshow). Subclasses set `static prefix`
 * and implement `show()`, `navIndexes()` and `navOf()`.
 */
export class Carousel extends Component {
  static prefix = 'slider';

  /** Returns false when there is no slide list. */
  setup() {
    const p = this.constructor.prefix;
    const { el, signal } = this;
    this.itemAttr = `data-pl-${p}-item`;
    this.list = $$(`.pl-${p}-items`, el).find((list) => this._owns(list)) || null;
    if (!this.list) return false;

    this.index = 0;
    this.pauses = new Set();
    this.autoplayOn = Boolean(this.options.autoplay);
    this.generatedNavs = new Set();
    // Generated dots are removed in destroy(); init() builds them again.
    this.onDestroy(() => this.generatedNavs.forEach((nav) => nav.replaceChildren()));
    this._timer = 0;
    this._remaining = 0;
    this._startedAt = 0;

    const carousel = t('slider.carousel', {}, el);
    if (!el.hasAttribute('role')) this.attr(el, 'role', 'region');
    this.attr(el, 'aria-roledescription', carousel);
    if (!el.hasAttribute('aria-label') && !el.hasAttribute('aria-labelledby')) {
      this.attr(el, 'aria-label', carousel[0].toUpperCase() + carousel.slice(1));
    }
    if (!el.hasAttribute('tabindex')) this.attr(el, 'tabindex', '0');
    if (!this.list.id) this.attr(this.list, 'id', uid(`pl-${p}`));
    this.style(el, `--pl-${p}-interval`, `${this.options.autoplayInterval}ms`);

    this.on(el, 'click', (event) => {
      const control = event.target.closest(`[${this.itemAttr}]`);
      if (!control || !this.owns(control)) return;
      event.preventDefault();
      if (control.getAttribute('aria-disabled') === 'true') return;
      const value = control.getAttribute(this.itemAttr).trim();
      if (value === 'toggle') this.autoplayOn ? this.stopAutoplay() : this.startAutoplay();
      else this.show(/^\d+$/.test(value) ? Number(value) : value);
    });

    this.on(el, 'keydown', (event) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.target.closest(NO_DRAG) || !this.owns(event.target)) return;
      if (event.key === ' ') {
        const button = event.target.closest('[role="button"]');
        if (!button || button.matches('button, input') || !button.closest(`[${this.itemAttr}]`)) return;
        event.preventDefault();
        if (!event.repeat) button.click();
        return;
      }
      const count = this.slides.length;
      const [back, forward] = isRtl(this.el) ? ['ArrowRight', 'ArrowLeft'] : ['ArrowLeft', 'ArrowRight'];
      const target = { [back]: 'previous', [forward]: 'next', Home: 0, End: count - 1 }[event.key];
      if (target === undefined) return;
      event.preventDefault();
      this.show(target);
    });

    // Autoplay pauses: hover, keyboard focus, hidden tab, off-screen.
    this.on(el, 'pointerenter', (event) => {
      if (this.options.pauseOnHover && event.pointerType === 'mouse') this.pause('hover');
    });
    this.on(el, 'pointerleave', () => this.resume('hover'));
    this.on(el, 'focusin', (event) => {
      if (event.target.matches?.(':focus-visible')) this.pause('focus');
    });
    this.on(el, 'focusout', (event) => {
      if (!el.contains(event.relatedTarget)) this.resume('focus');
    });
    this.on(document, 'visibilitychange', () => (document.hidden ? this.pause('hidden') : this.resume('hidden')));
    if (typeof IntersectionObserver === 'function') {
      const io = new IntersectionObserver(([entry]) => {
        if (signal.aborted) return;
        if (entry.isIntersecting) this.resume('offscreen');
        else this.pause('offscreen');
      });
      io.observe(el);
      this.onDestroy(() => io.disconnect());
    }
    if (typeof MutationObserver === 'function') {
      const mo = new MutationObserver(() => {
        if (!signal.aborted) this.update();
      });
      mo.observe(this.list, { childList: true });
      this.onDestroy(() => mo.disconnect());
    }
    this.onDestroy(() => {
      clearTimeout(this._timer);
      this._timer = 0;
      this.generatedNavs.clear();
    });
    return true;
  }

  get slides() {
    return this.list ? [...this.list.children] : [];
  }

  /** Belongs to this carousel, not a nested one. */
  owns(node) {
    const name = this.constructor.componentName;
    for (let n = node; n && n !== this.el; n = n.parentElement) {
      if (getInstance(n, name)) return false;
    }
    return true;
  }

  labelSlides() {
    const slides = this.slides;
    const role = t('slider.slide', {}, this.el);
    slides.forEach((slide, i) => {
      if (!slide.matches('li')) this.attr(slide, 'role', 'group');
      this.attr(slide, 'aria-roledescription', role);
      if (slide.hasAttribute('aria-label') && !slide.dataset.plAuto) return; // author's own label
      this.attr(slide, 'data-pl-auto', '1');
      this.attr(slide, 'aria-label', t('slider.position', { n: i + 1, count: slides.length }, this.el));
    });
  }

  /** Builds dots in empty `.pl-{p}-nav` and numbers items of custom navs. */
  buildNav() {
    const p = this.constructor.prefix;
    const indexes = this.navIndexes();
    for (const nav of $$(`.pl-${p}-nav`, this.el)) {
      if (!this.owns(nav)) continue;
      if (!nav.children.length || this.generatedNavs.has(nav)) {
        this.generatedNavs.add(nav);
        const current = [...nav.children].map((li) => li.getAttribute(this.itemAttr)).join();
        if (current !== indexes.join()) {
          nav.innerHTML = indexes
            .map((i) => `<li ${this.itemAttr}="${i}"><a href="#" role="button"></a></li>`)
            .join('');
          indexes.forEach((index, i) => {
            nav.children[i].firstElementChild.setAttribute('aria-label', t('slider.goto', { n: index + 1 }, this.el));
          });
        }
      } else {
        [...nav.children].forEach((item, i) => {
          if (!item.hasAttribute(this.itemAttr) && !item.querySelector(`[${this.itemAttr}]`)) this.attr(item, this.itemAttr, i);
        });
      }
    }
    for (const control of $$(`[${this.itemAttr}]`, this.el)) {
      if (!this.owns(control)) continue;
      const value = control.getAttribute(this.itemAttr);
      const button = control.matches('a, button') ? control : control.querySelector('a, button');
      if (!button) continue;
      this.attr(button, 'aria-controls', this.list.id);
      if ((value === 'previous' || value === 'next') && !button.hasAttribute('aria-label') && !button.textContent.trim()) {
        this.attr(button, 'aria-label', t(`slider.${value}`, {}, this.el));
      }
    }
  }

  updateNav() {
    const active = this.navOf(this.index);
    const [canPrev, canNext] = this.canMove();
    for (const control of $$(`[${this.itemAttr}]`, this.el)) {
      if (!this.owns(control)) continue;
      const value = control.getAttribute(this.itemAttr).trim();
      const button = control.matches('a, button') ? control : control.querySelector('a, button') || control;
      if (/^\d+$/.test(value)) {
        const on = Number(value) === active;
        this.toggleClass(control, 'pl-active', on);
        this.attr(button, 'aria-current', on ? 'true' : null);
      } else if (value === 'previous' || value === 'next') {
        const off = !(value === 'next' ? canNext : canPrev);
        this.toggleClass(control, 'pl-disabled', off);
        this.attr(button, 'aria-disabled', off ? 'true' : null);
      }
    }
  }

  // Overridden in subclasses.
  navIndexes() {
    return this.slides.map((_, i) => i);
  }
  navOf(index) {
    return index;
  }
  canMove() {
    return [true, true];
  }
  update() {}
  show() {}


  startAutoplay() {
    this.autoplayOn = true;
    this.tick(true);
  }

  stopAutoplay() {
    this.autoplayOn = false;
    this.tick(true);
  }

  pause(reason) {
    if (this.pauses.has(reason)) return;
    this.pauses.add(reason);
    this.tick(false);
  }

  resume(reason) {
    if (!this.pauses.delete(reason)) return;
    this.tick(false);
  }

  /** `reset` starts a full interval again. */
  tick(reset = true) {
    const { signal } = this;
    if (signal.aborted || !this.list) return;
    const p = this.constructor.prefix;
    const now = performance.now();
    if (this._timer) {
      clearTimeout(this._timer);
      this._timer = 0;
      this._remaining -= now - this._startedAt;
    }
    const interval = Math.max(Number(this.options.autoplayInterval) || 0, 400);
    if (reset || !(this._remaining > 0)) this._remaining = interval;
    const possible = this.autoplayOn && this.slides.length > 1 && !prefersReducedMotion();
    const running = possible && !this.pauses.size;
    this.toggleClass(this.el, `pl-${p}-autoplay`, possible);
    this.toggleClass(this.el, `pl-${p}-paused`, possible && !running);
    this.attr(this.list, 'aria-live', possible ? 'off' : 'polite');
    for (const control of $$(`[${this.itemAttr}="toggle"]`, this.el)) {
      this.toggleClass(control, 'pl-active', this.autoplayOn);
      this.attr(control, 'aria-pressed', String(this.autoplayOn));
    }
    if (!running) return;
    this._startedAt = now;
    const timer = this._timer = setTimeout(() => {
      if (signal.aborted || this._timer !== timer) return;
      this._timer = 0;
      this._remaining = 0;
      const [, canNext] = this.canMove();
      this.show(canNext ? 'next' : 0);
    }, this._remaining);
  }
}


/**
 * Slider: a carousel of several items. Markup: see the docs (interactive/slider).
 */
class Slider extends Carousel {
  static prefix = 'slider';
  static defaults = {
    center: false, // center the active item
    finite: false, // no looping
    sets: false, // move by a whole set of visible items
    autoplay: false,
    autoplayInterval: 5000,
    pauseOnHover: true,
    draggable: true,
    index: 0,
    velocity: 1, // animation speed multiplier
  };
  static schema = {
    autoplayInterval: { type: 'number', min: 100, max: 600000 },
    index: { type: 'number', min: 0, integer: true },
    velocity: { type: 'number', min: 0.1, max: 10 },
    center: { type: 'boolean' },
    finite: { type: 'boolean' },
    sets: { type: 'boolean' },
    autoplay: { type: 'boolean' },
    pauseOnHover: { type: 'boolean' },
    draggable: { type: 'boolean' },
  };

  init() {
    if (!this.setup()) return;
    this.container = $('.pl-slider-container', this.el) || this.list.parentElement;
    this.pos = 0;
    this.target = 0;
    this.metrics = [];
    this.anim = null;
    this.navigation = 0;
    this.drag = null;
    this.wheelTimer = 0;
    this.suppressClick = 0;
    this.index = Math.max(0, Number(this.options.index) || 0);
    this.toggleClass(this.el, 'pl-slider-draggable', Boolean(this.options.draggable));

    this.setupDrag();
    this.update();
    this.addClass(this.el, 'pl-slider-ready');

    const { signal, container } = this;
    if (typeof ResizeObserver === 'function') {
      this.ro = new ResizeObserver(() => {
        if (!signal.aborted) this.refresh();
      });
      this.observe();
      this.onDestroy(() => this.ro.disconnect());
    } else {
      this.on(window, 'resize', () => this.refresh());
    }
    this.onDestroy(() => {
      this.anim?.stop();
      this.anim = null;
      clearTimeout(this.wheelTimer);
      if (this.drag && container.hasPointerCapture?.(this.drag.id)) container.releasePointerCapture(this.drag.id);
      this.drag = null;
      this.el.classList.remove('pl-slider-dragging');
    });
    this.tick(true);
  }

  observe() {
    if (!this.ro) return;
    this.ro.disconnect();
    this.ro.observe(this.container);
    this.slides.forEach((slide) => this.ro.observe(slide));
  }

  update() {
    if (this.signal.aborted || !this.list) return;
    this.labelSlides();
    this.observe();
    this.refresh();
  }

  /** Measures the layout and places the track without animation. */
  refresh() {
    if (this.signal.aborted || !this.list || (this.drag?.active && this.container.clientWidth > 0)) return;
    this.navigation++;
    this.measure();
    this.anim?.stop();
    this.anim = null;
    if (!this.stops.length) {
      clearTimeout(this.wheelTimer);
      this.drag = null;
      this.el.classList.remove('pl-slider-dragging');
      this.resume('drag');
      return;
    }
    this.buildNav();
    this.index = clamp(this.index, 0, this.metrics.length - 1);
    this.pos = this.target = this.stops[this.index];
    this.render();
    this.updateActive(this.pos);
    this.updateNav();
  }

  measure() {
    const slides = this.slides;
    const { options } = this;
    const box = getComputedStyle(this.container);
    const track = getComputedStyle(this.list);
    // RTL track: positions measured from the right edge, offsets inverted.
    const sign = (this.sign = track.direction === 'rtl' ? -1 : 1);
    this.viewW = Math.max(0, this.container.clientWidth - (parseFloat(box.paddingLeft) || 0) - (parseFloat(box.paddingRight) || 0));
    // A gutter grid (.pl-grid) pulls the track back with a negative margin — account for it.
    const lead = (this.lead = Math.min(0, parseFloat(sign < 0 ? track.marginRight : track.marginLeft) || 0));
    const gap = parseFloat(track.columnGap) || 0;
    const first = slides[0];
    const base = first ? (sign < 0 ? first.offsetLeft + first.offsetWidth : first.offsetLeft) : 0;
    const startOf = (el) => (sign < 0 ? base - el.offsetLeft - el.offsetWidth : el.offsetLeft - base);
    const old = new Map(this.metrics.map((m) => [m.el, m.k]));
    this.metrics = slides.map((el) => ({ el, left: startOf(el), width: el.offsetWidth, k: old.get(el) || 0 }));
    const m = this.metrics;
    const n = m.length;
    if (!n || !this.viewW || !m.some((item) => item.width > 0)) {
      this.loop = false;
      this.stops = this.stopIdx = [];
      return;
    }

    const content = m[n - 1].left + m[n - 1].width;
    const widest = Math.max(...m.map((item) => item.width));
    this.total = content + gap;
    this.loop = !options.finite && n > 1 && this.total > 0 && this.total >= this.viewW + widest - 1;

    const raw = m.map((item) => (options.center ? item.left + (item.width + lead) / 2 - this.viewW / 2 : item.left));
    this.min = options.center ? raw[0] : 0;
    this.max = options.center ? raw[n - 1] : Math.max(0, content + lead - this.viewW);
    this.stops = this.loop ? raw : raw.map((stop) => clamp(stop, this.min, this.max));

    // Indexes where the track can stop (nav dots).
    let stopIdx = [0];
    if (options.sets && !options.center) {
      let start = 0;
      for (let i = 1; i < n; i++) {
        if (m[i].left + m[i].width - m[start].left > this.viewW - lead + 1) {
          start = i;
          stopIdx.push(i);
        }
      }
    } else {
      stopIdx = m.map((_, i) => i);
    }
    if (!this.loop) {
      // Skip stops that resolve to the same position once clamped to the end.
      let lastStop = -Infinity;
      stopIdx = stopIdx.filter((i) => {
        if (this.stops[i] <= lastStop + 1) return false;
        lastStop = this.stops[i];
        return true;
      });
      if (!stopIdx.length) stopIdx = [0];
      for (const item of m) {
        if (item.k) this.style(item.el, 'transform', null);
        item.k = 0;
      }
    }
    this.stopIdx = stopIdx;
  }

  get hasLayout() {
    return Boolean(this.stops?.length && this.container.clientWidth > 0);
  }

  navIndexes() {
    return this.stopIdx || [];
  }

  /** Nav position for an index (last stop ≤ index). */
  navOf(index) {
    let found = this.stopIdx?.[0] ?? 0;
    for (const i of this.stopIdx || []) if (i <= index) found = i;
    return found;
  }

  canMove() {
    if (this.loop || !this.options.finite || !this.stopIdx) return [true, true];
    const at = this.stopIdx.indexOf(this.navOf(this.index));
    return [at > 0, at < this.stopIdx.length - 1];
  }

  render() {
    const { pos } = this;
    this.style(this.list, 'transform', `translate3d(${-pos * this.sign}px, 0, 0)`);
    if (!this.loop) return;
    // Looping without clones: each item jumps by a multiple of the track length.
    for (const item of this.metrics) {
      const k = Math.round((pos + this.viewW / 2 - (item.left + item.width / 2)) / this.total);
      if (k !== item.k) {
        item.k = k;
        this.style(item.el, 'transform', k ? `translate3d(${k * this.total * this.sign}px, 0, 0)` : null);
      }
    }
  }

  /** `.pl-active` for fully visible items, `inert` for fully hidden ones. */
  updateActive(pos) {
    for (const item of this.metrics) {
      let x = item.left - pos;
      if (this.loop) x -= Math.round((x + item.width / 2 - this.viewW / 2) / this.total) * this.total;
      const right = x + this.lead + item.width;
      const full = x >= -1.5 && right <= this.viewW + 1.5;
      const any = right > 1.5 && x + this.lead < this.viewW - 1.5;
      this.toggleClass(item.el, 'pl-active', full);
      if (!any && item.el.contains(document.activeElement)) this.el.focus({ preventScroll: true });
      this.attr(item.el, 'inert', any ? null : '');
    }
  }

  nearest(pos) {
    let best = null;
    for (const index of this.stopIdx) {
      let dest = this.stops[index];
      if (this.loop) dest += Math.round((pos - dest) / this.total) * this.total;
      const distance = Math.abs(dest - pos);
      if (!best || distance < best.distance) best = { index, dest, distance };
    }
    return best;
  }

  /** Index, 'next' or 'previous'. */
  show(target, { velocity } = {}) {
    if (this.signal.aborted || !this.hasLayout) return;
    const n = this.metrics.length;
    let index;
    let dir = 0;
    if (target === 'next' || target === 'previous') {
      dir = target === 'next' ? 1 : -1;
      const list = this.stopIdx;
      let to = list.indexOf(this.navOf(this.index)) + dir;
      if (to < 0 || to >= list.length) {
        if (!this.loop && this.options.finite) {
          // End of the track — elastic bounce.
          this.animate(this.target, velocity ?? dir * 900);
          return;
        }
        to = (to + list.length) % list.length;
        if (!this.loop) dir = 0;
      }
      index = list[to];
    } else {
      index = this.navOf(clamp(Math.round(Number(target)) || 0, 0, n - 1));
    }

    let dest = this.stops[index];
    if (this.loop) {
      const base = this.target;
      dest += Math.round((base - dest) / this.total) * this.total;
      if (dir > 0 && dest <= base + 1) dest += this.total;
      if (dir < 0 && dest >= base - 1) dest -= this.total;
    }
    this.goTo(index, dest, velocity);
  }

  goTo(index, dest, velocity) {
    const { signal } = this;
    if (signal.aborted) return;
    const navigation = ++this.navigation;
    const current = () => !signal.aborted && navigation === this.navigation;
    const previous = this.index;
    const changed = index !== previous;
    const item = this.metrics[index].el;
    if (changed && !this.emit('beforeitemshow', { index, item, previous }, true)) {
      dest = this.target;
      index = previous;
    }
    if (!current()) return;
    const moved = index !== previous;
    this.index = index;
    this.target = dest;
    this.updateActive(dest);
    this.updateNav();
    if (moved) {
      this.emit('itemhide', { index: previous, item: this.metrics[previous]?.el });
      if (!current()) return;
      this.emit('itemshow', { index, item, previous });
      if (!current()) return;
    }
    this.tick(true);
    this.animate(dest, velocity, () => {
      if (moved && current()) this.emit('itemshown', { index, item, previous });
    });
  }

  animate(dest, velocity, done) {
    const { signal } = this;
    if (signal.aborted) return;
    const carried = this.anim?.velocity || 0;
    this.anim?.stop();
    if (!this.hasLayout) {
      this.anim = null;
      return;
    }
    const speed = Math.max(Number(this.options.velocity) || 1, 0.1);
    let completed = false;
    const animation = spring({
      from: this.pos,
      to: dest,
      velocity: velocity ?? carried,
      stiffness: 170 * speed * speed,
      damping: 20 * speed,
      update: (x) => {
        this.pos = x;
        this.render();
      },
      done: () => {
        completed = true;
        this.anim = null;
        if (this.loop) {
          // Normalize so the position doesn't grow forever.
          const shift = Math.floor(this.pos / this.total) * this.total;
          this.pos -= shift;
          this.target -= shift;
          this.render();
        }
        done?.();
      },
    });
    if (!completed) this.anim = animation;
  }


  bounded(pos) {
    if (this.loop) return pos;
    if (pos < this.min) return this.min + rubber(pos - this.min, this.viewW);
    if (pos > this.max) return this.max + rubber(pos - this.max, this.viewW);
    return pos;
  }

  setupDrag() {
    const c = this.container;

    this.on(c, 'pointerdown', (event) => {
      if (!this.options.draggable || this.drag || !this.hasLayout) return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      if (event.target.closest(NO_DRAG) || !this.owns(event.target)) return;
      this.drag = {
        id: event.pointerId,
        x0: event.clientX,
        y0: event.clientY,
        pos0: this.pos,
        active: false,
        caught: Boolean(this.anim), // catching a moving track
        tracker: velocityTracker(),
      };
      if (this.anim) {
        this.anim.stop();
        this.anim = null;
      }
    });

    this.on(window, 'pointermove', (event) => {
      const d = this.drag;
      if (!d || event.pointerId !== d.id || !this.hasLayout) return;
      const dx = event.clientX - d.x0;
      const dy = event.clientY - d.y0;
      if (!d.active) {
        if (Math.abs(dx) < 5 && Math.abs(dy) < 5) return;
        if (event.pointerType !== 'mouse' && Math.abs(dy) > Math.abs(dx)) {
          this.endDrag(true);
          return;
        }
        if (Math.abs(dx) < 5) return;
        d.active = true;
        d.x0 = event.clientX;
        try {
          c.setPointerCapture(d.id);
        } catch {
          /* pointer already released */
        }
        this.el.classList.add('pl-slider-dragging');
        this.pause('drag');
      }
      this.pos = this.bounded(d.pos0 - (event.clientX - d.x0) * this.sign);
      d.tracker.add(event.clientX * this.sign, event.timeStamp);
      this.render();
    });

    const release = (event) => {
      const d = this.drag;
      if (!d || event.pointerId !== d.id) return;
      this.endDrag(event.type === 'pointercancel', event.timeStamp);
    };
    this.on(window, 'pointerup', release);
    this.on(window, 'pointercancel', release);

    // Don't trigger a link / card click after dragging.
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

    // Horizontal trackpad gesture moves the track; snaps after a short pause.
    this.on(
      c,
      'wheel',
      (event) => {
        if (!this.options.draggable || !this.hasLayout || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
        event.preventDefault();
        this.anim?.stop();
        this.anim = null;
        const delta = (event.deltaMode === 1 ? event.deltaX * 16 : event.deltaX) * this.sign;
        this.pos = this.loop ? this.pos + delta : clamp(this.pos + delta, this.min, this.max);
        this.render();
        clearTimeout(this.wheelTimer);
        this.wheelTimer = setTimeout(() => {
          if (!this.hasLayout) return;
          const { index, dest } = this.nearest(this.pos);
          this.goTo(index, dest, 0);
        }, 110);
      },
      { passive: false },
    );
  }

  endDrag(cancelled, now = performance.now()) {
    const d = this.drag;
    if (!d) return;
    this.drag = null;
    if (!this.hasLayout) {
      this.el.classList.remove('pl-slider-dragging');
      this.resume('drag');
      return;
    }
    if (!d.active) {
      if (d.caught) {
        const { index, dest } = this.nearest(this.pos);
        this.goTo(index, dest, 0);
      }
      return;
    }
    try {
      this.container.releasePointerCapture(d.id);
    } catch {
    }
    this.el.classList.remove('pl-slider-dragging');
    this.suppressClick = performance.now() + 250;

    const v = cancelled ? 0 : -d.tracker.get(now); // track velocity (px/s)
    const start = this.target;
    const { index, dest } = this.nearest(this.pos + v * 0.22);
    this.resume('drag');
    // A short, fast flick always moves at least one stop.
    if (Math.abs(v) > 280 && Math.abs(dest - start) < 1) {
      const at = this.stopIdx.indexOf(this.navOf(this.index));
      if (this.loop || (v > 0 ? at < this.stopIdx.length - 1 : at > 0)) {
        this.show(v > 0 ? 'next' : 'previous', { velocity: v });
        return;
      }
    }
    this.goTo(index, dest, v);
  }
}

register('slider', Slider);
export default Slider;
