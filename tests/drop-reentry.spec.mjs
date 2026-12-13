import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

for (const profile of ['IIFE', 'ESM']) {
  for (const motion of ['reduce', 'no-preference']) {
    for (const mode of ['control', 'hide', 'destroy', 'both', 'escape', 'veto', 'configure', 'destroy-before', 'peer', 'peer-remount']) {
      test(`Drop reentry ${profile} ${motion} ${mode}`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: motion });
        const script = `<script type="module">
          import { modal } from '/dist/esm/modal.js';
          import { drop } from '/dist/esm/drop.js';
          window.Plossy = { modal, drop };
        </script>`;
        const errors = await bare(page, `<button id="opener">Open</button>
          <dialog class="pl-modal" id="dialog"><div class="pl-modal-dialog"><div class="pl-modal-body">
            <button id="toggle">Menu</button><div class="pl-drop" id="menu">
              <ul class="pl-dropdown-nav"><li><a href="#" id="item">Item</a></li></ul>
            </div>
          </div></div></dialog>`, profile === 'ESM' ? { script } : {});
        const opened = await page.evaluate(async mode => {
          const dialog = document.querySelector('#dialog');
          const menu = document.querySelector('#menu');
          const toggle = document.querySelector('#toggle');
          document.querySelector('#opener').focus();
          await Plossy.modal(dialog).show();
          toggle.focus();
          const drop = window.menuApi = Plossy.drop(menu);
          const events = [];
          for (const type of ['beforeshow', 'show', 'shown', 'beforehide', 'hide', 'hidden']) {
            menu.addEventListener('pl:' + type, () => events.push(type));
          }
          const modalEvents = [];
          for (const type of ['beforehide', 'hide', 'hidden']) {
            dialog.addEventListener('pl:' + type, e => {
              if (e.target === dialog) modalEvents.push(type);
            });
          }
          window.snapshot = async () => {
            await Promise.allSettled(dialog.getAnimations({ subtree: true }).map(a => a.finished));
            await new Promise(resolve => setTimeout(resolve, 0));
            const state = document[Symbol.for('plossy.dismiss')];
            return {
              entries: state.entries.map(entry => entry.el.id), listening: Boolean(state.listener),
              modal: dialog.open && dialog.matches(':modal'), locked: document.documentElement.classList.contains('pl-scroll-lock'),
              locks: document[Symbol.for('plossy.scrollLock')]?.count ?? 0,
              menu: menu.classList.contains('pl-open'), expanded: toggle.getAttribute('aria-expanded'),
              focus: document.activeElement.id, events: [...events], modalEvents: [...modalEvents],
            };
          };
          if (mode.startsWith('peer')) {
            toggle.insertAdjacentHTML('beforebegin', '<button>Other</button><div class="pl-drop" id="peer">Other</div>');
            const peer = document.querySelector('#peer');
            Plossy.drop(peer).show();
            peer.addEventListener('pl:hide', () => {
              if (mode === 'peer-remount') drop.configure({ pos: 'top-start' });
              drop.show();
            }, { once: true });
          } else if (mode !== 'control') menu.addEventListener('pl:beforeshow', event => {
            if (mode === 'configure') drop.configure({ pos: 'top-start' });
            else if (mode === 'destroy-before') drop.destroy();
            else {
              drop.show();
              if (mode === 'veto') event.preventDefault();
            }
          }, { once: true });
          drop.show();
          return window.snapshot();
        }, mode);
        if (mode === 'escape') {
          await page.focus('#item');
          await page.keyboard.press('Escape');
        } else if (mode === 'veto' || mode === 'configure') {
          await page.evaluate(() => window.menuApi.show());
        }
        const reopened = ['veto', 'configure'].includes(mode) ? await page.evaluate(() => window.snapshot()) : null;
        const closed = await page.evaluate(async mode => {
          if (!['escape', 'destroy', 'destroy-before'].includes(mode)) await window.menuApi.hide();
          if (['both', 'destroy'].includes(mode)) window.menuApi.destroy();
          return window.snapshot();
        }, mode);
        await page.keyboard.press('Escape');
        const final = await page.evaluate(() => window.snapshot());
        const states = { opened, reopened, closed, final };
        await test.info().attach('states', { body: JSON.stringify(states), contentType: 'application/json' });

        const destroyed = ['both', 'destroy', 'destroy-before'].includes(mode);
        const interrupted = ['veto', 'configure', 'destroy-before'].includes(mode);
        const show = [...(mode === 'peer-remount' ? ['beforeshow'] : []), 'beforeshow', 'show', 'shown'];
        const before = ['beforeshow'];
        const successful = reopened ? [...before, ...show] : show;
        const events = mode === 'destroy-before' ? before : mode === 'destroy' ? show
          : [...successful, 'beforehide', 'hide', 'hidden'];
        const active = {
          entries: ['dialog'], listening: true, modal: true, locked: true, locks: 1,
          menu: false, expanded: 'false', focus: 'toggle', modalEvents: [],
        };
        const visible = { ...active, entries: ['dialog', 'menu'], menu: true, expanded: 'true' };
        expect(states).toEqual({
          opened: interrupted ? { ...active, expanded: mode === 'destroy-before' ? null : 'false', events: before }
            : { ...visible, events: show },
          reopened: reopened ? { ...visible, events: successful } : null,
          closed: { ...active, expanded: destroyed ? null : 'false', events },
          final: {
            entries: [], listening: false, modal: false, locked: false, locks: 0,
            menu: false, expanded: destroyed ? null : 'false', focus: 'opener',
            events, modalEvents: ['beforehide', 'hide', 'hidden'],
          },
        });
        expect(errors).toEqual([]);
      });
    }
  }
}
