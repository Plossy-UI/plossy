import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

for (const profile of ['IIFE', 'ESM']) {
  for (const kind of ['otp', 'datepicker']) {
    const otp = kind === 'otp';
    const control = otp ? '<div id="field"><input type="hidden" name="code"></div>'
      : '<input id="field" disabled name="display">';
    const script = `<script type="module">import { ${kind} } from '/dist/esm/${kind}.js';
      window.Plossy = { ${kind} };</script>`;
    for (const mode of ['ordinary', 'cancel', 'sync', 'microtask', 'same', 'clear', 'cancel-write', 'reset-again', 'during']) {
      test(`reset then write ${profile} ${kind} ${mode}`, async ({ page }) => {
        const errors = await bare(page, `<form>${control}</form>`, profile === 'ESM' ? { script } : {});
        const initial = otp ? '' : '2027-01-02';
        const prior = otp ? '1234' : '2027-03-07';
        const next = otp ? '5678' : '2027-05-01';
        const result = await page.evaluate(async ({ otp, mode, prior, next }) => {
          const form = document.forms[0];
          const field = form.querySelector('#field');
          const api = otp ? Plossy.otp(field, { length: 4 })
            : Plossy.datepicker(field, { value: '2027-01-02', format: 'dd.MM.yyyy', name: 'iso' });
          if (!otp) field.disabled = false;
          const source = form.querySelector('input[type=hidden]');
          const signal = api.signal;
          const read = () => ({
            active: api.signal === signal && !signal.aborted,
            owner: source.form === form && (otp || field.form === form),
            api: api.value, source: source.value,
            view: otp ? [...field.querySelectorAll('.pl-otp-box')].map(box => box.value).join('') : field.value,
            entries: [...new FormData(form)],
            ...(!otp && { data: field.getAttribute('data-value') }),
          });
          const write = value => otp ? api.setValue(value) : api.setDate(value, mode === 'microtask');
          const settle = () => new Promise(resolve => setTimeout(resolve, 0));
          write(prior);
          const before = read();
          form.addEventListener('reset', event => {
            if (mode.startsWith('cancel')) event.preventDefault();
            if (mode === 'during') write(next);
          }, { once: true });
          form.reset();
          if (mode === 'microtask') await Promise.resolve();
          const editing = !['ordinary', 'cancel', 'during'].includes(mode);
          if (mode === 'clear') api.clear();
          else if (editing) write(mode === 'same' ? prior : next);
          const written = editing ? read() : null;
          if (mode === 'reset-again') form.reset();
          await settle();
          const settled = read();
          form.reset();
          await settle();
          return { before, written, settled, following: read() };
        }, { otp, mode, prior, next });
        await test.info().attach('states', { body: JSON.stringify(result), contentType: 'application/json' });
        const snapshot = value => {
          const view = otp ? value : value.split('-').reverse().join('.');
          return {
            active: true, owner: true, api: value, source: value, view,
            entries: otp ? [['code', value]] : [['display', view], ['iso', value]],
            ...(!otp && { data: value || null }),
          };
        };
        const written = ['ordinary', 'cancel', 'during'].includes(mode) ? null
          : snapshot(mode === 'same' ? prior : mode === 'clear' ? '' : next);
        expect(result).toEqual({
          before: snapshot(prior), written,
          settled: mode === 'cancel' ? snapshot(prior) : mode === 'reset-again' ? snapshot(initial) : written ?? snapshot(initial),
          following: snapshot(initial),
        });
        expect(errors).toEqual([]);
      });
    }
  }
}
