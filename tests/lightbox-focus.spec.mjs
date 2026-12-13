import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

const image = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a+soAAAAASUVORK5CYII=';

for (const profile of ['IIFE', 'ESM']) {
  for (const motion of ['reduce', 'no-preference']) {
    for (const mode of ['ordinary', 'blur', 'app', 'unavailable', 'gallery', 'gallery-app', 'reopen']) {
      test(`Lightbox focus ${profile} ${motion} ${mode}`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: motion });
        const script = `<script type="module">
          import { lightbox, lightboxPanel } from '/dist/esm/lightbox.js';
          window.Plossy = { lightbox, lightboxPanel };
        </script>`;
        const gallery = mode.startsWith('gallery');
        const errors = await bare(page, `<button id="app">Application</button>
          ${gallery ? `<div id="gallery"><a id="open" href="${image}" data-type="image">First</a>
            <a id="second" href="${image}" data-type="image">Second</a></div>` : '<button id="open">Open</button>'}`,
        profile === 'ESM' ? { script } : {});
        const result = await page.evaluate(async ({ mode, gallery, image }) => {
          const opener = document.getElementById('open');
          const app = document.getElementById('app');
          const active = () => document.activeElement.id || document.activeElement.tagName;
          opener.focus();
          let panel;
          if (gallery) {
            panel = await Plossy.lightbox('#gallery').show();
            panel.next();
          } else {
            panel = Plossy.lightboxPanel({ items: [{ source: image }] });
            await new Promise(resolve => panel.el.addEventListener('pl:shown', resolve, { once: true }));
          }
          const old = panel.el;
          const before = old.contains(document.activeElement);
          const events = [];
          for (const type of ['hide', 'hidden']) {
            (gallery ? document.getElementById('gallery') : old).addEventListener('pl:' + type, e => {
              events.push([type, e.detail.index, active()]);
            });
          }
          const returns = [];
          let reopened;
          opener.addEventListener('focus', () => {
            if (mode === 'blur') opener.blur();
            if (['app', 'gallery-app', 'unavailable', 'reopen'].includes(mode)) app.focus();
            if (mode === 'unavailable') app.setAttribute('aria-hidden', 'true');
            returns.push(active());
            if (mode === 'reopen') reopened = panel.show();
          }, { once: true });
          const state = () => ({
            focus: panel.el?.contains(document.activeElement) ? 'new-panel' : active(),
            panels: document.querySelectorAll('dialog.pl-lightbox:modal').length,
            locks: document[Symbol.for('plossy.scrollLock')]?.count ?? 0,
            entries: document[Symbol.for('plossy.dismiss')].entries.length,
          });
          await panel.hide();
          const closed = state();
          await reopened;
          await new Promise(resolve => setTimeout(resolve, 0));
          const settled = state();
          if (reopened) await panel.hide();
          return { before, returns, events, removed: !old.isConnected, closed, settled, final: state() };
        }, { mode, gallery, image });
        await test.info().attach('states', { body: JSON.stringify(result), contentType: 'application/json' });
        const newer = mode === 'reopen';
        const chosen = ['app', 'gallery-app', 'reopen'].includes(mode);
        const focus = chosen ? 'app' : gallery ? 'second' : 'open';
        const final = { focus, panels: 0, locks: 0, entries: 0 };
        const closed = newer ? { focus: 'new-panel', panels: 1, locks: 1, entries: 1 } : final;
        const index = gallery ? 1 : 0;
        expect(result).toEqual({
          before: true, returns: [mode === 'blur' ? 'BODY' : chosen || mode === 'unavailable' ? 'app' : 'open'],
          events: [['hide', index, expect.any(String)], ['hidden', index, newer ? expect.any(String) : focus]],
          removed: true, closed, settled: closed, final,
        });
        expect(errors).toEqual([]);
      });
    }
  }
}
