import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

for (const profile of ['IIFE', 'ESM']) {
  const script = `<script type="module">import { datepicker } from '/dist/esm/datepicker.js';
    window.Plossy = { datepicker };</script>`;
  for (const mode of ['enable', 'duplicate']) {
    test(`Datepicker ISO entry order ${profile} ${mode}`, async ({ page }) => {
      const date = '2027-02-03';
      const duplicate = mode === 'duplicate';
      const errors = await bare(page, `<form>
        <input name="start" value="one">
        <input id="date" name="display">
        <input name="iso" value="X">
        <input name="middle" value="two">
        ${duplicate ? `<input name="iso" value="${date}">` : ''}
        <input name="end" value="three">
      </form>`, profile === 'ESM' ? { script } : {});
      const result = await page.evaluate(async ({ date, duplicate }) => {
        const form = document.forms[0];
        const field = form.querySelector('#date');
        const picker = Plossy.datepicker(field, { name: 'iso', format: 'dd.MM.yyyy', value: date });
        const signal = picker.signal;
        const read = () => {
          const data = new FormData(form);
          return {
            active: picker.signal === signal && !signal.aborted,
            get: data.get('iso'), all: data.getAll('iso'), entries: [...data.entries()],
          };
        };
        const settle = () => new Promise(resolve => setTimeout(resolve, 0));
        const initial = read();
        if (!duplicate) {
          field.disabled = true;
          await settle();
        }
        const before = read();
        field.disabled = duplicate;
        const immediate = read();
        await settle();
        return { initial, before, immediate, settled: read() };
      }, { date, duplicate });
      await test.info().attach('states', { body: JSON.stringify(result), contentType: 'application/json' });
      const expected = enabled => ({
        active: true,
        get: enabled ? date : 'X',
        all: [...(enabled ? [date] : []), 'X', ...(duplicate ? [date] : [])],
        entries: [
          ['start', 'one'],
          ...(enabled ? [['display', '03.02.2027'], ['iso', date]] : []),
          ['iso', 'X'], ['middle', 'two'],
          ...(duplicate ? [['iso', date]] : []),
          ['end', 'three'],
        ],
      });
      expect(result).toEqual({
        initial: expected(true), before: expected(duplicate),
        immediate: expected(!duplicate), settled: expected(!duplicate),
      });
      expect(errors).toEqual([]);
    });
  }

  test(`Datepicker ISO mixed controls ${profile}`, async ({ page }) => {
    const errors = await bare(page, `<input form="f" name="head" value="one">
      <form id="f">
        <fieldset disabled><input name="skip" value="n"></fieldset>
        <input type="checkbox" name="iso" value="unchecked">
        <select name="multi" multiple><option selected>A</option><option disabled selected>B</option><option selected>C</option></select>
        <input name="iso" value="first"><button name="iso" value="2027-02-03">Submit</button>
        <input id="date"><input name="iso" value="X"><input name="end" value="two">
        <input name="iso" value="2027-02-03">
      </form>`, profile === 'ESM' ? { script } : {});
    const result = await page.evaluate(async () => {
      const field = document.getElementById('date');
      Plossy.datepicker(field, { name: 'iso', value: '2027-02-03' });
      const submitter = field.form.querySelector('button');
      const read = submit => {
        const data = submit ? new FormData(field.form, submitter) : new FormData(field.form);
        return { get: data.get('iso'), all: data.getAll('iso'), entries: [...data] };
      };
      const results = [];
      for (const submit of [false, true]) {
        for (const disabled of [true, false]) {
          field.disabled = disabled;
          const immediate = read(submit);
          await new Promise(resolve => setTimeout(resolve, 0));
          results.push({ submit, disabled, immediate, settled: read(submit) });
        }
      }
      return results;
    });
    await test.info().attach('states', { body: JSON.stringify(result), contentType: 'application/json' });
    const date = '2027-02-03';
    for (const { submit, disabled, immediate, settled } of result) {
      const dates = Array(Number(!disabled) + Number(submit)).fill(date);
      const expected = {
        get: 'first', all: ['first', ...dates, 'X', date],
        entries: [
          ['head', 'one'], ['multi', 'A'], ['multi', 'C'], ['iso', 'first'],
          ...dates.map(value => ['iso', value]), ['iso', 'X'], ['end', 'two'], ['iso', date],
        ],
      };
      expect({ immediate, settled }).toEqual({ immediate: expected, settled: expected });
    }
    expect(errors).toEqual([]);
  });
}
