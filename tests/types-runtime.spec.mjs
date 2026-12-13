import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

for (const profile of ['IIFE', 'ESM']) {
  test(`native overlay promises and field targets in ${profile}`, async ({ page }) => {
    const script = `<script type="module">
      import { modal } from '/dist/esm/modal.js';
      import { offcanvas } from '/dist/esm/offcanvas.js';
      import { formValidate } from '/dist/esm/form.js';
      window.Plossy = { modal, offcanvas, formValidate };
    </script>`;
    const errors = await bare(page, `
      <dialog id="modal"><div class="pl-modal-dialog">Modal</div></dialog>
      <dialog id="offcanvas"><div class="pl-offcanvas-bar">Menu</div></dialog>
      <form><input id="mail" required></form>`, profile === 'ESM' ? { script } : {});
    for (const name of ['modal', 'offcanvas']) {
      const results = await page.evaluate(async name => {
        const el = document.getElementById(name);
        const api = Plossy[name](el);
        const states = [];
        async function run(method) {
          const result = api[method]();
          states.push([method, result instanceof Promise, (await result) === undefined, el.open]);
        }
        await run('hide');
        await run('toggle');
        el.addEventListener('pl:beforehide', event => event.preventDefault(), { once: true });
        await run('hide');
        await run('hide');
        await run('show');
        await run('toggle');
        return states;
      }, name);
      expect(results).toEqual([
        ['hide', true, true, false], ['toggle', true, true, true],
        ['hide', true, true, true], ['hide', true, true, false],
        ['show', true, true, true], ['toggle', true, true, false],
      ]);
    }
    expect(await page.evaluate(() => {
      const api = Plossy.formValidate('form');
      const field = document.querySelector('#mail');
      const invalid = api.validateField('#mail');
      const aria = field.getAttribute('aria-invalid');
      field.value = 'valid';
      return [invalid, aria, api.validateField(field), api.validateField('#mail')];
    })).toEqual([false, 'true', true, true]);
    expect(errors).toEqual([]);
  });
}
