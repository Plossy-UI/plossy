import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

test('a late cancellation keeps native and enhanced form state intact', async ({ page }) => {
  await bare(page, `<form id="form" data-pl-form-validate="shake: false">
    <select id="city" required data-pl-combobox><option value="">Choose</option><option value="default" selected>Default</option></select>
    <div id="otp" data-pl-otp="length: 4; name: code"></div></form>`);
  const result = await page.evaluate(async () => {
    const form = document.getElementById('form');
    const select = document.getElementById('city');
    const combo = Plossy.combobox(select);
    const otp = Plossy.otp('#otp');
    const validate = Plossy.formValidate(form);
    const afterReset = () => new Promise((resolve) => setTimeout(resolve, 0));
    const state = () => ({
      value: otp.value,
      submitted: new FormData(form).get('code'),
      boxes: otp.boxes.map((box) => box.value).join(''),
      selected: select.value,
      visible: combo.input.value,
      error: combo.input.getAttribute('aria-invalid'),
      messages: form.querySelectorAll('[data-pl-form-message]').length,
    });
    combo.setValue('');
    otp.setValue('0123');
    validate.validate();
    const before = state();
    form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
    form.reset();
    await afterReset();
    const cancelled = state();
    form.reset();
    await afterReset();
    const accepted = state();
    form.reset();
    combo.configure({ clearable: true });
    const refresh = combo.refresh.bind(combo);
    let staleRefreshes = 0;
    combo.refresh = () => { staleRefreshes++; return refresh(); };
    await afterReset();
    return { before, cancelled, accepted, staleRefreshes };
  });
  expect(result.before).toEqual({ value: '0123', submitted: '0123', boxes: '0123', selected: '', visible: '', error: 'true', messages: 1 });
  expect(result.cancelled).toEqual(result.before);
  expect(result.accepted).toEqual({ value: '', submitted: '', boxes: '', selected: 'default', visible: 'Default', error: null, messages: 0 });
  expect(result.staleRefreshes).toBe(0);
});

test('Combobox projects its source validation state through configure and remount', async ({ page }) => {
  await bare(page, `<span id="hint">A city is required</span><form id="form" data-pl-form-validate="shake: false">
    <select id="city" aria-describedby="hint" required data-pl-combobox><option value="">Choose</option><option value="1">Warsaw</option></select></form>`);
  const result = await page.evaluate(async () => {
    const validate = Plossy.formValidate('#form');
    const combo = Plossy.combobox('#city');
    const read = ({ input, wrapper }) => ({
      descriptions: (input.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean),
      invalid: input.getAttribute('aria-invalid'),
      danger: wrapper.classList.contains('pl-form-danger'),
    });
    validate.validate();
    const message = document.querySelector('[data-pl-form-message]').id;
    const before = read(combo);
    const oldInput = combo.input;
    combo.configure({ clearable: true });
    const after = read(combo);
    const replaced = oldInput !== combo.input && !oldInput.isConnected;
    combo.destroy();
    const remount = Plossy.combobox('#city');
    const mounted = read(remount);
    validate.destroy();
    const destroyedImmediately = read(remount);
    await Promise.resolve();
    return { message, before, after, replaced, mounted, destroyedImmediately,
      destroyed: read(remount), messageGone: !document.getElementById(message) };
  });
  const invalid = { descriptions: ['hint', result.message], invalid: 'true', danger: true };
  expect(result.before).toEqual(invalid);
  expect(result.replaced).toBe(true);
  expect(result.after).toEqual(invalid);
  expect(result.mounted).toEqual(invalid);
  const clean = { descriptions: ['hint'], invalid: null, danger: false };
  expect(result.destroyedImmediately).toEqual(clean);
  expect(result.destroyed).toEqual(clean);
  expect(result.messageGone).toBe(true);
});

test('a Combobox reopened in its close event never starts the older exit', async ({ page }) => {
  await bare(page, '<select id="city" data-pl-combobox><option>Warsaw</option></select>');
  await page.evaluate(() => {
    const combo = Plossy.combobox('#city');
    combo.open();
    combo.el.addEventListener('pl:close', () => combo.open(), { once: true });
    window.firstClose = combo.close();
  });
  await expect(page.getByRole('combobox')).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('listbox')).toBeVisible();
  expect(await page.evaluate(async () => {
    await window.firstClose;
    const combo = Plossy.combobox('#city');
    return [combo.isOpen, combo.list.classList.contains('pl-combobox-list-out'), combo.list.matches(':popover-open')];
  })).toEqual([true, false, true]);
  await page.evaluate(() => Plossy.combobox('#city').close());
  await expect(page.getByRole('listbox')).toHaveCount(0);
});

for (const reducedMotion of ['no-preference', 'reduce']) {
  test(`replaced Combobox operations and remounts own their animations (${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await bare(page, '<select id="city" data-pl-combobox><option>Warsaw</option></select>');
    const state = await page.evaluate(async () => {
      const combo = Plossy.combobox('#city');
      const events = [];
      for (const type of ['beforeopen', 'open', 'close']) combo.el.addEventListener('pl:' + type, () => events.push(type));
      combo.el.addEventListener('pl:beforeopen', () => combo.open(), { once: true });
      combo.open();
      const old = combo.list;
      const first = combo.close();
      combo.open();
      const second = combo.close();
      const animations = combo.list.getAnimations();
      const exitStarted = old.matches(':popover-open') && old.classList.contains('pl-combobox-list-out');
      for (const animation of animations) animation.pause();
      await first;
      const olderIgnored = !animations.length || (old.matches(':popover-open') && old.classList.contains('pl-combobox-list-out'));
      for (const animation of animations) animation.finish();
      await second;
      const closed = old.hidden && !old.matches(':popover-open');
      combo.open();
      combo.el.addEventListener('pl:close', () => {
        combo.configure({ clearable: true });
        combo.open();
      }, { once: true });
      await combo.close();
      return { events, exitStarted, olderIgnored, closed, replaced: !old.isConnected && combo.list !== old,
        open: combo.list.matches(':popover-open') && !combo.list.classList.contains('pl-combobox-list-out') };
    });
    expect(state).toEqual({ events: ['beforeopen', 'open', 'close', 'beforeopen', 'open', 'close', 'beforeopen', 'open', 'close',
      'beforeopen', 'open'], exitStarted: true, olderIgnored: true, closed: true, replaced: true, open: true });
  });
}

test('Component.on releases once listeners and preserves native registration semantics', async ({ page }) => {
  await bare(page, '<button id="button" data-pl-tooltip="Hint">Hint</button>');
  const state = await page.evaluate(() => {
    const owner = Plossy.tooltip('#button');
    const target = owner.el;
    const initial = owner._cleanup.length;
    const calls = [];
    function once(event) {
      calls.push(this === target && event.currentTarget === target);
    }
    for (let i = 0; i < 100; i++) {
      owner.on(target, 'probe', once, { once: true });
      owner.on(target, 'probe', once, { once: true });
      target.dispatchEvent(new Event('probe'));
    }
    const afterOnce = owner._cleanup.length - initial;
    const off = owner.on(target, 'probe', once, true);
    owner.on(target, 'probe', once, { once: true, capture: true });
    target.dispatchEvent(new Event('probe'));
    target.dispatchEvent(new Event('probe'));
    off();
    const controller = new AbortController();
    owner.on(target, 'probe', once, { once: true, signal: controller.signal });
    controller.abort();
    owner.on(target, 'probe', once, { once: true })();
    target.dispatchEvent(new Event('probe'));
    return [beforeDestroy(), calls.length, calls.every(Boolean)];
    function beforeDestroy() {
      const after = owner._cleanup.length - initial;
      owner.destroy();
      return [afterOnce, after, owner._cleanup.length];
    }
  });
  expect(state).toEqual([[0, 0, 0], 102, true]);
});

test('mixed dialog locks preserve a pre-existing class, inline style and application updates', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await bare(page, `<dialog id="drawer" class="pl-offcanvas" data-pl-offcanvas><div class="pl-offcanvas-bar"><button>Drawer</button></div></dialog>
    <dialog id="modal" class="pl-modal" data-pl-modal="stack: true"><div class="pl-modal-dialog"><button>Modal</button></div></dialog>`);
  const state = await page.evaluate(async () => {
    const root = document.documentElement;
    const prop = '--pl-scrollbar-w';
    const modal = Plossy.modal('#modal');
    const drawer = Plossy.offcanvas('#drawer');
    const read = () => [root.classList.contains('pl-scroll-lock'), root.style.getPropertyValue(prop), root.style.getPropertyPriority(prop)];
    root.classList.add('pl-scroll-lock');
    root.style.setProperty(prop, '11px', 'important');
    await drawer.show();
    await modal.show();
    const inApplicationLock = read();
    await modal.hide();
    const stillLocked = root.classList.contains('pl-scroll-lock');
    await drawer.hide();
    const restored = read();
    root.classList.remove('pl-scroll-lock');
    await modal.show();
    await modal.hide();
    const restoredWidth = read();
    await modal.show();
    root.style.setProperty(prop, '27px', 'important');
    await modal.hide();
    return { inApplicationLock, stillLocked, restored, restoredWidth, changed: read() };
  });
  expect(state).toEqual({ inApplicationLock: [true, '11px', 'important'], stillLocked: true,
    restored: [true, '11px', 'important'], restoredWidth: [false, '11px', 'important'], changed: [false, '27px', 'important'] });
});

test('anchored popups follow their source context while open in nested scopes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await bare(page, `<style id="portal-live-css">#scope { --audit-before-reopen: 13px; }</style>
    <button data-pl-modal-open="#host">Open modal</button>
    <dialog class="pl-modal" id="host" data-pl-modal data-pl-style="flat" data-pl-theme="dark">
      <div class="pl-modal-dialog" style="padding: 48px; min-width: 430px">
        <section id="scope" data-pl-style="toy" data-pl-theme="light" data-pl-accent="plum" style="--audit-local: 11px">
          <button id="trigger" data-pl-tooltip="Short hint" data-pl-tooltip-options="pos: bottom-start" style="--audit-direct: 19px; --pl-radius-sm: 17px">Tip</button>
          <button id="popover" data-pl-popover="More information" data-pl-popover-options="pos: bottom-start; focus: false">Info</button>
          <input id="date" data-pl-datepicker>
        </section>
      </div>
    </dialog>`);
  await page.getByText('Open modal').click();
  await page.locator('#trigger').focus();
  await page.evaluate(() => Plossy.tooltip('#trigger').show(true));
  const assertContext = async (anchor, floating, expected) => {
    await expect.poll(() => page.evaluate(([anchorSelector, popupSelector]) => {
      const read = (el) => {
        const css = getComputedStyle(el);
        return ['--pl-bg', '--pl-ink', '--pl-primary', '--pl-radius', '--audit-local', '--audit-direct', 'direction', 'color-scheme']
          .map((key) => css.getPropertyValue(key).trim());
      };
      const source = document.querySelector(anchorSelector);
      const popup = document.querySelector(popupSelector);
      if (!popup) return null;
      const actual = read(popup);
      const ref = source.getBoundingClientRect();
      const bounds = popup.getBoundingClientRect();
      const distance = Math.abs(actual[6] === 'rtl' ? ref.right - bounds.right : ref.left - bounds.left);
      return [read(source).join('|') === actual.join('|'), actual[4], actual[5], actual[6], distance <= 2,
        popup.matches(':popover-open') && popup.closest('dialog:modal')?.id === 'host'];
    }, [anchor, floating])).toEqual([true, ...expected, true, true]);
  };
  await assertContext('#trigger', '#pl-tooltip', ['11px', '19px', 'ltr']);
  await page.evaluate(() => {
    const scope = document.querySelector('#scope');
    scope.dataset.plTheme = 'dark';
    scope.dataset.plStyle = 'paper';
    scope.dataset.plAccent = 'mint';
    scope.style.setProperty('--audit-local', '31px');
    document.getElementById('trigger').style.setProperty('--pl-radius-sm', '23px');
    // Direction can change with a CSS rule, without setting a dir attribute.
    scope.style.direction = 'rtl';
  });
  await assertContext('#trigger', '#pl-tooltip', ['31px', '19px', 'rtl']);
  await expect(page.getByRole('tooltip')).toHaveCSS('border-radius', '23px');
  await expect(page.getByRole('tooltip')).toHaveCSS('--audit-before-reopen', '13px');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('tooltip')).toBeHidden();
  await page.evaluate(() => {
    const widget = Plossy.tooltip('#trigger');
    widget.configure({ title: 'Updated hint' });
    const sheet = document.getElementById('portal-live-css').sheet;
    sheet.deleteRule(0);
    sheet.insertRule('#scope { --audit-after-reopen: 32px; }');
    widget.show(true);
  });
  const updatedTip = page.getByRole('tooltip', { name: 'Updated hint' });
  await expect(updatedTip).toHaveCSS('--audit-after-reopen', '32px');
  await expect(updatedTip).toHaveCSS('--audit-before-reopen', '');
  await page.keyboard.press('Escape');
  await expect(page.locator('#trigger')).toBeFocused();
  await expect(page.locator('#host')).toBeVisible();
  await page.evaluate(() => {
    Plossy.popover('#popover').show();
    Plossy.datepicker('#date').open();
  });
  await assertContext('#popover', '.pl-popover.pl-open', ['31px', '', 'rtl']);
  await assertContext('#date', '.pl-datepicker:popover-open', ['31px', '', 'rtl']);
});

test('a nested popup relays live CSS overrides without replacing its own cascade or focus', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
  await bare(page, `<style id="audit-styles">
    .custom { --audit-context: teal; --audit-old: 12px; }
    @media (prefers-color-scheme: dark) { .custom { --audit-context: purple; } }
    .pl-tooltip { --pl-radius: 27px; }
    </style>
    <main id="scope" class="custom" data-pl-style="flat" data-pl-accent="mint" style="padding: 140px">
      <button id="outside" data-pl-popover data-pl-popover-options="target: #content; pos: bottom-start">Details</button>
      <div id="content" data-pl-popover-content hidden><section data-pl-style="toy" style="--audit-inner: 41px">
        <button id="inside" data-pl-tooltip="Hint" data-pl-tooltip-options="pos: bottom-start">Inner button</button>
      </section></div>
    </main>`);
  const outside = page.locator('#outside');
  await outside.click();
  await expect(page.locator('.pl-popover.pl-open')).toBeFocused();
  const inner = page.locator('#inside');
  await inner.focus();
  await page.evaluate(() => Plossy.tooltip('#inside').show(true));
  const tip = page.getByRole('tooltip');
  const sample = () => tip.evaluate((node) => {
    const anchorStyle = getComputedStyle(document.getElementById('inside'));
    const style = getComputedStyle(node);
    return [style.getPropertyValue('--audit-context').trim(), style.getPropertyValue('--audit-inner').trim(),
      style.getPropertyValue('--pl-radius').trim(), style.getPropertyValue('--pl-primary') === anchorStyle.getPropertyValue('--pl-primary'),
      style.direction];
  });
  await expect.poll(sample).toEqual(['teal', '41px', '27px', true, 'ltr']);
  const customNames = () => tip.evaluate((node) => {
    const css = getComputedStyle(node);
    return ['--audit-old', '--audit-new', '--audit-inline']
      .map((name) => css.getPropertyValue(name).trim());
  });
  await expect.poll(customNames).toEqual(['12px', '', '']);
  const [before, after] = await page.evaluate(() => {
    const scope = document.getElementById('scope');
    const rule = document.getElementById('audit-styles').sheet.cssRules[0];
    const before = getComputedStyle(scope).length;
    rule.style.removeProperty('--audit-old');
    rule.style.setProperty('--audit-new', '24px');
    // A mutation the portal already observes triggers the CSSOM refresh.
    scope.dataset.auditChanged = '';
    return [before, getComputedStyle(scope).length];
  });
  expect(after).toBe(before);
  await expect.poll(customNames).toEqual(['', '24px', '']);
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect.poll(sample).toEqual(['purple', '41px', '27px', true, 'ltr']);
  await page.evaluate(() => {
    const scope = document.getElementById('scope');
    for (const theme of ['light', 'dark', 'light', 'dark']) {
      scope.dataset.plTheme = theme;
      scope.dataset.plAccent = theme === 'dark' ? 'plum' : 'mint';
    }
    scope.dir = 'rtl';
    document.getElementById('inside').style.setProperty('--audit-inline', '36px');
  });
  await expect.poll(sample).toEqual(['purple', '41px', '27px', true, 'rtl']);
  await expect.poll(customNames).toEqual(['', '24px', '36px']);
  await page.evaluate(() => document.getElementById('inside').style.removeProperty('--audit-inline'));
  await expect.poll(customNames).toEqual(['', '24px', '']);
  await page.keyboard.press('Escape');
  await expect(tip).toBeHidden();
  await expect(inner).toBeFocused();
  await expect(page.locator('.pl-popover.pl-open')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.pl-popover.pl-open')).toHaveCount(0);
  await expect(outside).toBeFocused();
});

test('Bootstrap resolves the automatic portal context and preserves a direct explicit container', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await bare(page, `<link rel="stylesheet" href="/dist/plossy.bootstrap.min.css">
    <section id="scope" data-pl-style="toy" data-pl-theme="dark" style="padding: 80px; --audit-portal: source">
      <button id="tip" title="Hint">Hint</button><button id="popover" title="Details">Details</button>
    </section>
    <section id="target" style="--audit-portal: destination"></section>
    <script src="/dist/plossy.bootstrap.min.js"></script>`);
  await page.evaluate(() => {
    new bootstrap.Tooltip('#tip', { animation: false }).show();
    new bootstrap.Popover('#popover', { animation: false, container: '#target' }).show();
  });
  const styles = (node) => [getComputedStyle(node).getPropertyValue('--audit-portal').trim(), getComputedStyle(node).direction];
  await expect.poll(() => page.locator('.tooltip.show').evaluate(styles)).toEqual(['source', 'ltr']);
  await expect.poll(() => page.locator('#target > .popover.show').evaluate(styles)).toEqual(['destination', 'ltr']);
  await page.evaluate(() => {
    const scope = document.getElementById('scope');
    scope.dir = 'rtl';
    scope.style.setProperty('--audit-portal', 'updated');
  });
  await expect.poll(() => page.locator('.tooltip.show').evaluate(styles)).toEqual(['updated', 'rtl']);
  await expect.poll(() => page.locator('#target > .popover.show').evaluate(styles)).toEqual(['destination', 'ltr']);
  await page.evaluate(() => {
    bootstrap.Tooltip.getInstance('#tip').dispose();
    bootstrap.Popover.getInstance('#popover').dispose();
  });
  await expect(page.locator('.tooltip, .popover')).toHaveCount(0);
  await expect(page.locator('#target > *')).toHaveCount(0);
});

test('hidden, destroyed and detached anchored layers release their wrappers and subscriptions', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    let activeObservers = 0;
    for (const name of ['MutationObserver', 'ResizeObserver', 'IntersectionObserver']) {
      const Original = window[name];
      if (!Original) continue;
      window[name] = class extends Original {
        observe(...args) {
          super.observe(...args);
          if (!this.observing) activeObservers++;
          this.observing = true;
        }
        disconnect() {
          super.disconnect();
          if (this.observing) activeObservers--;
          this.observing = false;
        }
      };
    }
    let activeListeners = 0;
    const observed = new WeakMap();
    const add = EventTarget.prototype.addEventListener;
    const remove = EventTarget.prototype.removeEventListener;
    function subscription(target, type, options) {
      if (target !== window && target !== document && !(target instanceof MediaQueryList) && target !== visualViewport) return null;
      if (options?.once || options?.signal) return null;
      const key = type + ':' + (options === true || Boolean(options?.capture));
      if (!observed.has(target)) observed.set(target, new Map());
      const events = observed.get(target);
      if (!events.has(key)) events.set(key, new Set());
      return events.get(key);
    }
    EventTarget.prototype.addEventListener = function (type, handler, options) {
      add.call(this, type, handler, options);
      const set = subscription(this, type, options);
      if (handler && set && !set.has(handler)) {
        set.add(handler);
        activeListeners++;
      }
    };
    EventTarget.prototype.removeEventListener = function (type, handler, options) {
      remove.call(this, type, handler, options);
      if (subscription(this, type, options)?.delete(handler)) activeListeners--;
    };
    window.resources = () => ({
      observers: activeObservers,
      listeners: activeListeners,
      wrappers: [...document.querySelectorAll('div[style]')].filter((el) => el.style.display === 'contents').length,
    });
  });
  await bare(page, `<main id="root" data-pl-theme="dark" style="padding: 80px">
    <button id="tip" data-pl-tooltip="Hint">Hint</button>
    <button id="pop" data-pl-popover="Info" data-pl-popover-options="focus: false">Info</button>
    <input id="date" data-pl-datepicker>
    </main>`);
  const { baseline, destroyed } = await page.evaluate(() => {
    window.mountWidgets = () => (window.widgets = [Plossy.tooltip('#tip'), Plossy.popover('#pop'), Plossy.datepicker('#date')]);
    window.openWidgets = () => {
      widgets[0].show(true);
      widgets[1].show();
      widgets[2].open();
    };
    mountWidgets();
    const baseline = resources();
    widgets.forEach((widget) => widget.destroy());
    const destroyed = resources();
    mountWidgets();
    return { baseline, destroyed };
  });
  await page.evaluate(() => openWidgets());
  expect((await page.evaluate(() => resources())).wrappers).toBe(baseline.wrappers + 3);
  await page.evaluate(() => Promise.all([widgets[0].hide(), widgets[1].hide(), widgets[2].close()]));
  await expect.poll(() => page.evaluate(() => resources())).toEqual(baseline);
  await expect(page.locator('body > #pl-tooltip')).toHaveAttribute('hidden', '');
  await page.evaluate(() => {
    openWidgets();
    widgets.forEach((widget) => widget.destroy());
  });
  await expect.poll(() => page.evaluate(() => resources())).toEqual(destroyed);
  await page.evaluate(() => {
    mountWidgets();
    openWidgets();
    document.getElementById('root').remove();
  });
  await expect.poll(() => page.evaluate(() => resources())).toEqual(destroyed);
});
