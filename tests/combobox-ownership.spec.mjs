import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

for (const profile of ['IIFE', 'ESM']) {
  test.describe(`Text Combobox ownership ${profile}`, () => {
    let errors;
    test.afterEach(() => expect(errors).toEqual([]));
    test.beforeEach(async ({ page }) => {
      const script = `<script type="module">
        import { combobox } from '/dist/esm/combobox.js';
        window.Plossy = { combobox };
      </script>`;
      errors = await bare(page, `<form id="a"><label for="city">City</label>
        <input id="city" class="pl-input" name="city" autocomplete="address-level2" list="cities">
        <span>Hint</span></form>
        <form id="b"><button>Before</button><span>After</span></form>
        <datalist id="cities"><option value="City"></option></datalist>`, profile === 'ESM' ? { script } : {});
      await page.evaluate(() => {
        const input = document.querySelector('#city');
        const combo = Plossy.combobox(input, { clearable: true });
        input.value = 'City';
        window.fixture = {
          input, combo, wrapper: combo.wrapper, signal: combo.signal,
          a: document.querySelector('#a'), b: document.querySelector('#b'),
          settle: () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
          values: () => [...document.forms].map((form) => new FormData(form).getAll('city')),
        };
      });
      await expect(page.locator('#a .pl-combobox input#city')).toHaveValue('City');
    });

    for (const removed of ['input', 'wrapper']) {
      test(`removing the ${removed} stays effective until the application reinserts the field`, async ({ page }) => {
        const result = await page.evaluate(async (removed) => {
          const { input, combo, wrapper, signal, a, values, settle } = window.fixture;
          const aborted = new Promise((resolve) => signal.addEventListener('abort', resolve, { once: true }));
          (removed === 'input' ? input : wrapper).remove();
          const immediate = values();
          await aborted;
          await settle();
          const detached = {
            connected: input.isConnected, wrapper: wrapper.isConnected, inactive: combo.signal.aborted,
            inputs: document.querySelectorAll('#city').length, values: values(),
          };
          a.lastElementChild.before(input);
          await settle();
          const revived = {
            same: combo.signal !== signal && !combo.signal.aborted && Plossy.combobox(input) === combo,
            wrapped: combo.wrapper !== wrapper && combo.wrapper.contains(input),
            wrappers: document.querySelectorAll('.pl-combobox').length, values: values(),
          };
          return { immediate, detached, revived };
        }, removed);
        expect(result).toEqual({
          immediate: [[], []],
          detached: { connected: false, wrapper: false, inactive: true, inputs: 0, values: [[], []] },
          revived: { same: true, wrapped: true, wrappers: 1, values: [['City'], []] },
        });
      });
    }

    for (const move of [false, true]) {
      for (const configure of [false, true]) {
        test(`${move ? 'application move' : 'original position'} then ${configure ? 'configure and ' : ''}destroy`, async ({ page }) => {
          const result = await page.evaluate(async ({ move, configure }) => {
            const { input, combo, wrapper, signal, a, b, values, settle } = window.fixture;
            const form = move ? b : a;
            if (move) {
              input.remove();
              await Promise.resolve();
              b.lastElementChild.before(input);
              await settle();
            }
            const retained = combo.signal === signal && !signal.aborted;
            const before = values();
            if (configure) {
              combo.configure({ clearable: false });
              await settle();
            }
            const rebuilt = configure && signal.aborted && !combo.signal.aborted && combo.wrapper !== wrapper &&
              combo.wrapper.parentNode === form && combo.wrapper.contains(input) && !wrapper.isConnected &&
              document.querySelectorAll('.pl-combobox').length === 1;
            combo.destroy();
            combo.destroy();
            await settle();
            return {
              retained, before, rebuilt, after: values(), inactive: combo.signal.aborted,
              order: form.children[1] === input && form.children.length === 3 && form.lastElementChild.textContent === (move ? 'After' : 'Hint'),
              owner: input.form?.id, value: input.value, classes: input.className, list: input.getAttribute('list'),
              autocomplete: input.getAttribute('autocomplete'), role: input.getAttribute('role'), controls: input.getAttribute('aria-controls'),
              wrappers: document.querySelectorAll('.pl-combobox').length,
            };
          }, { move, configure });
          const values = move ? [[], ['City']] : [['City'], []];
          expect(result).toEqual({
            retained: true, before: values, rebuilt: configure, after: values, inactive: true,
            order: true, owner: move ? 'b' : 'a', value: 'City', classes: 'pl-input', list: 'cities',
            autocomplete: 'address-level2', role: null, controls: null, wrappers: 0,
          });
        });
      }
    }
  });
}
