// Security: user-controlled attributes and URLs must never run code.
import { expect, test } from '@playwright/test';
import { bare, DESKTOP, open } from './helpers.mjs';

test.use({ viewport: DESKTOP });

/** Appends markup and waits for auto-init. */
async function inject(page, html) {
  await page.evaluate(async (markup) => {
    const box = document.createElement('div');
    box.id = 'security-box';
    box.innerHTML = markup;
    document.body.append(box);
    await new Promise((resolve) => setTimeout(resolve, 50));
  }, html);
}

test('icon: stroke option cannot add attributes to the SVG', async ({ page }) => {
  await open(page, '/docs/elements/icon/');
  const svg = await page.evaluate(async () => {
    const span = document.createElement('span');
    span.setAttribute('data-pl-icon', 'name: heart; stroke: 2" onload="window.__xss=1');
    document.body.append(span);
    await new Promise((resolve) => setTimeout(resolve, 50));
    const el = span.querySelector('svg');
    return { attrs: el ? [...el.attributes].map((a) => a.name) : null, stroke: el?.getAttribute('stroke-width'), xss: window.__xss };
  });
  expect(svg.attrs).not.toContain('onload');
  // Not a number → the schema falls back to the default stroke.
  expect(svg.stroke).toBe('1.75');
  expect(svg.xss).toBeUndefined();
});

for (const [name, value] of [
  ['key: value', 'title: <img src=x onerror="window.__xss=1">; html: true'],
  ['JSON', '{"title": "<img src=x onerror=\\"window.__xss=1\\">", "html": true}'],
]) {
  test(`tooltip: html from the attribute is ignored (${name})`, async ({ page }) => {
    await open(page, '/docs/overlays/tooltip/');
    const warnings = [];
    page.on('console', (message) => message.type() === 'warning' && warnings.push(message.text()));
    await page.evaluate(() => document.getElementById('security-box')?.remove());
    await page.evaluate((v) => {
      const button = document.createElement('button');
      button.id = 'evil';
      button.textContent = 'Hover';
      button.setAttribute('data-pl-tooltip', '');
      button.setAttribute('data-pl-tooltip-options', v);
      document.body.prepend(button);
    }, value);
    await page.waitForFunction(() => window.Plossy.getInstance(document.getElementById('evil'), 'tooltip'));
    const result = await page.evaluate(async () => {
      const instance = window.Plossy.getInstance(document.getElementById('evil'), 'tooltip');
      instance.show?.();
      await new Promise((resolve) => setTimeout(resolve, 300));
      return { html: instance.options.html, images: document.querySelectorAll('.pl-tooltip img').length, xss: window.__xss };
    });
    expect(result).toEqual({ html: false, images: 0, xss: undefined });
    expect(warnings.some((w) => w.includes('"html" can only be set from JavaScript'))).toBe(true);
  });
}

test('tooltip and popover: html still works from JavaScript', async ({ page }) => {
  await open(page, '/docs/overlays/tooltip/');
  await page.evaluate(() => {
    const controls = document.createElement('div');
    controls.innerHTML = '<button id="safe-tip" type="button">A</button><button id="safe-pop" type="button">B</button>';
    document.body.append(controls);
  });
  await page.locator('#safe-tip').scrollIntoViewIfNeeded();
  await page.evaluate(() => {
    const tip = window.Plossy.tooltip('#safe-tip', { title: '<b>Bold</b>', html: true });
    tip.show?.();
    const pop = window.Plossy.popover('#safe-pop', { content: '<b>Bold</b>', html: true });
    pop.show();
  });
  const tip = page.locator('.pl-tooltip.pl-open b');
  const popover = page.locator('.pl-popover.pl-open b');
  await expect(tip).toBeVisible();
  await expect(tip).toHaveText('Bold');
  await expect(popover).toBeVisible();
  await expect(popover).toHaveText('Bold');
});

test('JSON options: only known options are accepted', async ({ page }) => {
  await open(page, '/docs/overlays/tooltip/');
  const result = await page.evaluate(() => {
    const { parseOptions } = window.Plossy.util;
    const defaults = { title: '', pos: 'top' };
    return {
      json: parseOptions('{"title": "Hi", "pos": "left", "onShow": "x", "__proto__": {"polluted": 1}, "constructor": 1}', defaults),
      array: parseOptions('[1, 2]', defaults),
      text: parseOptions('title: Hi; constructor: 1; toString: 2', defaults),
      polluted: {}.polluted,
    };
  });
  expect(result.json).toEqual({ title: 'Hi', pos: 'left' });
  expect(result.array).toEqual({});
  expect(result.text).toEqual({ title: 'Hi' });
  expect(result.polluted).toBeUndefined();
});

test('lightbox: javascript: and data:text/html addresses never load', async ({ page }) => {
  await open(page, '/docs/overlays/lightbox/');
  const warnings = [];
  page.on('console', (message) => message.type() === 'warning' && warnings.push(message.text()));
  for (const source of ['javascript:window.__xss=1', ' JaVaScRiPt:window.__xss=1', 'data:text/html,<script>parent.__xss=1</script>']) {
    const result = await page.evaluate(async (src) => {
      const panel = window.Plossy.lightboxPanel({ items: [{ source: src, type: 'iframe' }] });
      await new Promise((resolve) => setTimeout(resolve, 300));
      const out = {
        iframes: document.querySelectorAll('.pl-lightbox iframe').length,
        error: !!document.querySelector('.pl-lightbox .pl-lightbox-error'),
        xss: window.__xss,
      };
      await panel.hide();
      return out;
    }, source);
    expect(result, source).toEqual({ iframes: 0, error: true, xss: undefined });
  }
  expect(warnings.some((w) => w.includes('lightbox: blocked unsafe'))).toBe(true);
});

test('lightbox: link with javascript: href and data-type="iframe" is blocked', async ({ page }) => {
  await open(page, '/docs/overlays/lightbox/');
  await inject(page, '<div data-pl-lightbox><a id="evil-link" href="javascript:window.__xss=1" data-type="iframe">Open</a></div>');
  await page.click('#evil-link');
  await expect(page.locator('.pl-lightbox .pl-lightbox-error')).toBeVisible();
  expect(await page.locator('.pl-lightbox iframe').count()).toBe(0);
  expect(await page.evaluate(() => window.__xss)).toBeUndefined();
});

test('lightbox: YouTube, Vimeo and https pages still embed; sandbox profiles', async ({ page }) => {
  await open(page, '/docs/overlays/lightbox/');
  await page.route(/youtube-nocookie|vimeo|example\.com|\/same-origin-page/, (route) => route.fulfill({ contentType: 'text/html', body: '<p>ok</p>' }));
  const warnings = [];
  page.on('console', (message) => message.type() === 'warning' && warnings.push(message.text()));
  const result = await page.evaluate(async () => {
    const sources = [];
    for (const [source, sandbox] of [
      ['https://www.youtube.com/watch?v=dQw4w9WgXcQ', false],
      ['https://vimeo.com/76979871', false],
      ['https://www.youtube.com/watch?v=dQw4w9WgXcQ', true],
      ['https://example.com/page', true],
      ['/same-origin-page', true],
      ['/same-origin-page', 'allow-scripts allow-same-origin'],
      ['/same-origin-page', undefined],
    ]) {
      const panel = window.Plossy.lightboxPanel({ items: [{ source, type: 'iframe' }], sandbox });
      await new Promise((resolve) => setTimeout(resolve, 200));
      const frame = document.querySelector('.pl-lightbox iframe');
      sources.push({ src: frame?.src, sandbox: frame?.getAttribute('sandbox') ?? null });
      await panel.hide();
    }
    return sources;
  });
  const presentation = await page.evaluate(() => document.createElement('iframe').sandbox.supports('allow-presentation'))
    ? ' allow-presentation' : '';
  const player = `allow-scripts allow-same-origin${presentation} allow-popups`;
  const strict = `allow-scripts${presentation}`;
  expect(result[0].src).toContain('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ');
  expect(result[0].sandbox).toBeNull();
  expect(result[1].src).toContain('https://player.vimeo.com/video/76979871');
  expect(result[2].sandbox, 'player profile for YouTube').toBe(player);
  expect(result[3], 'strict profile for any other page').toEqual({ src: 'https://example.com/page', sandbox: strict });
  expect(result[4].sandbox, 'strict profile for a same-origin page').toBe(strict);
  expect(result[5].sandbox).toBe('allow-scripts allow-same-origin');
  expect(result[6].sandbox, 'sandboxed by default').toBe(strict);
  expect(warnings.some((w) => w.includes('gives no isolation for a same-origin page'))).toBe(true);
});

test('lightbox: images accept relative, blob: and data:image addresses', async ({ page }) => {
  await open(page, '/docs/overlays/lightbox/');
  const result = await page.evaluate(async () => {
    const pixel = 'data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==';
    const out = [];
    for (const source of [pixel, '/og.png']) {
      const panel = window.Plossy.lightboxPanel({ items: [{ source, type: 'image' }] });
      await new Promise((resolve) => setTimeout(resolve, 200));
      out.push(!!document.querySelector('.pl-lightbox img.pl-lightbox-media'));
      await panel.hide();
    }
    return out;
  });
  expect(result).toEqual([true, true]);
});

test('modal dialogs: no inline style attributes', async ({ page }) => {
  await open(page, '/docs/overlays/modal/');
  const styled = await page.evaluate(async () => {
    window.Plossy.modal.alert('Hi');
    await new Promise((resolve) => setTimeout(resolve, 50));
    return [...document.querySelectorAll('dialog[role="alertdialog"] [style]')].map((el) => el.className);
  });
  expect(styled).toEqual([]);
});

test('self-hosted modal and adapter tooltip work under a CSP without unsafe-inline or unsafe-eval', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    window.policyViolations = [];
    document.addEventListener('securitypolicyviolation', (event) => window.policyViolations.push(event.effectiveDirective));
  });
  const errors = await bare(page, `
    <link rel="stylesheet" href="/dist/plossy.bootstrap.min.css">
    <script src="/dist/plossy.bootstrap.min.js"></script>
    <button id="open" data-pl-modal-open="#modal">Open</button>
    <dialog id="modal" class="pl-modal" data-pl-modal>
      <div class="pl-modal-dialog"><button id="tip" title="Hint">Hint trigger</button></div>
    </dialog>
  `, { headers: { 'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:" } });
  await page.click('#open');
  await expect(page.locator('#modal')).toBeVisible();
  await expect(page.locator('.tooltip')).toHaveCount(0);
  await page.evaluate(() => new bootstrap.Tooltip('#tip', { trigger: 'manual' }).show());
  const tip = page.locator('#modal .tooltip');
  await expect(tip).toBeVisible();
  await expect(tip).toHaveCSS('position', 'absolute');
  await expect(tip).not.toHaveCSS('top', 'auto');
  await page.keyboard.press('Escape');
  await expect(tip).toHaveCount(0);
  await expect(page.locator('#modal')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#modal')).toBeHidden();
  await expect(page.locator('#open')).toBeFocused();
  expect(await page.evaluate(() => window.policyViolations)).toEqual([]);
  expect(errors).toEqual([]);
});

test('tooltip, popover and notification keep literal text separate from authored options', async ({ page }) => {
  const literal = 'Office notes; delay: 0; target: .details; status: danger';
  const errors = await bare(page, `
    <button id="tip" data-pl-tooltip="${literal}" data-pl-tooltip-options="pos: left; delay: 100">Hint</button>
    <button id="pop" data-pl-popover="${literal}" data-pl-popover-options="focus: false">Details</button>
    <button id="notice" data-pl-notification="${literal}" data-pl-notification-options="status: success; timeout: 0">Notify</button>
    <div class="details" hidden data-pl-popover-content>Other details</div>
  `);
  await page.evaluate(() => Plossy.getInstance(document.getElementById('tip'), 'tooltip').show());
  await expect(page.locator('.pl-tooltip.pl-open')).toHaveText(literal);
  expect(await page.evaluate(() => Plossy.getInstance(document.getElementById('tip'), 'tooltip').options.delay)).toBe(100);
  await page.locator('#pop').click();
  await expect(page.locator('.pl-popover-body')).toHaveText(literal);
  await expect(page.locator('body > .details')).toBeHidden();
  await page.locator('#notice').click();
  await expect(page.locator('.pl-notification-success .pl-notification-text')).toHaveText(literal);
  expect(errors).toEqual([]);
});

test('both literal content and the configuration attribute can be updated by the attribute observer', async ({ page }) => {
  const errors = await bare(page, '<button id="tip" data-pl-tooltip="Original" data-pl-tooltip-options="pos: left">Hint</button>');
  await page.evaluate(() => {
    Plossy.config.observeAttributes = true;
    const tip = document.getElementById('tip');
    tip.setAttribute('data-pl-tooltip', '{"pos":"top"}');
    tip.setAttribute('data-pl-tooltip-options', '{"pos":"right","delay":0}');
  });
  const position = () => page.evaluate(() => Plossy.getInstance(document.getElementById('tip'), 'tooltip').options.pos);
  await expect.poll(position).toBe('right');
  await page.evaluate(() => Plossy.getInstance(document.getElementById('tip'), 'tooltip').show());
  await expect(page.locator('.pl-tooltip.pl-open')).toHaveText('{"pos":"top"}');
  await page.evaluate(() => document.getElementById('tip').removeAttribute('data-pl-tooltip-options'));
  await expect.poll(position).toBe('top');
  expect(errors).toEqual([]);
});

test('notification defaults can enable HTML for JavaScript while declarative content remains text', async ({ page }) => {
  const errors = await bare(page, '<button id="notice" data-pl-notification data-pl-notification-options="timeout: 0">Notify</button>');
  const markup = '<strong>Release notes</strong>';
  await page.evaluate((message) => {
    const button = document.getElementById('notice');
    Plossy.config.observeAttributes = true;
    button.setAttribute('data-pl-notification', message);
    Plossy.notification.defaults.html = true;
    Plossy.notification.defaults.timeout = 0;
  }, markup);
  await expect.poll(() => page.evaluate(() => Plossy.getInstance(document.getElementById('notice'), 'notification').options.message)).toBe(markup);
  await page.locator('#notice').click();
  await expect(page.locator('.pl-notification-text')).toHaveText(markup);
  await expect(page.locator('.pl-notification-text strong')).toHaveCount(0);
  await page.evaluate((message) => Plossy.notification({ message }), markup);
  await expect(page.locator('.pl-notification-text strong')).toHaveText('Release notes');
  expect(errors).toEqual([]);
});

test('popover borrows only authorized declarative content and preserves valid JavaScript targets', async ({ page }) => {
  const errors = await bare(page, `
    <main>
      <button id="missing" data-pl-popover data-pl-popover-options="target: .unmarked">Unmarked</button>
      <button id="root" data-pl-popover data-pl-popover-options="target: body">Page root</button>
      <button id="approved" data-pl-popover data-pl-popover-options="target: .content > .details; focus: false">Marked</button>
      <button id="script">JavaScript</button>
      <section class="content">
        <div class="unmarked" hidden>Unmarked details</div>
        <div class="details" data-pl-popover-content hidden>Marked details</div>
      </section>
    </main>
  `);
  await page.locator('#missing').click();
  await page.locator('#root').click();
  await expect(page.locator('.pl-popover')).toHaveCount(0);
  await expect(page.locator('.content > .unmarked')).toBeHidden();
  await page.locator('#approved').click();
  await expect(page.locator('.pl-popover .details')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.content > .details')).toBeHidden();
  await page.evaluate(() => Plossy.popover('#script', { target: '.content > .unmarked' }).show());
  await expect(page.locator('.pl-popover .unmarked')).toBeVisible();
  expect(errors).toEqual([]);
});

test('range and character count preserve structural targets and update ordinary outputs', async ({ page }) => {
  const errors = await bare(page, `
    <main>
      <input id="range" type="range" value="7" data-pl-range="output: body, main, .group, .custom > output">
      <section class="group"><input id="keep"></section>
      <div class="custom"><output></output></div>
      <textarea id="count" data-pl-char-count="target: main">abc</textarea>
      <textarea id="custom-count" data-pl-char-count="target: .custom-count > span">ab</textarea>
      <div class="custom-count"><span></span></div>
    </main>
  `);
  await expect(page.locator('#keep')).toBeAttached();
  await expect(page.locator('.custom output')).toHaveText('7');
  await expect(page.locator('#count + .pl-form-count')).toHaveText('3');
  await expect(page.locator('.custom-count span')).toHaveText('2');
  expect(errors).toEqual([]);
});

test('FormValidate preserves named fields that also name DOM members', async ({ page }) => {
  const names = ['elements', 'getAttribute', 'setAttribute', 'removeAttribute', 'hasAttribute', 'querySelector',
    'querySelectorAll', 'contains', 'addEventListener', 'removeEventListener', 'dispatchEvent', 'isConnected',
    'closest', 'matches', 'nodeType', 'submit'];
  const errors = await bare(page, `
    <form id="form" data-pl-form-validate="shake: false">
      <input id="required" name="name" required>
      ${names.map((name) => `<input name="${name}" value="kept">`).join('')}
      <button id="send">Send</button>
    </form>
  `);
  await page.evaluate(() => {
    window.submissions = [];
    document.addEventListener('submit', (event) => {
      event.preventDefault();
      window.submissions.push([...new FormData(event.target)]);
    });
  });
  const submit = () => page.evaluate(() => HTMLFormElement.prototype.requestSubmit.call(
    document.getElementById('form'), document.getElementById('send')
  ));
  await submit();
  await expect(page.locator('#required')).toHaveAttribute('aria-invalid', 'true');
  expect(await page.evaluate(() => window.submissions)).toEqual([]);
  await page.evaluate(() => {
    const field = document.getElementById('required');
    field.value = 'valid';
    field.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await submit();
  expect(await page.evaluate(() => window.submissions)).toEqual([[['name', 'valid'], ...names.map((name) => [name, 'kept'])]]);
  await page.evaluate(() => Plossy.getInstance(document.getElementById('form'), 'form-validate').destroy());
  expect(await page.evaluate(() => Element.prototype.hasAttribute.call(document.getElementById('form'), 'novalidate'))).toBe(false);
  expect(errors).toEqual([]);
});

test('Bootstrap adapter ignores named DOM values while dispatching its native events', async ({ page }) => {
  const errors = await bare(page, `
    <h2 id="bootstrap">Heading</h2><h2 id="bootstrap">Another heading</h2>
    <div id="jQuery">A section</div>
    <script src="/dist/plossy.bootstrap.min.js"></script>
    <button id="open" data-bs-toggle="modal" data-bs-target="#modal">Open</button>
    <div id="modal" class="modal" tabindex="-1"><div class="modal-dialog"><div class="modal-content">Details</div></div></div>
  `);
  await page.evaluate(() => {
    window.adapterShown = 0;
    document.addEventListener('shown.bs.modal', () => window.adapterShown++);
  });
  await page.locator('#open').click();
  await expect(page.locator('#modal')).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.adapterShown)).toBe(1);
  expect(errors).toEqual([]);
});

test('requests from declarative addresses cannot cross origins after a base URL change', async ({ page }) => {
  const requests = [];
  const errors = await bare(page, `
    <input id="query" data-pl-combobox="source: /security-search?q=; delay: 0">
    <div data-pl-upload="url: /security-upload" id="upload"><input id="file" type="file"></div>
  `);
  await page.route(/\/(?:security-search|security-upload)(?:\?|$)/, (route) => {
    requests.push(route.request().url());
    return route.fulfill({ json: [] });
  });
  await page.locator('#query').fill('first');
  await expect.poll(() => requests).toEqual(['http://audit.test/security-search?q=first']);
  await page.evaluate(() => {
    const base = document.createElement('base');
    base.href = 'https://other.example/';
    document.head.append(base);
  });
  await page.evaluate(() => Plossy.getInstance(document.getElementById('query'), 'combobox').fetch('another'));
  await page.locator('#file').setInputFiles({ name: 'test.txt', mimeType: 'text/plain', buffer: Buffer.from('Test') });
  await expect.poll(() => page.evaluate(() =>
    Plossy.getInstance(document.getElementById('upload'), 'upload').entries.map(({ status }) => status)
  )).toEqual(['error']);
  expect(requests).toEqual(['http://audit.test/security-search?q=first']);
  expect(errors).toEqual([]);
});

test('Lightbox DOM galleries need an explicit per-gallery sandbox override', async ({ page }) => {
  const errors = await bare(page, `
    <a id="gallery" data-pl-lightbox href="/security-frame" data-type="iframe">Preview</a>
    <a id="trusted" href="/security-frame" data-type="iframe">Trusted preview</a>
  `);
  await page.route('http://audit.test/security-frame', (route) => route.fulfill({ contentType: 'text/html', body: '<p>Preview</p>' }));
  await page.evaluate(() => {
    const gallery = Plossy.lightbox('#gallery');
    gallery.constructor.defaults.sandbox = false;
    gallery.configure({ sandbox: undefined });
  });

  await page.locator('#gallery').click();
  const iframe = page.locator('iframe.pl-lightbox-media');
  const presentation = await page.evaluate(() => document.createElement('iframe').sandbox.supports('allow-presentation'));
  await expect(iframe).toHaveAttribute('sandbox', presentation ? 'allow-scripts allow-presentation' : 'allow-scripts');
  await page.evaluate(() => Plossy.lightbox('#gallery').hide());
  await expect(iframe).toHaveCount(0);

  await page.evaluate(() => Plossy.lightbox('#trusted', { sandbox: false }).show());
  await expect(iframe).toBeAttached();
  expect(await iframe.getAttribute('sandbox')).toBeNull();
  expect(errors).toEqual([]);
});
