import { expect, test } from '@playwright/test';
import { bare, fullEsmScript, fullMinEsmScript } from './helpers.mjs';

const modules = [
  'combobox', 'datepicker', 'drop', 'icon', 'lightbox', 'modal', 'navbar', 'offcanvas',
  'otp', 'parallax', 'range', 'slider', 'spotlight', 'sticky', 'switcher', 'totop', 'upload', 'video',
];
const profiles = {
  'Full readable ESM': fullEsmScript,
  'Full minified ESM': fullMinEsmScript,
  IIFE: '<script src="/dist/plossy.min.js"></script>',
  ESM: `<script type="module">
    import { api, start } from '/dist/esm/core.js';
    ${modules.map((name) => `import '/dist/esm/${name}.js';`).join('\n')}
    window.Plossy = api;
    start();
  </script>`,
};

test.use({ reducedMotion: 'reduce' });

async function frames(page) {
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

for (const [profile, script] of Object.entries(profiles)) {
  test.describe(profile, () => {
    test('S1 Bootstrap chooses the trust of the returned title in v4 and v5', async ({ page }) => {
      await bare(page, `
        <button id="title" data-original-title="&lt;strong data-example='metadata'&gt;Fallback&lt;/strong&gt;">Hint</button>
        <button id="popover" data-bs-original-title="&lt;strong data-example='metadata'&gt;Fallback&lt;/strong&gt;">Help</button>
        <button id="custom">Custom</button>
      `, { script: `${script}<script src="/dist/plossy.bootstrap.min.js"></script>` });
      const result = await page.evaluate(() => {
        new bootstrap.Tooltip(document.querySelector('#title'), { title: () => undefined, html: true }).show();
        new bootstrap.Popover(document.querySelector('#popover'), {
          title: () => null, content: () => '<strong data-example="metadata">Script body</strong>', html: true,
        }).show();
        new bootstrap.Tooltip(document.querySelector('#custom'), {
          title: () => '<strong data-example="metadata">Script title</strong>', html: true,
        }).show();
        return [...document.querySelectorAll('.tooltip-inner strong, .popover strong')]
          .map((node) => [node.textContent, node.getAttribute('data-example')]);
      });
      expect(result).toEqual([
        ['Fallback', null], ['Fallback', null], ['Script body', 'metadata'], ['Script title', 'metadata'],
      ]);
    });

    test('S6 Lightbox and Slider use literal localized labels', async ({ page }) => {
      await bare(page, `
        <div id="slider" class="pl-slider"><ul class="pl-slider-items"><li>One</li><li>Two</li></ul><ul class="pl-slider-nav"></ul></div>
      `, { script });
      const labels = await page.evaluate(async () => {
        Plossy.addLocale('pl', {
          close: 'Zamknij "galerię" & wróć', previous: "W lewo 'wstecz' & dalej",
          next: 'Dalej "następny" & więcej', 'lightbox.thumbs': 'Miniatury "zdjęć" & wideo', 'slider.goto': 'Slajd "{n}" & dalej',
        });
        Plossy.config.locale = 'pl';
        Plossy.slider('#slider', { sets: false });
        const source = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/%3E';
        await Plossy.lightboxPanel({ items: [{ type: 'image', source }, { type: 'image', source }], thumbs: true });
        return [...document.querySelectorAll('.pl-lightbox-close, .pl-lightbox-previous, .pl-lightbox-next, .pl-lightbox-thumbs, .pl-slider-nav a')]
          .map((node) => node.getAttribute('aria-label'));
      });
      expect(labels).toEqual(expect.arrayContaining([
        'Zamknij "galerię" & wróć', "W lewo 'wstecz' & dalej", 'Dalej "następny" & więcej',
        'Miniatury "zdjęć" & wideo', 'Slajd "1" & dalej',
      ]));
    });

    test('S6 Combobox treats the quote as text around each highlighted query', async ({ page }) => {
      await bare(page, '<label for="field">Fruit</label><input id="field">', { script });
      await page.evaluate(() => {
        Plossy.addLocale('pl', { quote: '„{text}” &amp; „{text}”' });
        Plossy.config.locale = 'pl';
        Plossy.combobox('#field', { creatable: true, createText: 'Dodaj' });
      });
      await page.getByRole('combobox').fill('Śliwka & gruszka');
      const option = page.getByRole('option', { name: /Śliwka/ });
      await expect(option).toHaveText('Dodaj „Śliwka & gruszka” &amp; „Śliwka & gruszka”');
      await expect(option.locator('strong')).toHaveText(['Śliwka & gruszka', 'Śliwka & gruszka']);
    });

    test('S6 Datepicker preserves text and accessible names from Intl', async ({ page }) => {
      await page.addInitScript(() => {
        const format = Object.getOwnPropertyDescriptor(Intl.DateTimeFormat.prototype, 'format');
        Object.defineProperty(Intl.DateTimeFormat.prototype, 'format', {
          ...format,
          get() {
            const settings = this.resolvedOptions();
            if (settings.weekday && !settings.day) return () => 'Dzień "&amp;"';
            if (settings.month && !settings.day && !settings.year) return () => 'Miesiąc "&amp;"';
            return format.get.call(this);
          },
        });
      });
      await bare(page, '<label for="date">Date</label><input id="date">', { script });
      await page.evaluate(() => {
        const datepicker = Plossy.datepicker('#date');
        datepicker.open();
      });
      const weekday = page.locator('.pl-datepicker th').first();
      await expect(weekday).toHaveAttribute('abbr', 'Dzień "&amp;"');
      await expect(weekday).toHaveText('Dzień "&amp;"');
      await page.locator('.pl-datepicker-title').click();
      const month = page.locator('.pl-datepicker [data-month]').first();
      await expect(month).toHaveText('Miesiąc "&amp;"');
      await expect(month).toHaveAttribute('aria-label', /^Miesiąc "&amp;" \d+$/);
    });

    test('S7 Icon reads own entries, including explicitly added names', async ({ page }) => {
      await bare(page, '<span id="icon">Author label</span>', { script });
      const result = await page.evaluate(() => {
        const unknown = Plossy.icons.get('toString') === null;
        const icon = Plossy.icon('#icon', { name: 'constructor' });
        const author = icon.el.textContent;
        const svg = '<path d="M1 1h3"/>';
        Plossy.icons.add({ constructor: svg });
        icon.render('constructor');
        return { unknown, author, custom: Plossy.icons.get('constructor') === svg && Boolean(icon.el.querySelector('svg path')) };
      });
      expect(result).toEqual({ unknown: true, author: 'Author label', custom: true });
    });

    test('Lightbox classifies declarative iframe targets by real origin and keeps trusted JS available', async ({ page }) => {
      await page.route(/https:\/\/(www\.youtube-nocookie\.com|player\.vimeo\.com|trusted\.test)\//, (route) =>
        route.fulfill({ contentType: 'text/html', body: 'Embedded fixture' }));
      await bare(page, `
        <div id="gallery">
          <a id="local" href="/local-preview" data-type="iframe">Local</a>
          <a id="youtube" href="https://youtu.be/AbC123Def45">YouTube</a>
          <a id="vimeo" href="https://vimeo.com/123456">Vimeo</a>
          <a id="external" href="https://trusted.test/page" data-type="iframe">External</a>
          <a id="unknown-provider" href="https://www.youtube.com/results" data-type="iframe">Unsupported player URL</a>
        </div>
      `, { script });
      await page.route('http://audit.test/local-preview', (route) =>
        route.fulfill({ contentType: 'text/html', body: 'Local fixture' }));
      const ids = await page.evaluate(() => Plossy.lightbox('#gallery').links.map((link) => link.id));
      expect(ids).toEqual(['local', 'youtube', 'vimeo']);
      expect(await page.locator('#external').evaluate((node) => {
        let intercepted;
        document.addEventListener('click', (event) => {
          intercepted = event.defaultPrevented;
          event.preventDefault();
        }, { once: true });
        node.click();
        return intercepted;
      })).toBe(false);
      for (const [id, src, sameOrigin] of [
        ['local', 'http://audit.test/local-preview', false],
        ['youtube', 'https://www.youtube-nocookie.com/embed/AbC123Def45?autoplay=1&rel=0', true],
        ['vimeo', 'https://player.vimeo.com/video/123456?autoplay=1', true],
      ]) {
        await page.locator(`#${id}`).click();
        const iframe = page.locator('dialog[open] iframe');
        await expect(iframe).toHaveAttribute('src', src);
        const sandbox = (await iframe.getAttribute('sandbox')).split(' ');
        expect(sandbox.includes('allow-same-origin')).toBe(sameOrigin);
        await page.locator('dialog[open] .pl-lightbox-close').click();
        await expect(page.locator('dialog[open]')).toHaveCount(0);
      }
      await page.evaluate(() => Plossy.lightboxPanel({ items: [{ source: 'https://trusted.test/page', type: 'iframe' }] }));
      const iframe = page.locator('dialog[open] iframe');
      await expect(iframe).toHaveAttribute('src', 'https://trusted.test/page');
      await expect(iframe).toHaveAttribute('sandbox', /^allow-scripts(?: allow-presentation)?$/);
    });

    test('Upload refuses invalid declarative methods without substituting a request', async ({ page }) => {
      const expected = [];
      const diagnostic = [];
      page.on('console', (message) => {
        if (message.type() === 'warning') diagnostic.push(message.text());
      });
      await bare(page, `
        <div id="bad" data-pl-upload="url: /files; method: DELETE; auto: false"></div>
        <div id="wrong-type" data-pl-upload='{"url":"/files","method":123,"auto":false}'></div>
        <div id="good" data-pl-upload="url: /files; method: PATCH; auto: false"></div>
        <div id="script"></div>
      `, { script });
      await page.route('http://audit.test/files', async (route) => {
        expected.push(route.request().method());
        await route.fulfill({ status: 204 });
      });
      const requests = await page.evaluate(() => {
        const calls = [];
        const open = XMLHttpRequest.prototype.open;
        XMLHttpRequest.prototype.open = function (method, ...rest) {
          calls.push(method);
          return open.call(this, method, ...rest);
        };
        for (const id of ['bad', 'wrong-type', 'good', 'script']) {
          const el = document.getElementById(id);
          const upload = id === 'script' ? Plossy.upload(el, { url: '/files', method: 'DELETE', auto: false }) : Plossy.getInstance(el, 'upload');
          upload.add([new File(['fixture'], 'sample.txt', { type: 'text/plain' })]);
          upload.upload();
        }
        const el = document.getElementById('bad');
        const upload = Plossy.getInstance(el, 'upload');
        upload.configure({ method: 'PUT' });
        upload.add([new File(['fixture'], 'sample.txt', { type: 'text/plain' })]);
        upload.upload();
        return calls;
      });
      expect(requests).toEqual(['PATCH', 'DELETE', 'PUT']);
      expect(diagnostic.filter((warning) => warning.includes('Requests are disabled'))).toHaveLength(2);
      await expect.poll(() => expected.sort()).toEqual(['DELETE', 'PATCH', 'PUT']);
    });

    test('A1 a Modal veto never commits the result, while an accepted completion uses the submitted value', async ({ page }) => {
      await bare(page, '', { script });
      const result = await page.evaluate(async () => {
        const open = (kind, value) => {
          const promise = kind === 'prompt' ? Plossy.modal.prompt('Text', value) : Plossy.modal.confirm('Continue');
          const el = document.querySelector('dialog[open]');
          return { promise, el, form: el.querySelector('form') };
        };
        const test = async (kind, exit) => {
          const { promise, el, form } = open(kind, 'sample');
          let settlements = 0;
          promise.then(() => settlements++);
          el.addEventListener('pl:beforehide', (event) => event.preventDefault(), { once: true });
          form.requestSubmit();
          await Promise.resolve();
          const veto = [el.open, settlements];
          if (exit === 'retry') {
            form.querySelector('input').value = '';
            form.requestSubmit();
          } else el.querySelector('[data-pl-modal-close]').click();
          const result = await promise;
          return { veto, result, settlements };
        };
        const cancelledConfirm = await test('confirm', 'cancel');
        const cancelledPrompt = await test('prompt', 'cancel');
        const emptyPrompt = await test('prompt', 'retry');
        const { promise, el, form } = open('confirm');
        el.addEventListener('pl:hide', () => Plossy.getInstance(el, 'modal').destroy(), { once: true });
        form.requestSubmit();
        const interrupted = await promise;
        const detached = open('prompt', 'sample');
        detached.el.addEventListener('pl:hide', () => detached.el.remove(), { once: true });
        detached.form.requestSubmit();
        const removed = await detached.promise;
        const native = open('confirm');
        native.el.addEventListener('pl:hide', () => native.el.close(), { once: true });
        native.form.requestSubmit();
        const nativeClose = await native.promise;
        const confirmed = open('confirm');
        confirmed.form.requestSubmit();
        return { cancelledConfirm, cancelledPrompt, emptyPrompt, interrupted, nativeClose, removed,
          confirmed: await confirmed.promise, remaining: document.querySelectorAll('dialog').length };
      });
      expect(result).toEqual({
        cancelledConfirm: { veto: [true, 0], result: false, settlements: 1 },
        cancelledPrompt: { veto: [true, 0], result: null, settlements: 1 },
        emptyPrompt: { veto: [true, 0], result: '', settlements: 1 },
        interrupted: false, nativeClose: false, removed: null, confirmed: true, remaining: 0,
      });
    });

    test('A2 Sticky discards scroll and remeasure from destroyed generations', async ({ page }) => {
      await bare(page, '<div style="height:240px"></div><aside id="sticky">Sticky</aside><div style="height:4000px"></div>', { script });
      await page.evaluate(() => {
        const sticky = Plossy.sticky('#sticky');
        window.scrollTo(0, 800);
        window.dispatchEvent(new Event('scroll'));
        window.dispatchEvent(new Event('load'));
        sticky.destroy();
        window.sticky = sticky;
      });
      await frames(page);
      expect(await page.evaluate(() => sticky.fixed)).toBe(false);
      await expect(page.locator('.pl-sticky-placeholder')).toHaveCount(0);
      await page.evaluate(() => Plossy.sticky('#sticky'));
      await expect(page.locator('.pl-sticky-placeholder')).toHaveCount(1);
    });

    for (const id of ['A3', 'A4']) {
      test(`${id} Offcanvas confines the drag to its pointer and restores author styling`, async ({ page }) => {
        await bare(page, '<dialog class="pl-offcanvas" id="panel"><div class="pl-offcanvas-bar authored" style="translate: 7px 0px; width:220px">Panel</div></dialog>', { script });
        const result = await page.evaluate(async (id) => {
          const panel = document.getElementById('panel');
          const widget = Plossy.offcanvas(panel);
          const bar = panel.querySelector('div');
          const gesture = (type, clientX, pointerId = 1) => bar.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType: 'touch', pointerId, clientX, clientY: 100 }));
          const translate = () => parseFloat(bar.style.translate);
          await widget.show();
          if (id === 'A3') {
            panel.addEventListener('pl:beforehide', (event) => event.preventDefault(), { once: true });
            gesture('pointerdown', 180);
            gesture('pointermove', 30);
            gesture('pointerup', 30);
            return [panel.open, translate(), bar.classList.contains('pl-dragging')];
          }
          gesture('pointerdown', 180);
          gesture('pointermove', 120);
          gesture('pointermove', 100, 2);
          const moved = translate();
          gesture('pointercancel', 100, 2);
          const ignored = translate();
          gesture('pointercancel', 120);
          const cancelled = translate();
          gesture('pointerdown', 180);
          gesture('pointermove', 120);
          widget.configure({ side: 'right' });
          const configured = translate();
          await widget.show();
          gesture('pointerdown', 40);
          gesture('pointermove', 180);
          bar.style.translate = '11px';
          widget.destroy();
          return [moved, ignored, cancelled, configured, translate(), bar.className];
        }, id);
        expect(result).toEqual(id === 'A3' ? [true, 7, false] : [-60, -60, 7, 7, 11, 'pl-offcanvas-bar authored']);
      });
    }

    test('A5 Range obeys both native grids, FormData and atomic configuration', async ({ page }) => {
      const warnings = [];
      page.on('console', (message) => {
        if (message.type() === 'warning') warnings.push(message.text());
      });
      await bare(page, `
        <form><div id="r">
          <input type="range" name="from" min="0.5" max="2.5" step="0.5" value="2.5">
          <input type="range" name="to" min="0.25" max="2.45" step="0.5" value="2.25">
        </div></form>
        <div id="impossible"><input type="range" min="2" max="4" value="4"><input type="range" min="3" max="4" value="3"></div>
        <div id="guarded" data-pl-range="dual: true; gap: 1"><input type="range" max="4"><input type="range" max="4"></div>
      `, { script });
      const result = await page.evaluate(async () => {
        const el = document.querySelector('#r');
        const widget = Plossy.range(el, { dual: true, gap: 0.2 });
        const [low, high] = el.querySelectorAll('input');
        const form = low.form;
        const initial = widget.value;
        widget.set([2.5, 2.45]);
        const set = widget.value;
        const submitted = [...new FormData(form).values()];
        const signal = widget.signal;
        widget.configure({ gap: 10, ticks: 3 });
        const unchanged = [widget.signal === signal, widget.options.gap, widget.options.ticks, ...widget.value];
        form.reset();
        await new Promise((resolve) => setTimeout(resolve, 0));
        const reset = widget.value;
        high.step = 'any';
        widget.configure({ gap: 0.15 });
        widget.set([2, 2]);
        const any = widget.value;
        const max = Plossy.range('#impossible', { dual: true, gap: 10 }).value;
        const target = document.querySelector('#guarded');
        const guarded = Plossy.getInstance(target, 'range');
        const generation = guarded.signal;
        target.setAttribute('data-pl-range', '{"dual":true,"gap":"9"}');
        guarded.configure();
        return { initial, set, submitted, unchanged, reset, any, max, fromMarkup: [guarded.signal === generation, guarded.options.gap] };
      });
      expect(result).toEqual({
        initial: [2, 2.25], set: [2, 2.25], submitted: ['2', '2.25'],
        unchanged: [true, 0.2, 0, 2, 2.25], reset: [2, 2.25], any: [2, 2.15], max: [2, 4], fromMarkup: [true, 1],
      });
      await page.locator('#r [name="from"]').press('End');
      expect(await page.locator('form').evaluate((form) => [...new FormData(form).values()])).toEqual(['2', '2.15']);
      expect(warnings).toEqual(expect.arrayContaining([
        expect.stringContaining('greatest attainable difference (2)'),
        expect.stringContaining('Configuration was kept'),
      ]));
    });

    test('A6 Range restores authored tick state', async ({ page }) => {
      await bare(page, '<div class="pl-range-wrap"><input type="range" value="5" id="r"><div class="pl-range-ticks"><span data-value="5">Five</span><span class="pl-active" data-value="10">Ten</span></div></div>', { script });
      const result = await page.evaluate(() => {
        const snapshot = () => [...document.querySelectorAll('.pl-range-ticks span')].map((node) => node.classList.contains('pl-active'));
        const range = Plossy.range('#r');
        const mounted = snapshot();
        range.configure({ prefix: '€' });
        range.destroy();
        return [mounted, snapshot()];
      });
      expect(result).toEqual([[true, false], [false, true]]);
    });

    test('A7 Totop and Navbar suppress stale events from queued frames', async ({ page }) => {
      await bare(page, '<button id="top">Top</button><nav id="nav">Bar</nav><div style="height:3500px"></div>', { script });
      await page.evaluate(() => {
        const top = Plossy.totop('#top', { offset: 10 });
        const nav = Plossy.navbar('#nav', { offset: 10, hide: true, hideOffset: 20 });
        window.auditEvents = [];
        top.el.addEventListener('pl:show', () => auditEvents.push('show'));
        nav.el.addEventListener('pl:scrolled', () => auditEvents.push('scrolled'));
        window.scrollTo(0, 600);
        window.dispatchEvent(new Event('scroll'));
        top.destroy();
        nav.destroy();
      });
      await frames(page);
      expect(await page.evaluate(() => auditEvents)).toEqual([]);
      const events = await page.evaluate(() => {
        window.scrollTo(0, 0);
        const nav = Plossy.navbar('#nav', { offset: 10, hide: true, hideOffset: 20 });
        nav.el.addEventListener('pl:scrolled', () => nav.destroy(), { once: true });
        nav.el.addEventListener('pl:hide', () => auditEvents.push('hide'));
        window.scrollTo(0, 600);
        nav.update();
        return auditEvents;
      });
      expect(events).toEqual(['scrolled']);
    });

    test('A8 Spotlight uses the current target and the latest pointer intent', async ({ page }) => {
      // Keep Chromium's initial pointer at (0, 0) outside the synthetic pointer sequence.
      await bare(page, '<div id="spot" style="margin-top: 16px"><div class="old">Old</div><div class="new">New</div></div>', { script });
      await page.evaluate(() => {
        const spot = Plossy.spotlight('#spot', { target: '.old' });
        spot.el.dispatchEvent(new PointerEvent('pointermove', { clientX: 40, clientY: 40 }));
        spot.configure({ target: '.new' });
      });
      await frames(page);
      await expect(page.locator('.pl-spotlight-active')).toHaveCount(0);
      await page.evaluate(() => {
        const spot = document.getElementById('spot');
        for (const type of ['pointermove', 'pointerleave', 'pointermove']) {
          spot.dispatchEvent(new PointerEvent(type, { clientX: 40, clientY: 40 }));
        }
      });
      await frames(page);
      await expect(page.locator('.new')).toHaveClass(/pl-spotlight-active/);
    });

    test('A9 Nav restores original class and hidden attribute after transitions', async ({ page }) => {
      await bare(page, `<ul id="nav">
        <li class="pl-parent"><button>One</button><ul class="pl-nav-sub" hidden><li class="pl-active">Here</li></ul></li>
        <li class="pl-parent"><button>Two</button><ul class="pl-nav-sub"><li>There</li></ul></li>
      </ul>`, { script });
      const result = await page.evaluate(async () => {
        const nav = Plossy.nav('#nav');
        await nav.show(1);
        const snapshot = () => [...nav.el.querySelectorAll('.pl-parent')].map((node) => [
          node.classList.contains('pl-open'), node.querySelector('.pl-nav-sub').hidden, node.querySelector('button').getAttribute('aria-expanded'),
        ]);
        const active = snapshot();
        nav.destroy();
        return [active, snapshot()];
      });
      expect(result).toEqual([[[false, true, 'false'], [true, false, 'true']], [[false, true, null], [false, false, null]]]);
    });

    test('Switcher cancels deferred indicator measurements on destroy', async ({ page }) => {
      await bare(page, '<ul id="switcher"><li><button>One</button></li><li><button>Two</button></li></ul>', { script });
      await page.evaluate(() => {
        const switcher = Plossy.switcher('#switcher');
        window.measurements = 0;
        switcher.setIndicator = () => window.measurements++;
        window.dispatchEvent(new Event('resize'));
        switcher.destroy();
      });
      await frames(page);
      expect(await page.evaluate(() => measurements)).toBe(0);
    });

    test('Parallax cancels pending frame work and drops obsolete image measurements', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await bare(page, '<aside id="art" style="width: 50px; height: 50px; background-image: url(/background)"></aside>', { script });
      await page.evaluate(() => {
        const images = [];
        window.Image = class {
          constructor() { images.push(this); }
          naturalWidth = 40;
          naturalHeight = 40;
        };
        const parallax = Plossy.parallax('#art', { bgx: '0,50', x: '0,10' });
        const staleLoad = images[0].onload;
        parallax.configure({ bgx: '0,20' });
        staleLoad();
        window.oldImageAccepted = Boolean(parallax.image);
        images[1].onload();
        window.currentImageAccepted = Boolean(parallax.image);
        window.dispatchEvent(new Event('scroll'));
        parallax.destroy();
        window.parallax = parallax;
      });
      await frames(page);
      expect(await page.evaluate(() => [oldImageAccepted, currentImageAccepted, parallax.applied])).toEqual([false, true, false]);
    });

    test('Drop discards focus-out from the previous mount', async ({ page }) => {
      await bare(page, '<button id="trigger">Menu</button><div class="pl-drop" id="drop">Content</div><button id="outside">Outside</button>', { script });
      await page.evaluate(() => {
        const trigger = document.getElementById('trigger');
        const drop = Plossy.drop('#drop');
        drop.show();
        trigger.focus();
        document.getElementById('outside').focus();
        drop.configure({ pos: 'top-start' });
        drop.show();
      });
      await frames(page);
      await expect(page.locator('#drop')).toHaveClass(/pl-open/);
    });

    test('OTP replaces the earlier shake deadline and releases both timers on destroy', async ({ page }) => {
      await page.clock.install();
      await bare(page, '<div id="otp"></div>', { script });
      await page.evaluate(() => {
        const otp = Plossy.otp('#otp');
        const box = otp.el.querySelector('.pl-otp-box');
        window.shake = () => {
          otp.error();
          box.dispatchEvent(new InputEvent('beforeinput', { bubbles: true, cancelable: true, inputType: 'insertText', data: 'x' }));
        };
        window.shakeState = () => [otp.el, box].map((node) => node.classList.contains('pl-otp-shake'));
        window.destroyOTP = () => otp.destroy();
        shake();
      });
      await page.clock.runFor(250);
      await page.evaluate(() => shake());
      await page.clock.runFor(220);
      expect(await page.evaluate(() => shakeState())).toEqual([true, true]);
      await page.clock.runFor(250);
      expect(await page.evaluate(() => shakeState())).toEqual([false, false]);
      await page.evaluate(() => { shake(); destroyOTP(); });
      expect(await page.evaluate(() => shakeState())).toEqual([false, false]);
    });

    test('Video releases its fallback readiness timer on destroy', async ({ page }) => {
      await page.route('https://www.youtube.com/**', (route) => route.fulfill({ status: 200, body: 'Fixture' }));
      await bare(page, '<iframe id="video" title="Fixture" srcdoc="video"></iframe>', { script });
      const state = await page.evaluate(() => {
        const setTimeout = window.setTimeout;
        const clearTimeout = window.clearTimeout;
        const timers = new Set();
        window.setTimeout = (fn, delay, ...args) => {
          const timer = setTimeout(fn, delay, ...args);
          if (delay === 1500) timers.add(timer);
          return timer;
        };
        window.clearTimeout = (timer) => {
          timers.delete(timer);
          return clearTimeout(timer);
        };
        const el = document.getElementById('video');
        el.src = 'https://www.youtube.com/embed/AbC123Def45';
        const video = Plossy.video(el, { autoplay: false });
        const armed = timers.size;
        video.destroy();
        const pending = timers.size;
        for (const timer of timers) clearTimeout(timer);
        el.remove();
        return [armed, pending];
      });
      expect(state).toEqual([1, 0]);
    });
  });
}
