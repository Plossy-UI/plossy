import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

for (const multiple of [false, true]) {
  test(`required Combobox follows its select across lifecycle and form operations (${multiple ? 'multiple' : 'single'})`, async ({ page }) => {
    await bare(page, `<form id="form"><fieldset id="group">
      <label for="choices">Choices</label>
      <select id="choices" name="choice" required ${multiple ? 'multiple' : ''} data-pl-combobox>
        ${multiple ? '' : '<option value="">Choose</option>'}
        <option value="a" selected>A</option><option value="b" ${multiple ? 'selected' : ''}>B</option>
      </select>
    </fieldset></form>`);
    const visible = page.locator('.pl-combobox-input');
    const data = () => page.locator('#form').evaluate((form) => [...new FormData(form)]);
    const expected = multiple ? [['choice', 'a'], ['choice', 'b']] : [['choice', 'a']];
    const check = async (required) => {
      if (required) await expect(visible).toHaveAttribute('aria-required', 'true');
      else await expect.poll(() => visible.getAttribute('aria-required')).toBeNull();
      expect(await page.locator('#choices').evaluate((el) => el.required)).toBe(required);
      expect(await visible.evaluate((el) => ({ required: el.required, name: el.name }))).toEqual({ required: false, name: '' });
    };
    await check(true);
    expect(await data()).toEqual(expected);
    await page.locator('#choices').evaluate((el) => { el.required = false; });
    await check(false);
    await page.locator('#choices').evaluate((el) => el.setAttribute('required', ''));
    await check(true);

    const reset = await page.evaluate(() => {
      const source = document.querySelector('#choices');
      const combo = Plossy.combobox(source);
      const old = combo.input;
      combo.configure({ clearable: true });
      const replaced = old !== combo.input && !old.isConnected;
      combo.clear();
      const invalid = source.validity.valueMissing && !source.form.checkValidity();
      source.form.reset();
      return { replaced, invalid };
    });
    expect(reset).toEqual({ replaced: true, invalid: true });
    await check(true);
    await expect.poll(data).toEqual(expected);
    await expect.poll(() => page.evaluate(() => Plossy.combobox('#choices').value)).toEqual(multiple ? ['a', 'b'] : 'a');

    await page.locator('#choices').evaluate((el) => { el.disabled = true; });
    await expect(visible).toBeDisabled();
    await check(true);
    expect(await data()).toEqual([]);
    await page.locator('#group').evaluate((fieldset) => {
      fieldset.disabled = true;
      fieldset.querySelector('select').disabled = false;
    });
    await expect(visible).toBeDisabled();
    await page.locator('#choices').evaluate((el) => { el.required = false; });
    await check(false);
    await page.locator('#group').evaluate((fieldset) => { fieldset.disabled = false; });
    await expect(visible).toBeEnabled();
    await check(false);
    expect(await data()).toEqual(expected);

    const lifecycle = await page.evaluate(async () => {
      const source = document.querySelector('#choices');
      const combo = Plossy.combobox(source);
      const oldInput = combo.input;
      combo.destroy();
      source.required = true;
      await Promise.resolve();
      const old = oldInput.getAttribute('aria-required');
      const destroyed = !oldInput.isConnected && !source.hasAttribute('aria-hidden') && source.required;
      Plossy.combobox(source);
      return { old, destroyed };
    });
    expect(lifecycle).toEqual({ old: null, destroyed: true });
    await check(true);
    expect(await data()).toEqual(expected);
  });
}
