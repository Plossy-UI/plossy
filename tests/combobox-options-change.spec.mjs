import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

for (const profile of ['IIFE', 'ESM']) {
  for (const configured of [true, false]) {
    test(`Combobox native change ${profile} ${configured ? 'configured' : 'plain'}`, async ({ page }) => {
      const script = `<script type="module">import { combobox } from '/dist/esm/combobox.js';
        window.Plossy = { combobox };</script>`;
      const errors = await bare(page, `<form><select name="item">
        <option value="A" selected>Alpha</option><option value="B">Beta</option>
      </select></form>`, profile === 'ESM' ? { script } : {});
      const result = await page.evaluate(async configured => {
        const select = document.querySelector('select');
        const options = [{ value: 'A', label: 'Alpha' }, { value: 'B', label: 'Beta' }];
        const api = Plossy.combobox(select, configured ? { options } : {});
        const read = () => ({
          api: api.value,
          source: select.value,
          display: document.querySelector('.pl-combobox-input').value,
          data: [...new FormData(select.form)],
        });
        const initial = read();
        const events = [];
        const notifications = [];
        for (const type of ['input', 'change', 'pl:change']) {
          select.addEventListener(type, event => {
            events.push(type);
            if (type === 'pl:change') notifications.push({ value: event.detail.value, ...read() });
          });
        }
        select.value = 'B';
        select.dispatchEvent(new Event('change', { bubbles: true }));
        const immediate = [...events];
        const settle = () => new Promise(resolve => setTimeout(resolve, 0));
        await settle();
        await settle();
        const deferred = [...events];
        const final = read();
        api.setOptions(options);
        await settle();
        return { initial, immediate, deferred, notifications, final, afterOptions: read(), events };
      }, configured);
      await test.info().attach('states', { body: JSON.stringify(result), contentType: 'application/json' });
      const state = (value, display) => ({ api: value, source: value, display, data: [['item', value]] });
      const beta = state('B', 'Beta');
      expect(result).toEqual({
        initial: state('A', 'Alpha'), immediate: ['change'], deferred: ['change', 'pl:change'],
        notifications: [{ value: 'B', ...beta }], final: beta, afterOptions: beta, events: ['change', 'pl:change'],
      });
      expect(errors).toEqual([]);
    });
  }
}
