// Every docs and examples page: loads without JS errors and fits horizontally
// on phone and desktop.
import { expect, test } from '@playwright/test';
import { DESKTOP, PHONE, TABLET, allPages, open, overflowX, watchErrors } from './helpers.mjs';

for (const path of allPages()) {
  test(`page ${path}`, async ({ page }) => {
    const errors = watchErrors(page);
    for (const [name, size] of [['telefon', PHONE], ['tablet', TABLET], ['komputer', DESKTOP]]) {
      await page.setViewportSize(size);
      await open(page, path);
      expect(await overflowX(page), `overflows the screen — ${name}`).toBeLessThanOrEqual(1);
    }
    expect(errors, 'JavaScript errors').toEqual([]);
  });
}
