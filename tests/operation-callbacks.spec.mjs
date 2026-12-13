import { expect, test } from '@playwright/test';
import { bare, fullEsmScript, fullMinEsmScript } from './helpers.mjs';

const profiles = {
  'Full readable ESM': fullEsmScript,
  'Full minified ESM': fullMinEsmScript,
  full: '<script src="/dist/plossy.min.js"></script>',
  ESM: `<script type="module">
    import { api, start } from '/dist/esm/core.js';
    import '/dist/esm/lightbox.js';
    import '/dist/esm/sortable.js';
    window.Plossy = api;
    start();
  </script>`,
};

const image = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a+soAAAAASUVORK5CYII=';
const gallery = `<div id="gallery" data-pl-lightbox>
  <a id="open" href="${image}" data-type="image">Open</a>
  <a href="${image}" data-type="image">Second</a>
  <a href="${image}" data-type="image">Third</a>
</div>`;
const board = `<style>
.board { display: flex; padding: 70px; gap: 30px }
.board > div { background: white; width: 180px; min-height: 120px; border: 1px solid black }
.board > div > div { padding: 10px; }
</style><div class="board">
  <div id="source" data-pl-sortable="group: board; animation: 3000"><div id="item">One</div><div id="another">Other</div></div>
  <div id="destination" data-pl-sortable="group: board; animation: 3000"><div>Two</div></div>
</div>`;

async function initBoard(page, script) {
  const errors = await bare(page, board, { script });
  await page.evaluate(() => {
    const source = Plossy.sortable('#source');
    const destination = Plossy.sortable('#destination');
    const item = document.getElementById('item');
    const trace = [];
    for (const owner of [source, destination]) {
      for (const type of ['start', 'removed', 'added', 'moved', 'stop']) {
        owner.el.addEventListener(`pl:${type}`, ({ detail }) => trace.push([owner.el.id, type, detail.item.id, detail.cancelled ?? null]));
      }
    }
    const pointer = (target, type, id, x, y) => target.dispatchEvent(
      new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: id, pointerType: 'mouse', clientX: x, clientY: y }),
    );
    const drag = (node, list, id) => {
      const start = node.getBoundingClientRect();
      const end = list.getBoundingClientRect();
      pointer(node, 'pointerdown', id, start.x + 20, start.y + 10);
      pointer(window, 'pointermove', id, end.x + 20, end.bottom - 12);
    };
    const up = (id) => pointer(window, 'pointerup', id, 0, 0);
    const cancel = (id) => pointer(window, 'pointercancel', id, 0, 0);
    const resources = () => [
      document.querySelectorAll('.pl-sortable-drag').length,
      document.querySelectorAll('.pl-sortable-placeholder, .pl-sortable-grabbed').length,
      document.documentElement.classList.contains('pl-sortable-dragging'),
    ];
    window.board = { source, destination, item, trace, drag, up, cancel, resources };
  });
  return errors;
}

for (const [profile, script] of Object.entries(profiles)) {
  test(`LightboxPanel releases a destroyed opening from itemshow in ${profile}`, async ({ page }) => {
    const errors = await bare(page, gallery, { script });
    expect(await page.evaluate(async () => {
      const opener = document.getElementById('open');
      const host = document.getElementById('gallery');
      const instance = Plossy.lightbox(host);
      opener.focus();
      const events = [];
      let old;
      for (const type of ['itemshow', 'show', 'shown', 'hide', 'hidden']) host.addEventListener(`pl:${type}`, () => events.push(type));
      host.addEventListener('pl:itemshow', ({ detail }) => {
        old = detail.panel.el;
        instance.destroy();
      }, { once: true });
      await instance.show();
      old.dispatchEvent(new Event('close'));
      return [events, document.querySelectorAll('.pl-lightbox').length, Plossy.getInstance(host, 'lightbox') === null,
        document.activeElement.id, document.documentElement.classList.contains('pl-scroll-lock'),
        old.getAnimations({ subtree: true }).length];
    })).toEqual([['itemshow', 'hidden'], 0, true, 'open', false, 0]);
    expect(errors).toEqual([]);
  });

  test(`LightboxPanel closes only its own dialog when hide reconfigures and reopens the gallery in ${profile}`, async ({ page }) => {
    const errors = await bare(page, gallery, { script });
    const result = await page.evaluate(async () => {
      const host = document.getElementById('gallery');
      const instance = Plossy.lightbox(host);
      const events = [];
      for (const type of ['itemshow', 'show', 'shown', 'hide', 'hidden']) {
        host.addEventListener(`pl:${type}`, ({ detail }) => events.push([type, detail.index]));
      }
      const old = await instance.show();
      const oldDialog = old.el;
      const signal = instance.signal;
      let nested;
      let reopened;
      host.addEventListener('pl:hide', () => {
        nested = instance.hide();
        instance.configure({ animation: 'fade' });
        reopened = instance.show(1);
      }, { once: true });
      const closing = instance.hide();
      await closing;
      await reopened;
      oldDialog.dispatchEvent(new Event('close'));
      const dialogs = [...document.querySelectorAll('.pl-lightbox')];
      const active = [dialogs.length, dialogs[0]?.open, dialogs[0]?.classList.contains('pl-lightbox-fade'), instance.index];
      await instance.hide();
      return [events, closing === nested, signal.aborted, active, document.querySelectorAll('.pl-lightbox').length,
        document.documentElement.classList.contains('pl-scroll-lock')];
    });
    expect(result).toEqual([
      [['itemshow', 0], ['show', 0], ['shown', 0], ['hide', 0], ['hidden', 0],
        ['itemshow', 1], ['show', 1], ['shown', 1], ['hide', 1], ['hidden', 1]],
      true, true, [1, true, true, 1], 0, false,
    ]);
    expect(errors).toEqual([]);
  });

  test(`LightboxPanel reports shown for the final item after nested navigation in ${profile}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const errors = await bare(page, gallery, { script });
    const result = await page.evaluate(async () => {
      const host = document.getElementById('gallery');
      const instance = Plossy.lightbox(host);
      const events = [];
      for (const type of ['itemshow', 'show', 'shown']) {
        host.addEventListener(`pl:${type}`, ({ detail }) => events.push([type, detail.index]));
      }
      host.addEventListener('pl:itemshow', () => instance.next(), { once: true });
      host.addEventListener('pl:show', () => instance.next(), { once: true });
      const panel = await instance.show();
      const open = [instance.index, panel.el.querySelectorAll('.pl-lightbox-stage > *').length];
      await instance.hide();
      return [events, open];
    });
    expect(result).toEqual([[['itemshow', 0], ['itemshow', 1], ['show', 1], ['itemshow', 2], ['shown', 2]], [2, 1]]);
    expect(errors).toEqual([]);
  });

  test(`Standalone LightboxPanel can reuse itself from hidden in ${profile}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const errors = await bare(page, '<button id="outside">Outside</button>', { script });
    const result = await page.evaluate(async (source) => {
      document.getElementById('outside').focus();
      const panel = Plossy.lightboxPanel({ items: [{ source }, { source }] });
      const old = panel.el;
      await new Promise((resolve) => old.addEventListener('pl:shown', resolve, { once: true }));
      let reopened;
      old.addEventListener('pl:hidden', () => { reopened = panel.show(1); }, { once: true });
      await panel.hide();
      await reopened;
      old.dispatchEvent(new Event('close'));
      const during = [panel.el !== old, panel.el.open, panel.index, document.querySelectorAll('.pl-lightbox').length,
        document.documentElement.classList.contains('pl-scroll-lock')];
      await panel.hide();
      return [during, document.querySelectorAll('.pl-lightbox').length, document.activeElement.id,
        document.documentElement.classList.contains('pl-scroll-lock')];
    }, image);
    expect(result).toEqual([[true, true, 1, 1, true], 0, 'outside', false]);
    expect(errors).toEqual([]);
  });

  for (const [actor, action, callback] of [
    ['source', 'destroy', 'removed'], ['destination', 'destroy', 'removed'],
    ['source', 'configure', 'added'], ['destination', 'configure', 'added'],
  ]) {
    test(`Sortable suppresses the rest of the drop when ${actor} runs ${action} in ${callback} in ${profile}`, async ({ page }) => {
      const errors = await initBoard(page, script);
      const result = await page.evaluate(({ actor, action, callback }) => {
        const { item, source, destination, trace, drag, up, resources } = board;
        const instance = board[actor];
        const generation = instance.signal;
        const other = actor === 'source' ? destination : source;
        const original = other.signal;
        const emitter = callback === 'removed' ? source : destination;
        emitter.el.addEventListener(`pl:${callback}`, () => instance[action]({ animation: 0 }), { once: true });
        drag(item, destination.el, 10);
        up(10);
        return [trace, item.parentElement.id, generation.aborted, other.signal === original && !original.aborted,
          Boolean(Plossy.getInstance(instance.el, 'sortable')), resources()];
      }, { actor, action, callback });
      const events = [['source', 'start', 'item', null], ['source', 'removed', 'item', null]];
      if (callback === 'added') events.push(['destination', 'added', 'item', null]);
      expect(result).toEqual([events, 'destination', true, true, action === 'configure', [0, 0, false]]);
      expect(errors).toEqual([]);
    });
  }

  test(`Sortable cancels an active cross-list preview when its destination remounts in ${profile}`, async ({ page }) => {
    const errors = await initBoard(page, script);
    const result = await page.evaluate(() => {
      const { item, source, destination, trace, drag, up, resources } = board;
      drag(item, destination.el, 10);
      const preview = item.parentElement.id;
      destination.configure({ animation: 0 });
      up(10);
      return [preview, item.parentElement.id, trace, resources(), source.session, destination.session];
    });
    expect(result).toEqual(['destination', 'source',
      [['source', 'start', 'item', null], ['source', 'stop', 'item', true]], [0, 0, false], null, null]);
    expect(errors).toEqual([]);
  });

  test(`Sortable transfers the placeholder to a newer destination drag from removed in ${profile}`, async ({ page }) => {
    const errors = await initBoard(page, script);
    const result = await page.evaluate(async () => {
      const { item, source, destination, trace, drag, up, cancel, resources } = board;
      source.el.addEventListener('pl:removed', () => drag(item, destination.el, 11), { once: true });
      drag(item, destination.el, 10);
      up(10);
      await Promise.resolve();
      const during = resources();
      cancel(11);
      destination.destroy();
      return [trace, during, resources(), item.parentElement.id];
    });
    expect(result).toEqual([[['source', 'start', 'item', null], ['source', 'removed', 'item', null], ['destination', 'start', 'item', null],
      ['destination', 'stop', 'item', true]], [1, 1, true], [0, 0, false], 'destination']);
    expect(errors).toEqual([]);
  });

  test(`Sortable keeps a source drag started from added as the current operation in ${profile}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const errors = await initBoard(page, script);
    const result = await page.evaluate(() => {
      const { item, source, destination, trace, drag, up, cancel, resources } = board;
      const another = document.getElementById('another');
      destination.el.addEventListener('pl:added', () => drag(another, source.el, 11), { once: true });
      drag(item, destination.el, 10);
      up(10);
      const during = resources();
      cancel(11);
      return [trace, during, resources(), item.parentElement.id, another.parentElement.id];
    });
    expect(result).toEqual([[['source', 'start', 'item', null], ['source', 'removed', 'item', null],
      ['destination', 'added', 'item', null], ['source', 'start', 'another', null], ['source', 'stop', 'another', true]],
    [1, 1, true], [0, 0, false], 'destination', 'source']);
    expect(errors).toEqual([]);
  });

  test(`Sortable abandons keyboard start after remount and stops only the newest keyboard operation in ${profile}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const errors = await initBoard(page, script);
    const result = await page.evaluate(() => {
      const { item, source, trace, resources } = board;
      const key = (name) => item.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key: name }));
      source.el.addEventListener('pl:start', () => source.configure({ animation: 0 }), { once: true });
      key(' ');
      const afterConfigure = resources();
      key(' ');
      key('ArrowDown');
      source.el.addEventListener('pl:moved', () => key(' '), { once: true });
      key('Enter');
      const active = item.classList.contains('pl-sortable-grabbed');
      key('Enter');
      return [trace, afterConfigure, active, resources(), [...source.el.children].map((node) => node.id)];
    });
    expect(result).toEqual([[['source', 'start', 'item', null], ['source', 'start', 'item', null],
      ['source', 'moved', 'item', null], ['source', 'start', 'item', null], ['source', 'stop', 'item', false]],
    [0, 0, false], true, [0, 0, false], ['another', 'item']]);
    expect(errors).toEqual([]);
  });
}
