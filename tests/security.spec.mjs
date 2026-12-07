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
      button.setAttribute('data-pl-tooltip', v);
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
  const player = 'allow-scripts allow-same-origin allow-presentation allow-popups';
  const strict = 'allow-scripts allow-presentation';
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
