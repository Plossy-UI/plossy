// Escape: one press closes one thing — the open element the press belongs to (src/js/dismiss.js).
import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

const ADAPTER = '<link rel="stylesheet" href="/dist/plossy.bootstrap.min.css"><script src="/dist/plossy.bootstrap.min.js"></script>';
const DROPDOWN = `<div class="dropdown"><button id="dd" class="btn dropdown-toggle" data-bs-toggle="dropdown">Menu</button>
  <ul class="dropdown-menu"><li><a class="dropdown-item" href="#">Item</a></li></ul></div>`;
const PAGE = (inside = '', attributes = '') => `<button id="open">Open</button>
  <button id="outside" data-pl-tooltip="Outside">Outside</button>
  <dialog class="pl-modal" id="m" ${attributes}><div class="pl-modal-dialog"><div class="pl-modal-body">
    <button id="first">First</button>
    <ul id="list" data-pl-sortable><li>One</li><li>Two</li><li>Three</li></ul>
    <button id="pop">Popover</button>
    <button id="tip" data-pl-tooltip="Hint">Tooltip</button>
    <button id="menu">Menu</button>
    <div class="pl-drop" id="drop" data-pl-drop><ul class="pl-dropdown-nav"><li><a href="#" id="item">Item</a></li></ul></div>
    ${inside}
  </div></div></dialog>
  <dialog class="pl-modal" id="top" data-pl-modal="stack: true"><div class="pl-modal-dialog"><div class="pl-modal-body"><button id="top-in">Top</button><button>More</button></div></div></dialog>
  <dialog id="plain"><button id="plain-in">Plain</button><button>More</button></dialog>`;

const registry = (page) =>
  page.evaluate(() => {
    const state = document[Symbol.for('plossy.dismiss')];
    return { entries: state?.entries.length ?? 0, listening: Boolean(state?.listener) };
  });
const EMPTY = { entries: 0, listening: false };
const active = (page) => page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName);
const isOpen = (page, id, name) => page.evaluate(([i, n]) => Boolean(window.Plossy.getInstance(document.getElementById(i), n).isOpen), [id, name]);
const tipVisible = (page, id) => page.evaluate((i) => window.Plossy.tooltip(`#${i}`).visible, id);
const wait = (page, ms) => page.evaluate((time) => new Promise((resolve) => setTimeout(resolve, time)), ms);

async function openModal(page) {
  await page.focus('#open');
  await page.evaluate(() => window.Plossy.modal('#m').show());
  await expect(page.locator('#m')).toBeVisible();
  await page.focus('#first');
}

test('modal → popover → tooltip: three presses close the tooltip, the popover, then the modal', async ({ page }) => {
  const errors = await bare(page, PAGE());
  await openModal(page);
  await page.focus('#pop');
  await page.evaluate(() => {
    window.Plossy.popover('#pop', { content: 'Hello' }).show();
    // A sibling of the popover that has focus.
    window.Plossy.tooltip('#tip').show();
  });
  expect(await registry(page)).toEqual({ entries: 3, listening: true });

  await page.keyboard.press('Escape');
  expect(await tipVisible(page, 'tip')).toBe(false);
  expect(await active(page)).toBe('pop');
  expect(await isOpen(page, 'pop', 'popover')).toBe(true);
  expect(await isOpen(page, 'm', 'modal')).toBe(true);

  await page.keyboard.press('Escape');
  expect(await isOpen(page, 'pop', 'popover')).toBe(false);
  expect(await active(page)).toBe('pop');
  await wait(page, 400);
  expect(await isOpen(page, 'm', 'modal')).toBe(true);

  await page.keyboard.press('Escape');
  await expect(page.locator('#m')).toBeHidden();
  expect(await active(page)).toBe('open');
  expect(await registry(page)).toEqual(EMPTY);
  expect(errors).toEqual([]);
});

test('a tooltip outside the active modal does not take the press', async ({ page }) => {
  const errors = await bare(page, PAGE());
  await page.evaluate(() => window.Plossy.tooltip('#outside').show());
  await openModal(page);
  expect(await tipVisible(page, 'outside')).toBe(true);
  await page.keyboard.press('Escape');
  await expect(page.locator('#m')).toBeHidden();
  expect(await tipVisible(page, 'outside')).toBe(true);
  await page.keyboard.press('Escape');
  expect(await tipVisible(page, 'outside')).toBe(false);
  expect(await registry(page)).toEqual(EMPTY);
  expect(errors).toEqual([]);
});

test('a drop and a popover open side by side close one per press, newest first', async ({ page }) => {
  const errors = await bare(page, `<button id="menu">Menu</button><div class="pl-drop" id="drop" data-pl-drop><p>Card</p></div><button id="pop">Popover</button>`);
  await page.evaluate(() => {
    window.Plossy.drop('#drop').show();
    window.Plossy.popover('#pop', { content: 'Hello' }).show();
  });
  await page.keyboard.press('Escape');
  expect(await isOpen(page, 'pop', 'popover')).toBe(false);
  expect(await isOpen(page, 'drop', 'drop')).toBe(true);
  await page.keyboard.press('Escape');
  expect(await isOpen(page, 'drop', 'drop')).toBe(false);
  await expect.poll(() => registry(page)).toEqual(EMPTY);
  expect(errors).toEqual([]);
});

test('sortable: Esc cancels the drag, puts the item back and closes nothing around it', async ({ page }) => {
  const errors = await bare(page, PAGE());
  await openModal(page);
  await page.evaluate(() => window.Plossy.drop('#drop').show());
  const order = () => page.evaluate(() => [...document.querySelectorAll('#list > li')].filter((li) => li.getClientRects().length).map((li) => li.textContent.trim()).join());
  const dragging = () => page.evaluate(() => Boolean(window.Plossy.getInstance(document.getElementById('list'), 'sortable').session?.started));
  const from = await page.locator('#list > li').nth(0).boundingBox();
  const to = await page.locator('#list > li').nth(2).boundingBox();
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  // The open drop must not cover the list.
  expect(await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.textContent, [from.x + from.width / 2, from.y + from.height / 2])).toBe('One');
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2 + 2, { steps: 12 });
  expect(await dragging()).toBe(true);
  const focus = await active(page);
  await page.evaluate(() => {
    window.Plossy.tooltip('#tip').show();
    window.dragStops = 0;
    document.getElementById('list').addEventListener('pl:stop', () => window.dragStops++);
  });
  expect(await tipVisible(page, 'tip')).toBe(true);
  expect(await registry(page)).toEqual({ entries: 4, listening: true });

  await page.keyboard.press('Escape');
  expect(await dragging()).toBe(false);
  expect(await tipVisible(page, 'tip')).toBe(true);
  expect(await active(page)).toBe(focus);
  expect(await page.evaluate(() => window.dragStops)).toBe(1);
  await expect.poll(order).toBe('One,Two,Three');
  await page.mouse.up();
  expect(await isOpen(page, 'drop', 'drop')).toBe(true);
  expect(await isOpen(page, 'm', 'modal')).toBe(true);
  expect(await registry(page)).toEqual({ entries: 3, listening: true });
  await page.keyboard.press('Escape');
  expect(await tipVisible(page, 'tip')).toBe(false);
  await page.evaluate(() => {
    window.Plossy.drop('#drop').hide();
    window.Plossy.modal('#m').hide();
  });
  expect(await registry(page)).toEqual(EMPTY);
  expect(errors).toEqual([]);
});

test('a held key is one press', async ({ page }) => {
  const errors = await bare(page, PAGE());
  await openModal(page);
  await page.evaluate(() => {
    window.repeats = 0;
    window.natives = [];
    addEventListener('keydown', (event) => event.key === 'Escape' && event.repeat && window.repeats++, true);
    for (const type of ['cancel', 'close']) document.getElementById('m').addEventListener(type, () => window.natives.push(type));
    window.Plossy.drop('#drop').show();
  });
  await page.keyboard.down('Escape');
  await page.keyboard.down('Escape');
  await page.keyboard.down('Escape');
  await page.keyboard.up('Escape');
  expect(await page.evaluate(() => window.repeats)).toBe(2);
  expect(await isOpen(page, 'drop', 'drop')).toBe(false);
  await wait(page, 400);
  expect(await isOpen(page, 'm', 'modal')).toBe(true);
  expect(await page.evaluate(() => window.natives)).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(page.locator('#m')).toBeHidden();
  expect(errors).toEqual([]);
});

test('a press the page already handled closes nothing', async ({ page }) => {
  const errors = await bare(page, PAGE());
  await openModal(page);
  await page.evaluate(() => {
    window.Plossy.drop('#drop').show();
    document.addEventListener('keydown', (event) => event.key === 'Escape' && event.preventDefault());
  });
  await page.keyboard.press('Escape');
  await wait(page, 400);
  expect(await isOpen(page, 'drop', 'drop')).toBe(true);
  expect(await isOpen(page, 'm', 'modal')).toBe(true);
  expect(errors).toEqual([]);
});

test('a cancelled close keeps the press: the parent stays open', async ({ page }) => {
  const errors = await bare(page, PAGE());
  await openModal(page);
  await page.evaluate(() => {
    window.Plossy.drop('#drop').show();
    document.getElementById('drop').addEventListener('pl:beforehide', (event) => event.preventDefault());
  });
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await wait(page, 400);
  expect(await isOpen(page, 'drop', 'drop')).toBe(true);
  expect(await isOpen(page, 'm', 'modal')).toBe(true);
  expect(errors).toEqual([]);
});

for (const [name, options] of [
  ['escClose: false', { escClose: false }],
  ['static', { escClose: false, static: true }],
]) {
  test(`a modal with ${name} refuses the press and the modal under it stays open`, async ({ page }) => {
    const errors = await bare(page, PAGE());
    await openModal(page);
    await page.evaluate((config) => {
      Object.assign(window.Plossy.modal('#top').options, config);
      window.Plossy.modal('#top').show();
    }, options);
    await expect(page.locator('#top')).toBeVisible();
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await wait(page, 400);
    expect(await isOpen(page, 'top', 'modal')).toBe(true);
    expect(await isOpen(page, 'm', 'modal')).toBe(true);
    expect(await page.evaluate(() => document.getElementById('top').open && document.getElementById('m').open)).toBe(true);
    expect(errors).toEqual([]);
  });
}

test('stacked modals close from the top, and focus returns step by step', async ({ page }) => {
  const errors = await bare(page, PAGE());
  await openModal(page);
  await page.evaluate(() => window.Plossy.modal('#top').show());
  await expect(page.locator('#top')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#top')).toBeHidden();
  expect(await isOpen(page, 'm', 'modal')).toBe(true);
  expect(await active(page)).toBe('first');
  await page.keyboard.press('Escape');
  await expect(page.locator('#m')).toBeHidden();
  expect(await active(page)).toBe('open');
  expect(await registry(page)).toEqual(EMPTY);
  expect(errors).toEqual([]);
});

test("the browser's own cancel of a dialog still closes the modal, and only it", async ({ page }) => {
  const errors = await bare(page, PAGE());
  await openModal(page);
  await page.evaluate(() => window.Plossy.modal('#top').show());
  await expect(page.locator('#top')).toBeVisible();
  const prevented = await page.evaluate(() => !document.getElementById('top').dispatchEvent(new Event('cancel', { cancelable: true })));
  expect(prevented).toBe(true);
  await expect(page.locator('#top')).toBeHidden();
  expect(await isOpen(page, 'm', 'modal')).toBe(true);
  expect(errors).toEqual([]);
});

test("the page's own native dialog above a modal is closed by the browser; the modal waits for the next press", async ({ page }) => {
  const errors = await bare(page, PAGE());
  await openModal(page);
  await page.evaluate(() => document.getElementById('plain').showModal());
  expect(await active(page)).toBe('plain-in');
  await page.keyboard.press('Escape');
  expect(await page.evaluate(() => document.getElementById('plain').open)).toBe(false);
  await wait(page, 400);
  expect(await isOpen(page, 'm', 'modal')).toBe(true);
  await page.keyboard.press('Escape');
  await expect(page.locator('#m')).toBeHidden();
  expect(errors).toEqual([]);
});

test('lightbox over a modal: Esc closes the lightbox, then the modal', async ({ page }) => {
  const pixel = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  const errors = await bare(page, PAGE(`<div id="gallery" data-pl-lightbox><a href="${pixel}" data-type="image" id="shot">Photo</a></div>`));
  await openModal(page);
  await page.click('#shot');
  await expect(page.locator('.pl-lightbox')).toBeVisible();
  expect(await registry(page)).toEqual({ entries: 2, listening: true });
  await page.keyboard.press('Escape');
  await expect(page.locator('.pl-lightbox')).toHaveCount(0);
  expect(await isOpen(page, 'm', 'modal')).toBe(true);
  expect(await active(page)).toBe('shot');
  await page.keyboard.press('Escape');
  await expect(page.locator('#m')).toBeHidden();
  expect(await registry(page)).toEqual(EMPTY);
  expect(errors).toEqual([]);
});

test.describe('nothing stays registered', () => {
  const everything = (page) =>
    page.evaluate(() => {
      window.Plossy.drop('#drop').show();
      window.Plossy.popover('#pop', { content: 'Hello' }).show();
      window.Plossy.tooltip('#tip').show();
    });

  test('after hide()', async ({ page }) => {
    const errors = await bare(page, PAGE());
    await openModal(page);
    await everything(page);
    expect(await registry(page)).toEqual({ entries: 4, listening: true });
    await page.evaluate(() => {
      window.Plossy.tooltip('#tip').hide();
      window.Plossy.popover('#pop').hide();
      window.Plossy.drop('#drop').hide();
      window.Plossy.modal('#m').hide();
    });
    expect(await registry(page)).toEqual(EMPTY);
    expect(errors).toEqual([]);
  });

  test('after destroy()', async ({ page }) => {
    const errors = await bare(page, PAGE());
    await openModal(page);
    await everything(page);
    await page.evaluate(() => {
      for (const [id, name] of [['tip', 'tooltip'], ['pop', 'popover'], ['drop', 'drop'], ['m', 'modal']]) window.Plossy.getInstance(document.getElementById(id), name).destroy();
    });
    expect(await registry(page)).toEqual(EMPTY);
    expect(errors).toEqual([]);
  });

  test('after the elements leave the page', async ({ page }) => {
    const errors = await bare(page, PAGE());
    await openModal(page);
    await everything(page);
    await page.evaluate(() => document.getElementById('m').remove());
    await expect.poll(() => registry(page)).toEqual(EMPTY);
    expect(errors).toEqual([]);
  });
});

test.describe('with the Bootstrap adapter', () => {
  const BS_MODAL = (attributes = '') =>
    `<div class="modal fade" id="bs" tabindex="-1" ${attributes}><div class="modal-dialog"><div class="modal-content"><div class="modal-body"><button id="bs-in">Inside</button>${DROPDOWN}</div></div></div></div>`;

  test('an adapter dropdown in a Plossy modal closes first, with focus back on its toggle', async ({ page }) => {
    const errors = await bare(page, ADAPTER + PAGE(DROPDOWN));
    await openModal(page);
    await page.click('#dd');
    await expect(page.locator('.dropdown-menu')).toHaveClass(/show/);
    expect(await registry(page)).toEqual({ entries: 2, listening: true });
    await page.keyboard.press('Escape');
    await expect(page.locator('.dropdown-menu')).not.toHaveClass(/show/);
    expect(await active(page)).toBe('dd');
    await wait(page, 400);
    expect(await isOpen(page, 'm', 'modal')).toBe(true);
    await page.keyboard.press('Escape');
    await expect(page.locator('#m')).toBeHidden();
    expect(await registry(page)).toEqual(EMPTY);
    expect(errors).toEqual([]);
  });

  test('an adapter modal with keyboard: false refuses; a cancelled dropdown close keeps the press', async ({ page }) => {
    const errors = await bare(page, ADAPTER + BS_MODAL('data-bs-keyboard="false"'));
    await page.evaluate(() => {
      window.refused = 0;
      document.addEventListener('hidePrevented.bs.modal', () => window.refused++);
      new bootstrap.Modal('#bs').show();
    });
    await expect(page.locator('#bs')).toHaveClass(/show/);
    await page.click('#dd');
    await page.evaluate(() => {
      window.dropdownEvents = [];
      document.addEventListener('hide.bs.dropdown', () => window.dropdownEvents.push('hide'));
      document.addEventListener('hide.bs.dropdown', (event) => event.preventDefault(), { once: true });
      document.addEventListener('hidden.bs.dropdown', () => window.dropdownEvents.push('hidden'));
      document.querySelector('.dropdown-item').id = 'bs-item';
      document.getElementById('bs-item').focus();
    });
    await page.keyboard.press('Escape');
    await expect(page.locator('.dropdown-menu')).toHaveClass(/show/);
    expect(await active(page)).toBe('bs-item');
    expect(await registry(page)).toEqual({ entries: 2, listening: true });
    expect(await page.evaluate(() => window.dropdownEvents)).toEqual(['hide']);
    expect(await page.evaluate(() => window.refused)).toBe(0);
    await page.keyboard.press('Escape');
    await expect(page.locator('.dropdown-menu')).not.toHaveClass(/show/);
    expect(await page.evaluate(() => window.refused)).toBe(0);
    await page.keyboard.press('Escape');
    expect(await page.evaluate(() => window.refused)).toBe(1);
    await wait(page, 400);
    await expect(page.locator('#bs')).toHaveClass(/show/);
    expect(await active(page)).toBe('dd');
    expect(await page.evaluate(() => window.dropdownEvents)).toEqual(['hide', 'hide', 'hidden']);
    await page.evaluate(() => bootstrap.Modal.getInstance('#bs').dispose());
    expect(await registry(page)).toEqual(EMPTY);
    expect(errors).toEqual([]);
  });

  test('dispose() and removing the element leave nothing registered', async ({ page }) => {
    const errors = await bare(page, ADAPTER + BS_MODAL() + BS_MODAL().replaceAll('"bs', '"second').replaceAll('"dd"', '"second-dd"'));
    await page.evaluate(() => new bootstrap.Modal('#bs').show());
    await expect(page.locator('#bs')).toHaveClass(/show/);
    await page.click('#dd');
    expect(await registry(page)).toEqual({ entries: 2, listening: true });
    await page.evaluate(() => {
      bootstrap.Dropdown.getInstance('#dd').dispose();
      bootstrap.Modal.getInstance('#bs').dispose();
    });
    expect(await registry(page)).toEqual(EMPTY);
    await page.evaluate(() => new bootstrap.Modal('#second').show());
    await expect(page.locator('#second')).toHaveClass(/show/);
    await page.click('#second-dd');
    expect(await registry(page)).toEqual({ entries: 2, listening: true });
    await page.evaluate(() => document.getElementById('second').remove());
    await expect.poll(() => registry(page)).toEqual(EMPTY);
    expect(errors).toEqual([]);
  });

  test('Plossy loaded as ES modules, without window.Plossy: one list, one press — one element', async ({ page }) => {
    const MODULES = `<script type="module">
      import { modal } from '/dist/esm/modal.js';
      import { drop } from '/dist/esm/drop.js';
      window.pl = { modal, drop };
      window.ready = true;
    </script>`;
    const errors = await bare(page, ADAPTER + PAGE(DROPDOWN), { script: MODULES });
    await page.waitForFunction(() => window.ready);
    expect(await page.evaluate(() => typeof window.Plossy)).toBe('undefined');
    await page.focus('#open');
    await page.evaluate(() => window.pl.modal('#m').show());
    await expect(page.locator('#m')).toBeVisible();
    await page.click('#dd');
    await page.evaluate(() => window.pl.drop('#drop').show());
    expect(await registry(page)).toEqual({ entries: 3, listening: true });
    const open = () => page.evaluate(() => [document.getElementById('drop').classList.contains('pl-open'), document.querySelector('.dropdown-menu').classList.contains('show'), document.getElementById('m').open]);

    await page.keyboard.press('Escape');
    expect(await open()).toEqual([false, true, true]);
    await page.keyboard.press('Escape');
    expect(await open()).toEqual([false, false, true]);
    await wait(page, 400);
    expect(await open()).toEqual([false, false, true]);
    await page.keyboard.press('Escape');
    await expect(page.locator('#m')).toBeHidden();
    await expect.poll(() => registry(page)).toEqual(EMPTY);
    expect(errors).toEqual([]);
  });
});

for (const kind of ['tooltip', 'popover']) {
  test(`adapter ${kind} consumes Escape in a native modal and preserves cancellable events`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const errors = await bare(page, ADAPTER + PAGE('<button id="hint" aria-describedby="description">Hint</button><span id="description">Description</span>'));
    await openModal(page);
    await page.focus('#hint');
    await page.evaluate((kind) => {
      const trigger = document.getElementById('hint');
      const Widget = kind === 'tooltip' ? bootstrap.Tooltip : bootstrap.Popover;
      window.hint = new Widget(trigger, { title: 'Title', content: 'Content', trigger: 'manual' });
      window.hintEvents = [];
      for (const type of ['show', 'inserted', 'shown', 'hide', 'hidden']) {
        trigger.addEventListener(`${type}.bs.${kind}`, (event) => {
          window.hintEvents.push(type);
          if (type === 'hide') {
            window.hint.hide();
            if (window.hintEvents.filter((name) => name === 'hide').length === 1) event.preventDefault();
          }
        });
      }
      window.hint.show();
    }, kind);
    const widget = page.locator(`#m .${kind}`);
    await expect(widget).toHaveClass(/show/);
    expect(await registry(page)).toEqual({ entries: 2, listening: true });
    const events = () => page.evaluate(() => window.hintEvents);

    await page.keyboard.press('Escape');
    await expect(widget).toHaveClass(/show/);
    expect(await active(page)).toBe('hint');
    expect(await registry(page)).toEqual({ entries: 2, listening: true });
    expect(await events()).toEqual(['show', 'inserted', 'shown', 'hide']);

    await page.keyboard.press('Escape');
    await expect(widget).toHaveCount(0);
    await expect(page.locator('#hint')).toHaveAttribute('aria-describedby', 'description');
    expect(await active(page)).toBe('hint');
    expect(await isOpen(page, 'm', 'modal')).toBe(true);
    expect(await registry(page)).toEqual({ entries: 1, listening: true });
    expect(await events()).toEqual(['show', 'inserted', 'shown', 'hide', 'hide', 'hidden']);

    await page.keyboard.press('Escape');
    await expect(page.locator('#m')).toBeHidden();
    expect(await active(page)).toBe('open');
    expect(await registry(page)).toEqual(EMPTY);
    expect(errors).toEqual([]);
  });
}

test('adapter tip cleans up after synchronous disposal, reopening during fade, and DOM removal', async ({ page }) => {
  const errors = await bare(page, ADAPTER + '<button id="hint">Hint</button><button id="next">Next</button>');
  await page.focus('#hint');
  await page.evaluate(() => {
    const trigger = document.getElementById('hint');
    const config = { title: 'Title', trigger: 'manual' };
    window.hintEvents = [];
    for (const type of ['inserted', 'shown', 'hide', 'hidden']) {
      trigger.addEventListener(`${type}.bs.tooltip`, () => window.hintEvents.push(type));
    }
    const first = new bootstrap.Tooltip(trigger, config);
    trigger.addEventListener('inserted.bs.tooltip', () => first.dispose(), { once: true });
    first.show();
    window.hint = new bootstrap.Tooltip(trigger, config);
  });
  const widget = page.locator('.tooltip');
  await expect(widget).toHaveCount(0);
  await expect(page.locator('#hint')).not.toHaveAttribute('aria-describedby', /./);
  expect(await active(page)).toBe('hint');
  expect(await registry(page)).toEqual(EMPTY);
  const events = () => page.evaluate(() => window.hintEvents);
  expect(await events()).toEqual(['inserted']);

  await page.evaluate(() => window.hint.show());
  await expect.poll(events).toEqual(['inserted', 'inserted', 'shown']);
  await page.evaluate(() => {
    window.hint.hide();
    window.hint.show();
  });
  await expect(widget).toHaveClass(/show/);
  expect(await registry(page)).toEqual({ entries: 1, listening: true });
  await page.evaluate(() => document.querySelector('.tooltip').remove());
  await expect.poll(() => registry(page)).toEqual(EMPTY);
  await expect(page.locator('#hint')).not.toHaveAttribute('aria-describedby', /./);
  expect(await active(page)).toBe('hint');
  expect(await events()).toEqual(['inserted', 'inserted', 'shown', 'hide']);

  await page.evaluate(() => window.hint.show());
  await expect.poll(events).toEqual(['inserted', 'inserted', 'shown', 'hide', 'inserted', 'shown']);
  await page.focus('#next');
  await page.evaluate(() => document.getElementById('hint').remove());
  await expect(widget).toHaveCount(0);
  expect(await active(page)).toBe('next');
  expect(await registry(page)).toEqual(EMPTY);
  expect(await events()).toEqual(['inserted', 'inserted', 'shown', 'hide', 'inserted', 'shown']);
  expect(errors).toEqual([]);
});

test('scrollable adapter offcanvas without a backdrop shares Escape with the page', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = await bare(page, ADAPTER + PAGE() + '<div id="panel" class="offcanvas offcanvas-start"><button id="panel-in">Inside</button></div>');
  await page.focus('#open');
  await page.evaluate(() => {
    const panel = document.getElementById('panel');
    window.panelEvents = [];
    for (const type of ['show', 'shown', 'hide', 'hidden']) panel.addEventListener(`${type}.bs.offcanvas`, () => window.panelEvents.push(type));
    new bootstrap.Offcanvas(panel, { scroll: true, backdrop: false }).show();
  });
  await expect(page.locator('#panel')).toHaveClass(/show/);
  await expect(page.locator('.offcanvas-backdrop')).toHaveCount(0);
  await expect(page.locator('#panel')).not.toHaveAttribute('aria-modal', 'true');
  expect(await page.evaluate(() => document.body.style.overflow)).toBe('');
  await page.focus('#outside');
  await page.evaluate(() => window.Plossy.tooltip('#outside').show());
  expect(await tipVisible(page, 'outside')).toBe(true);
  await page.keyboard.press('Escape');
  expect(await tipVisible(page, 'outside')).toBe(false);
  await expect(page.locator('#panel')).toHaveClass(/show/);
  expect(await active(page)).toBe('outside');
  expect(await registry(page)).toEqual({ entries: 1, listening: true });
  expect(await page.evaluate(() => window.panelEvents)).toEqual(['show', 'shown']);
  await page.focus('#panel-in');
  await page.keyboard.press('Escape');
  await expect(page.locator('#panel')).not.toHaveClass(/show/);
  expect(await active(page)).toBe('open');
  expect(await registry(page)).toEqual(EMPTY);
  expect(await page.evaluate(() => window.panelEvents)).toEqual(['show', 'shown', 'hide', 'hidden']);
  expect(errors).toEqual([]);
});

test('window bubble handlers run in registration order around Escape dismissal', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = await bare(page, PAGE());
  await page.evaluate(() => {
    window.order = [];
    document.getElementById('m').addEventListener('pl:beforehide', () => window.order.push('hide'));
    window.blockFirst = (event) => {
      window.order.push('early');
      event.preventDefault();
    };
    addEventListener('keydown', window.blockFirst);
  });
  await openModal(page);
  await page.evaluate(() => addEventListener('keydown', (event) => {
    window.order.push('late');
    event.preventDefault();
  }));
  await page.keyboard.press('Escape');
  expect(await isOpen(page, 'm', 'modal')).toBe(true);
  expect(await active(page)).toBe('first');
  expect(await registry(page)).toEqual({ entries: 1, listening: true });
  expect(await page.evaluate(() => window.order)).toEqual(['early', 'late']);
  await page.evaluate(() => removeEventListener('keydown', window.blockFirst));
  await page.keyboard.press('Escape');
  await expect(page.locator('#m')).toBeHidden();
  expect(await active(page)).toBe('open');
  expect(await registry(page)).toEqual(EMPTY);
  expect(await page.evaluate(() => window.order)).toEqual(['early', 'late', 'hide', 'late']);
  expect(errors).toEqual([]);
});

test('composing Escape leaves the datepicker and the native modal open', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = await bare(page, PAGE('<input id="date" data-pl-datepicker><input id="editor">'));
  await openModal(page);
  await page.evaluate(() => {
    window.imeEvents = [];
    document.getElementById('m').addEventListener('pl:beforehide', () => window.imeEvents.push('hide'));
    document.getElementById('m').addEventListener('cancel', () => window.imeEvents.push('cancel'));
  });
  await page.click('#date');
  const escape = (id, flags) => page.evaluate(([id, flags]) =>
    document.getElementById(id).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true, ...flags })), [id, flags]);
  for (const flags of [{ isComposing: true }, { keyCode: 229 }]) {
    expect(await escape('date', flags)).toBe(true);
    expect(await isOpen(page, 'date', 'datepicker')).toBe(true);
    expect(await active(page)).toBe('date');
  }
  await page.keyboard.press('Escape');
  expect(await isOpen(page, 'date', 'datepicker')).toBe(false);
  await page.focus('#editor');
  for (const flags of [{ isComposing: true }, { keyCode: 229 }]) {
    expect(await escape('editor', flags)).toBe(true);
    expect(await isOpen(page, 'm', 'modal')).toBe(true);
    expect(await active(page)).toBe('editor');
    expect(await registry(page)).toEqual({ entries: 1, listening: true });
  }
  expect(await page.evaluate(() => window.imeEvents)).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(page.locator('#m')).toBeHidden();
  expect(await active(page)).toBe('open');
  expect(await registry(page)).toEqual(EMPTY);
  expect(await page.evaluate(() => window.imeEvents)).toEqual(['hide']);
  expect(errors).toEqual([]);
});

test('Chromium composition blocks native Escape cancellation of a Plossy dialog', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'IME composition setup uses Chromium DevTools Protocol');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = await bare(page, PAGE('<input id="editor">'));
  await openModal(page);
  await page.focus('#editor');
  await page.evaluate(() => {
    window.imeKeys = [];
    window.closes = [];
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') window.imeKeys.push([event.isTrusted, event.isComposing]);
    });
    for (const type of ['cancel', 'pl:beforehide', 'pl:hidden']) {
      document.getElementById('m').addEventListener(type, () => window.closes.push(type));
    }
  });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.imeSetComposition', { text: 'にほん', selectionStart: 3, selectionEnd: 3 });
  await expect(page.locator('#editor')).toHaveValue('にほん');
  await page.keyboard.press('Escape');
  expect(await page.evaluate(() => window.imeKeys)).toEqual([[true, true]]);
  expect(await page.evaluate(() => window.closes)).toEqual([]);
  expect(await isOpen(page, 'm', 'modal')).toBe(true);
  await expect(page.locator('#m')).toHaveAttribute('open', '');
  expect(await active(page)).toBe('editor');
  expect(await registry(page)).toEqual({ entries: 1, listening: true });

  await cdp.send('Input.imeSetComposition', { text: '', selectionStart: 0, selectionEnd: 0 });
  await expect(page.locator('#editor')).toHaveValue('');
  await page.keyboard.press('Escape');
  await expect(page.locator('#m')).toBeHidden();
  expect(await page.evaluate(() => window.imeKeys)).toEqual([[true, true], [true, false]]);
  expect(await page.evaluate(() => window.closes)).toEqual(['pl:beforehide', 'pl:hidden']);
  expect(await active(page)).toBe('open');
  expect(await registry(page)).toEqual(EMPTY);
  expect(errors).toEqual([]);
});

for (const kind of ['Tooltip', 'Popover']) {
  for (const cleanup of ['hide', 'dispose', 'remove']) {
    test(`adapter ${kind} preserves other description tokens on ${cleanup}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const errors = await bare(page, ADAPTER + '<button id="hint" aria-describedby="base old">Hint</button><button id="next">Next</button><span id="base">Base</span><span id="old">Old</span><span id="extra">Extra</span>');
      await page.focus('#hint');
      const lower = kind.toLowerCase();
      await page.evaluate(({ kind, lower }) => {
        const element = document.getElementById('hint');
        window.hint = new bootstrap[kind](element, { title: 'Title', content: 'Content', trigger: 'manual' });
        window.descriptionEvents = [];
        for (const type of ['shown', 'hide', 'hidden']) element.addEventListener(`${type}.bs.${lower}`, () => window.descriptionEvents.push(type));
        window.hint.show();
      }, { kind, lower });
      const widget = page.locator(`.${lower}`);
      await expect(widget).toHaveClass(/show/);
      const id = await widget.getAttribute('id');
      await expect(page.locator('#hint')).toHaveAttribute('aria-describedby', `base old ${id}`);
      expect(await registry(page)).toEqual({ entries: 1, listening: true });

      if (cleanup === 'remove') await page.focus('#next');
      await page.evaluate(({ id, cleanup }) => {
        const element = document.getElementById('hint');
        element.setAttribute('aria-describedby', `base\t${id} extra`);
        if (cleanup === 'remove') element.remove();
        else window.hint[cleanup]();
      }, { id, cleanup });

      await expect(widget).toHaveCount(0);
      expect(await page.evaluate(() => window.hint._element.getAttribute('aria-describedby'))).toBe('base extra');
      expect(await active(page)).toBe(cleanup === 'remove' ? 'next' : 'hint');
      expect(await registry(page)).toEqual(EMPTY);
      expect(await page.evaluate(() => window.descriptionEvents)).toEqual(cleanup === 'hide' ? ['shown', 'hide', 'hidden'] : ['shown']);
      expect(errors).toEqual([]);
    });
  }
}

test('holding Escape closes a combobox once and a separate press clears the selection', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = await bare(page, PAGE('<select id="combo"><option value="">Pick</option><option value="chosen" selected>Chosen</option></select>'));
  await openModal(page);
  await page.evaluate(() => {
    const element = document.getElementById('combo');
    window.combo = Plossy.combobox(element, { clearable: true });
    window.comboEvents = [];
    for (const type of ['close', 'change']) element.addEventListener(`pl:${type}`, () => window.comboEvents.push(type));
    window.combo.input.id = 'combo-input';
    window.combo.input.focus();
    window.combo.open();
  });
  const state = () => page.evaluate(() => [window.combo.isOpen, document.getElementById('combo').value, window.comboEvents]);
  expect(await state()).toEqual([true, 'chosen', []]);
  await page.keyboard.down('Escape');
  expect(await state()).toEqual([false, 'chosen', ['close']]);
  await page.keyboard.down('Escape');
  await page.keyboard.down('Escape');
  await page.keyboard.up('Escape');
  expect(await state()).toEqual([false, 'chosen', ['close']]);
  expect(await active(page)).toBe('combo-input');
  expect(await isOpen(page, 'm', 'modal')).toBe(true);
  expect(await registry(page)).toEqual({ entries: 1, listening: true });

  await page.keyboard.press('Escape');
  expect(await state()).toEqual([false, '', ['close', 'change']]);
  expect(await active(page)).toBe('combo-input');
  expect(await isOpen(page, 'm', 'modal')).toBe(true);
  await page.keyboard.press('Escape');
  await expect(page.locator('#m')).toBeHidden();
  expect(await active(page)).toBe('open');
  expect(await registry(page)).toEqual(EMPTY);
  expect(errors).toEqual([]);
});
