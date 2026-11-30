// Key pages in every style and theme: no JS errors, no horizontal overflow.
import { expect, test } from '@playwright/test';
import { DESKTOP, KEY_PAGES, PHONE, STYLES, TABLET, THEMES, open, overflowX, watchErrors } from './helpers.mjs';

for (const style of STYLES) {
  for (const theme of THEMES) {
    test(`style ${style} / ${theme}`, async ({ page }) => {
      const errors = watchErrors(page);
      for (const path of KEY_PAGES) {
        for (const [name, size] of [['telefon', PHONE], ['tablet', TABLET], ['komputer', DESKTOP]]) {
          await page.setViewportSize(size);
          await open(page, path, { style, theme });
          expect(await overflowX(page), `${path} — overflows the screen (${name})`).toBeLessThanOrEqual(1);
        }
      }
      expect(errors, 'JavaScript errors').toEqual([]);
    });
  }
}
