import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { bare, fullEsmScript, fullMinEsmScript } from './helpers.mjs';
import { resolveJs } from '../src/js-distribution/resolve.mjs';

const adapter = '<link rel="stylesheet" href="/dist/plossy.bootstrap.min.css"><script src="/dist/plossy.bootstrap.min.js"></script>';
const profiles = {
  'Full readable ESM': fullEsmScript,
  'Full minified ESM': fullMinEsmScript,
  full: '<script src="/dist/plossy.min.js"></script>',
  ESM: `<script type="module" src="/runtime.mjs"></script>`,
};
const modules = `import { api } from '/dist/esm/core.js';
  import '/dist/esm/notification.js';
  import '/dist/esm/modal.js';
  import '/dist/esm/offcanvas.js';
  import '/dist/esm/datepicker.js';
  import '/dist/esm/combobox.js';
  window.Plossy = api;`;
const policy = [
  "default-src 'none'", "script-src 'self'", "style-src 'self'", "style-src-attr 'none'",
  "script-src-attr 'none'", "img-src 'self' data:", "connect-src 'self'", "base-uri 'none'", "form-action 'self'",
].join('; ');
const fixtures = `
  <button id="outside">Outside</button>
  <div class="modal" id="adapter" tabindex="-1"><div class="modal-dialog"><button id="adapter-button">Adapter control</button></div></div>
  <div class="offcanvas" id="adapter-panel" tabindex="-1"><button id="adapter-panel-button">Adapter panel control</button></div>
  <dialog class="pl-modal" id="native" data-pl-modal><div class="pl-modal-dialog"><button id="native-button" autofocus>Native control</button></div></dialog>
  <dialog class="pl-offcanvas" id="native-panel" data-pl-offcanvas><div class="pl-offcanvas-bar"><button id="native-panel-button">Native panel control</button></div></dialog>`;

async function runtime(page, body, script, headers) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('http://audit.test/**', (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/') {
      return route.fulfill({ contentType: 'text/html', headers,
        body: `<!doctype html><link rel="stylesheet" href="/dist/plossy.min.css">${body}${adapter}${script}` });
    }
    const source = path === '/runtime.mjs' ? modules : readFileSync(new URL(`..${path}`, import.meta.url));
    return route.fulfill({ contentType: path.endsWith('.css') ? 'text/css' : 'text/javascript', body: source });
  });
  await page.goto('http://audit.test/');
  return errors;
}

for (const [profile, script] of Object.entries(profiles)) {
  test(`Offcanvas reads direction only for logical sides and preserves focus and scroll lock in ${profile}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(() => {
      const readStyle = window.getComputedStyle;
      window.directionReads = [];
      window.policyViolations = [];
      document.addEventListener('securitypolicyviolation', ({ effectiveDirective }) => {
        window.policyViolations.push(effectiveDirective);
      });
      window.getComputedStyle = function (...args) {
        const style = readStyle.apply(this, args);
        if (args[0]?.id !== 'panel') return style;
        return new Proxy(style, {
          get(target, property) {
            if (property === 'direction') window.directionReads.push(target.direction);
            const value = Reflect.get(target, property, target);
            return typeof value === 'function' ? value.bind(target) : value;
          },
        });
      };
    });
    const errors = await runtime(page, `<main dir="rtl"><button id="open">Open</button>
      <dialog class="pl-offcanvas" id="panel" data-pl-offcanvas="side: right" aria-label="Menu">
        <div class="pl-offcanvas-bar"><button autofocus id="inside">Close</button></div>
      </dialog></main>`, script, policy);
    const panel = page.locator('#panel');
    await expect(panel).toHaveClass(/pl-offcanvas-right/);
    expect(await page.evaluate(() => window.directionReads.splice(0))).toEqual([]);
    for (const [side, dir, resolved] of [
      ['top', 'rtl', 'top'], ['bottom', 'ltr', 'bottom'], ['left', 'rtl', 'left'],
      ['start', 'ltr', 'left'], ['end', 'ltr', 'right'], ['start', 'rtl', 'right'], ['end', 'rtl', 'left'],
    ]) {
      const reads = await page.evaluate(({ side, dir }) => {
        document.querySelector('main').dir = dir;
        Plossy.getInstance(document.getElementById('panel'), 'offcanvas').configure({ side });
        return window.directionReads.splice(0);
      }, { side, dir });
      const positions = await panel.evaluate((element) => [...element.classList].filter((name) =>
        /^pl-offcanvas-(left|right|top|bottom)$/.test(name)));
      expect(positions).toEqual([`pl-offcanvas-${resolved}`]);
      expect(reads).toEqual(['start', 'end'].includes(side) ? [dir] : []);
    }
    await page.evaluate(() => {
      const opener = document.getElementById('open');
      opener.focus();
      return Plossy.getInstance(document.getElementById('panel'), 'offcanvas').show(opener);
    });
    await expect(page.locator('#inside')).toBeFocused();
    await expect(page.locator('html')).toHaveClass(/pl-scroll-lock/);
    await page.keyboard.press('Escape');
    await expect(panel).not.toHaveAttribute('open', '');
    await expect(page.locator('#open')).toBeFocused();
    await expect(page.locator('html')).not.toHaveClass(/pl-scroll-lock/);
    expect(await page.evaluate(() => window.policyViolations)).toEqual([]);
    expect(errors).toEqual([]);
  });

  test(`Notification tracks nested native and adapter hosts, focus and icons in ${profile}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const errors = await runtime(page, fixtures, script);
    const toast = page.locator('.pl-notification').filter({ hasText: 'Persistent update' });
    await page.evaluate(() => {
      const opener = document.getElementById('outside');
      opener.focus();
      Plossy.notification({ message: 'Persistent update', status: 'success', timeout: 0 });
      bootstrap.Modal.getOrCreateInstance('#adapter').show(opener);
      document.getElementById('adapter-button').focus();
    });
    await expect(toast.locator('.pl-notification-icon svg')).toHaveCount(1);
    await expect(page.locator('#adapter > .pl-notification')).toHaveCount(1);
    await expect(page.locator('#adapter-button')).toBeFocused();
    await expect(toast.getByRole('status')).toContainText('Persistent update');
    const close = toast.getByRole('button', { name: 'Close' });
    await page.keyboard.press('Tab');
    await expect(close).toBeFocused();
    await page.evaluate(() => Plossy.notification({ message: 'New message', timeout: 0 }));
    await expect(close.first()).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.activeElement?.closest('.pl-notification-message')?.textContent?.trim()))
      .toBe('Persistent update');
    await page.keyboard.press('Escape');
    await expect(page.getByText('Persistent update')).toHaveCount(0);
    await expect(page.locator('#adapter-button')).toBeFocused();
    await expect(page.locator('#adapter')).toHaveClass(/show/);

    await page.evaluate(() => Plossy.modal('#native').show());
    await expect(page.locator('#native > .pl-notification')).toContainText('New message');
    await expect(page.locator('#native-button')).toBeFocused();
    await page.evaluate(() => Plossy.modal('#native').hide());
    await expect(page.locator('#adapter > .pl-notification')).toContainText('New message');
    await expect(page.locator('#adapter-button')).toBeFocused();

    await page.evaluate(() => document.getElementById('adapter').remove());
    await expect(page.locator('body > .pl-notification')).toContainText('New message');
    await page.evaluate(() => Plossy.notification.closeAll());
    await expect(page.locator('.pl-notification')).toHaveCount(0);
    expect(await page.evaluate(() => document[Symbol.for('plossy.detach')]?.size ?? 0)).toBe(0);
    expect(errors).toEqual([]);
  });

  test(`Notification follows a blocking Offcanvas and leaves a scrollable adapter panel independent in ${profile}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const errors = await runtime(page, fixtures, script);
    await page.evaluate(() => {
      Plossy.notification({ message: 'Announcement', status: 'danger', timeout: 0 });
      bootstrap.Offcanvas.getOrCreateInstance('#adapter-panel', { scroll: true, backdrop: false }).show();
    });
    await expect(page.locator('body > .pl-notification').getByRole('alert')).toHaveText('Announcement');
    await page.evaluate(() => {
      bootstrap.Offcanvas.getInstance('#adapter-panel').dispose();
      bootstrap.Offcanvas.getOrCreateInstance('#adapter-panel', { scroll: false }).show();
    });
    await expect(page.locator('#adapter-panel > .pl-notification')).toHaveCount(1);
    await page.evaluate(() => Plossy.offcanvas('#native-panel').show());
    await expect(page.locator('#native-panel > .pl-notification')).toHaveCount(1);
    await page.evaluate(() => Plossy.offcanvas('#native-panel').hide());
    await expect(page.locator('#adapter-panel > .pl-notification')).toHaveCount(1);
    await page.evaluate(() => bootstrap.Offcanvas.getInstance('#adapter-panel').hide());
    await expect(page.locator('body > .pl-notification')).toHaveCount(1);
    expect(errors).toEqual([]);
  });

  test(`Runtime interacts under self-hosted CSP with inline styles and scripts forbidden in ${profile}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(() => {
      window.violations = [];
      document.addEventListener('securitypolicyviolation', ({ effectiveDirective }) => violations.push(effectiveDirective));
    });
    const errors = await runtime(page, fixtures + `
      <input id="date" data-pl-datepicker aria-label="Date">
      <select id="combo" data-pl-combobox aria-label="Choice"><option value="a">Alpha</option><option value="b">Beta</option></select>
      <button id="tip" title="Hint">Hint</button>
    `, script, { 'Content-Security-Policy': policy });
    await page.evaluate(() => {
      Plossy.datepicker('#date').setDate('2026-03-07');
      Plossy.combobox('#combo').setValue('b');
      const tooltip = bootstrap.Tooltip.getOrCreateInstance('#tip', { trigger: 'manual' });
      tooltip.show();
    });
    await expect(page.locator('#date')).toHaveValue('07.03.2026');
    await expect(page.locator('#combo')).toHaveValue('b');
    await expect(page.getByRole('tooltip')).toHaveText('Hint');
    await page.evaluate(() => {
      bootstrap.Tooltip.getInstance('#tip').dispose();
      bootstrap.Modal.getOrCreateInstance('#adapter').show();
      Plossy.notification({ message: 'Self-hosted', status: 'success', timeout: 0 });
    });
    await expect(page.locator('#adapter').getByRole('status')).toHaveText('Self-hosted');
    expect(await page.evaluate(() => violations)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('Notification resolution includes Icon and shares its dependency files', () => {
  const catalog = JSON.parse(readFileSync(new URL('../dist/manifest.json', import.meta.url)));
  const notification = resolveJs(catalog, { mode: 'esm', components: ['notification'] });
  const icon = resolveJs(catalog, { mode: 'esm', components: ['icon'] });
  const combined = resolveJs(catalog, { mode: 'esm', components: ['notification', 'icon', 'modal'] });
  expect(notification.entries.map(({ specifier }) => specifier)).toEqual(['plossy/notification']);
  expect(icon.files.filter((file) => file !== 'dist/esm/icon.js').every((file) => notification.files.includes(file))).toBe(true);
  expect(combined.files).toHaveLength(new Set(combined.files).size);
  for (const file of notification.files) expect(combined.files).toContain(file);
});

test('Bootstrap absent targets have an inert public surface and never block a later mount', async ({ page }) => {
  const errors = await bare(page, '<main><button id="anchor">Anchor</button></main>', { script: adapter });
  const result = await page.evaluate(() => {
    const nativeAdd = EventTarget.prototype.addEventListener;
    const nativeSet = window.setTimeout;
    const nativeInterval = window.setInterval;
    const nativeObserver = window.MutationObserver;
    const nativeEmit = EventTarget.prototype.dispatchEvent;
    const body = document.body.innerHTML;
    const resources = [0, 0, 0, 0, 0];
    EventTarget.prototype.addEventListener = function (...args) { resources[0]++; return nativeAdd.apply(this, args); };
    window.setTimeout = (...args) => { resources[1]++; return nativeSet(...args); };
    window.setInterval = (...args) => { resources[2]++; return nativeInterval(...args); };
    window.MutationObserver = class extends nativeObserver { constructor(callback) { resources[3]++; super(callback); } };
    EventTarget.prototype.dispatchEvent = function (...args) { resources[4]++; return nativeEmit.apply(this, args); };
    const inert = [];
    const methods = {
      Modal: ['show', 'hide', 'toggle', 'handleUpdate'], Offcanvas: ['show', 'hide', 'toggle'],
      Dropdown: ['toggle', 'show', 'hide', 'update'], Collapse: ['show', 'hide', 'toggle'],
      Tab: ['show'], Alert: ['close'], Tooltip: ['show', 'hide', 'toggle', 'update', 'enable', 'toggleEnabled', 'setContent'],
      Popover: ['show', 'hide', 'update'], Toast: ['show', 'hide'], ScrollSpy: ['refresh'],
      Carousel: ['next', 'prev', 'nextWhenVisible', 'cycle', 'pause', 'to'],
    };
    for (const [name, calls] of Object.entries(methods)) {
      const Widget = bootstrap[name];
      const widget = Widget.getOrCreateInstance(name === 'Modal' ? '#later' : '[');
      if (name === 'Modal') inert.push(widget);
      for (const method of calls) widget[method]();
      widget.dispose();
      widget.dispose();
      if (name === 'Toast' && widget.isShown() !== false) throw new Error('inert toast visibility');
      if (Widget.getInstance('[') !== null) throw new Error('registered inert widget');
    }
    const unchanged = document.body.innerHTML === body;
    EventTarget.prototype.addEventListener = nativeAdd;
    window.setTimeout = nativeSet;
    window.setInterval = nativeInterval;
    window.MutationObserver = nativeObserver;
    EventTarget.prototype.dispatchEvent = nativeEmit;
    const later = document.createElement('div');
    later.id = 'later';
    later.className = 'modal';
    later.innerHTML = '<div class="modal-dialog">Later</div>';
    document.body.append(later);
    const active = bootstrap.Modal.getOrCreateInstance('#later');
    active.show();
    return [resources, unchanged, active !== inert[0], bootstrap.Modal.getInstance(later) === active, later.classList.contains('show')];
  });
  expect(result).toEqual([[0, 0, 0, 0, 0], true, true, true, true]);
  expect(errors).toEqual([]);
});
