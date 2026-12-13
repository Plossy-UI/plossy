import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

for (const profile of ['IIFE', 'ESM']) {
  for (const mode of ['single', 'precedence', 'validation', 'label', 'aria-label', 'dynamic']) {
    test(`Combobox accessible name ${profile} ${mode}`, async ({ page }) => {
      const validation = mode === 'validation';
      const nativeLabel = mode === 'label' || mode === 'precedence';
      const ariaLabel = ['aria-label', 'precedence', 'dynamic'].includes(mode);
      const explicit = !['label', 'aria-label', 'dynamic'].includes(mode);
      const script = `<script type="module">
        import { combobox } from '/dist/esm/combobox.js';
        ${validation ? "import { formValidate } from '/dist/esm/form.js';" : ''}
        window.Plossy = { combobox${validation ? ', formValidate' : ''} };
      </script>`;
      const errors = await bare(page, `<form>
        <span id="field">Field</span><span id="region">Region</span><span id="hint">Help</span>
        ${nativeLabel ? '<label id="native" for="city">Native</label>' : ''}
        <select id="city" name="city" aria-describedby="hint"
          ${explicit ? 'aria-labelledby="field"' : ''} ${ariaLabel ? 'aria-label="Fallback"' : ''}
          ${validation ? 'required data-pl-message-required="Choose city"' : ''}>
          ${validation ? '<option value="">Choose</option>' : ''}<option value="A">Alpha</option>
        </select></form>`, profile === 'ESM' ? { script } : {});
      const source = page.locator('#city');
      const initial = explicit ? 'Field' : nativeLabel ? 'Native' : 'Fallback';
      const byName = name => page.getByRole('combobox', { name, exact: true });
      await expect(byName(initial)).toHaveCount(1);
      await source.evaluate((el, validation) => {
        window.combo = Plossy.combobox(el);
        if (validation) Plossy.formValidate(el.form, { shake: false, focus: false }).validate();
      }, validation);
      const states = [];
      const expected = [];
      const check = async (name, refs) => {
        const matches = await byName(name).evaluateAll(nodes => nodes.map(node =>
          node === document.querySelector('.pl-combobox-input') && node.getClientRects().length > 0));
        const links = await source.evaluate(el => {
          const input = document.querySelector('.pl-combobox-input');
          const list = document.getElementById(input.getAttribute('aria-controls'));
          const ids = node => node.getAttribute('aria-labelledby');
          const descriptions = input.getAttribute('aria-describedby');
          const message = document.querySelector('[data-pl-form-message]');
          return {
            input: ids(input), list: ids(list), listCurrent: list === document.querySelector('.pl-combobox-list'),
            labels: ids(input)?.split(/\s+/).map(id => document.getElementById(id)?.textContent) ?? [],
            described: descriptions === el.getAttribute('aria-describedby') &&
              descriptions === (message ? 'hint ' + message.id : 'hint'),
            invalid: input.getAttribute('aria-invalid'), message: message?.textContent ?? null,
          };
        });
        states.push({ name, matches, ...links });
        expected.push({ name, matches: [true], input: refs, list: refs, listCurrent: true,
          labels: refs ? name.split(' ') : [], described: true,
          invalid: validation ? 'true' : null, message: validation ? 'Choose city' : null });
      };
      await check(initial, explicit ? 'field' : nativeLabel ? 'native' : null);
      if (explicit) {
        await page.locator('#field').evaluate(node => { node.textContent = 'City'; });
        await check('City', 'field');
        await source.evaluate(el => el.setAttribute('aria-labelledby', 'region field'));
        await check('Region City', 'region field');
        await page.locator('#field').evaluate(node => { node.outerHTML = '<span id="field">Town</span>'; });
        await check('Region Town', 'region field');
      }
      const replaced = await source.evaluate(el => {
        const old = document.querySelector('.pl-combobox-input');
        const list = document.getElementById(old.getAttribute('aria-controls'));
        const message = document.querySelector('[data-pl-form-message]');
        window.combo.configure({ clearable: true });
        return !old.isConnected && !list.isConnected && Plossy.combobox(el) === window.combo &&
          message === document.querySelector('[data-pl-form-message]');
      });
      await check(explicit ? 'Region Town' : initial, explicit ? 'region field' : nativeLabel ? 'native' : null);
      if (explicit) {
        await source.evaluate(el => el.setAttribute('aria-labelledby', 'field region'));
        await check('Town Region', 'field region');
        if (nativeLabel) {
          await source.evaluate(el => el.removeAttribute('aria-labelledby'));
          await check('Native', 'native');
        }
      }
      if (mode === 'dynamic') {
        await source.evaluate(el => el.setAttribute('aria-labelledby', 'region'));
        await check('Region', 'region');
        await source.evaluate(el => el.setAttribute('aria-label', 'Updated'));
        await check('Region', 'region');
        await source.evaluate(el => el.removeAttribute('aria-labelledby'));
        await check('Updated', null);
      }
      const restored = await source.evaluate(el => {
        const ids = el.getAttribute('aria-labelledby');
        window.combo.destroy();
        return el.getAttribute('aria-labelledby') === ids && !el.hasAttribute('aria-hidden') &&
          !document.querySelector('.pl-combobox-input, .pl-combobox-list');
      });
      await test.info().attach('states', { body: JSON.stringify(states), contentType: 'application/json' });
      expect(restored).toBe(true);
      expect(replaced).toBe(true);
      expect(states).toEqual(expected);
      expect(errors).toEqual([]);
    });
  }
}
