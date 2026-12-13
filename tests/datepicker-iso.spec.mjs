import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

for (const profile of ['IIFE', 'ESM']) {
  const script = `<script type="module">import { datepicker } from '/dist/esm/datepicker.js';
    window.Plossy = { datepicker };</script>`;
  const options = profile === 'ESM' ? { script } : {};
  for (const mode of ['move', 'attribute', 'disabled', 'initial', 'fieldset', 'external', 'shared-name', 'lifecycle', 'inline']) {
    test(`Datepicker ISO submission ${profile} ${mode}`, async ({ page }) => {
      const field = mode === 'inline' ? '<div id="date"></div>'
        : `<input id="date" name="display" ${mode === 'initial' ? 'disabled' : ''}>`;
      const errors = await bare(page, `<form id="a">${mode === 'shared-name' ? '<input name="iso" value="author">' : ''}
        ${mode === 'external' ? '' : field}</form>
        <form id="b"><fieldset disabled><legend>Title</legend></fieldset></form>
        ${mode === 'external' ? field : ''}`, options);
      const states = await page.evaluate(async mode => {
        const [a, b] = document.forms;
        const field = document.querySelector('#date');
        const group = b.querySelector('fieldset');
        const legend = group.querySelector('legend');
        if (mode === 'external') field.setAttribute('form', 'a');
        const picker = Plossy.datepicker(field, { name: 'iso', format: 'dd.MM.yyyy', value: '2027-02-03' });
        const signal = picker.signal;
        const original = picker.hidden;
        const results = [];
        const read = form => {
          const data = new FormData(form);
          return [data.getAll('display'), data.getAll('iso')];
        };
        const both = () => [read(a), read(b)];
        const check = async () => {
          const immediate = both();
          const reverse = [read(b), read(a)].reverse();
          await new Promise(resolve => setTimeout(resolve, 0));
          const hidden = [...document.querySelectorAll('input[type=hidden][name=iso]')];
          results.push({
            immediate, reverse, settled: both(),
            fields: hidden.map(input => [input.form?.id ?? null, input.matches(':disabled'), input.value]),
            original: original.isConnected, alive: !picker.signal.aborted, same: picker.signal === signal,
          });
        };
        await check();
        if (mode === 'move') {
          b.append(field);
          await check();
          a.append(field);
        } else if (mode === 'attribute' || mode === 'external') {
          field.setAttribute('form', 'b');
          if (mode === 'external') picker.setDate('2027-05-01');
          await check();
          field.removeAttribute('form');
        } else if (mode === 'fieldset') {
          group.append(field);
          await check();
          legend.append(field);
          await check();
          group.append(field);
          await check();
          group.disabled = false;
        } else if (mode === 'lifecycle' || mode === 'inline') {
          if (mode === 'lifecycle') {
            b.append(field);
            field.disabled = true;
          }
          picker.configure({ weekStart: 2 });
          await check();
          if (mode === 'lifecycle') {
            field.disabled = false;
            await check();
          }
          picker.destroy();
          picker.destroy();
        } else {
          field.disabled = !field.disabled;
          await check();
          field.disabled = !field.disabled;
        }
        await check();
        return results;
      }, mode);
      await test.info().attach('states', { body: JSON.stringify(states), contentType: 'application/json' });
      const snapshot = (owner, disabled = false, life = 'original', iso = '2027-02-03') => {
        const data = ['a', 'b'].map(id => {
          const sent = id === owner && !disabled;
          const values = mode === 'shared-name' && id === 'a' ? ['author'] : [];
          if (sent && life !== 'destroyed') values.push(iso);
          return [sent && mode !== 'inline' ? [iso.split('-').reverse().join('.')] : [], values];
        });
        return {
          immediate: data, reverse: data, settled: data,
          fields: life === 'destroyed' ? [] : [[owner, disabled, iso]],
          original: life === 'original', alive: life !== 'destroyed', same: life === 'original',
        };
      };
      const a = snapshot('a');
      const b = snapshot('b');
      const disabled = snapshot('a', true);
      const expected = {
        move: [a, b, a],
        attribute: [a, b, a],
        external: [a, snapshot('b', false, 'original', '2027-05-01'), snapshot(null, false, 'original', '2027-05-01')],
        disabled: [a, disabled, a],
        initial: [disabled, a, disabled],
        'shared-name': [a, disabled, a],
        fieldset: [a, snapshot('b', true), b, snapshot('b', true), b],
        lifecycle: [a, snapshot('b', true, 'configured'), snapshot('b', false, 'configured'), snapshot('b', false, 'destroyed')],
        inline: [a, snapshot('a', false, 'configured'), snapshot('a', false, 'destroyed')],
      };
      expect(states).toEqual(expected[mode]);
      expect(errors).toEqual([]);
    });
  }
}
