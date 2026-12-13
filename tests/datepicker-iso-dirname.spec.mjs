import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

for (const profile of ['IIFE', 'ESM']) {
  const script = `<script type="module">import { datepicker } from '/dist/esm/datepicker.js';
    window.Plossy = { datepicker };</script>`;
  for (const position of ['before', 'after']) {
    for (const submit of [true, false]) {
      test(`Datepicker ISO dirname ${profile} ${position} ${submit ? 'submitter' : 'no-submitter'}`, async ({ page }) => {
        const button = '<button type="submit" name="send" value="yes">Zapisz</button>';
        const errors = await bare(page, `<form id="f" dir="ltr">
          ${position === 'before' ? button : ''}
          <input type="text" name="title" value="T" dirname="title.dir">
          <input id="date" name="display">
          ${position === 'after' ? button : ''}
        </form>`, profile === 'ESM' ? { script } : {});
        const result = await page.evaluate(async submit => {
          const form = document.querySelector('#f');
          const button = form.querySelector('button');
          const field = form.querySelector('#date');
          Plossy.datepicker(field, { name: 'iso', value: '2027-02-03' });
          const read = () => {
            const data = submit ? new FormData(form, button) : new FormData(form);
            return { get: data.get('iso'), all: data.getAll('iso'), entries: [...data.entries()] };
          };
          const change = async disabled => {
            field.disabled = disabled;
            const immediate = read();
            await new Promise(resolve => setTimeout(resolve, 0));
            return { immediate, settled: read() };
          };
          const disabled = await change(true);
          const enabled = await change(false);
          return { disabled, enabled };
        }, submit);
        await test.info().attach('states', { body: JSON.stringify(result), contentType: 'application/json' });
        const expected = enabled => {
          const entries = [['title', 'T'], ['title.dir', 'ltr']];
          if (enabled) entries.push(['display', '03.02.2027'], ['iso', '2027-02-03']);
          if (submit && position === 'before') entries.unshift(['send', 'yes']);
          if (submit && position === 'after') entries.push(['send', 'yes']);
          const state = { get: enabled ? '2027-02-03' : null, all: enabled ? ['2027-02-03'] : [], entries };
          return { immediate: state, settled: state };
        };
        expect(result).toEqual({ disabled: expected(false), enabled: expected(true) });
        expect(errors).toEqual([]);
      });
    }
  }
}
