import { Component, register, queryTargets } from '../core.js';

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const PROVIDERS = {
  youtube: ['www.youtube.com', 'youtube.com', 'm.youtube.com', 'www.youtube-nocookie.com', 'youtube-nocookie.com'],
  vimeo: ['player.vimeo.com'],
};

/**
 * Video: autoplay on visibility or hover; also YouTube (enablejsapi=1) and Vimeo embeds.
 */
class Video extends Component {
  static defaults = {
    autoplay: 'inview', // true | false | inview | hover
    automute: true, // mute before autoplay (required by browsers)
    hoverTarget: false, // element reacting to the pointer ('!.x' → closest ancestor); default: the video
    rewind: false, // rewind after pausing
    threshold: 0.25, // visible fraction required (inview mode)
  };
  static schema = {
    autoplay: { values: ['inview', 'hover', true, false] },
    threshold: { type: 'number', min: 0, max: 1 },
    automute: { type: 'boolean' },
    hoverTarget: { type: 'target', values: [false], nullable: true },
    rewind: { type: 'boolean' },
  };

  static primary = 'autoplay';

  init() {
    const { el, options } = this;
    this.native = el.matches('video, audio');
    this.provider = this.native ? null : this.detectProvider();
    this.ready = this.native;
    this.wanted = false;
    if (!this.native && !this.provider) return;

    if (this.provider) {
      // An embedded player accepts commands only after loading.
      this.on(el, 'load', () => {
        clearTimeout(readyTimer);
        this.ready = true;
        if (this.wanted) this.play();
      });
      // The frame may have loaded before init.
      const { signal } = this;
      const readyTimer = setTimeout(() => {
        if (signal.aborted || this.ready) return;
        this.ready = true;
        if (this.wanted) this.play();
      }, 1500);
      this.onDestroy(() => clearTimeout(readyTimer));
    }

    // Stop playback when the component goes away (removal, configure()).
    this.onDestroy(() => {
      if (!this.ready) return;
      if (this.native) el.pause();
      else this.command('pause');
    });

    const mode = options.autoplay;
    if (mode === false || mode === 'false') return;

    // Reduced motion: never start on its own (also not on hover) — native controls remain.
    if (reducedMotion()) {
      if (this.native) {
        el.removeAttribute('autoplay');
        el.pause();
        if (!el.controls && !el.closest('a, button')) el.controls = true;
      }
      return;
    }

    if (mode === 'hover') {
      const selector = String(options.hoverTarget || '');
      const zone = !options.hoverTarget ? el : selector.startsWith('!') ? el.closest(selector.slice(1).trim()) || el : queryTargets(el, selector)[0] || el;
      if (this.native) el.preload = el.getAttribute('preload') || 'metadata';
      this.on(zone, 'pointerenter', () => this.play());
      this.on(zone, 'pointerleave', () => this.pause());
      this.on(zone, 'focusin', () => this.play());
      this.on(zone, 'focusout', (event) => {
        if (!zone.contains(event.relatedTarget)) this.pause();
      });
      return;
    }

    if (mode === 'inview' && typeof IntersectionObserver === 'function') {
      const threshold = Math.min(1, Math.max(0, Number(options.threshold) || 0));
      // isIntersecting is true for any visible part; the required fraction is checked explicitly.
      const visible = (entry) => entry.isIntersecting && entry.intersectionRatio >= threshold - 0.001;
      const observer = new IntersectionObserver(([entry]) => (visible(entry) ? this.play() : this.pause()), {
        threshold: [0, threshold],
      });
      observer.observe(el);
      this.onDestroy(() => observer.disconnect());
    } else {
      this.play();
    }
    // A background tab shouldn't play.
    this.on(document, 'visibilitychange', () => {
      if (document.hidden) this.pause(true);
      else if (this.wanted) this.play();
    });
  }

  /** Provider from the iframe's real host (not a substring of the URL); remembers its origin for postMessage. */
  detectProvider() {
    if (!this.el.matches('iframe')) return null;
    let url;
    try {
      url = new URL(this.el.getAttribute('src') || '', document.baseURI);
    } catch {
      return null;
    }
    const provider = Object.keys(PROVIDERS).find((name) => PROVIDERS[name].includes(url.hostname)) || null;
    this.origin = provider ? url.origin : null;
    return provider;
  }

  post(command) {
    try {
      this.el.contentWindow?.postMessage(JSON.stringify(command), this.origin);
    } catch {
      /* frame unavailable */
    }
  }

  /** Player command for embeds: play | pause | mute | rewind. */
  command(name) {
    const youtube = {
      play: { event: 'command', func: 'playVideo', args: [] },
      pause: { event: 'command', func: 'pauseVideo', args: [] },
      mute: { event: 'command', func: 'mute', args: [] },
      rewind: { event: 'command', func: 'seekTo', args: [0, true] },
    };
    const vimeo = { play: { method: 'play' }, pause: { method: 'pause' }, mute: { method: 'setVolume', value: 0 }, rewind: { method: 'setCurrentTime', value: 0 } };
    this.post((this.provider === 'youtube' ? youtube : vimeo)[name]);
  }

  mute() {
    const { el } = this;
    if (this.native) el.muted = true;
    else this.command('mute');
  }

  play() {
    const { el, options } = this;
    this.wanted = true;
    if (!this.ready) return;
    if (options.automute) this.mute();
    if (this.native) {
      el.playsInline = true;
      const { signal } = this;
      // pl:play only once the browser really plays; it may refuse (e.g. not muted) — not an error.
      Promise.resolve(el.play())
        .then(() => !signal.aborted && this.emit('play'))
        .catch(() => {});
      return;
    }
    // Embedded players don't confirm; the command was sent.
    this.command('play');
    this.emit('play');
  }

  /** `keep` — keep the intent to play (resume when the tab returns). */
  pause(keep = false) {
    const { el, options } = this;
    if (!keep) this.wanted = false;
    if (!this.ready) return;
    if (this.native) {
      el.pause();
      if (options.rewind) el.currentTime = 0;
    } else {
      this.command('pause');
      if (options.rewind) this.command('rewind');
    }
    this.emit('pause');
  }
}

register('video', Video);
export default Video;
