import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

for (const profile of ['IIFE', 'ESM']) {
  for (const mode of ['sync', 'same', 'microtask', 'during', 'cancel', 'clear', 'rejected', 'options-only']) {
    test(`reset then Datepicker.update ${profile} ${mode}`, async ({ page }) => {
      const script = `<script type="module">import { datepicker } from '/dist/esm/datepicker.js';
        window.Plossy = { datepicker };</script>`;
      const errors = await bare(page, '<form><input id="date" name="display" value="02.01.2027"></form>',
        profile === 'ESM' ? { script } : {});
      const initial = '2027-01-02';
      const next = '2027-05-01';
      const prior = mode === 'same' ? next : '2027-03-07';
      const result = await page.evaluate(async ({ mode, initial, prior, next }) => {
        const form = document.forms[0];
        const field = form.querySelector('#date');
        const picker = Plossy.datepicker(field, { value: initial, format: 'dd.MM.yyyy', name: 'iso' });
        const signal = picker.signal;
        const iso = form.querySelector('[name=iso]');
        const read = () => ({
          sameMount: Plossy.datepicker(field) === picker && picker.signal === signal && !signal.aborted,
          sameFields: field.form === form && iso.form === form && form.querySelector('[name=iso]') === iso,
          api: picker.value, view: field.value, iso: iso.value, data: field.getAttribute('data-value'),
          entries: [...new FormData(form)],
        });
        const settle = () => new Promise(resolve => setTimeout(resolve, 0));
        picker.setDate(prior);
        const before = read();
        let immediate;
        const update = () => {
          if (mode === 'rejected') picker.update({ value: next, min: '2027-06-02', max: '2027-06-01' });
          else if (mode === 'options-only') picker.update({ weekStart: 2 });
          else picker.update({ value: mode === 'clear' ? '' : next });
          immediate = read();
        };
        form.addEventListener('reset', event => {
          if (mode === 'during') update();
          if (mode === 'cancel') event.preventDefault();
        }, { once: true });
        form.reset();
        if (mode === 'microtask') await Promise.resolve();
        if (mode !== 'during') update();
        await settle();
        const settled = read();
        form.reset();
        await settle();
        return { before, immediate, settled, following: read() };
      }, { mode, initial, prior, next });
      await test.info().attach('states', { body: JSON.stringify(result), contentType: 'application/json' });
      const snapshot = (value, display = value) => {
        const view = display.split('-').reverse().join('.');
        return {
          sameMount: true, sameFields: true, api: value, view, iso: value, data: value || null,
          entries: [['display', view], ['iso', value]],
        };
      };
      // A rejected patch leaves the visible input at its native reset value until synchronization.
      const immediate = mode === 'rejected' ? snapshot(prior, initial)
        : snapshot(mode === 'options-only' ? prior : mode === 'clear' ? '' : next);
      expect(result).toEqual({
        before: snapshot(prior), immediate,
        settled: ['during', 'rejected', 'options-only'].includes(mode) ? snapshot(initial) : immediate,
        following: snapshot(initial),
      });
      expect(errors).toEqual([]);
    });
  }
}
