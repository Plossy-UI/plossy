import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

const cases = [
  ['audit', '0.05', '0.1', '0.35', '0.05'],
  ['negative', '-0.15', '0.1', '0.15', '0.15'],
  ['between steps', '0.005', '0.1', '0.32', '0.105'],
  ['midpoint', '0.125', '0.25', '0.875', '0.625'],
  ['exponent', '5e-5', '1e-4', '0.00035', '0.00015'],
  ['control', '0.1', '0.2', '0.7', '0.1'],
];

for (const profile of ['IIFE', 'ESM']) {
  const script = `<script type="module">import { quantity } from '/dist/esm/quantity.js';
    window.Plossy = { quantity };</script>`;
  const load = (page, min, step, max, value) => bare(page,
    `<form><div id="q"><input type="number" name="count" min="${min}" step="${step}" max="${max}" value="${value}"></div></form>`,
    profile === 'ESM' ? { script } : {});

  for (const [name, min, step, max, value] of cases) {
    test(`Quantity native step ${profile} ${name}`, async ({ page }) => {
      const errors = await load(page, min, step, max, value);
      const states = await page.evaluate(() => {
        const input = document.querySelector('#q input');
        const native = input.cloneNode();
        const api = Plossy.quantity('#q');
        const events = [];
        for (const type of ['input', 'change', 'pl:change']) input.form.addEventListener(type, () => events.push(type));
        const read = direction => {
          const up = native.cloneNode();
          const down = native.cloneNode();
          up.stepUp();
          down.stepDown();
          return {
            direction, reference: native.value, mismatch: native.validity.stepMismatch,
            limits: [down.value === native.value, up.value === native.value],
            actual: {
              field: input.value, api: api.value, data: [...new FormData(input.form)],
              mismatch: input.validity.stepMismatch, valid: input.validity.valid,
              limits: [document.querySelector('.pl-quantity-minus').disabled, document.querySelector('.pl-quantity-plus').disabled],
              events: [...events],
            },
          };
        };
        const steps = [read(0)];
        for (const direction of [1, 1, 1, 1, -1, -1, -1, -1, 1]) {
          if (direction > 0) native.stepUp();
          else native.stepDown();
          api.step(direction);
          steps.push(read(direction));
        }
        return steps;
      });
      await test.info().attach('states', { body: JSON.stringify(states), contentType: 'application/json' });
      expect(states.map(s => s.actual)).toEqual(states.map(({ reference, limits }) => ({
        field: reference, api: Number(reference), data: [['count', reference]],
        mismatch: false, valid: true, limits, events: [],
      })));
      expect(states.every(s => !s.mismatch)).toBe(true);
      expect(errors).toEqual([]);
    });
  }

  test(`Quantity native step ${profile} buttons and arrows`, async ({ page }) => {
    const errors = await load(page, '0.05', '0.1', '0.25', '0.05');
    await page.evaluate(() => {
      const input = document.querySelector('#q input');
      window.reference = input.cloneNode();
      window.quantityApi = Plossy.quantity('#q', { repeat: false });
      window.events = [];
      for (const type of ['input', 'pl:change', 'change']) {
        input.form.addEventListener(type, e => {
          window.events.push([type, input.value, window.quantityApi.value, new FormData(input.form).get('count'),
            input.validity.stepMismatch, ...(type === 'pl:change' ? [e.detail.previous, e.detail.value] : [])]);
        });
      }
    });
    const steps = [];
    for (const action of ['plus', 'ArrowUp', 'ArrowUp', 'minus', 'ArrowDown', 'ArrowDown']) {
      if (action.startsWith('Arrow')) await page.locator('#q input').press(action);
      else await page.locator('.pl-quantity-' + action).click();
      steps.push(await page.evaluate(up => {
        const previous = window.reference.valueAsNumber;
        if (up) window.reference.stepUp();
        else window.reference.stepDown();
        return { previous, reference: window.reference.value, events: window.events.splice(0) };
      }, action === 'plus' || action === 'ArrowUp'));
    }
    await test.info().attach('states', { body: JSON.stringify(steps), contentType: 'application/json' });
    for (const { previous, reference, events } of steps) {
      const value = Number(reference);
      const fields = [reference, value, reference, false];
      expect(events).toEqual(previous === value ? [] : [
        ['input', ...fields], ['pl:change', ...fields, previous, value], ['change', ...fields],
      ]);
    }
    expect(errors).toEqual([]);
  });
}
