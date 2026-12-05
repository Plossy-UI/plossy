// Accessibility: axe-core audit of every page (serious and critical WCAG 2.1 AA violations),
// and of key pages in every style and theme — mainly for contrast.
//
// Violations known when the tests were added are listed in tests/known-violations/ and don't fail the run;
// a NEW one fails it. After fixing something, refresh the list: `npm run test:a11y-baseline`.
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DESKTOP, KEY_PAGES, PHONE, STYLES, THEMES, allPages, open, slug } from './helpers.mjs';

test.use({ viewport: DESKTOP });

const knownDir = join(dirname(fileURLToPath(import.meta.url)), 'known-violations');
const UPDATE = !!process.env.A11Y_BASELINE;

/** Violations as "rule @ selector". */
async function audit(page) {
  // Entrance animations leave elements translucent — axe would measure contrast mid-motion.
  await page.addStyleTag({ content: '*, *::before, *::after { animation: none !important; transition: none !important; }' });
  await page.evaluate(() => document.querySelectorAll('.pl-invisible').forEach((el) => el.classList.remove('pl-invisible')));
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  return violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .flatMap((v) => v.nodes.map((n) => `${v.id} @ ${stable(n.target.join(' '))}`));
}

/** Strips what changes between runs from a selector: random ids, dates, item numbers. */
const stable = (selector) =>
  selector
    .replace(/\[(aria-labelledby|aria-controls|aria-describedby|aria-owns|aria-activedescendant|for|id)[~|^$*]?="[^"]*"\]/g, '[$1]')
    .replace(/#pl-[\w-]+/g, '#pl-*')
    .replace(/\[(data-date|aria-label|aria-current|aria-selected)[~|^$*]?="[^"]*"\]/g, '[$1]')
    .replace(/\[(aria-current|aria-selected)\]/g, '')
    .replace(/:nth-child\(\d+\)/g, '');

/** Compares with the known violations list; returns only new ones. */
function onlyNew(name, found) {
  const file = join(knownDir, `${name}.json`);
  const unique = [...new Set(found)].sort();
  if (UPDATE) {
    if (unique.length) {
      mkdirSync(knownDir, { recursive: true });
      writeFileSync(file, `${JSON.stringify(unique, null, 2)}\n`);
    } else rmSync(file, { force: true });
    return [];
  }
  const known = new Set(existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : []);
  return unique.filter((entry) => !known.has(entry));
}

for (const path of allPages()) {
  test(`axe ${path}`, async ({ page }) => {
    await open(page, path);
    expect(onlyNew(slug(path), await audit(page)), 'new accessibility violations').toEqual([]);
  });
}

for (const style of STYLES) {
  for (const theme of THEMES) {
    if (style === 'soft' && theme === 'light') continue; // checked above
    test(`axe — style ${style} / ${theme}`, async ({ page }) => {
      test.slow(); // several pages in one test — 45 s isn't enough on a slow CI machine
      const found = [];
      for (const path of KEY_PAGES) {
        await open(page, path, { style, theme });
        found.push(...(await audit(page)).map((entry) => `${path} → ${entry}`));
      }
      expect(onlyNew(`style-${style}-${theme}`, found), 'new accessibility violations').toEqual([]);
    });
  }
}

// Opened through the API on the first example of the component's page.
const OPENED = {
  modal: ['/docs/overlays/modal/', 'show'],
  offcanvas: ['/docs/overlays/offcanvas/', 'show'],
  drop: ['/docs/overlays/drop/', 'show'],
  tooltip: ['/docs/overlays/tooltip/', 'show'],
  popover: ['/docs/overlays/popover/', 'show'],
  lightbox: ['/docs/overlays/lightbox/', 'show'],
  datepicker: ['/docs/forms/datepicker/', 'open'],
  combobox: ['/docs/forms/combobox/', 'open'],
};

for (const [component, [path, method]] of Object.entries(OPENED)) {
  test(`axe — open ${component}`, async ({ page }) => {
    await open(page, path);
    await page.evaluate(
      async ([name, call]) => {
        const el = document.querySelector(`.docs-preview [data-pl-${name}]`);
        if (!el) throw new Error(`no [data-pl-${name}] example on the page`);
        await window.Plossy[name](el)[call]();
      },
      [component, method],
    );
    await page.waitForTimeout(500);
    expect(onlyNew(`open-${component}`, await audit(page)), 'new accessibility violations').toEqual([]);
  });
}

test('axe — notification', async ({ page }) => {
  await open(page, '/docs/overlays/notification/');
  await page.evaluate(() => window.Plossy.notification({ message: 'Changes have been saved', status: 'success', timeout: 0 }));
  await page.waitForTimeout(500);
  expect(onlyNew('open-notification', await audit(page)), 'new accessibility violations').toEqual([]);
});

test.describe('phone', () => {
  test.use({ viewport: PHONE, hasTouch: true });

  for (const path of KEY_PAGES) {
    test(`axe ${path}`, async ({ page }) => {
      await open(page, path);
      expect(onlyNew(`phone-${slug(path)}`, await audit(page)), 'new accessibility violations').toEqual([]);
    });
  }

  test('axe — mobile menu open', async ({ page }) => {
    await open(page, '/docs/elements/button/');
    await page.locator('.docs-menu-btn').click();
    await expect(page.locator('.docs-mobile-links a').first()).toBeInViewport();
    expect(onlyNew('phone-menu', await audit(page)), 'new accessibility violations').toEqual([]);
  });
});
