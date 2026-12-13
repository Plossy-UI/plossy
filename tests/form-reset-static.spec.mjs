import { test, expect } from '@playwright/test';
import { bare } from './helpers.mjs';

test('fixed form reset updates Autosize, CharCount, Strength and Quantity only when accepted', async ({ page }) => {
  const errors = await bare(page, `<form><textarea id="msg" maxlength="100">x</textarea>
    <div id="st"><input type="password"></div>
    <div id="q"><input type="number" value="1" min="1" max="3"></div></form>`);
  const result = await page.evaluate(async () => {
    const form = document.forms[0];
    const msg = form.querySelector('textarea');
    Plossy.autosize(msg);
    const count = Plossy.charCount(msg);
    const strength = Plossy.strength('#st');
    const q = Plossy.quantity('#q');
    const read = () => [msg.style.height, count.counter.textContent, strength.meter.getAttribute('aria-valuenow'),
      q.minus.disabled, q.plus.disabled];
    const initial = read();
    for (const [input, value] of [[msg, 'x\n'.repeat(12)], [strength.input, 'AbCdE12!@xyz'], [q.input, '3']]) {
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }
    const edited = read();
    form.addEventListener('reset', e => e.preventDefault(), { once: true });
    form.reset();
    await new Promise(resolve => setTimeout(resolve, 0));
    const cancelled = read();
    form.reset();
    await new Promise(resolve => setTimeout(resolve, 0));
    return { initial, edited, cancelled, accepted: read() };
  });
  result.edited.forEach((value, i) => expect(value).not.toEqual(result.initial[i]));
  expect(result.cancelled).toEqual(result.edited);
  expect(result.accepted).toEqual(result.initial);
  expect(errors).toEqual([]);
});
