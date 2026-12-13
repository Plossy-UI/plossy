import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

for (const profile of ['IIFE', 'ESM']) {
  test(`Combobox setOptions after asynchronous selection ${profile}`, async ({ page }) => {
    const script = `<script type="module">import { combobox } from '/dist/esm/combobox.js';
      window.Plossy = { combobox };</script>`;
    const errors = await bare(page, '<form><select name="item"></select></form>',
      profile === 'ESM' ? { script } : {});
    await page.evaluate(() => {
      Plossy.combobox(document.querySelector('select'), {
        source: async () => [{ value: 'A', label: 'Alpha' }], delay: 0,
      }).open();
    });
    await page.locator('.pl-combobox-option').filter({ hasText: 'Alpha' }).click();
    const states = await page.evaluate(() => {
      const source = document.querySelector('select');
      const api = Plossy.combobox(source);
      const option = source.selectedOptions[0];
      const read = () => ({
        api: api.value, visible: document.querySelector('.pl-combobox-input').value,
        value: source.value, retained: source.selectedOptions[0] === option,
        label: option.label, disabled: option.disabled, data: [...new FormData(source.form)],
      });
      const selected = read();
      api.setOptions(['B']);
      const absent = read();
      api.setOptions([{ value: 'A', label: 'Updated', disabled: true }]);
      return [selected, absent, read()];
    });
    await test.info().attach('states', { body: JSON.stringify(states), contentType: 'application/json' });
    const first = { api: 'A', visible: 'Alpha', value: 'A', retained: true, label: 'Alpha',
      disabled: false, data: [['item', 'A']] };
    expect(states).toEqual([first, first, { ...first, visible: 'Updated', label: 'Updated', disabled: true, data: [] }]);
    expect(errors).toEqual([]);
  });
}
