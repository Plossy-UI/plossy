// Visual regressions: screenshots of key pages in every style and theme, compared with the saved ones
// in tests/snapshots/. Intentional look change → refresh them: `npm run test:snapshots` and review the diff.
import { expect, test } from '@playwright/test';
import { STYLES, THEMES, open, slug } from './helpers.mjs';

// Pages without elements changing over time (autoplay, counters, dates).
const PAGES = ['/docs/elements/button/', '/docs/elements/card/', '/docs/forms/form/', '/docs/forms/checkbox-radio/', '/docs/elements/alert/', '/examples/cart/'];

test.use({ viewport: { width: 1280, height: 1600 } });

for (const style of STYLES) {
  for (const theme of THEMES) {
    test(`look — ${style} / ${theme}`, async ({ page }) => {
      for (const path of PAGES) {
        await open(page, path, { style, theme });
        // Elements waiting to enter the viewport must be visible at once.
        await page.evaluate(() => document.querySelectorAll('.pl-invisible').forEach((el) => el.classList.remove('pl-invisible')));
        await expect.soft(page).toHaveScreenshot(`${style}-${theme}/${slug(path)}.png`);
      }
    });
  }
}
