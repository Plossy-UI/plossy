// Języki pisane od prawej: układ, strzałki i klawiatura odwracają się przy dir="rtl".
import { expect, test } from '@playwright/test';
import { DESKTOP, open } from './helpers.mjs';

test.use({ viewport: DESKTOP });

async function mount(page, html) {
  await page.evaluate((markup) => {
    const box = document.createElement('div');
    box.id = 'rtl-box';
    box.dir = 'rtl';
    box.style.cssText = 'position:fixed;top:80px;left:40px;width:900px;z-index:5000;padding:16px;background:var(--pl-bg)';
    box.innerHTML = markup;
    document.body.append(box);
  }, html);
}

test('przykład RTL: układ odwrócony, strzałki lustrzane, LTR bez zmian', async ({ page }) => {
  await open(page, '/docs/start/rtl/');
  const card = page.locator('.docs-preview [dir="rtl"]').first();
  const crumbs = card.locator('.pl-breadcrumb > li');
  const first = await crumbs.first().boundingBox();
  const last = await crumbs.last().boundingBox();
  expect(first.x, 'pierwsza pozycja okruszków po prawej').toBeGreaterThan(last.x);
  expect(await card.locator('.pl-button-arrow').evaluate((el) => getComputedStyle(el).scale)).toBe('-1 1');
  expect(await card.evaluate((el) => getComputedStyle(el).getPropertyValue('--pl-dir').trim())).toBe('-1');

  const ltrArrow = await page.evaluate(() => {
    const span = document.createElement('span');
    span.className = 'pl-button-arrow';
    const button = document.createElement('button');
    button.className = 'pl-button';
    button.append(span);
    document.body.append(button);
    const value = getComputedStyle(span).scale;
    button.remove();
    return value;
  });
  expect(['none', '1 1', '1']).toContain(ltrArrow);
});

test('slider w RTL: ← przechodzi dalej, tor przesuwa się w prawo', async ({ page }) => {
  await open(page, '/docs/start/rtl/');
  const items = Array.from({ length: 6 }, (_, i) => `<li><div class="pl-card" style="height:80px">${i + 1}</div></li>`).join('');
  await mount(page, `<div class="pl-slider" id="rtl-slider" data-pl-slider="finite: true"><div class="pl-slider-container"><ul class="pl-slider-items pl-slider-cols-3">${items}</ul></div></div>`);
  const slider = page.locator('#rtl-slider');
  await expect(slider.locator('.pl-slider-items > li').first()).toHaveClass(/pl-active/);
  const firstBox = await slider.locator('.pl-slider-items > li').first().boundingBox();
  const secondBox = await slider.locator('.pl-slider-items > li').nth(1).boundingBox();
  expect(firstBox.x, 'pierwszy slajd po prawej').toBeGreaterThan(secondBox.x);

  await slider.focus();
  await page.keyboard.press('ArrowLeft');
  await expect.poll(() => slider.locator('.pl-slider-items').evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41)).toBeGreaterThan(10);
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => slider.locator('.pl-slider-items').evaluate((el) => Math.abs(new DOMMatrix(getComputedStyle(el).transform).m41))).toBeLessThan(1);
});

test('offcanvas side: start w RTL wysuwa się z prawej; drop bottom-start przy prawej krawędzi', async ({ page }) => {
  await open(page, '/docs/start/rtl/');
  await mount(
    page,
    `<button id="rtl-oc-open" class="pl-button" type="button" data-pl-offcanvas-open="#rtl-oc">Menu</button>
     <dialog class="pl-offcanvas" id="rtl-oc" data-pl-offcanvas="side: start"><div class="pl-offcanvas-bar"><p>تجربة</p></div></dialog>
     <div style="display:flex;justify-content:center;margin-top:40px">
       <button id="rtl-drop-btn" class="pl-button" type="button" style="width:300px">Drop</button>
       <div class="pl-drop" id="rtl-drop" data-pl-drop><ul class="pl-drop-nav"><li><a href="#">واحد</a></li><li><a href="#">اثنان</a></li></ul></div>
     </div>`,
  );
  const oc = page.locator('#rtl-oc');
  await expect(oc).toHaveClass(/pl-offcanvas-right/);

  await page.locator('#rtl-drop-btn').click();
  const drop = page.locator('#rtl-drop');
  await expect(drop).toBeVisible();
  // Położenie z układu (bez transformacji animacji wejścia).
  const edges = await page.evaluate(() => {
    const drop = document.getElementById('rtl-drop');
    const button = document.getElementById('rtl-drop-btn').getBoundingClientRect();
    return { drop: parseFloat(drop.style.left) + drop.offsetWidth, button: button.right, placement: drop.dataset.plPlacement };
  });
  expect(edges.placement).toBe('bottom-start');
  expect(Math.abs(edges.drop - edges.button), 'prawe krawędzie wyrównane').toBeLessThan(2);
});

test('datepicker w RTL: ← to następny dzień', async ({ page }) => {
  await open(page, '/docs/start/rtl/');
  await mount(page, '<input class="pl-input" id="rtl-date" data-pl-datepicker="value: 2026-03-10" aria-label="تاريخ">');
  await page.locator('#rtl-date').click();
  const cell = page.locator('.pl-datepicker [data-date="2026-03-10"]');
  await cell.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('.pl-datepicker [data-date="2026-03-11"]')).toBeFocused();
});
