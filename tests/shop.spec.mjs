// Shop scenarios the way PrestaShop runs them: fragments replaced with new HTML after a request
// (cart, product list, quick view), against dist/plossy.min.js on a bare page.
import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

const idle = (page) => page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 80)));
const quantity = (value, cls = '') =>
  `<div class="pl-quantity" data-pl-quantity><input class="${cls}" type="number" value="${value}" min="1" max="9" aria-label="Quantity"></div>`;

test('cart: every change replaces the list; one request per interaction, also when a button is held', async ({ page }) => {
  const errors = await bare(page, '<div id="cart"></div>');
  await page.evaluate(() => {
    const line = (value) => `<ul class="cart-overview"><li>
      <div class="pl-quantity" data-pl-quantity><input class="js-qty" type="number" value="${value}" min="1" max="9" aria-label="Quantity"></div>
      <button class="pl-button" type="button" data-pl-tooltip="Remove">x</button></li></ul>`;
    window.requests = [];
    document.getElementById('cart').innerHTML = line(1);
    document.body.addEventListener('change', (event) => {
      if (!event.target.matches('.js-qty')) return;
      const value = event.target.value;
      window.requests.push(value);
      setTimeout(() => (document.querySelector('.cart-overview').outerHTML = line(value)), 30);
    });
  });
  const input = page.locator('#cart .js-qty');
  for (const expected of ['2', '3', '4']) {
    await page.locator('#cart .pl-quantity-plus').click();
    await expect(input).toHaveValue(expected);
    await idle(page);
  }
  await page.locator('#cart [data-pl-tooltip]').hover();
  await expect(page.locator('#pl-tooltip.pl-open')).toHaveCount(1);
  await page.locator('#cart .pl-quantity-plus').hover();
  await page.mouse.down();
  await expect.poll(async () => Number(await input.inputValue())).toBeGreaterThan(5);
  await page.mouse.up();
  await idle(page);
  const result = await page.evaluate(() => ({
    requests: window.requests.length,
    last: window.requests.at(-1) === document.querySelector('#cart .js-qty').value,
    buttons: document.querySelectorAll('#cart .pl-quantity button').length,
    tooltips: document.querySelectorAll('#pl-tooltip.pl-open').length,
  }));
  expect(result).toEqual({ requests: 4, last: true, buttons: 2, tooltips: 0 });
  expect(errors).toEqual([]);
});

test('product list: replacing it after filtering keeps miniatures working and leaves nothing behind', async ({ page }) => {
  const errors = await bare(page, '<div id="list"></div>');
  const card = (i, text) => `<article class="pl-card" style="width: 12rem"><p>${text}</p>
    <div data-pl-rating="value: 4"></div>${quantity(1)}
    <button class="pl-button" type="button" id="wish-${i}" data-pl-tooltip="Add to wishlist">♥</button></article>`;
  const list = (round) =>
    `<div style="display: flex; align-items: flex-start; gap: 1rem" data-pl-height-match="target: .pl-card">${[0, 1, 2]
      .map((i) => card(`${round}-${i}`, i === 0 ? 'Long description '.repeat(12) : 'Short'))
      .join('')}</div>`;
  const state = () =>
    page.evaluate(() => {
      const cards = [...document.querySelectorAll('#list .pl-card')];
      return {
        body: document.body.children.length,
        inputs: document.querySelectorAll('#list [data-pl-rating] input').length,
        buttons: document.querySelectorAll('#list .pl-quantity button').length,
        equal: new Set(cards.map((el) => Math.round(el.getBoundingClientRect().height))).size === 1,
      };
    });
  let first;
  for (let round = 0; round < 5; round++) {
    await page.evaluate((html) => (document.getElementById('list').innerHTML = html), list(round));
    await page.locator(`#wish-${round}-1`).hover();
    await expect(page.locator('#pl-tooltip.pl-open')).toHaveText('Add to wishlist');
    await page.locator('#list .pl-quantity-plus').first().click();
    await expect(page.locator('#list .pl-quantity input').first()).toHaveValue('2');
    first ??= await state();
  }
  const last = await state();
  expect(last).toEqual(first);
  expect(last.equal).toBe(true);
  expect(last.buttons).toBe(6);
  await page.evaluate(() => (document.getElementById('list').innerHTML = ''));
  await idle(page);
  expect(await page.locator('#pl-tooltip.pl-open').count()).toBe(0);
  expect(errors).toEqual([]);
});

test('quick view: a modal added to the page, refreshed while open, then removed releases the scroll lock', async ({ page }) => {
  const errors = await bare(page, '<div style="height: 200vh"></div>');
  const body = (value) => `<div class="pl-modal-body">${quantity(value)}<button class="pl-button" type="button" data-pl-modal-close>Close</button></div>`;
  const html = page.locator('html');
  for (const leave of ['close', 'remove']) {
    await page.evaluate((markup) => {
      document.body.insertAdjacentHTML('beforeend', `<dialog class="pl-modal quickview" id="qv" data-pl-modal><div class="pl-modal-dialog">${markup}</div></dialog>`);
      window.Plossy.modal('#qv').show();
    }, body(1));
    await expect(page.locator('#qv')).toBeVisible();
    await expect(html).toHaveClass(/pl-scroll-lock/);
    await page.locator('#qv .pl-quantity-plus').click();
    await expect(page.locator('#qv input')).toHaveValue('2');
    await page.evaluate((markup) => (document.querySelector('#qv .pl-modal-body').outerHTML = markup), body(5));
    await page.locator('#qv .pl-quantity-plus').click();
    await expect(page.locator('#qv input')).toHaveValue('6');
    await expect(page.locator('#qv')).toBeVisible();
    if (leave === 'close') {
      await page.locator('#qv [data-pl-modal-close]').click();
      await expect(html).not.toHaveClass(/pl-scroll-lock/);
    }
    await page.evaluate(() => document.getElementById('qv').remove());
    await expect(html).not.toHaveClass(/pl-scroll-lock/);
  }
  expect(await page.locator('dialog[open]').count()).toBe(0);
  expect(errors).toEqual([]);
});

test('mini cart: an offcanvas whose content is replaced stays open and closes with Esc', async ({ page }) => {
  const errors = await bare(
    page,
    `<button id="open" type="button" data-pl-offcanvas-open="#mini">Cart</button>
     <dialog class="pl-offcanvas" id="mini" data-pl-offcanvas><div class="pl-offcanvas-bar"><div id="lines">${quantity(1)}</div></div></dialog>`,
  );
  await page.locator('#open').click();
  await expect(page.locator('#mini')).toBeVisible();
  for (const value of [3, 7]) {
    await page.evaluate((markup) => (document.getElementById('lines').innerHTML = markup), quantity(value));
    await page.locator('#mini .pl-quantity-plus').click();
    await expect(page.locator('#mini input')).toHaveValue(String(value + 1));
    await expect(page.locator('#mini')).toBeVisible();
  }
  expect(await page.locator('#mini .pl-quantity button').count()).toBe(2);
  await page.keyboard.press('Escape');
  await expect(page.locator('#mini')).toBeHidden();
  await expect(page.locator('html')).not.toHaveClass(/pl-scroll-lock/);
  await expect(page.locator('#open')).toBeFocused();
  expect(errors).toEqual([]);
});
