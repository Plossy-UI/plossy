import { Component, register, api, $$, lockScroll, unlockScroll, prefersReducedMotion, t, isRtl } from '../core.js';
import { dismissable } from '../dismiss.js';
import { canRestoreFocus } from '../focus.js';

/**
 * Lightbox: links inside [data-pl-lightbox] open in a full-screen gallery (image, video, iframe).
 * From code: Plossy.lightboxPanel({ items: [{ source, caption, type }], index: 0 }).
 */

const IMAGE = /\.(avif|bmp|gif|jpe?g|png|svg|webp)([?#].*)?$/i;
const VIDEO = /\.(mp4|m4v|mov|ogv|webm)([?#].*)?$/i;
const YOUTUBE = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com'];
const VIMEO = ['vimeo.com', 'www.vimeo.com', 'player.vimeo.com'];

const ICONS = {
  previous: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5Z"/></svg>',
};

function until(task, limit, signal) {
  if (signal.aborted) return Promise.resolve();
  return new Promise((resolve) => {
    const finish = () => {
      clearTimeout(timer);
      signal.removeEventListener('abort', finish);
      resolve();
    };
    const timer = setTimeout(finish, limit);
    signal.addEventListener('abort', finish, { once: true });
    task.then(finish, finish);
  });
}

function detectType(source = '', type = '') {
  if (['image', 'video', 'iframe'].includes(type)) return type;
  if (IMAGE.test(source)) return 'image';
  if (VIDEO.test(source)) return 'video';
  if (playerUrl(source)) return 'iframe';
  return null;
}

/** YouTube / Vimeo URL → embed URL. */
function playerUrl(source) {
  const resolved = safeUrl(source, 'iframe');
  if (!resolved) return null;
  const { hostname, port, username, password, pathname, searchParams } = new URL(resolved);
  if (port || username || password) return null;
  let youtube;
  if (hostname === 'youtu.be') youtube = pathname.split('/')[1];
  else if (YOUTUBE.includes(hostname)) {
    youtube = pathname === '/watch' ? searchParams.get('v') : pathname.match(/^\/(?:embed|shorts)\/([\w-]+)\/?$/)?.[1];
  }
  if (youtube && /^[\w-]{6,}$/.test(youtube)) return `https://www.youtube-nocookie.com/embed/${youtube}?autoplay=1&rel=0`;
  const vimeo = VIMEO.includes(hostname) && pathname.match(/^\/(?:video\/)?(\d+)\/?$/)?.[1];
  return vimeo ? `https://player.vimeo.com/video/${vimeo}?autoplay=1` : null;
}

const WEB = ['http:', 'https:'];
const MEDIA_DATA = { image: /^data:image\//i, video: /^data:video\//i };

/**
 * Safe item URL or null. Iframes: http(s) only (relative allowed). Images/video also allow
 * blob: and matching data: URLs. Rejects javascript:, data:text/html etc., which would run in the page.
 */
function safeUrl(source, type) {
  if (typeof source !== 'string' || !source.trim()) return null;
  let url;
  try {
    url = new URL(source.trim(), document.baseURI);
  } catch {
    return null;
  }
  if (WEB.includes(url.protocol)) return url.href;
  if (type === 'iframe') return null;
  if (url.protocol === 'blob:') return url.href;
  if (url.protocol === 'data:' && MEDIA_DATA[type]?.test(source.trim())) return source.trim();
  return null;
}

const PLAYERS = ['https://www.youtube-nocookie.com', 'https://player.vimeo.com'];
/** Video players need their own origin (cookies, storage); safe because they are known foreign hosts. */
const PLAYER_SANDBOX = 'allow-scripts allow-same-origin';
/** Any other page: scripts run, but in an opaque origin — it can't reach this page even on the same domain. */
const STRICT_SANDBOX = 'allow-scripts';

/**
 * sandbox option → attribute value, or null for no sandbox.
 * true (the default): the player profile for YouTube / Vimeo, the strict profile for any other page; a string: custom tokens; false: none.
 */
function sandboxValue(option, src, frame) {
  const url = new URL(src);
  const origin = frame.ownerDocument.defaultView?.origin;
  if (option == null || option === true || option === 'true' || option === '') {
    const presentation = frame.sandbox.supports?.('allow-presentation') ? ' allow-presentation' : '';
    return PLAYERS.includes(url.origin) && url.origin !== origin
      ? `${PLAYER_SANDBOX}${presentation} allow-popups` : STRICT_SANDBOX + presentation;
  }
  if (typeof option !== 'string' || option === 'false') return null;
  const tokens = option.split(/\s+/);
  if (tokens.includes('allow-scripts') && tokens.includes('allow-same-origin') && url.origin === origin) {
    console.warn('[Plossy] lightbox: "allow-scripts allow-same-origin" gives no isolation for a same-origin page.', src);
  }
  return option;
}

function settle(nodes, signal, limit = 1200) {
  const animations = nodes.filter(Boolean).flatMap((node) => node.getAnimations());
  if (!animations.length) return Promise.resolve();
  return until(Promise.allSettled(animations.map((animation) => animation.finished)), limit, signal);
}

function springEasing() {
  return getComputedStyle(document.documentElement).getPropertyValue('--pl-ease-spring').trim() || 'ease-out';
}

function inViewport(rect) {
  return rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.right > 0 && rect.top < innerHeight && rect.left < innerWidth;
}

/** Gallery panel: creates the <dialog>, shows items and cleans up. */
class LightboxPanel {
  constructor(options = {}) {
    const { items = [], index = 0, emit = null, ...rest } = options;
    this.options = { animation: 'slide', loop: true, thumbs: false, counter: true, sandbox: true, ...rest };
    this.items = items
      .map((item) => (typeof item === 'string' ? { source: item } : { ...item }))
      .map((item) => ({ ...item, type: detectType(item.source, item.type) || 'image' }));
    this.index = -1;
    this.start = index;
    this.state = 'closed';
    this.current = null;
    this.opener = null;
    this.emitter = emit;
    this.el = null;
  }

  emit(type, detail = {}, el = this.el) {
    const payload = { index: this.index, item: this.items[this.index], panel: this, ...detail };
    if (this.emitter) return this.emitter(type, payload);
    el?.dispatchEvent(new CustomEvent(`pl:${type}`, { bubbles: true, detail: payload }));
  }

  build(signal) {
    const { thumbs, counter, animation } = this.options;
    const many = this.items.length > 1;
    const el = document.createElement('dialog');
    el.className = `pl-lightbox pl-lightbox-${animation === 'fade' ? 'fade' : 'slide'}`;
    el.dataset.plTheme = 'dark';
    el.setAttribute('aria-label', t('lightbox.label', {}, el));
    el.setAttribute('aria-roledescription', t('lightbox.role', {}, el));
    el.innerHTML = `
      <div class="pl-lightbox-backdrop"></div>
      <div class="pl-lightbox-toolbar">
        ${counter && many ? '<span class="pl-lightbox-counter" aria-live="polite"></span>' : ''}
        <button class="pl-close pl-lightbox-close" type="button"></button>
      </div>
      <div class="pl-lightbox-stage"></div>
      ${
        many
          ? `<button class="pl-lightbox-nav pl-lightbox-previous pl-slidenav-previous" type="button">${ICONS.previous}</button>
             <button class="pl-lightbox-nav pl-lightbox-next pl-slidenav-next" type="button">${ICONS.next}</button>`
          : ''
      }
      <div class="pl-lightbox-footer">
        <div class="pl-lightbox-caption"></div>
        ${thumbs && many ? `<div class="pl-lightbox-thumbs" role="tablist"></div>` : ''}
      </div>`;

    this.el = el;
    this.stage = el.querySelector('.pl-lightbox-stage');
    this.counter = el.querySelector('.pl-lightbox-counter');
    this.caption = el.querySelector('.pl-lightbox-caption');
    this.thumbs = el.querySelector('.pl-lightbox-thumbs');
    this.prevButton = el.querySelector('.pl-lightbox-previous');
    this.nextButton = el.querySelector('.pl-lightbox-next');
    el.querySelector('.pl-lightbox-close').setAttribute('aria-label', t('close', {}, el));
    this.prevButton?.setAttribute('aria-label', t('previous', {}, el));
    this.nextButton?.setAttribute('aria-label', t('next', {}, el));
    this.thumbs?.setAttribute('aria-label', t('lightbox.thumbs', {}, el));

    if (this.thumbs) {
      this.items.forEach((item, i) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'pl-lightbox-thumb';
        button.setAttribute('role', 'tab');
        button.setAttribute('aria-label', `${t('lightbox.item', { n: i + 1 }, this.el)}${item.caption ? `: ${item.caption}` : ''}`);
        const src = safeUrl(item.thumb, 'image') || (item.type === 'image' ? safeUrl(item.source, 'image') : null);
        if (src) {
          const img = document.createElement('img');
          img.src = src;
          img.alt = '';
          img.loading = 'lazy';
          img.draggable = false;
          button.append(img);
        } else {
          button.innerHTML = ICONS.play;
        }
        button.addEventListener('click', () => this.go(i), { signal });
        this.thumbs.append(button);
      });
    }

    el.addEventListener('click', (event) => {
      if (this.swiped) return void (this.swiped = false);
      const target = event.target;
      if (target.closest('.pl-lightbox-close')) return void this.hide();
      if (target.closest('.pl-lightbox-previous')) return void this.prev();
      if (target.closest('.pl-lightbox-next')) return void this.next();
      // Clicking outside the media closes the gallery.
      if (!target.closest('.pl-lightbox-media, .pl-lightbox-error, .pl-lightbox-thumbs, .pl-lightbox-caption, button, a')) this.hide();
    }, { signal });

    el.addEventListener('keydown', (event) => {
      if (event.defaultPrevented) return;
      if (event.target.matches?.('video, input, textarea, select')) return;
      const [back, forward] = isRtl(el) ? ['ArrowRight', 'ArrowLeft'] : ['ArrowLeft', 'ArrowRight'];
      const actions = {
        [back]: () => this.prev(),
        [forward]: () => this.next(),
        Home: () => this.go(0),
        End: () => this.go(this.items.length - 1),
      };
      const action = actions[event.key];
      if (!action) return;
      event.preventDefault();
      action();
    }, { signal });

    el.addEventListener('cancel', (event) => {
      event.preventDefault();
      this.hide();
    }, { signal });

    el.addEventListener('close', () => {
      if (this.el === el) this.finish();
    }, { signal });

    const stage = this.stage;
    window.addEventListener('resize', () => stage.querySelectorAll('[data-fit]').forEach((node) => this.fit(node)),
      { passive: true, signal });

    this.bindSwipe(signal);
  }

  /** Touch: sideways swipe changes item, vertical swipe closes. */
  bindSwipe(signal) {
    const stage = this.stage;
    let drag = null;
    let swipeTimer;
    this.swiped = false;
    signal.addEventListener('abort', () => clearTimeout(swipeTimer), { once: true });

    stage.addEventListener('pointerdown', (event) => {
      this.swiped = false;
      if (event.pointerType === 'mouse' || event.target.closest('video, iframe, button')) return;
      drag = { x: event.clientX, y: event.clientY, dx: 0, dy: 0, axis: null, item: this.current, sign: isRtl(this.el) ? -1 : 1 };
    }, { signal });

    stage.addEventListener('pointermove', (event) => {
      if (!drag || drag.item !== this.current) return;
      drag.dx = event.clientX - drag.x;
      drag.dy = event.clientY - drag.y;
      if (!drag.axis) {
        if (Math.hypot(drag.dx, drag.dy) < 10) return;
        drag.axis = Math.abs(drag.dx) > Math.abs(drag.dy) ? 'x' : 'y';
        drag.item.classList.remove('pl-lightbox-snap', 'pl-lightbox-enter', 'pl-lightbox-first');
      }
      if (drag.axis === 'x') {
        const blocked = this.target(this.index + (drag.dx * drag.sign < 0 ? 1 : -1)) === null;
        drag.item.style.translate = `${drag.dx * (blocked ? 0.25 : 1)}px 0px`;
      } else {
        drag.item.style.translate = `0px ${drag.dy}px`;
        drag.item.style.opacity = String(Math.max(0.3, 1 - Math.abs(drag.dy) / 400));
      }
    });

    const end = (event) => {
      if (!drag) return;
      const { dy, axis, item } = drag;
      const dx = drag.dx * drag.sign;
      drag = null;
      if (!axis || item !== this.current) return;
      this.swiped = true;
      clearTimeout(swipeTimer);
      swipeTimer = setTimeout(() => (this.swiped = false), 350);
      const cancelled = event.type === 'pointercancel';
      if (!cancelled && axis === 'x' && Math.abs(dx) > 56 && this.target(this.index + (dx < 0 ? 1 : -1)) !== null) {
        return void (dx < 0 ? this.next() : this.prev());
      }
      if (!cancelled && axis === 'y' && Math.abs(dy) > 90) return void this.hide();
      item.classList.add('pl-lightbox-snap');
      item.style.translate = '0px 0px';
      item.style.opacity = '';
    };

    stage.addEventListener('pointerup', end, { signal });
    stage.addEventListener('pointercancel', end, { signal });
  }

  /** Target index with looping; null when out of range. */
  target(index) {
    const count = this.items.length;
    if (!count) return null;
    if (this.options.loop && count > 1) return ((index % count) + count) % count;
    return index < 0 || index >= count ? null : index;
  }

  /** Item element (image / video / iframe) with a spinner. */
  render(item) {
    const { signal } = this.mount;
    const { el } = this;
    const wrap = document.createElement('div');
    wrap.className = 'pl-lightbox-item pl-loading';
    wrap.dataset.type = item.type;
    const spinner = document.createElement('div');
    spinner.className = 'pl-lightbox-spinner';
    spinner.setAttribute('role', 'status');
    spinner.setAttribute('aria-label', t('loading', {}, this.el));

    const done = () => {
      wrap.classList.remove('pl-loading');
      spinner.remove();
    };
    const fail = () => {
      done();
      const error = document.createElement('div');
      error.className = 'pl-lightbox-error';
      error.textContent = t('lightbox.error', {}, el);
      wrap.querySelector('.pl-lightbox-media')?.replaceWith(error);
    };

    const source = safeUrl(item.type === 'iframe' ? (playerUrl(item.source) ?? item.source) : item.source, item.type);
    if (!source) {
      console.warn(`[Plossy] lightbox: blocked unsafe or invalid ${item.type} address.`, item.source);
      const error = document.createElement('div');
      error.className = 'pl-lightbox-error';
      error.textContent = t('lightbox.error', {}, el);
      wrap.append(error);
      return wrap;
    }

    let media;
    if (item.type === 'video') {
      media = document.createElement('video');
      media.controls = true;
      media.playsInline = true;
      media.preload = 'metadata';
      const poster = safeUrl(item.poster, 'image');
      if (poster) media.poster = poster;
      media.addEventListener('loadedmetadata', done, { once: true, signal });
      media.addEventListener('error', fail, { once: true, signal });
      media.src = source;
    } else if (item.type === 'iframe') {
      media = document.createElement('iframe');
      media.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
      media.allowFullscreen = true;
      media.title = item.caption || t('lightbox.embed', {}, this.el);
      media.referrerPolicy = 'strict-origin-when-cross-origin';
      const sandbox = sandboxValue(this.options.sandbox, source, media);
      if (sandbox !== null) media.setAttribute('sandbox', sandbox);
      media.addEventListener('load', done, { once: true, signal });
      media.src = source;
    } else {
      media = document.createElement('img');
      media.alt = item.alt || item.caption || '';
      media.draggable = false;
      // SVG has no intrinsic size — fit it to the stage.
      const vector = /\.svg([?#].*)?$/i.test(item.source);
      media.addEventListener(
        'load',
        () => {
          if (vector) this.fit(wrap);
          done();
        },
        { once: true, signal },
      );
      media.addEventListener('error', fail, { once: true, signal });
      if (vector) wrap.dataset.fit = '';
      media.src = source;
      if (media.complete && media.naturalWidth) done();
    }
    media.classList.add('pl-lightbox-media');
    wrap.append(spinner, media);
    return wrap;
  }

  fit(node) {
    const image = node.querySelector('img.pl-lightbox-media');
    if (!image?.naturalWidth || !image.naturalHeight) return;
    const style = getComputedStyle(node);
    const width = node.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const height = node.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    if (width <= 0 || height <= 0) return;
    const ratio = image.naturalWidth / image.naturalHeight;
    const w = Math.min(width, height * ratio, 1600);
    image.style.width = `${Math.round(w)}px`;
    image.style.height = `${Math.round(w / ratio)}px`;
  }

  preload(index) {
    const item = this.items[this.target(index) ?? -1];
    if (!item || item.type !== 'image' || item.preloaded) return;
    item.preloaded = true;
    const source = safeUrl(item.source, 'image');
    if (source) new Image().src = source;
  }

  /** `first` — the first item after opening. */
  go(index, direction, first = false) {
    index = this.target(index);
    if (index === null || this.state === 'closed' || this.state === 'closing') return;
    if (index === this.index && this.current) return;
    const count = this.items.length;
    const previous = this.index;
    if (direction === undefined) {
      direction = index > previous ? 1 : -1;
      // When looping, take the shorter way (last → first is "next").
      if (this.options.loop && count > 2 && Math.abs(index - previous) === count - 1) direction = -direction;
    }

    const old = this.current;
    this.itemOperation?.abort();
    this.itemOperation = new AbortController();
    const item = this.items[index];
    const node = this.render(item);
    node.style.setProperty('--pl-lightbox-dir', String(direction));
    if (!first) node.classList.add('pl-lightbox-enter');
    this.stage.append(node);
    this.current = node;
    this.index = index;

    if (old) {
      old.querySelectorAll('video').forEach((video) => video.pause());
      old.style.setProperty('--pl-lightbox-dir', String(direction));
      old.classList.remove('pl-lightbox-enter', 'pl-lightbox-first', 'pl-lightbox-snap');
      old.classList.add('pl-lightbox-leave');
      old.setAttribute('aria-hidden', 'true');
      settle([old], this.mount.signal, 800).then(() => old.remove());
    }

    if (this.counter) this.counter.innerHTML = `<b>${index + 1}</b> / ${count}`;
    this.caption.textContent = item.caption || '';
    if (this.thumbs) {
      [...this.thumbs.children].forEach((thumb, i) => {
        thumb.classList.toggle('pl-active', i === index);
        thumb.setAttribute('aria-selected', String(i === index));
      });
      const active = this.thumbs.children[index];
      if (active) {
        active.scrollIntoView({ block: 'nearest', inline: 'center', behavior: first || prefersReducedMotion() ? 'auto' : 'smooth' });
      }
    }
    if (this.prevButton) this.prevButton.disabled = this.target(index - 1) === null;
    if (this.nextButton) this.nextButton.disabled = this.target(index + 1) === null;

    this.preload(index + 1);
    this.preload(index - 1);
    this.emit('itemshow');
    return node;
  }

  next() {
    this.go(this.index + 1, 1);
  }

  prev() {
    this.go(this.index - 1, -1);
  }

  /** Thumbnail on the page for the item (FLIP animation). */
  origin(index) {
    const link = this.items[index]?.el;
    return link?.querySelector?.('img, picture, video') || link || null;
  }

  /** Zoom-from-thumbnail frames: translate + scale + clip to the thumbnail's shape. */
  flipFrames(image, origin) {
    const from = origin.getBoundingClientRect();
    const to = image.getBoundingClientRect();
    if (!inViewport(from) || !to.width || !to.height) return null;
    const scale = Math.max(from.width / to.width, from.height / to.height);
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    const cropX = Math.max(0, (to.width - from.width / scale) / 2);
    const cropY = Math.max(0, (to.height - from.height / scale) / 2);
    const radiusFrom = (parseFloat(getComputedStyle(origin).borderTopLeftRadius) || 0) / scale;
    const radiusTo = parseFloat(getComputedStyle(image).borderTopLeftRadius) || 0;
    return [
      {
        transform: `translate(${dx}px, ${dy}px) scale(${scale})`,
        clipPath: `inset(${cropY}px ${cropX}px round ${radiusFrom}px)`,
      },
      { transform: 'translate(0px, 0px) scale(1)', clipPath: `inset(0px 0px round ${radiusTo}px)` },
    ];
  }

  /** Returns false when the plain animation must be used. */
  async zoomIn(node, origin, signal) {
    const image = node.querySelector('img.pl-lightbox-media');
    if (!image || !origin || prefersReducedMotion()) return false;
    node.classList.add('pl-lightbox-pending');
    await until(image.decode?.() ?? Promise.resolve(), 280, signal);
    node.classList.remove('pl-lightbox-pending');
    if (signal.aborted || !image.complete || !image.naturalWidth || this.current !== node || this.state !== 'open') return false;
    node.classList.remove('pl-loading');
    if ('fit' in node.dataset) this.fit(node);
    const frames = this.flipFrames(image, origin);
    if (!frames) return false;
    const timing = { duration: 560, easing: springEasing(), fill: 'backwards' };
    try {
      image.animate(frames, timing);
    } catch {
      image.animate(frames, { ...timing, easing: 'cubic-bezier(0.33, 0.5, 0.2, 1)' });
    }
    return true;
  }

  zoomOut() {
    const node = this.current;
    const image = node?.querySelector('img.pl-lightbox-media');
    const origin = this.origin(this.index);
    if (!image || !origin?.isConnected || !image.naturalWidth || prefersReducedMotion() || node.style.translate) return false;
    const frames = this.flipFrames(image, origin);
    if (!frames) return false;
    this.el.classList.add('pl-lightbox-zooming');
    image.animate(frames.reverse(), { duration: 300, easing: 'cubic-bezier(0.3, 0, 0.2, 1)', fill: 'forwards' });
    return true;
  }

  async show(index = this.start) {
    if (this.state !== 'closed' || !this.items.length) return this;
    const mount = this.mount = new AbortController();
    this.build(mount.signal);
    const el = this.el;
    const current = () => this.mount === mount && this.state === 'open';
    index = this.target(index) ?? 0;
    this.opener = document.activeElement;
    document.body.append(el);
    lockScroll();
    this.state = 'open';
    try {
      el.showModal();
    } catch (error) {
      console.error('[Plossy] lightbox:', error);
      if (this.mount === mount) this.finish();
      return this;
    }
    if (!current()) return this;
    this.undismiss = dismissable(el, () => this.hide(), { anchor: this.opener, modal: true });
    const first = this.current || this.go(index, 1, true);
    const firstIndex = this.index;
    if (!current()) return this;
    this.emit('show');
    while (current() && this.current) {
      const node = this.current;
      const { signal } = this.itemOperation;
      if (node === first) {
        const zoomed = await this.zoomIn(node, this.origin(firstIndex), signal);
        if (!zoomed && current() && !signal.aborted) node.classList.add('pl-lightbox-first');
      }
      if (!current()) break;
      if (signal.aborted) continue;
      await settle([node, node.querySelector('.pl-lightbox-media')], signal);
      if (current() && !signal.aborted) {
        this.emit('shown');
        break;
      }
    }
    return this;
  }

  hide() {
    if (this.state !== 'open') return this.closing || Promise.resolve();
    const mount = this.mount;
    const el = this.el;
    this.state = 'closing';
    this.itemOperation?.abort();
    this.undismiss?.();
    this.undismiss = null;
    // Publish the closing promise before callbacks can call hide() again.
    let resolve;
    const closing = this.closing = new Promise((done) => { resolve = done; });
    const finish = () => {
      if (this.mount === mount) this.finish();
      resolve();
    };
    this.emit('hide');
    if (this.mount !== mount) {
      resolve();
      return closing;
    }
    this.zoomOut();
    el.classList.add('pl-closing');
    const node = this.current;
    settle([el.querySelector('.pl-lightbox-backdrop'), node, node?.querySelector('.pl-lightbox-media')], mount.signal).then(finish);
    return closing;
  }

  finish() {
    if (this.state === 'closed') return;
    const { el, index, opener, mount, itemOperation, undismiss } = this;
    const item = this.items[index];
    this.state = 'closed';
    this.mount = this.itemOperation = this.closing = this.undismiss = null;
    this.el = this.current = this.opener = null;
    this.stage = this.counter = this.caption = this.thumbs = this.prevButton = this.nextButton = null;
    this.index = -1;

    itemOperation?.abort();
    mount.abort();
    undismiss?.();
    unlockScroll();
    el.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
    el.querySelectorAll('video').forEach((video) => video.pause());
    if (el.open) el.close();
    // Native close can return to the original thumbnail or run a focus handler
    // that chooses a different destination or opens the panel again.
    const active = el.ownerDocument.activeElement;
    if (!this.mount && (active === opener || !canRestoreFocus(el, active))) {
      const target = [item?.el, opener].find(node => canRestoreFocus(el, node));
      if (target && target !== active) target.focus?.({ preventScroll: true });
    }
    // Deliver the final event on the old dialog even if a callback opens a new one.
    this.emit('hidden', { index, item }, el);
    el.remove();
  }

  destroy() {
    this.finish();
  }
}

class Lightbox extends Component {
  static scriptOnly = ['sandbox'];

  static defaults = {
    animation: 'slide',
    loop: true,
    thumbs: false,
    counter: true,
    sandbox: true, // true (player profile for YouTube/Vimeo, strict elsewhere), custom tokens, or false = none
  };
  static schema = {
    animation: { values: ['slide', 'fade'] },
    loop: { type: 'boolean' },
    thumbs: { type: 'boolean' },
    counter: { type: 'boolean' },
    sandbox: { type: ['boolean', 'string'], nullable: true },
  };

  init() {
    this.panel = null;
    this.on(this.el, 'click', (event) => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest('a[href]');
      if (!link) return;
      const index = this.links.indexOf(link);
      if (index < 0) return;
      event.preventDefault();
      this.show(index);
    });
    this.onDestroy(() => this.panel?.destroy());
  }

  /** Links that form the gallery (images, video, iframes). */
  get links() {
    const all = this.el.matches('a[href]') ? [this.el] : $$('a[href]', this.el);
    return all.filter((link) => {
      if (link.closest('[data-pl-lightbox-ignore]')) return false;
      const source = link.getAttribute('href');
      const type = detectType(source, link.dataset.type);
      if (type !== 'iframe') return Boolean(type);
      const url = safeUrl(source, 'iframe');
      // Keep the existing error item for invalid URLs. Only usable external links bypass the gallery.
      return !url || new URL(url).origin === link.ownerDocument.defaultView?.origin || Boolean(playerUrl(source));
    });
  }

  get items() {
    return this.links.map((link) => {
      const image = link.querySelector('img');
      const source = link.getAttribute('href');
      return {
        source,
        type: detectType(source, link.dataset.type),
        caption: link.dataset.caption ?? (image?.alt || link.title || ''),
        alt: image?.alt || link.dataset.alt || '',
        thumb: link.dataset.thumb || image?.currentSrc || image?.src || '',
        poster: link.dataset.poster || '',
        el: link,
      };
    });
  }

  get index() {
    return this.panel?.index ?? -1;
  }

  show(index = 0) {
    if (this.signal.aborted) return Promise.resolve(null);
    if (this.panel && this.panel.state !== 'closed') {
      this.panel.go(index);
      return Promise.resolve(this.panel);
    }
    const items = this.items;
    if (!items.length) return Promise.resolve(null);
    const sandbox = this._scriptOption('sandbox');
    this.panel = new LightboxPanel({
      ...this.options,
      sandbox: typeof sandbox === 'string' || typeof sandbox === 'boolean' ? sandbox : true,
      items,
      index,
      emit: (type, detail) => this.emit(type, detail),
    });
    return this.panel.show(index);
  }

  hide() {
    return this.panel?.hide() ?? Promise.resolve();
  }

  next() {
    this.panel?.next();
  }

  prev() {
    this.panel?.prev();
  }
}

register('lightbox', Lightbox);

api.lightboxPanel = (options = {}) => {
  const panel = new LightboxPanel(options);
  panel.show(options.index ?? 0);
  return panel;
};

export { LightboxPanel };
export default Lightbox;
