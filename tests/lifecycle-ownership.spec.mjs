import { expect, test } from '@playwright/test';
import { bare, fullEsmScript, fullMinEsmScript } from './helpers.mjs';

const profiles = {
  'Full readable ESM': fullEsmScript,
  'Full minified ESM': fullMinEsmScript,
  full: '<script src="/dist/plossy.min.js"></script>',
  ESM: `<script type="module">
    import { api, start } from '/dist/esm/core.js';
    import '/dist/esm/countdown.js';
    import '/dist/esm/slideshow.js';
    import '/dist/esm/height-match.js';
    import '/dist/esm/slider.js';
    import '/dist/esm/alert.js';
    import '/dist/esm/counter.js';
    import '/dist/esm/accordion.js';
    import '/dist/esm/upload.js';
    window.Plossy = api;
    start();
  </script>`,
};

const countdown = `<div id="clock" data-pl-countdown="autostart: false; seconds: 1; reload: true">
  <span class="pl-countdown-seconds"><b>Original</b></span>
</div>`;
const slides = `<div id="carousel" data-pl-slideshow="animation: fade">
  <ul class="pl-slideshow-items"><li style="opacity: .8">One</li><li>Two</li><li>Three</li></ul>
</div>`;

for (const [profile, script] of Object.entries(profiles)) {
  test(`Countdown releases its reload timer and digit resources after destroy from pl:end in ${profile}`, async ({ page }) => {
    await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
    await page.clock.pauseAt(new Date('2026-01-01T00:01:00Z'));
    const errors = await bare(page, countdown, { script });
    const running = await page.evaluate(() => {
      const set = window.setTimeout;
      const clear = window.clearTimeout;
      const timers = new Set();
      window.setTimeout = (fn, delay, ...args) => {
        const id = set(() => {
          timers.delete(id);
          fn(...args);
        }, delay);
        timers.add(id);
        return id;
      };
      window.clearTimeout = (id) => {
        timers.delete(id);
        clear(id);
      };
      const el = document.getElementById('clock');
      const instance = Plossy.getInstance(el, 'countdown');
      window.countdownResult = { ended: 0 };
      el.addEventListener('pl:end', () => {
        window.countdownResult.ended++;
        Object.assign(window.countdownResult, { before: timers.size, flips: instance.flips.size });
        instance.destroy();
        Object.assign(window.countdownResult, { after: timers.size, listeners: instance._cleanup.length });
      });
      instance.start();
      return timers.size;
    });
    expect(running).toBe(1);
    await page.clock.runFor(2500);
    expect(await page.evaluate(() => window.countdownResult)).toEqual({ ended: 1, before: 1, flips: 1, after: 0, listeners: 0 });
    await expect(page.locator('.pl-countdown-seconds > b')).toHaveText('Original');
    await expect(page.locator('.pl-countdown-sr')).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test(`Countdown continues only the current mount and operation after callbacks in ${profile}`, async ({ page }) => {
    await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
    await page.clock.pauseAt(new Date('2026-01-01T00:01:00Z'));
    const errors = await bare(page, countdown, { script });
    await page.evaluate(() => {
      const host = document.getElementById('clock');
      const instance = Plossy.getInstance(host, 'countdown');
      window.countdownEvents = [];
      const before = instance.signal;
      host.addEventListener('pl:tick', () => {
        instance.configure({ seconds: 4, autostart: false });
        window.countdownEvents.push(before.aborted, instance.signal === before);
        instance.start();
      }, { once: true });
      host.addEventListener('pl:end', () => {
        window.countdownEvents.push('end');
        instance.reset({ seconds: 8, reload: false, autostart: false });
      }, { once: true });
      instance.start();
    });
    await page.clock.runFor(1020);
    await expect(page.locator('.pl-countdown-seconds')).toHaveText('04');
    await page.clock.runFor(5000);
    await expect(page.locator('.pl-countdown-seconds')).toHaveText('08');
    expect(await page.evaluate(() => ({
      events: window.countdownEvents,
      running: Plossy.countdown('#clock').running,
    }))).toEqual({ events: [true, false, 'end'], running: false });
    await page.evaluate(() => {
      const instance = Plossy.countdown('#clock').configure({ seconds: 1, reload: true });
      instance.el.addEventListener('pl:end', () => instance.stop(), { once: true });
      instance.start();
    });
    await page.clock.runFor(2500);
    await expect(page.locator('.pl-countdown-seconds')).toHaveText('00');
    expect(await page.evaluate(() => Plossy.countdown('#clock').running)).toBe(false);
    expect(errors).toEqual([]);
  });

  test(`Slideshow restores owned styles and releases the spring during reentrant destroy in ${profile}`, async ({ page }) => {
    const errors = await bare(page, slides, { script });
    const result = await page.evaluate(() => {
      const raf = window.requestAnimationFrame;
      const cancel = window.cancelAnimationFrame;
      const frames = new Set();
      window.requestAnimationFrame = (fn) => {
        const id = raf((time) => { frames.delete(id); fn(time); });
        frames.add(id);
        return id;
      };
      window.cancelAnimationFrame = (id) => { frames.delete(id); cancel(id); };
      const el = document.getElementById('carousel');
      const instance = Plossy.getInstance(el, 'slideshow');
      const first = el.querySelector('li');
      el.addEventListener('pl:itemshow', () => {
        first.style.opacity = '.6';
        instance.destroy();
      }, { once: true });
      instance.show(1);
      const destroyed = { frames: frames.size, opacity: first.style.opacity, active: el.querySelectorAll('.pl-transition-active').length };
      const newInstance = Plossy.slideshow(el);
      newInstance.show(2);
      const running = frames.size;
      newInstance.destroy();
      return { destroyed, running, final: frames.size, opacity: first.style.opacity };
    });
    expect(result).toEqual({
      destroyed: { frames: 0, opacity: '0.6', active: 0 }, running: 1, final: 0, opacity: '0.6',
    });
    expect(errors).toEqual([]);
  });

  test(`Slideshow and Slider honor a newer navigation and configure inside events in ${profile}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const errors = await bare(page, `${slides}<div id="slider" data-pl-slider>
      <ul class="pl-slider-items"><li class="pl-width-1-1">One</li><li class="pl-width-1-1">Two</li><li class="pl-width-1-1">Three</li></ul>
    </div>`, { script });
    const result = await page.evaluate(() => {
      return ['slideshow', 'slider'].map((name) => {
        const el = document.getElementById(name === 'slideshow' ? 'carousel' : 'slider');
        const instance = Plossy.getInstance(el, name);
        const shown = [];
        el.addEventListener('pl:itemshown', (event) => shown.push(event.detail.index));
        el.addEventListener('pl:beforeitemshow', () => instance.show(2), { once: true });
        instance.show(1);
        const index = instance.index;
        const signal = instance.signal;
        el.addEventListener('pl:itemshow', () => instance.configure({ index: 0 }), { once: true });
        instance.show(1);
        return { index, shown, configured: instance.index, previousMountEnded: signal.aborted };
      });
    });
    expect(result).toEqual(Array(2).fill({ index: 2, shown: [2], configured: 0, previousMountEnded: true }));
    expect(errors).toEqual([]);
  });

  test(`Slideshow keeps a newer navigation started while completing the previous transition in ${profile}`, async ({ page }) => {
    const errors = await bare(page, slides, { script });
    const target = await page.evaluate(() => {
      const el = document.getElementById('carousel');
      const instance = Plossy.getInstance(el, 'slideshow');
      instance.show(1);
      el.addEventListener('pl:itemshown', () => instance.show(2), { once: true });
      instance.show(0);
      return instance.index;
    });
    expect(target).toBe(2);
    await expect(page.locator('#carousel li.pl-active')).toHaveText('Three');
    expect(errors).toEqual([]);
  });

  test(`HeightMatch releases departed targets and queued work from old mounts in ${profile}`, async ({ page }) => {
    const errors = await bare(page, `<div id="host" data-pl-height-match="row: false">
      <div id="short" style="height: 20px; min-height: 3px"></div><div style="height: 45px"></div>
    </div>`, { script });
    const result = await page.evaluate(() => {
      const el = document.getElementById('host');
      const instance = Plossy.getInstance(el, 'height-match');
      const originalObserve = instance.observer.observe.bind(instance.observer);
      const originalUnobserve = instance.observer.unobserve.bind(instance.observer);
      const originalDisconnect = instance.observer.disconnect.bind(instance.observer);
      const active = new Set(instance.observed);
      instance.observer.observe = (target) => { active.add(target); originalObserve(target); };
      instance.observer.unobserve = (target) => { active.delete(target); originalUnobserve(target); };
      instance.observer.disconnect = () => { active.clear(); originalDisconnect(); };
      let peak = 0;
      for (let i = 0; i < 100; i++) {
        const child = document.createElement('div');
        child.style.height = '10px';
        el.append(child);
        instance.match();
        peak = Math.max(peak, active.size);
        child.remove();
        instance.match();
      }
      const short = el.querySelector('#short');
      const kept = active.size;
      short.hidden = true;
      instance.match();
      const hidden = { tracked: active.size, authored: short.style.minHeight };
      instance.update.cancel();
      let callback;
      let pending = 0;
      let scheduled = 0;
      window.requestAnimationFrame = (fn) => { callback = fn; pending = ++scheduled; return pending; };
      window.cancelAnimationFrame = (id) => { if (pending === id) pending = 0; };
      instance.update();
      const oldUpdate = instance.update;
      const stale = callback;
      const old = instance.signal;
      instance.configure({ target: '> *' });
      let matches = 0;
      el.addEventListener('pl:match', () => matches++);
      stale();
      oldUpdate();
      const pendingAfterConfigure = pending;
      instance.destroy();
      return { peak, kept, hidden, tracked: active.size, pendingAfterConfigure, matches, previousMountEnded: old.aborted };
    });
    expect(result).toEqual({
      peak: 3, kept: 2, hidden: { tracked: 1, authored: '3px' }, tracked: 0,
      pendingAfterConfigure: 0, matches: 0, previousMountEnded: true,
    });
    expect(errors).toEqual([]);
  });

  test(`Alert and Counter stop after a callback replaces their mount or operation in ${profile}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const errors = await bare(page, `
      <div id="alert" data-pl-alert>Alert</div>
      <div id="counter" data-pl-counter="autostart: false; duration: 0">0</div>
    `, { script });
    const result = await page.evaluate(async () => {
      const alert = Plossy.alert('#alert');
      const counter = Plossy.counter('#counter');
      alert.el.addEventListener('pl:hide', () => alert.configure({ remove: false }), { once: true });
      await alert.close();
      const afterHide = [alert.el.isConnected, alert.el.hidden];
      alert.el.addEventListener('pl:beforehide', () => void alert.close(), { once: true });
      let closingEvents = 0;
      alert.el.addEventListener('pl:beforehide', () => closingEvents++);
      await alert.close();
      const completed = [];
      counter.el.addEventListener('pl:start', () => counter.start(12), { once: true });
      counter.el.addEventListener('pl:complete', (event) => completed.push(event.detail.value));
      counter.start(5);
      return { afterHide, final: alert.el.hidden, closingEvents, completed };
    });
    expect(result).toEqual({ afterHide: [true, false], final: true, closingEvents: 1, completed: [12] });
    expect(errors).toEqual([]);
  });

  test(`Upload releases work from a replaced callback and removes its leaving nodes in ${profile}`, async ({ page }) => {
    const errors = await bare(page, `
      <div id="upload" data-pl-upload="url: /upload-check; list: #items"></div><ul id="items"></ul>
    `, { script });
    const state = await page.evaluate(() => {
      const upload = Plossy.upload('#upload');
      const host = upload.el;
      const file = new File(['example'], 'example.txt', { type: 'text/plain' });
      let sends = 0;
      XMLHttpRequest.prototype.send = () => sends++;
      host.addEventListener('pl:select', () => upload.configure({ auto: false }), { once: true });
      upload.add([file]);
      const afterConfigure = { sends, items: upload.files.length };
      upload.configure({ auto: true });
      host.addEventListener('pl:progress', () => upload.remove(0), { once: true });
      upload.upload();
      const beforeDestroy = document.querySelectorAll('#items .pl-upload-item-leave').length;
      upload.destroy();
      return { afterConfigure, sends, beforeDestroy, remaining: document.getElementById('items').children.length };
    });
    expect(state).toEqual({ afterConfigure: { sends: 0, items: 1 }, sends: 0, beforeDestroy: 1, remaining: 0 });
    expect(errors).toEqual([]);
  });
}
