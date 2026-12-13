import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

const expectTooltipTransfer = (reducedMotion) => async ({ page }) => {
  await page.emulateMedia({ reducedMotion });
  const errors = await bare(page, `<button id="outside">Outside</button>
    <dialog id="first" class="pl-modal" data-pl-modal><div class="pl-modal-dialog" data-pl-theme="light">
      <button id="source-focus" autofocus>First action</button>
      <button id="trigger" data-pl-tooltip="Hint" data-pl-tooltip-options="pos: bottom-start" aria-describedby="hint">Trigger</button>
      <span id="hint">Author hint</span>
    </div></dialog>
    <dialog id="second" class="pl-modal" data-pl-modal="stack: true"><div id="destination" class="pl-modal-dialog"
      data-pl-style="toy" data-pl-theme="dark" data-pl-accent="plum" dir="rtl" style="--audit-local: 17px">
      <button id="destination-focus" autofocus>Second action</button>
    </div></dialog>`);
  await page.evaluate(async () => {
    window.anchor = document.getElementById('trigger');
    window.tooltip = Plossy.tooltip(anchor);
    window.options = tooltip.options;
    window.events = [];
    for (const type of ['show', 'hide']) anchor.addEventListener('pl:' + type, () => events.push(type));
    await Plossy.modal('#first').show(document.getElementById('outside'));
    tooltip.show();
    window.bubble = document.getElementById('pl-tooltip');
  });
  await expect(page.locator('#first #pl-tooltip:popover-open')).toBeVisible();
  await page.evaluate(async () => {
    const opening = Plossy.modal('#second').show();
    anchor.remove();
    await Promise.resolve();
    document.getElementById('destination').prepend(anchor);
    await opening;
  });
  const sample = () => page.evaluate(() => {
    const style = getComputedStyle(bubble);
    const anchorStyle = getComputedStyle(anchor);
    const a = anchor.getBoundingClientRect();
    const b = bubble.getBoundingClientRect();
    return {
      owner: tooltip === Plossy.getInstance(anchor, 'tooltip') && tooltip.options === options,
      open: tooltip.visible && bubble.matches(':popover-open') && bubble === document.getElementById(bubble.id),
      host: bubble.closest('dialog')?.id,
      focus: document.activeElement?.id,
      position: Math.abs(a.right - b.right) < 2 && Math.abs(a.bottom + 10 - b.top) < 2,
      tokens: [style.direction, style.colorScheme, style.getPropertyValue('--audit-local').trim(),
        style.getPropertyValue('--pl-primary') === anchorStyle.getPropertyValue('--pl-primary')],
      wrappers: [...document.querySelectorAll('div[style]')].filter((el) => el.style.display === 'contents').length,
      description: anchor.getAttribute('aria-describedby'),
      events,
    };
  });
  const expected = { owner: true, open: true, host: 'second', focus: 'destination-focus', position: true,
    tokens: ['rtl', 'dark', '17px', true], wrappers: 1, description: 'hint pl-tooltip', events: ['show'] };
  await expect.poll(sample).toEqual(expected);
  await page.evaluate(() => Plossy.modal('#first').hide());
  await expect.poll(sample).toEqual(expected);
  await page.keyboard.press('Escape');
  await expect(page.locator('body > #pl-tooltip')).toHaveAttribute('hidden', '');
  await expect(page.locator('#second:modal')).toBeVisible();
  await expect(page.locator('#destination-focus')).toBeFocused();
  await expect(page.locator('#trigger')).toHaveAttribute('aria-describedby', 'hint');
  expect(await page.evaluate(() => [tooltip.layerContext, tooltip.stopPlace, tooltip.stopTracking, events])).toEqual([null, null, null, ['show', 'hide']]);
  expect(errors).toEqual([]);
};

for (const reducedMotion of ['no-preference', 'reduce']) {
  test(`an open Tooltip follows its anchor between active dialogs without reopening or taking focus (${reducedMotion})`,
    expectTooltipTransfer(reducedMotion));
}

test('Tooltip releases a portal when moved to an inactive dialog or detached persistently', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await bare(page, `<dialog id="first"><button id="trigger" data-pl-persist data-pl-tooltip="Hint">Trigger</button></dialog>
    <dialog id="active"><button autofocus>In front</button></dialog><dialog id="closed"></dialog>`);
  const checkClosed = () => expect.poll(() => page.evaluate(() => [
    Plossy.getInstance(anchor, 'tooltip') === tooltip, tooltip.visible, tooltip.layerContext,
    tooltip.stopPlace, tooltip.stopTracking, Boolean(document.querySelector('body > #pl-tooltip[hidden]')),
    (document[Symbol.for('plossy.dismiss')]?.entries ?? []).some(({ el }) => el === anchor),
  ])).toEqual([true, false, null, null, null, true, false]);
  await page.evaluate(() => {
    window.anchor = document.getElementById('trigger');
    window.tooltip = Plossy.tooltip(anchor);
    document.getElementById('first').showModal();
    tooltip.show();
    const active = document.getElementById('active');
    active.showModal();
    active.prepend(anchor);
  });
  await expect(page.locator('#active #pl-tooltip:popover-open')).toBeVisible();
  await page.evaluate(() => document.getElementById('first').prepend(anchor));
  await checkClosed();
  await page.evaluate(() => {
    const active = document.getElementById('active');
    active.prepend(anchor);
    tooltip.show();
  });
  await expect(page.locator('#active #pl-tooltip:popover-open')).toBeVisible();
  await page.evaluate(() => document.getElementById('closed').append(anchor));
  await checkClosed();
  await page.evaluate(() => {
    document.getElementById('active').prepend(anchor);
    tooltip.show();
  });
  await expect(page.locator('#active #pl-tooltip:popover-open')).toBeVisible();
  await page.evaluate(() => anchor.remove());
  await checkClosed();
  await page.evaluate(() => {
    document.getElementById('active').prepend(anchor);
    tooltip.show();
  });
  await expect(page.locator('#active #pl-tooltip:popover-open')).toBeVisible();
});

test('moving an open Popover anchor between live hosts keeps its instance and top-layer position', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await bare(page, `<style>
    #second { --audit-dialog-token: 13px; }
    #third { --audit-page-token: 29px; }
    </style>
    <main id="first" style="padding:80px">
    <button id="trigger" data-pl-popover="Info" data-pl-popover-options="pos: bottom-start; focus: false">Trigger</button>
    </main>
    <dialog id="dialog" style="min-width:500px; padding:60px">
      <section id="second" data-pl-style="toy" data-pl-theme="dark" data-pl-accent="plum"
        dir="rtl" style="--pl-radius-lg: 31px"><button id="other" autofocus>Other action</button></section>
    </dialog>
    <main id="third" data-pl-style="flat" data-pl-theme="light" style="padding:180px; --pl-radius-lg: 17px"></main>`);
  await page.evaluate(() => {
    window.anchor = document.getElementById('trigger');
    window.instance = Plossy.popover(anchor);
    window.settings = instance.options;
    window.events = [];
    for (const type of ['show', 'hide']) anchor.addEventListener('pl:' + type, () => events.push(type));
    instance.show();
    window.popup = instance.pop;
  });
  const sample = () => page.evaluate(() => {
    const current = getComputedStyle(popup);
    const anchorStyle = getComputedStyle(anchor);
    const a = anchor.getBoundingClientRect();
    const p = popup.getBoundingClientRect();
    return {
      instance: instance === Plossy.getInstance(anchor, 'popover') && instance.pop === popup && instance.options === settings,
      open: instance.isOpen && popup.matches(':popover-open'),
      modal: popup.closest('dialog:modal')?.id || null,
      style: [current.direction, current.borderTopLeftRadius,
        current.getPropertyValue('--pl-primary') === anchorStyle.getPropertyValue('--pl-primary')],
      contextTokens: ['--audit-dialog-token', '--audit-page-token']
        .map((name) => current.getPropertyValue(name).trim()),
      aligned: Math.abs(current.direction === 'rtl' ? a.right - p.right : a.left - p.left) < 2,
      wrappers: [...document.querySelectorAll('div[style]')].filter((el) => el.style.display === 'contents').length,
      events: window.events,
    };
  });
  await expect(page.locator('.pl-popover:popover-open')).toBeVisible();
  await page.evaluate(async () => {
    document.getElementById('dialog').showModal();
    anchor.remove();
    await Promise.resolve();
    document.getElementById('second').prepend(anchor);
  });
  await expect.poll(sample).toEqual({ instance: true, open: true, modal: 'dialog', style: ['rtl', '31px', true],
    contextTokens: ['13px', ''], aligned: true, wrappers: 1, events: ['show'] });
  await expect(page.locator('#other')).toBeFocused();
  await page.evaluate(() => {
    document.getElementById('third').append(anchor);
    document.getElementById('dialog').close();
  });
  await expect.poll(sample).toEqual({ instance: true, open: true, modal: null, style: ['ltr', '17px', true],
    contextTokens: ['', '29px'], aligned: true, wrappers: 1, events: ['show'] });
  await page.evaluate(() => {
    document.getElementById('dialog').showModal();
    document.getElementById('second').prepend(anchor);
  });
  await expect.poll(sample).toEqual({ instance: true, open: true, modal: 'dialog', style: ['rtl', '31px', true],
    contextTokens: ['13px', ''], aligned: true, wrappers: 1, events: ['show'] });
  await page.keyboard.press('Escape');
  await expect(page.locator('.pl-popover:popover-open')).toHaveCount(0);
  await expect(page.locator('dialog:modal')).toHaveCount(1);
  await expect(page.locator('#trigger')).toBeFocused();
});

test('a permanently detached persistent Popover closes and can reopen on the same instance', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await bare(page, `<main id="root" style="padding:80px">
    <button id="trigger" data-pl-persist data-pl-popover data-pl-popover-options="target: #details; focus: false">Trigger</button>
    <section id="home"><div id="details" data-pl-popover-content hidden>Borrowed details</div></section>
    </main>`);
  const expectState = (open) => expect.poll(() => page.evaluate(() => [
    instance === Plossy.getInstance(anchor, 'popover'),
    instance.isOpen,
    instance.pop.matches(':popover-open'),
    Boolean(instance.stopPlace),
    anchor.getAttribute('aria-expanded'),
    [...document.querySelectorAll('div[style]')].filter((el) => el.style.display === 'contents').length,
    document.getElementById('home').contains(document.getElementById('details')),
  ])).toEqual([true, open, open, open, String(open), open ? 1 : 0, !open]);
  await page.evaluate(() => {
    window.anchor = document.getElementById('trigger');
    window.instance = Plossy.popover(anchor);
    anchor.addEventListener('pl:beforehide', (event) => event.preventDefault());
    instance.show();
    instance.hide();
  });
  await expectState(true);
  await page.evaluate(() => anchor.remove());
  await expectState(false);
  await page.evaluate(() => {
    document.getElementById('root').prepend(anchor);
    instance.show();
  });
  await expectState(true);
});

test('moving a Popover anchor into a closed or inactive dialog releases the portal', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await bare(page, `<dialog id="first"><button id="trigger" data-pl-popover="Info" data-pl-popover-options="focus: false">Trigger</button></dialog>
    <dialog id="second"><button autofocus id="second-focus">Second action</button></dialog>
    <dialog id="third"><button autofocus id="third-focus">Third action</button></dialog>`);
  const checkClosed = () => expect.poll(() => page.evaluate(() => [
    !instance.isOpen, instance === Plossy.getInstance(anchor, 'popover'), instance.layerContext === null,
    document.querySelectorAll('.pl-popover:popover-open').length,
  ])).toEqual([true, true, true, 0]);
  await page.evaluate(() => {
    window.anchor = document.getElementById('trigger');
    window.instance = Plossy.popover(anchor);
    document.getElementById('first').showModal();
    instance.show();
    document.getElementById('second').append(anchor);
  });
  await checkClosed();
  await page.evaluate(() => {
    document.getElementById('second').showModal();
    instance.show();
  });
  await expect(page.locator('#second .pl-popover:popover-open')).toBeVisible();
  await page.evaluate(() => {
    document.getElementById('third').showModal();
    document.getElementById('first').append(anchor);
  });
  await checkClosed();
  await expect(page.locator('#third-focus')).toBeFocused();
});
