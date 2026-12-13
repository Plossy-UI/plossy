// Docs languages: English at the root, Polish under /pl/.
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { allPages, open, watchErrors } from './helpers.mjs';

const dist = new URL('../docs/dist/', import.meta.url);
/** A page shown untranslated (Polish text with a notice), if any. */
const untranslated = allPages().find(
  (path) => path.startsWith('/docs/') && readFileSync(new URL(`.${path}index.html`, dist), 'utf8').includes('docs-untranslated'),
);

const switcher = (page) => page.locator('.docs-header .docs-lang');

test('the language switcher leads to the same page — also one with a different URL per language', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, '/docs/start/introduction/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('h1')).toHaveText('Introduction');

  // Navigation without reload (ClientRouter) — the document language and script texts change too.
  await switcher(page).click();
  await expect(page).toHaveURL(/\/pl\/docs\/start\/wprowadzenie\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
  await expect(page.locator('h1')).toHaveText('Wprowadzenie');
  await expect(page.locator('.docs-copy').first()).toHaveText('Kopiuj');

  await switcher(page).click();
  await expect(page).toHaveURL(/\/docs\/start\/introduction\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('.docs-copy').first()).toHaveText('Copy');

  await open(page, '/builder/');
  await switcher(page).click();
  await expect(page).toHaveURL(/\/pl\/kreator\/$/);
  await expect(page.locator('[data-kreator-contrast] li').first()).toContainText('w porządku');
  expect(errors, 'JavaScript errors').toEqual([]);
});

test('links in content stay in the page language', async ({ page }) => {
  for (const [path, foreign] of [
    ['/pl/docs/start/javascript/', /^\/(docs|builder|contact)\//],
    ['/docs/start/javascript/', /^\/(pl\/|docs\/start\/(wprowadzenie|motywy)\/|kreator\/|kontakt\/)/],
  ]) {
    await open(page, path);
    const links = await page.locator('a[href^="/"]:not([hreflang])').evaluateAll((list) => list.map((a) => a.getAttribute('href')));
    expect(links.filter((href) => foreign.test(href)), `links to another language on ${path}`).toEqual([]);
  }
});

test('untranslated page: Polish text with a notice, canonical URL of the Polish version', async ({ page }) => {
  test.skip(!untranslated, 'all pages are translated');
  await open(page, untranslated);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('.docs-article')).toHaveAttribute('lang', 'pl');
  await expect(page.locator('.docs-untranslated')).toBeVisible();
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', `https://plossyui.com/pl${untranslated}`);
  await expect(page.locator('link[rel=alternate][hreflang]')).toHaveCount(0);

  await open(page, `/pl${untranslated}`);
  await expect(page.locator('.docs-untranslated')).toHaveCount(0);
});

test('English component page: translated content, no missing-translation notice', async ({ page }) => {
  await open(page, '/docs/navigation/breadcrumb/');
  await expect(page.locator('.docs-content h2').first()).toHaveText('Basic usage');
  await expect(page.locator('.docs-untranslated')).toHaveCount(0);
  await expect(page.locator('.docs-article')).not.toHaveAttribute('lang', 'pl');
});

test('a translated page links to all language versions', async ({ page }) => {
  await open(page, '/docs/start/theming/');
  const alternates = await page
    .locator('link[rel=alternate][hreflang]')
    .evaluateAll((list) => Object.fromEntries(list.map((l) => [l.hreflang, new URL(l.href).pathname])));
  expect(alternates).toEqual({ en: '/docs/start/theming/', pl: '/pl/docs/start/motywy/', 'x-default': '/docs/start/theming/' });
});

test('examples: the bar has a language switcher, links stay in the page language', async ({ page }) => {
  await open(page, '/examples/shop/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.locator('.example-bar-lang').click();
  await expect(page).toHaveURL(/\/pl\/examples\/sklep\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
  const links = await page.locator('a[href^="/"]:not([hreflang])').evaluateAll((list) => list.map((a) => a.getAttribute('href')));
  expect(links.filter((href) => /^\/(examples|docs|builder|contact)\//.test(href)), 'links to the English version').toEqual([]);
  await expect(page.locator('.example-bar-back')).toHaveAttribute('href', '/pl/examples/');
});

test('home and gallery footers link to the localized contact page and the project', async ({ page }) => {
  for (const [prefix, contact] of [['/', '/contact/'], ['/pl/', '/pl/kontakt/']]) {
    for (const path of [prefix, prefix + 'examples/']) {
      await open(page, path, { theme: 'dark' });
      const links = page.locator('footer.home-footer').getByRole('link');
      await expect(links).toHaveCount(2);
      await expect(links.first()).toHaveAttribute('href', contact);
      await expect(links.last()).toHaveAttribute('href', 'https://github.com/plossy-ui/plossy');
      await links.first().click();
      await expect.poll(() => new URL(page.url()).pathname).toBe(contact);
      await switcher(page).click();
      await expect.poll(() => new URL(page.url()).pathname).toBe(prefix === '/' ? '/pl/kontakt/' : '/contact/');
    }
  }
});

test('the homepage presents the localized hero copy before its entry links', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [path, title, lead, facts, motto, start, browse] of [
    ['/', 'An open-source UI framework.', 'Built with CSS and Vanilla JavaScript.',
      'Parametric design system · Modular architecture · Zero runtime dependencies',
      'Made to create. Made to share.', 'Get started', 'Browse components'],
    ['/pl/', 'Framework UI open source.', 'Oparty na CSS i Vanilla JavaScript.',
      'Parametryczny system projektowy · Modularna architektura · Zero zależności runtime',
      'Stworzony, by tworzyć. Stworzony, by się dzielić.', 'Zacznij', 'Przeglądaj komponenty'],
  ]) {
    await open(page, path);
    const hero = page.locator('.home-hero');
    await expect(hero.getByRole('heading', { name: title, level: 1 })).toBeVisible();
    await expect(hero.locator('h1 + p')).toHaveText(lead);
    await expect(hero.locator('h1 + p + p')).toHaveText(facts);
    await expect(hero.locator('h1 + p + p + p > em')).toHaveText(motto);
    const actions = hero.locator('h1 + p + p + p + .home-actions');
    await expect(actions.getByRole('link', { name: start, exact: true })).toBeVisible();
    await expect(actions.getByRole('link', { name: browse, exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  }
});
