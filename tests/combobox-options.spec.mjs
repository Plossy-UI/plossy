import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

for (const profile of ['IIFE', 'ESM']) {
  for (const mode of ['clear', 'placeholder', 'single', 'implicit', 'multiple', 'remote']) {
    test(`Combobox setOptions ${profile} ${mode}`, async ({ page }) => {
      const script = `<script type="module">import { combobox } from '/dist/esm/combobox.js';
        window.Plossy = { combobox };</script>`;
      const multi = mode === 'multiple';
      const placeholder = mode === 'placeholder';
      const errors = await bare(page, `<form><select name="item" ${multi ? 'multiple' : ''}>
        ${placeholder ? '<option value="">Pick</option>' : ''}
        ${mode === 'implicit' ? '<option label="Alpha" selected>A</option>' : '<option value="A" selected>Alpha</option>'}
        ${multi ? '<option value="C" selected>Gamma</option>' : ''}
      </select></form>`, profile === 'ESM' ? { script } : {});
      const states = await page.evaluate(mode => {
        const source = document.querySelector('select');
        const api = Plossy.combobox(source, mode === 'remote' ? { source: async () => [] } : {});
        const events = [];
        for (const type of ['input', 'change', 'pl:change']) source.addEventListener(type, () => events.push(type));
        const read = () => ({
          value: api.value,
          display: document.querySelector('.pl-combobox-input').value,
          chips: [...document.querySelectorAll('.pl-combobox-chip')].map(chip =>
            [chip.querySelector('span').textContent, chip.querySelector('button').getAttribute('aria-label')]),
          native: source.value,
          options: [...source.options].map(o => [o.value, o.label, o.selected, o.disabled]),
          list: [...document.querySelectorAll('.pl-combobox-option')].map(o =>
            [o.querySelector('.pl-combobox-option-label').textContent,
              o.getAttribute('aria-selected') === 'true', o.getAttribute('aria-disabled') === 'true']),
          data: [...new FormData(source.form)],
          events: [...events],
        });
        const beta = { value: 'B', label: 'Beta' };
        if (mode === 'clear' || mode === 'placeholder') {
          api.clear();
          events.length = 0;
          api.setOptions([beta]);
          const empty = read();
          api.setValue('B');
          api.setValue('B');
          return [empty, read()];
        }
        const result = [];
        if (mode === 'remote') {
          api.setOptions([beta]);
          result.push(read());
        } else api.open();
        for (const disabled of [true, false]) {
          api.setOptions([{ value: 'A', label: disabled ? 'New' : 'Again', disabled }, beta]);
          result.push(read());
        }
        return result;
      }, mode);
      await test.info().attach('states', { body: JSON.stringify(states), contentType: 'application/json' });
      const beta = ['B', 'Beta', false, false];
      if (mode === 'clear' || placeholder) {
        const expected = [false, true].map(selected => ({
          value: selected ? 'B' : '', display: selected ? 'Beta' : '', chips: [], native: selected ? 'B' : '',
          options: [...(placeholder ? [['', 'Pick', !selected, false]] : []), ['B', 'Beta', selected, false]],
          list: [], data: selected ? [['item', 'B']] : placeholder ? [['item', '']] : [],
          events: selected ? ['input', 'change', 'pl:change'] : [],
        }));
        expect(states).toEqual(expected);
      } else {
        const expected = (label, disabled) => ({
          value: multi ? ['A', 'C'] : 'A', display: multi ? '' : label,
          chips: multi ? [[label, 'Remove: ' + label], ['Gamma', 'Remove: Gamma']] : [],
          native: 'A',
          options: [['A', label, true, disabled], ...(multi ? [['C', 'Gamma', true, false]] : []), beta],
          list: mode === 'remote' ? [] : [[label, true, disabled], ['Beta', false, false]],
          data: [...(disabled ? [] : [['item', 'A']]), ...(multi ? [['item', 'C']] : [])],
          events: [],
        });
        expect(states).toEqual([...(mode === 'remote' ? [expected('Alpha', false)] : []),
          expected('New', true), expected('Again', false)]);
      }
      expect(errors).toEqual([]);
    });
  }
}
