import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

test('Modal keeps Combobox keyboard focus, top-layer placement and a clean remount', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = await bare(page, `<button id="open" data-pl-modal-open="#modal">Open</button>
    <dialog id="modal" class="pl-modal" data-pl-modal><div class="pl-modal-dialog"><div class="pl-modal-body">
      <label for="city">City</label><select id="city" data-pl-combobox="search: false">
        <option value="">Choose</option><option value="krakow">Kraków</option><option value="warsaw">Warsaw</option>
      </select>
      <button data-pl-modal-close type="button">Close</button>
    </div></div></dialog>`);
  const modal = page.locator('#modal');
  await page.locator('#open').click();
  const input = page.getByRole('combobox');
  await input.focus();
  await input.press('ArrowDown');
  const list = modal.getByRole('listbox');
  await expect(list).toBeVisible();
  expect(await list.evaluate((node) => node.matches(':popover-open') && node.closest('dialog:modal')?.id === 'modal')).toBe(true);
  const active = await input.getAttribute('aria-activedescendant');
  expect(await page.locator('#' + active).getAttribute('role')).toBe('option');
  await input.press('Escape');
  await expect(list).toBeHidden();
  await expect(input).toBeFocused();
  await expect(modal).toBeVisible();
  await input.press('ArrowDown');
  await expect(list).toBeVisible();
  await page.evaluate(() => Plossy.combobox('#city').configure({ search: true }));
  await expect(list).toBeHidden();
  await expect(input).toHaveAttribute('aria-expanded', 'false');
  await input.focus();
  await input.fill('Warsaw');
  await expect(page.getByRole('option', { name: 'Warsaw' })).toBeVisible();
  await input.press('Enter');
  await expect(page.locator('#city')).toHaveValue('warsaw');
  await expect(list).toBeHidden();
  await input.press('Escape');
  await expect(modal).toBeHidden();
  await expect(page.locator('#open')).toBeFocused();
  expect(errors).toEqual([]);
});

test('Offcanvas and stacked Modal unwind the scroll lock and focus in layer order', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = await bare(page, `<button id="start" data-pl-offcanvas-open="#drawer">Open drawer</button>
    <dialog id="drawer" class="pl-offcanvas" data-pl-offcanvas><div class="pl-offcanvas-bar">
      <button id="next" data-pl-modal-open="#modal">Open modal</button></div></dialog>
    <dialog id="modal" class="pl-modal" data-pl-modal="stack: true"><div class="pl-modal-dialog">
      <button id="inside" autofocus data-pl-modal-close>Close modal</button></div></dialog>`);
  const root = page.locator('html');
  await page.locator('#start').click();
  await expect(root).toHaveClass(/pl-scroll-lock/);
  await page.locator('#next').click();
  await expect(page.locator('#inside')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('#modal')).toBeHidden();
  await expect(page.locator('#drawer')).toBeVisible();
  await expect(page.locator('#next')).toBeFocused();
  await expect(root).toHaveClass(/pl-scroll-lock/);
  await page.keyboard.press('Escape');
  await expect(page.locator('#drawer')).toBeHidden();
  await expect(root).not.toHaveClass(/pl-scroll-lock/);
  await expect(page.locator('#start')).toBeFocused();
  expect(errors).toEqual([]);
});

test('Toggle, Tooltip and Popover share a keyboard interaction without taking each other’s events', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = await bare(page, `<main style="padding: 40px">
    <button id="toggle" data-pl-toggle="#panel" data-pl-tooltip="More filters">Filters</button>
    <section id="panel" hidden><button id="pop" data-pl-popover="Filter help" data-pl-popover-options="focus: false">Help</button></section>
  </main>`);
  const toggle = page.locator('#toggle');
  const panel = page.locator('#panel');
  await page.keyboard.press('Tab');
  await expect(toggle).toBeFocused();
  await expect(page.getByRole('tooltip')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(panel).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('tooltip')).toBeHidden();
  const pop = page.locator('#pop');
  await expect(pop).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('.pl-popover.pl-open')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.pl-popover.pl-open')).toHaveCount(0);
  await expect(pop).toBeFocused();
  await expect(panel).toBeVisible();
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('tooltip')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('tooltip')).toBeHidden();
  await expect(toggle).toBeFocused();
  await page.keyboard.press('Space');
  await expect(panel).toBeHidden();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  expect(errors).toEqual([]);
});

test('a live theme change keeps form values, overlay ownership and rendered styles reversible', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = await bare(page, `<dialog id="modal" class="pl-modal" data-pl-modal>
    <div class="pl-modal-dialog"><form id="form" class="pl-modal-body" data-pl-form-validate="shake: false">
      <input class="pl-input" name="name" value="Anna" data-part="field">
      <select id="city" data-pl-combobox name="city"><option value="pl">Warsaw</option></select>
      <div id="rating" data-pl-rating="name: stars; value: 3"></div>
      <div id="otp" data-pl-otp="name: code"></div>
      <div data-pl-sortable><div>One</div><div>Two</div></div>
      <button type="button" class="pl-button" id="trigger" data-pl-tooltip="Hint" data-pl-toggle="#panel">Toggle</button>
      <section id="panel" hidden><button id="pop" type="button" data-pl-popover="Help">Help</button></section>
    </form></div></dialog>`);
  const state = () => page.evaluate(async () => {
    // Theme changes start CSS transitions, even under reduced motion (1 ms).
    // Sample the settled result, keeping the real framework styles in effect.
    const form = document.querySelector('#form');
    const selectors = ['.pl-modal-dialog', '.pl-input', '.pl-combobox-control', '.pl-otp-box', '.pl-tooltip'];
    const elements = selectors.map((selector) => document.querySelector(selector));
    for (const element of elements) void getComputedStyle(element).backgroundColor;
    await Promise.allSettled(elements.flatMap((element) => element.getAnimations()
      .filter((animation) => Number.isFinite(animation.effect?.getTiming().iterations))
      .map((animation) => animation.finished)));
    const colors = elements.map((element) => {
      const style = getComputedStyle(element);
      return [style.backgroundColor, style.color, style.borderTopColor];
    });
    return {
      colors, data: [...new FormData(form)], focus: document.activeElement.id,
      modalOpen: document.querySelector('#modal').matches(':modal'),
      tipInModal: document.querySelector('.pl-tooltip').closest('dialog')?.id,
    };
  });
  const palette = (theme, accent) => page.evaluate(({ theme, accent }) => {
    const root = document.documentElement;
    root.dataset.plTheme = theme;
    if (accent) root.dataset.plAccent = accent;
    else delete root.dataset.plAccent;
  }, { theme, accent });
  await page.evaluate(async () => {
    document.documentElement.dataset.plTheme = 'light';
    await Plossy.modal('#modal').show();
    Plossy.otp('#otp').setValue('123');
    document.querySelector('#trigger').focus();
    Plossy.tooltip('#trigger').show();
  });
  await expect(page.getByRole('tooltip')).toBeVisible();
  const light = await state();
  await palette('dark');
  const dark = await state();
  for (const [index, colors] of dark.colors.entries()) {
    expect(colors, `theme colors of element ${index}`).not.toEqual(light.colors[index]);
  }
  expect({ ...dark, colors: light.colors }).toEqual(light);
  await palette('light');
  expect(await state()).toEqual(light);
  for (const reducedMotion of ['reduce', 'no-preference']) {
    await page.emulateMedia({ reducedMotion });
    await palette('dark', 'plum');
    const target = await state();
    await palette('light', 'coral');
    await state();
    const interrupted = await page.evaluate(async () => {
      const root = document.documentElement;
      const input = document.querySelector('[data-part="field"]');
      const frame = () => new Promise(requestAnimationFrame);
      let interrupted = false;
      for (const [theme, accent] of [['dark', 'moss'], ['light', 'ink'], ['dark', 'coral'], ['light', 'iris'], ['dark', 'plum']]) {
        interrupted ||= input.getAnimations().some((animation) => animation.playState === 'running');
        root.dataset.plTheme = theme;
        root.dataset.plAccent = accent;
        void getComputedStyle(input).backgroundColor;
        await frame();
      }
      return interrupted;
    });
    if (reducedMotion === 'no-preference') expect(interrupted).toBe(true);
    expect(await state(), reducedMotion).toEqual(target);
    await palette('light');
    expect(await state(), reducedMotion).toEqual(light);
  }
  await page.keyboard.press('Escape');
  await expect(page.getByRole('tooltip')).toBeHidden();
  await expect(page.locator('#modal')).toBeVisible();
  expect(errors).toEqual([]);
});

test('full and independent ESM entries agree on a seeded sequence of layer and mount operations', async ({ page, browserName }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const markup = `<button id="open" style="margin:40px" type="button">Open</button>
    <dialog id="modal" class="pl-modal" data-pl-modal><div class="pl-modal-dialog"><div class="pl-modal-body">
      <button id="primary" type="button" autofocus>Primary action</button>
      <button id="tip" type="button" data-pl-tooltip="Hint">Hint</button>
    </div></div></dialog>`;
  const esm = `<script type="module">
    import { api } from '/dist/esm/core.js';
    import '/dist/esm/modal.js';
    import '/dist/esm/tooltip.js';
    window.Plossy = api;
  </script>`;
  const trace = async (script) => {
    const errors = await bare(page, markup, script ? { script } : {});
    await page.waitForFunction(() => window.Plossy?.getInstance(document.querySelector('#modal'), 'modal'));
    const states = await page.evaluate(async () => {
      const { Plossy } = window;
      const root = document.documentElement;
      const dialog = document.querySelector('#modal');
      const opener = document.querySelector('#open');
      const anchor = document.querySelector('#tip');
      const modal = Plossy.modal(dialog);
      let tooltip = Plossy.tooltip(anchor);
      let seed = 8723;
      let expectedDialog = false;
      let expectedHint = false;
      const results = [];
      const operations = ['scan', 'open modal', 'show hint', 'escape', 'configure hint', 'remount hint', 'theme'];
      for (let step = 0; step < 70; step++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const operation = operations[seed % operations.length];
        switch (operation) {
          case 'scan':
            Plossy.scan(document);
            break;
          case 'open modal':
            await modal.show(opener);
            expectedDialog = true;
            break;
          case 'show hint':
            if (expectedDialog) {
              tooltip.show();
              expectedHint = true;
            }
            break;
          case 'escape':
            if (expectedHint || expectedDialog) {
              anchor.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
              if (expectedHint) expectedHint = false;
              else expectedDialog = false;
            }
            break;
          case 'configure hint':
            tooltip.configure({ title: 'Updated hint' });
            expectedHint = false;
            break;
          case 'remount hint':
            tooltip.destroy();
            tooltip = Plossy.tooltip(anchor);
            expectedHint = false;
            break;
          case 'theme':
            root.dataset.plTheme = root.dataset.plTheme === 'dark' ? 'light' : 'dark';
            break;
        }
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const open = dialog.matches(':modal');
        const hint = document.getElementById('pl-tooltip');
        const hintOpen = Boolean(hint?.matches(':popover-open'));
        const registry = document[Symbol.for('plossy.dismiss')];
        results.push({
          operation, expectedDialog, expectedHint, open, hintOpen,
          description: anchor.getAttribute('aria-describedby'),
          registered: registry?.entries.length || 0,
          locked: root.classList.contains('pl-scroll-lock'),
          focus: document.activeElement?.id,
          sameInstance: Plossy.getInstance(anchor, 'tooltip') === tooltip,
          color: open ? getComputedStyle(dialog.querySelector('.pl-modal-dialog')).backgroundColor : null,
        });
      }
      return results;
    });
    expect(errors).toEqual([]);
    return states;
  };
  const full = await trace();
  const modules = await trace(esm);
  for (const [profile, states] of [['IIFE', full], ['ESM', modules]]) {
    const prefix = [];
    for (const [step, state] of states.entries()) {
      prefix.push(state.operation);
      const context = `seed 8723, ${browserName}/${profile}, step ${step + 1}\n${prefix.join(' → ')}`;
      expect(state, context).toMatchObject({
        open: state.expectedDialog,
        hintOpen: state.expectedHint,
        description: state.expectedHint ? 'pl-tooltip' : null,
        registered: Number(state.expectedDialog) + Number(state.expectedHint),
        locked: state.expectedDialog,
        sameInstance: true,
      });
      if (state.operation === 'escape' && !state.expectedDialog && states[step - 1]?.expectedDialog) {
        expect(state.focus, context).toBe('open');
      }
      if (profile === 'ESM') expect(state, context).toEqual(full[step]);
    }
  }
});
