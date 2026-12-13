import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

for (const profile of ['adapter', 'with-core']) {
  for (const fade of [false, true]) {
    const modes = ['control', 'focus-hide', 'focus-escape', 'immediate-hide', 'veto'];
    if (fade) modes.push('pending');
    for (const mode of modes) {
      test(`Bootstrap Modal restore ${profile} ${fade ? 'fade' : 'plain'} ${mode}`, async ({ page }) => {
        const script = `${profile === 'adapter' ? '' : '<script src="/dist/plossy.min.js"></script>'}
          <link rel="stylesheet" href="/dist/plossy.bootstrap.min.css">
          <script src="/dist/plossy.bootstrap.min.js"></script>`;
        const errors = await bare(page, `<button id="first">Open</button><button id="second">Other</button>
          <div class="modal${fade ? ' fade' : ''}" id="modal" aria-hidden="true" tabindex="-1">
            <div class="modal-dialog"><div class="modal-content"><div class="modal-body">
              <button id="inside" autofocus>Inside</button>
            </div></div></div>
          </div>`, { script });
        const initial = await page.evaluate(async () => {
          const el = document.querySelector('#modal');
          const first = document.querySelector('#first');
          const api = window.api = new bootstrap.Modal(el);
          const events = [];
          for (const type of ['show', 'shown', 'hide', 'hidden']) {
            el.addEventListener(type + '.bs.modal', event => events.push([type, event.relatedTarget?.id ?? null]));
          }
          window.snapshot = () => ({
            shown: api.shown, show: el.classList.contains('show'), display: el.style.display,
            visible: el.getClientRects().length > 0 && getComputedStyle(el).visibility === 'visible',
            focus: document.activeElement.id, role: el.getAttribute('role'),
            modal: el.getAttribute('aria-modal'), hidden: el.getAttribute('aria-hidden'),
            root: document.documentElement.classList.contains('pl-scroll-lock'),
            body: document.body.classList.contains('modal-open'),
            locks: document[Symbol.for('plossy.scrollLock')]?.count ?? 0,
            entries: document[Symbol.for('plossy.dismiss')].entries.map(entry => entry.el.id),
            backdrops: document.querySelectorAll('.modal-backdrop').length,
            events: [...events],
          });
          // A reversed fade may have no running animation, but the adapter
          // still schedules completion using the panel and backdrop durations.
          window.settle = async () => {
            const surfaces = [el.querySelector('.modal-dialog'), ...document.querySelectorAll('.modal-backdrop')];
            const longest = times => Math.max(...times.split(',').map(time => parseFloat(time)));
            const duration = Math.max(...surfaces.map(node => {
              const style = getComputedStyle(node);
              return longest(style.transitionDuration) + longest(style.transitionDelay);
            }));
            const pending = document.getAnimations().filter(a => Number.isFinite(a.effect.getComputedTiming().endTime));
            await Promise.allSettled([
              ...pending.map(a => a.finished),
              new Promise(resolve => setTimeout(resolve, duration * 1000 + 80)),
            ]);
          };
          first.focus();
          api.show(first);
          await window.settle();
          return window.snapshot();
        });
        const middle = await page.evaluate(async mode => {
          const first = document.querySelector('#first');
          const second = document.querySelector('#second');
          if (mode === 'veto') document.querySelector('#modal').addEventListener('show.bs.modal',
            event => event.preventDefault(), { once: true });
          if (mode !== 'control' && mode !== 'pending') first.addEventListener('focus', () => {
            window.api.show(mode === 'focus-hide' ? first : second);
            if (mode === 'immediate-hide') window.api.hide();
          }, { once: true });
          window.api.hide();
          if (mode === 'pending') window.api.show(second);
          await window.settle();
          return window.snapshot();
        }, mode);
        if (mode === 'focus-hide') await page.evaluate(() => window.api.hide());
        if (mode === 'focus-escape' || mode === 'pending') await page.keyboard.press('Escape');
        const final = await page.evaluate(async () => {
          await window.settle();
          return window.snapshot();
        });
        await test.info().attach('states', { body: JSON.stringify({ initial, middle, final }), contentType: 'application/json' });

        const opened = {
          shown: true, show: true, display: 'block', visible: true, focus: 'inside',
          role: 'dialog', modal: 'true', hidden: null, root: true, body: true,
          locks: 1, entries: ['modal'], backdrops: 1,
        };
        const closed = {
          shown: false, show: false, display: 'none', visible: false,
          role: null, modal: null, hidden: 'true', root: false, body: false,
          locks: 0, entries: [], backdrops: 0,
        };
        const start = [['show', 'first'], ['shown', 'first']];
        const target = mode === 'focus-hide' ? 'first' : 'second';
        const events = [...start, ['hide', null]];
        if (mode !== 'control') events.push(['show', target]);
        const accepted = !['control', 'veto'].includes(mode);
        if (accepted && !(fade && mode === 'immediate-hide')) events.push(['shown', target]);
        const end = { ...closed, focus: accepted ? target : 'first',
          events: [...events, ...(accepted ? [['hide', null]] : []), ['hidden', null]] };
        expect({ initial, middle, final }).toEqual({
          initial: { ...opened, events: start },
          middle: accepted && mode !== 'immediate-hide' ? { ...opened, events } : end,
          final: end,
        });
        expect(errors).toEqual([]);
      });
    }
  }
}
