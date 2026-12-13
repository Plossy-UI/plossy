import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

test('Tooltip opens once when beforeshow calls show again and releases Escape on destroy', async ({ page }) => {
  const errors = await bare(page, '<button id="trigger" data-pl-tooltip="Hint">Trigger</button>');
  const result = await page.evaluate(() => {
    const tooltip = Plossy.tooltip('#trigger');
    let shows = 0;
    tooltip.el.addEventListener('pl:beforeshow', () => tooltip.show(), { once: true });
    tooltip.el.addEventListener('pl:show', () => shows++);
    tooltip.show();
    const count = () => document[Symbol.for('plossy.dismiss')].entries.filter(({ el }) => el === tooltip.el).length;
    const opened = [tooltip.visible, count()];
    tooltip.destroy();
    const bubble = document.getElementById('pl-tooltip');
    return { shows, opened, afterDestroy: [count(), bubble.hidden, bubble.parentElement === document.body],
      description: tooltip.el.getAttribute('aria-describedby'), registered: Boolean(Plossy.getInstance(tooltip.el, 'tooltip')) };
  });
  expect(result).toEqual({ shows: 1, opened: [true, 1], afterDestroy: [0, true, true], description: null, registered: false });
  expect(errors).toEqual([]);
});

test('Tooltip leaves cancelled opens and newer openings from callbacks in a consistent state', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = await bare(page, '<button id="first" data-pl-tooltip="First">First</button><button id="second" data-pl-tooltip="Second">Second</button>');
  const result = await page.evaluate(() => {
    const first = Plossy.tooltip('#first');
    const second = Plossy.tooltip('#second');
    const events = [];
    for (const tooltip of [first, second]) {
      for (const type of ['show', 'hide']) tooltip.el.addEventListener('pl:' + type, () => events.push(tooltip.el.id + ':' + type));
    }
    const state = () => ({
      visible: [first.visible, second.visible],
      text: document.querySelector('#pl-tooltip.pl-open')?.textContent ?? null,
      registrations: (document[Symbol.for('plossy.dismiss')]?.entries ?? []).map(({ el }) => el.id),
      descriptions: [first, second].map(({ el }) => el.getAttribute('aria-describedby')),
      events: [...events],
    });
    first.el.addEventListener('pl:beforeshow', (event) => {
      first.show();
      event.preventDefault();
    }, { once: true });
    first.show();
    const cancelled = state();
    first.el.addEventListener('pl:beforeshow', () => first.hide(), { once: true });
    first.show();
    const hidden = state();
    first.el.addEventListener('pl:beforeshow', () => second.show(), { once: true });
    first.show();
    const superseded = state();
    second.el.addEventListener('pl:hide', () => second.show(), { once: true });
    first.show();
    const reopened = state();
    second.destroy();
    first.destroy();
    return { cancelled, hidden, superseded, reopened, cleaned: state() };
  });
  const closed = { visible: [false, false], text: null, registrations: [], descriptions: [null, null], events: [] };
  const open = { visible: [false, true], text: 'Second', registrations: ['second'], descriptions: [null, 'pl-tooltip'] };
  expect(result).toEqual({
    cancelled: closed,
    hidden: closed,
    superseded: { ...open, events: ['second:show'] },
    reopened: { ...open, events: ['second:show', 'second:hide', 'second:show'] },
    cleaned: { ...closed, events: ['second:show', 'second:hide', 'second:show', 'second:hide'] },
  });
  expect(errors).toEqual([]);
});

test('Popover opens once when beforeshow calls show again and releases Escape on destroy', async ({ page }) => {
  const errors = await bare(page, `<button id="trigger" data-pl-popover data-pl-popover-options="target: #details; focus: false">Trigger</button>
    <section id="home"><div id="details" data-pl-popover-content hidden>Borrowed details</div></section>`);
  const result = await page.evaluate(() => {
    const popover = Plossy.popover('#trigger');
    const { el } = popover;
    const details = document.getElementById('details');
    const registrations = () => (document[Symbol.for('plossy.dismiss')]?.entries ?? [])
      .filter(({ anchor }) => anchor === el).length;
    let shows = 0;
    el.addEventListener('pl:show', () => shows++);
    el.addEventListener('pl:beforeshow', (event) => {
      popover.show();
      event.preventDefault();
    }, { once: true });
    popover.show();
    const cancelled = [popover.isOpen, details.parentElement.id, details.hidden, registrations(), shows];
    el.addEventListener('pl:beforeshow', () => popover.hide(), { once: true });
    popover.show();
    const interrupted = [popover.isOpen, details.parentElement.id, details.hidden, registrations(), shows];
    el.addEventListener('pl:beforeshow', () => popover.show(), { once: true });
    popover.show();
    const opened = [popover.isOpen, popover.pop.contains(details), el.getAttribute('aria-expanded'), registrations(), shows];
    popover.destroy();
    const destroyed = [Boolean(Plossy.getInstance(el, 'popover')), popover.pop.isConnected,
      details.parentElement.id, details.hidden, registrations(), shows];
    return { cancelled, interrupted, opened, destroyed };
  });
  expect(result).toEqual({
    cancelled: [false, 'home', true, 0, 0],
    interrupted: [false, 'home', true, 0, 0],
    opened: [true, true, 'true', 1, 1],
    destroyed: [false, false, 'home', true, 0, 1],
  });
  expect(errors).toEqual([]);
});

test('Tooltip keeps adjacent controls clickable even under its bubble', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await bare(page, `<button id="a" style="position:fixed;left:100px;top:150px;width:100px;height:40px"
    data-pl-tooltip="Account settings tooltip" data-pl-tooltip-options="pos: right; offset: 8; delay: 0">A</button>
    <button id="b" style="position:fixed;left:210px;top:150px;width:85px;height:40px">B</button>`);
  const other = page.locator('#b');
  await other.evaluate((node) => node.onclick = () => node.dataset.clicked = 'yes');
  await page.locator('#a').hover();
  const bubble = page.getByRole('tooltip');
  await expect(bubble).toBeVisible();
  const box = await bubble.boundingBox();
  const x = box.x + 20;
  const y = box.y + box.height / 2;
  expect(await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.id, { x, y })).toBe('b');
  await page.mouse.click(x, y);
  await expect(other).toHaveAttribute('data-clicked', 'yes');
  await expect(bubble).toBeHidden();
});

test('Tooltip keeps hover, focus and API ownership independent on the same bubble', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await bare(page, `<main style="padding: 40px">
    <button id="trigger" data-pl-tooltip="Hint" data-pl-tooltip-options="pos: bottom; delay: 0">Trigger</button>
    <button id="other">Other</button>
  </main>`);
  const trigger = page.locator('#trigger');
  const tooltip = page.getByRole('tooltip');
  await trigger.hover();
  await expect(tooltip).toBeVisible();
  await page.mouse.move(10, 10);
  await expect(tooltip).toBeHidden();

  await page.keyboard.press('Tab');
  await expect(trigger).toBeFocused();
  await expect(tooltip).toBeVisible();
  await trigger.hover();
  await page.keyboard.press('Tab');
  await expect(page.locator('#other')).toBeFocused();
  await expect(tooltip).toBeVisible();
  await page.mouse.move(10, 10);
  await expect(tooltip).toBeHidden();

  await page.evaluate(() => {
    const node = document.querySelector('#trigger');
    window.shows = 0;
    node.addEventListener('pl:show', () => window.shows++);
    Plossy.tooltip(node).show();
    window.bubble = document.getElementById('pl-tooltip');
  });
  await expect(tooltip).toBeVisible();
  await page.locator('html').evaluate((node) =>
    node.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' })));
  await expect(tooltip).toBeVisible();
  await page.keyboard.press('Shift+Tab');
  await expect(trigger).toBeFocused();
  await trigger.hover();
  await page.mouse.move(10, 10);
  await expect(tooltip).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.locator('#other')).toBeFocused();
  await expect(tooltip).toBeVisible();
  expect(await page.evaluate(() => [window.shows, window.bubble === document.getElementById('pl-tooltip')])).toEqual([1, true]);
  await page.keyboard.press('Escape');
  await expect(tooltip).toBeHidden();
  await expect(page.locator('#other')).toBeFocused();

  await page.keyboard.press('Shift+Tab');
  await expect(tooltip).toBeVisible();
  await page.evaluate(() => Plossy.tooltip('#trigger').show());
  await page.keyboard.press('Tab');
  await expect(tooltip).toBeVisible();
  expect(await page.evaluate(() => window.shows)).toBe(2);
  await page.keyboard.press('Escape');
  await expect(tooltip).toBeHidden();
});

test('wide Tooltip triggers allow diagonal pointer travel from their edges in every placement', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await bare(page, `<button id="trigger" style="position:fixed;left:300px;top:220px;width:200px;height:160px"
    data-pl-tooltip="Info" data-pl-tooltip-options="delay: 0; offset: 30">Trigger</button>`);
  const anchor = page.locator('#trigger');
  const bubble = page.getByRole('tooltip');
  const a = await anchor.boundingBox();
  for (const side of ['top', 'bottom', 'left', 'right']) {
    for (const align of ['', '-start', '-end']) {
      await page.mouse.move(10, 10);
      await expect(bubble).toBeHidden();
      const placement = side + align;
      await page.evaluate((pos) => Plossy.tooltip('#trigger').configure({ pos }), placement);
      const vertical = side === 'top' || side === 'bottom';
      const far = align === '-start';
      const start = vertical
        ? { x: a.x + (far ? a.width - 6 : 6), y: a.y + (side === 'top' ? 3 : a.height - 3) }
        : { x: a.x + (side === 'left' ? 3 : a.width - 3), y: a.y + (far ? a.height - 6 : 6) };
      await page.mouse.move(start.x, start.y);
      await expect(bubble).toHaveAttribute('data-pl-placement', placement);
      const b = await bubble.boundingBox();
      const end = vertical
        ? { x: b.x + b.width / 2, y: b.y + (side === 'top' ? b.height - 5 : 5) }
        : { x: b.x + (side === 'left' ? b.width - 5 : 5), y: b.y + b.height / 2 };
      await page.mouse.move(end.x, end.y, { steps: 12 });
      await expect(bubble, placement).toBeVisible();
    }
  }
});

test('Tooltip closes when its anchor scrolls out, becomes hidden or disabled, or its dialog closes', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 640 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await bare(page, `<main style="height:2000px;padding-top:100px">
    <button id="anchor" data-pl-tooltip="Hint">Anchor</button>
    <div id="clip" style="overflow:auto;height:80px">
      <button id="nested" data-pl-tooltip="Nested">Nested</button><div style="height:200px"></div>
    </div>
    <dialog id="modal" class="pl-modal" data-pl-modal><div class="pl-modal-dialog">
      <button id="inside" data-pl-tooltip="Dialog hint">Inside</button>
    </div></dialog></main>`);
  const bubble = page.getByRole('tooltip');
  const show = async (id) => {
    await page.evaluate((id) => Plossy.tooltip('#' + id).show(), id);
    await expect(bubble).toBeVisible();
  };
  await show('anchor');
  await page.evaluate(() => scrollTo(0, 40));
  await expect(bubble).toBeVisible();
  await page.evaluate(() => scrollTo(0, 800));
  await expect(bubble).toBeHidden();
  await expect(page.locator('#anchor')).not.toHaveAttribute('aria-describedby');
  await page.evaluate(() => scrollTo(0, 0));
  await show('nested');
  await page.locator('#clip').evaluate((node) => node.scrollTop = 100);
  await expect(bubble).toBeHidden();
  await show('anchor');
  await page.locator('#anchor').evaluate((node) => node.style.display = 'none');
  await expect(bubble).toBeHidden();
  await page.locator('#anchor').evaluate((node) => node.style.display = '');
  await show('anchor');
  await page.locator('#anchor').evaluate((node) => node.disabled = true);
  await expect(bubble).toBeHidden();
  await page.evaluate(() => Plossy.modal('#modal').show());
  await show('inside');
  await page.evaluate(() => Plossy.modal('#modal').hide());
  await expect(bubble).toBeHidden();
  await expect(page.locator('#inside')).not.toHaveAttribute('aria-describedby');
  await page.evaluate(async () => {
    await Plossy.modal('#modal').show();
    const anchor = document.querySelector('#inside');
    let instance = Plossy.tooltip(anchor);
    instance.show();
    instance.destroy();
    instance = Plossy.tooltip(anchor);
    instance.show();
  });
  await expect(bubble).toBeVisible();
  await page.locator('#inside').evaluate((node) => node.remove());
  await expect(bubble).toBeHidden();
});

test('nullable declarative options keep their control value and toggle fallbacks', async ({ page }) => {
  await bare(page, `<button id="media" data-pl-toggle="target: #panel; media: null">Media</button>
    <div id="panel" hidden>Panel</div>
    <button id="target" data-pl-toggle="target: null">Target</button><div id="next" hidden>Next</div>
    <div id="accordion" data-pl-accordion="media: null"></div><div id="sticky" data-pl-sticky="media: null"></div>
    <button id="popover" data-pl-popover data-pl-popover-options="target: null">Popover</button>
    <div id="switcher" data-pl-switcher="connect: null"></div>
    <input id="combobox" data-pl-combobox="source: null">`);
  expect(await page.evaluate(() => [
    Plossy.toggle('#media').options.media, Plossy.toggle('#media').enabled,
    Plossy.toggle('#target').options.target, Plossy.accordion('#accordion').options.media,
    Plossy.sticky('#sticky').options.media, Plossy.popover('#popover').options.target,
    Plossy.switcher('#switcher').options.connect, Plossy.combobox('#combobox').options.source,
  ])).toEqual([null, true, null, null, null, null, null, null]);
  await page.locator('#media').click();
  await expect(page.locator('#panel')).toBeVisible();
  await page.locator('#target').click();
  await expect(page.locator('#next')).toBeVisible();
});

test('an existing FormValidate message follows a configured, destroyed and remounted Combobox', async ({ page }) => {
  await bare(page, `<form id="form" data-pl-form-validate="shake: false"><p id="help">Choose a city</p>
    <select id="city" required data-pl-combobox aria-describedby="help">
      <option value="">Choose</option><option value="warsaw">Warsaw</option>
    </select></form>`);
  const state = await page.evaluate(() => {
    const form = Plossy.formValidate('#form');
    const combo = Plossy.combobox('#city');
    const select = combo.el;
    form.validate();
    const initial = combo.input;
    const message = document.querySelector('[data-pl-form-message]');
    const id = message.id;
    combo.configure({ clearable: true });
    form.validate();
    const configured = combo.input.getAttribute('aria-describedby')?.split(' ') || [];
    combo.destroy();
    form.validate();
    const destroyed = select.getAttribute('aria-describedby').split(' ');
    const next = Plossy.combobox(select);
    form.validate();
    const remounted = next.input.getAttribute('aria-describedby')?.split(' ') || [];
    const sameMessage = document.querySelector('[data-pl-form-message]') === message;
    select.value = 'warsaw';
    form.validate();
    return {
      id, configured, destroyed, remounted, sameMessage, oldDetached: !initial.isConnected,
      count: document.querySelectorAll('[data-pl-form-message]').length,
      preserved: select.getAttribute('aria-describedby'),
      errorCleared: !next.input.getAttribute('aria-describedby')?.split(' ').includes(id),
    };
  });
  expect(state).toMatchObject({
    configured: expect.arrayContaining([state.id]),
    destroyed: ['help', state.id],
    remounted: expect.arrayContaining([state.id]),
    sameMessage: true, oldDetached: true, count: 0, preserved: 'help', errorCleared: true,
  });
});

test('a Sortable visual clone in a dialog has no form, radio, ID or focus side effects', async ({ page }) => {
  await bare(page, `<form id="form"><dialog id="dialog">
    <div data-pl-sortable="handle: .handle; animation: 0">
      <div id="item"><span class="handle">Move</span><input id="named" name="x" value="abc">
        <input id="radio" name="r" type="radio" value="yes" checked>
        <input id="external" form="form" name="ext" value="external"></div>
      <div><span class="handle">Other</span></div>
    </div></dialog></form>`);
  const result = await page.evaluate(async () => {
    const dialog = document.querySelector('#dialog');
    dialog.showModal();
    const form = document.querySelector('#form');
    const value = () => [...new FormData(form)];
    const first = value();
    const original = document.querySelector('#radio');
    const grip = document.querySelector('.handle');
    const pointer = (target, type, x) => target.dispatchEvent(
      new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'mouse', clientX: x, clientY: 20 }),
    );
    pointer(grip, 'pointerdown', 5);
    pointer(window, 'pointermove', 28);
    const clone = dialog.querySelector('.pl-sortable-drag');
    const input = clone.querySelector('input');
    input.focus();
    const during = {
      form: value(), original: original.checked, copied: clone.querySelector('[type=radio]').checked,
      ids: clone.querySelectorAll('[id]').length, inert: clone.inert, focused: clone.contains(document.activeElement),
      owned: Array.from(clone.querySelectorAll('input'), (node) => node.form !== null),
    };
    pointer(window, 'pointercancel', 28);
    await Promise.allSettled(clone.getAnimations().map((animation) => animation.finished));
    return { first, during, after: value(), cleaned: !clone.isConnected };
  });
  const form = [['x', 'abc'], ['r', 'yes'], ['ext', 'external']];
  expect(result).toEqual({
    first: form, after: form, cleaned: true,
    during: { form, original: true, copied: true, ids: 0, inert: true, focused: false, owned: [false, false, false] },
  });
});

test('Rating resets its submitted value, checked radio and rendered state', async ({ page }) => {
  await bare(page, `<form id="form"><div id="rating" data-pl-rating="name: stars; value: 4"></div></form>`);
  const initial = await page.evaluate(() => {
    const form = document.querySelector('#form');
    const instance = Plossy.rating('#rating');
    instance.value = 2;
    form.reset();
    return { checked: form.querySelector('input:checked')?.value, value: instance.value, form: new FormData(form).get('stars') };
  });
  expect(initial).toEqual({ checked: '4', value: 4, form: '4' });
  await expect(page.locator('#rating .pl-rating-star.pl-active')).toHaveCount(4);
  await page.evaluate(async () => {
    const form = document.querySelector('#form');
    const instance = Plossy.rating('#rating');
    instance.value = 2;
    form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
    form.reset();
  });
  await expect(page.locator('#rating .pl-rating-star.pl-active')).toHaveCount(2);
  await expect(page.locator('#rating input:checked')).toHaveValue('2');
});

test('OTP error clearing reports a changed value once and keeps its invalid state', async ({ page }) => {
  await bare(page, `<form id="form"><div id="otp" data-pl-otp="name: code; length: 4"></div></form>`);
  const result = await page.evaluate(() => {
    const form = document.querySelector('#form');
    const instance = Plossy.otp('#otp');
    instance.setValue('0123');
    const events = [];
    for (const type of ['input', 'change', 'pl:change', 'pl:complete']) {
      form.addEventListener(type, (event) => events.push([type, event.detail?.value ?? event.target.value]));
    }
    instance.error({ clear: true });
    instance.error({ clear: true });
    return { events, value: instance.value, form: new FormData(form).get('code') };
  });
  expect(result).toEqual({ events: [['input', ''], ['change', ''], ['pl:change', '']], value: '', form: '' });
  await expect(page.locator('#otp')).toHaveClass(/pl-otp-danger/);
  await expect(page.locator('#otp .pl-otp-box[aria-invalid=true]')).toHaveCount(4);
});
