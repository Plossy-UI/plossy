import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

for (const profile of ['IIFE', 'ESM']) {
  for (const motion of ['reduce', 'no-preference']) {
    for (const mode of ['ordinary', 'nested', 'veto', 'reopen', 'focus', 'late']) {
      test(`Popover hide ${profile} ${motion} ${mode}`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: motion });
        const script = `<script type="module">
          import { popover } from '/dist/esm/popover.js';
          window.Plossy = { popover };
        </script>`;
        const errors = await bare(page, '<button id="trigger">Open</button>', profile === 'ESM' ? { script } : {});
        const first = await page.evaluate(async mode => {
          const el = document.querySelector('#trigger');
          const api = Plossy.popover(el, { content: 'Test', close: true });
          el.focus();
          const shown = new Promise(resolve => el.addEventListener('pl:shown', resolve, { once: true }));
          api.show();
          await shown;
          const pop = api.pop;
          const events = [];
          for (const type of ['beforehide', 'hide', 'hidden', 'beforeshow', 'show', 'shown']) {
            el.addEventListener('pl:' + type, () => events.push(type));
          }
          window.snapshot = async () => {
            await Promise.allSettled(pop.getAnimations().map(a => a.finished));
            await new Promise(resolve => setTimeout(resolve, 0));
            return {
              events: [...events], open: api.isOpen, expanded: el.getAttribute('aria-expanded'),
              controls: document.getElementById(el.getAttribute('aria-controls')) === pop,
              native: pop.matches(':popover-open'), trigger: el.classList.contains('pl-open'),
              panel: pop.classList.contains('pl-open'), leaving: pop.classList.contains('pl-leave'),
              focus: document.activeElement === pop ? 'panel' : document.activeElement === el ? 'trigger' : 'other',
              registrations: document[Symbol.for('plossy.dismiss')].entries.length,
            };
          };
          let nested;
          if (['nested', 'veto', 'reopen'].includes(mode)) {
            el.addEventListener('pl:beforehide', event => {
              nested = api.hide();
              if (mode === 'veto') event.preventDefault();
            }, { once: true });
          }
          if (mode === 'reopen') el.addEventListener('pl:hide', () => api.show(), { once: true });
          if (mode === 'focus') el.addEventListener('focus', () => api.show(), { once: true });
          const closing = api.hide();
          if (mode === 'late') api.show();
          await Promise.all([closing, nested]);
          return window.snapshot();
        }, mode);
        const open = !['ordinary', 'nested'].includes(mode);
        const states = { first };
        if (open) {
          await page.keyboard.press('Escape');
          states.escape = await page.evaluate(() => window.snapshot());
        }
        await test.info().attach('states', { body: JSON.stringify(states), contentType: 'application/json' });
        const close = ['beforehide', 'hide', 'hidden'];
        const show = ['beforeshow', 'show', 'shown'];
        const events = !open ? close : mode === 'veto' ? ['beforehide']
          : mode === 'focus' ? ['beforehide', ...show] : ['beforehide', 'hide', ...show];
        const expected = (open, events) => ({
          events, open, expanded: String(open), controls: true, native: open, trigger: open,
          panel: open, leaving: false, focus: open ? 'panel' : 'trigger', registrations: Number(open),
        });
        expect(states).toEqual({
          first: expected(open, events),
          ...(open ? { escape: expected(false, [...events, ...close]) } : {}),
        });
        expect(errors).toEqual([]);
      });
    }
  }
}
