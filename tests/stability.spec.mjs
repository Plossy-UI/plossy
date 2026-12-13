import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

test('release publishes only after the reusable browser and type checks pass', () => {
  const release = readFileSync(new URL('../.github/workflows/release.yml', import.meta.url), 'utf8');
  const checks = readFileSync(new URL('../.github/workflows/test.yml', import.meta.url), 'utf8');
  expect(release).toMatch(/^  verify:\s+uses: \.\/\.github\/workflows\/test\.yml\s+with:\s+full_cascade: true\s+publish:\s+needs: verify\b/m);
  expect(checks).toMatch(/^  workflow_call:/m);
  expect(checks).toMatch(/playwright install --with-deps chromium/);
  expect(checks).toMatch(/browser: \[firefox, webkit\]/);
  expect(checks).toMatch(/^  cascade:\s+needs: package\s+if: inputs\.full_cascade[\s\S]*browser: \[chromium, firefox, webkit\][\s\S]*run: npm run test:layers -- --project=/m);
  expect(checks).toContain('run: npm run typecheck');
  // Both jobs must discover all required invariant specs, including Trust Boundary Integrity.
  expect(checks.match(/^[ \t]*run: npx playwright test[ \t]*$/gm)).toHaveLength(2);
});

test('Strength change reports the score and rules without including the password', async ({ page }) => {
  await bare(page, '<div data-pl-strength><input type="password"></div>');
  const detail = await page.evaluate(() => {
    const meter = document.querySelector('[data-pl-strength]');
    const input = meter.querySelector('input');
    let payload;
    meter.addEventListener('pl:change', ({ detail: { component, ...event } }) => { payload = event; });
    input.value = 'Aa1!StabilityCheck';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    return payload;
  });
  expect(detail).toEqual({ score: 4, label: expect.any(String), rules: { length: true, case: true, digit: true, symbol: true }, changed: true });
});

for (const name of ['modal', 'offcanvas']) {
  test(`${name} ignores queued closes and retains a reopen requested from pl:hide`, async ({ page }) => {
    const panel = name === 'modal' ? 'pl-modal-dialog' : 'pl-offcanvas-bar';
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await bare(page, `<button id="outside">Open</button><dialog class="pl-${name}" id="dialog" data-pl-${name} open><div class="${panel}"><button>Inside</button></div></dialog>`);
    const result = await page.evaluate(async (name) => {
      const el = document.getElementById('dialog');
      const instance = Plossy[name](el);
      const events = [];
      for (const type of ['show', 'shown', 'hide', 'hidden']) el.addEventListener('pl:' + type, () => events.push(type));
      await instance.show(document.getElementById('outside'));
      // Flush the native close event queued when promoting an existing nonmodal dialog.
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const wasOpen = el.matches(':modal');
      let reopening;
      el.addEventListener('pl:hide', () => { reopening = instance.show(); }, { once: true });
      await instance.hide();
      await reopening;
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const reopened = el.matches(':modal');
      instance.destroy();
      return { wasOpen, reopened, cleaned: !el.open, events };
    }, name);
    expect(result).toEqual({
      wasOpen: true, reopened: true, cleaned: true,
      events: ['show', 'shown', 'hide', 'hidden', 'show', 'shown'],
    });
  });
}

test('attribute options preserve textual values and coerce numbers and booleans only where accepted', async ({ page }) => {
  await bare(page, `<span id="one" data-pl-typed="title: 0012; token: false; id: 'null'; count: 0012; live: false; size: 2; mode: false"></span>
    <span id="two" data-pl-typed="07e1"></span><span id="three" data-pl-typed="null"></span>`);
  const result = await page.evaluate(() => {
    class Typed extends Plossy.Component {
      static primary = 'title';
      static defaults = { title: '', token: 'test', id: '', count: 0, live: true, size: null, mode: 'auto' };
      static schema = {
        title: { type: 'string' }, token: { type: 'class' }, id: { type: 'string', nullable: true },
        count: { type: 'number' }, live: { type: 'boolean' }, size: { type: ['number', 'string'] },
        mode: { values: ['auto', false] },
      };
    }
    Plossy.register('typed', Typed);
    return [Plossy.typed('#one').options, Plossy.typed('#two').options.title, Plossy.typed('#three').options.title];
  });
  expect(result).toEqual([{ title: '0012', token: 'false', id: 'null', count: 12, live: false, size: 2, mode: false }, '07e1', 'null']);
});

test('Component.on removes manual and aborted listeners from the mount cleanup list', async ({ page }) => {
  await bare(page, '<div id="target"></div>');
  const result = await page.evaluate(() => {
    class Probe extends Plossy.Component {}
    Plossy.register('cleanup-probe', Probe);
    const instance = Plossy.cleanupProbe('#target');
    const el = instance.el;
    const controller = new AbortController();
    let calls = 0;
    const handler = () => calls++;
    const off = instance.on(el, 'probe', handler, { capture: true });
    instance.on(el, 'probe', handler, { signal: controller.signal });
    const mounted = instance._cleanup.length;
    el.dispatchEvent(new Event('probe'));
    off();
    off();
    const removed = instance._cleanup.length;
    el.dispatchEvent(new Event('probe'));
    controller.abort();
    const aborted = instance._cleanup.length;
    el.dispatchEvent(new Event('probe'));
    instance.configure();
    instance.on(el, 'probe', handler);
    off();
    el.dispatchEvent(new Event('probe'));
    instance.destroy();
    el.dispatchEvent(new Event('probe'));
    return { calls, mounted, removed, aborted, destroyed: instance._cleanup.length };
  });
  expect(result).toEqual({ calls: 4, mounted: 2, removed: 1, aborted: 0, destroyed: 0 });
});

test('Sortable ignores declarative controls in the drag clone and only blocks active touch drags', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    const add = document.addEventListener;
    const remove = document.removeEventListener;
    const live = (window.liveTouchMoves = new Set());
    document.addEventListener = function (type, handler, options) {
      if (type === 'touchmove' && options?.passive === false) live.add(handler);
      return add.call(this, type, handler, options);
    };
    document.removeEventListener = function (type, handler, options) {
      if (type === 'touchmove') live.delete(handler);
      return remove.call(this, type, handler, options);
    };
  });
  await bare(page, `<div id="list" data-pl-sortable="handle: .handle; animation: 0">
    <div><span class="handle">Move</span><span class="widget" data-pl-drag-probe></span></div>
    <div><span class="handle">Other</span></div>
  </div>`);
  const result = await page.evaluate(async () => {
    let mounted = 0;
    class Probe extends Plossy.Component { init() { mounted++; } }
    Plossy.register('drag-probe', Probe);
    Plossy.config.observeAttributes = true;
    const grip = document.querySelector('.handle');
    const pointer = (target, type, x, pointerType = 'touch') => target.dispatchEvent(
      new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 7, pointerType, clientX: x, clientY: 20 }),
    );
    const idle = window.liveTouchMoves.size;
    pointer(grip, 'pointerdown', 5);
    const beforeThreshold = window.liveTouchMoves.size;
    pointer(window, 'pointermove', 28);
    const active = window.liveTouchMoves.size;
    const clone = document.querySelector('.pl-sortable-drag');
    const widget = clone?.querySelector('.widget');
    widget?.setAttribute('data-pl-drag-probe', 'again');
    Plossy.scan(document);
    await Promise.resolve();
    const instantiated = widget && !!Plossy.getInstance(widget, 'drag-probe');
    const cancelsScroll = !document.dispatchEvent(new Event('touchmove', { cancelable: true }));
    pointer(window, 'pointercancel', 28);
    const cancelled = window.liveTouchMoves.size;
    pointer(grip, 'pointerdown', 5, 'mouse');
    pointer(window, 'pointermove', 28, 'mouse');
    const mouseDrag = window.liveTouchMoves.size;
    pointer(window, 'pointercancel', 28, 'mouse');
    pointer(grip, 'pointerdown', 5);
    pointer(window, 'pointermove', 28);
    Plossy.sortable('#list').destroy();
    return { idle, beforeThreshold, active, instantiated, mounted, cancelsScroll, cancelled, mouseDrag, destroyed: window.liveTouchMoves.size };
  });
  expect(result).toEqual({ idle: 0, beforeThreshold: 0, active: 1, instantiated: false, mounted: 1, cancelsScroll: true, cancelled: 0, mouseDrag: 0, destroyed: 0 });
});

test('FormValidate marks and focuses the visible select Combobox and clears it after selection', async ({ page }) => {
  await bare(page, `<form id="form" data-pl-form-validate="success: true; shake: false">
    <select name="city" required data-pl-combobox><option value="">Choose</option><option value="warsaw">Warsaw</option></select>
    <button type="submit">Submit</button>
  </form>`);
  await page.evaluate(() => document.getElementById('form').addEventListener('submit', (event) => event.preventDefault()));
  await page.getByRole('button', { name: 'Submit' }).click();
  const input = page.getByRole('combobox');
  const error = page.locator('[data-pl-form-message]');
  await expect(error).toHaveCount(1);
  await expect(input).toBeFocused();
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  await expect(input).toHaveAttribute('aria-describedby', await error.getAttribute('id'));
  await expect(page.locator('.pl-combobox')).toHaveClass(/pl-form-danger/);
  expect(await page.locator('.pl-combobox + [data-pl-form-message]').count()).toBe(1);
  await page.evaluate(() => Plossy.combobox('select').open());
  await page.getByRole('option', { name: 'Warsaw' }).click();
  await expect(error).toHaveCount(0);
  await expect(input).not.toHaveAttribute('aria-invalid', 'true');
  await expect(input).not.toHaveAttribute('aria-describedby');
  await expect(page.locator('.pl-combobox')).toHaveClass(/pl-form-success/);
  await page.evaluate(() => document.getElementById('form').reset());
  await expect(page.locator('.pl-combobox')).not.toHaveClass(/pl-form-success|pl-form-danger/);
});

test('Combobox rejects an HTTP error even when the response has valid JSON results', async ({ page }) => {
  await bare(page, '<input aria-label="Search" data-pl-combobox="source: /cities?q=; delay: 0">');
  await page.route('**/cities?*', (route) => route.fulfill({ status: 503, json: ['Not a result'] }));
  await page.evaluate(() => {
    window.errors = [];
    document.querySelector('input').addEventListener('pl:error', (event) => window.errors.push(event.detail.error.message));
  });
  await page.getByRole('combobox').fill('x');
  await expect.poll(() => page.evaluate(() => window.errors)).toContain('HTTP 503');
  await expect(page.getByRole('option', { name: 'Not a result' })).toHaveCount(0);
  await expect(page.getByRole('combobox')).toHaveAttribute('aria-busy', 'false');
});

test('OTP supports configured case and emits bubbling events from the submitted field', async ({ page }) => {
  await bare(page, `<form><div id="upper" data-pl-otp="type: alphanumeric; length: 3"><input name="upper"></div>
    <div id="lower" data-pl-otp="type: alphanumeric; letter-case: lower; length: 3"></div>
    <div id="keep" data-pl-otp="type: alphanumeric; letter-case: preserve; length: 3"></div></form>`);
  const result = await page.evaluate(() => {
    const events = [];
    const form = document.querySelector('form');
    const input = form.elements.upper;
    for (const type of ['input', 'change', 'pl:change', 'pl:complete']) {
      form.addEventListener(type, (event) => {
        if (event.target === input || event.target.id === 'upper') events.push([type, input.value]);
      });
    }
    const upper = Plossy.otp('#upper');
    const lower = Plossy.otp('#lower');
    const keep = Plossy.otp('#keep');
    for (const instance of [upper, lower, keep]) instance.setValue('Ab2');
    upper.setValue('Ab2');
    return { values: [upper.value, lower.value, keep.value], events, submitted: new FormData(form).get('upper') };
  });
  expect(result).toEqual({
    values: ['AB2', 'ab2', 'Ab2'], submitted: 'AB2',
    events: [['input', 'AB2'], ['change', 'AB2'], ['pl:change', 'AB2'], ['pl:complete', 'AB2']],
  });
});

test('Scroll resolves CSS selectors and encoded hashes and only changes the URL after a completed anchor scroll', async ({ page }) => {
  await bare(page, `<button id="trigger" data-pl-scroll="duration: 0" data-pl-scroll-target=".target">Go</button>
    <div id="target" class="target" tabindex="-1" style="margin-top:1000px;height:150vh">Selector</div>
    <div id="space here" tabindex="-1" style="margin-top:600px;height:150vh">Hash</div>`);
  await page.locator('#trigger').click();
  await expect(page.locator('#target')).toBeFocused();
  const result = await page.evaluate(async () => {
    const scroll = Plossy.scroll('#trigger');
    const hashAfterSelector = location.hash;
    const invalidSelector = await scroll.scrollTo('[');
    const target = await scroll.scrollTo('#space%20here');
    const hashAfterAnchor = location.hash;
    scroll.configure({ duration: 500 });
    const pending = scroll.scrollTo('#target');
    dispatchEvent(new WheelEvent('wheel'));
    const cancelled = await pending;
    return { hashAfterSelector, invalidSelector, target, hashAfterAnchor, cancelled, hashAfterCancel: location.hash };
  });
  expect(result).toEqual({
    hashAfterSelector: '', invalidSelector: false, target: true, hashAfterAnchor: '#space%20here', cancelled: false, hashAfterCancel: '#space%20here',
  });
});

test('Toggle keyboard activation respects its media query', async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 600 });
  await bare(page, '<div id="trigger" data-pl-toggle="target: #panel; media: 900">Open</div><div id="panel" hidden>Panel</div>');
  const trigger = page.locator('#trigger');
  const panel = page.locator('#panel');
  await trigger.press('Enter');
  await expect(panel).toBeHidden();
  await trigger.press('Space');
  await expect(panel).toBeHidden();
  await page.setViewportSize({ width: 1000, height: 600 });
  // WebKit can acknowledge the resize before updating its MediaQueryList.
  await expect.poll(() => trigger.evaluate((el) => Plossy.getInstance(el, 'toggle')?.enabled)).toBe(true);
  await trigger.press('Space');
  await expect(panel).toBeVisible();
});

test('Rating submits only an explicitly named value while keeping radio grouping', async ({ page }) => {
  await bare(page, `<form><div id="unnamed" data-pl-rating="value: 2"></div>
    <div id="named" data-pl-rating="value: 3; name: stars"></div></form>`);
  const unnamed = page.locator('#unnamed input').nth(4);
  await unnamed.click();
  await expect(unnamed).toBeChecked();
  expect(await page.evaluate(() => ({
    checked: document.querySelectorAll('#unnamed input:checked').length,
    entries: [...new FormData(document.querySelector('form'))],
  }))).toEqual({ checked: 1, entries: [['stars', '3']] });
});

test('Slider dot links support Space alongside native button activation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await bare(page, `<div id="slider" class="pl-slider" data-pl-slider style="width: 350px">
    <div class="pl-slider-container"><ul class="pl-slider-items pl-child-width-1-1">
      <li>One</li><li>Two</li><li>Three</li>
    </ul></div><ul class="pl-slider-nav pl-dotnav"></ul>
    <button data-pl-slider-item="previous" type="button">Previous</button>
  </div>`);
  const current = () => page.evaluate(() => Plossy.slider('#slider').index);
  const second = page.locator('.pl-slider-nav li:nth-child(2) a');
  await expect(second).toHaveAttribute('role', 'button');
  await second.press('Space');
  await expect.poll(current).toBe(1);
  await page.getByRole('button', { name: 'Previous' }).press('Space');
  await expect.poll(current).toBe(0);
});

test('Tooltip remains readable across the gap, while hovered and while keyboard focus stays', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await bare(page, `<button id="trigger" style="position:fixed;left:200px;top:200px"
      data-pl-tooltip="Read this hint" data-pl-tooltip-options="pos: bottom; delay: 0; offset: 30">Hover here</button>
    <button id="other" style="position:fixed;left:40px;top:40px">Other control</button>`);
  const trigger = page.locator('#trigger');
  const tooltip = page.getByRole('tooltip');
  await trigger.hover();
  await expect(tooltip).toBeVisible();
  const anchor = await trigger.boundingBox();
  const tip = await tooltip.boundingBox();
  const x = anchor.x + anchor.width / 2;
  await page.mouse.move(x, (anchor.y + anchor.height + tip.y) / 2);
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await expect(tooltip).toBeVisible();
  await page.mouse.move(tip.x + tip.width / 2, tip.y + tip.height / 2);
  await expect(tooltip).toBeVisible();
  await page.mouse.move(10, 10);
  await expect(tooltip).toBeHidden();
  await page.keyboard.press('Tab');
  await expect(trigger).toBeFocused();
  await expect(tooltip).toBeVisible();
  await trigger.hover();
  await page.mouse.move(10, 10);
  await expect(tooltip).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(tooltip).toBeHidden();
  await expect(trigger).toBeFocused();
});

const hoverMarkup = `
  <button id="toggle" type="button" data-pl-toggle="target: #panel; mode: hover">Toggle</button>
  <div id="panel" hidden>Panel</div>
  <button id="popover" type="button" data-pl-popover="Hint" data-pl-popover-options="mode: hover; delay-show: 0; delay-hide: 0">Popover</button>
`;

test('hover Toggle and Popover keep an open surface on a mouse click without pointerType', async ({ page }) => {
  await bare(page, hoverMarkup);
  for (const [id, surface] of [['toggle', page.locator('#panel')], ['popover', page.locator('.pl-popover.pl-open')]]) {
    const control = page.locator('#' + id);
    await control.hover();
    await expect(surface).toBeVisible();
    await control.evaluate((node) => {
      node.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'mouse' }));
      node.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
    });
    await expect(surface).toBeVisible();
  }
});

test.describe('touch pointers', () => {
  test.use({ hasTouch: true });

  test('hover Toggle and Popover accept touch activation in the browser engine', async ({ page }, testInfo) => {
    // Keep controls clear of the browser's initial mouse position (0, 0).
    await bare(page, `<div style="padding: 40px">${hoverMarkup}</div>`);
    await expect(page.locator('#toggle')).toHaveAttribute('aria-controls', 'panel');
    await expect(page.locator('#panel')).toBeHidden();
    await expect(page.locator('.pl-popover.pl-open')).toHaveCount(0);
    await page.evaluate(() => {
      window.pointers = [];
      for (const type of ['pointerdown', 'click']) {
        document.addEventListener(type, (event) => {
          if (event.target.matches?.('#toggle, #popover')) {
            window.pointers.push([type, event.target.id, event.pointerType ?? null]);
          }
        }, true);
      }
    });
    try {
      await page.locator('#toggle').tap();
      await expect(page.locator('#panel')).toBeVisible();
      await page.locator('#toggle').tap();
      await expect(page.locator('#panel')).toBeHidden();
      await page.locator('#popover').tap();
      await expect(page.locator('.pl-popover.pl-open')).toBeVisible();
      await page.locator('#popover').tap();
      await expect(page.locator('.pl-popover.pl-open')).toHaveCount(0);
    } finally {
      const events = await page.evaluate(() => window.pointers);
      await testInfo.attach('pointer events', { body: JSON.stringify(events), contentType: 'application/json' });
    }
    expect(await page.evaluate(() => window.pointers.filter(([type]) => type === 'pointerdown').map(([, , pointerType]) => pointerType)))
      .toEqual(['touch', 'touch', 'touch', 'touch']);
  });
});
