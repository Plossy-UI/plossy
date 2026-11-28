// Wersje językowe dokumentacji: angielski pod głównym adresem, polski pod /pl/.
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { allPages, open, watchErrors } from './helpers.mjs';

const dist = new URL('../docs/dist/', import.meta.url);
/** Strona pokazywana bez tłumaczenia (tekst polski z informacją), jeśli taka jest. */
const untranslated = allPages().find(
  (path) => path.startsWith('/docs/') && readFileSync(new URL(`.${path}index.html`, dist), 'utf8').includes('docs-untranslated'),
);

const switcher = (page) => page.locator('.docs-header .docs-lang');

test('przełącznik języka prowadzi do tej samej strony — także tej o innym adresie w każdym języku', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, '/docs/start/introduction/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('h1')).toHaveText('Introduction');

  // Przejście bez przeładowania (ClientRouter) — język dokumentu i napisy skryptów też się zmieniają.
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
  expect(errors, 'błędy JavaScript').toEqual([]);
});

test('odnośniki w treści zostają w języku strony', async ({ page }) => {
  for (const [path, foreign] of [
    ['/pl/docs/start/javascript/', /^\/(docs|builder|contact)\//],
    ['/docs/start/javascript/', /^\/(pl\/|docs\/start\/(wprowadzenie|motywy)\/|kreator\/|kontakt\/)/],
  ]) {
    await open(page, path);
    const links = await page.locator('a[href^="/"]:not([hreflang])').evaluateAll((list) => list.map((a) => a.getAttribute('href')));
    expect(links.filter((href) => foreign.test(href)), `odnośniki do innego języka na ${path}`).toEqual([]);
  }
});

test('strona bez tłumaczenia: tekst polski z informacją, adres kanoniczny wersji polskiej', async ({ page }) => {
  test.skip(!untranslated, 'wszystkie strony są przetłumaczone');
  await open(page, untranslated);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('.docs-article')).toHaveAttribute('lang', 'pl');
  await expect(page.locator('.docs-untranslated')).toBeVisible();
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', `https://plossyui.com/pl${untranslated}`);
  await expect(page.locator('link[rel=alternate][hreflang]')).toHaveCount(0);

  await open(page, `/pl${untranslated}`);
  await expect(page.locator('.docs-untranslated')).toHaveCount(0);
});

test('strona komponentu po angielsku: treść przetłumaczona, bez informacji o braku tłumaczenia', async ({ page }) => {
  await open(page, '/docs/navigation/breadcrumb/');
  await expect(page.locator('.docs-content h2').first()).toHaveText('Basic usage');
  await expect(page.locator('.docs-untranslated')).toHaveCount(0);
  await expect(page.locator('.docs-article')).not.toHaveAttribute('lang', 'pl');
});

test('strona przetłumaczona ma odnośniki do wszystkich wersji językowych', async ({ page }) => {
  await open(page, '/docs/start/theming/');
  const alternates = await page
    .locator('link[rel=alternate][hreflang]')
    .evaluateAll((list) => Object.fromEntries(list.map((l) => [l.hreflang, new URL(l.href).pathname])));
  expect(alternates).toEqual({ en: '/docs/start/theming/', pl: '/pl/docs/start/motywy/', 'x-default': '/docs/start/theming/' });
});

test('przykłady: pasek ma przełącznik języka, odnośniki zostają w języku strony', async ({ page }) => {
  await open(page, '/examples/shop/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.locator('.example-bar-lang').click();
  await expect(page).toHaveURL(/\/pl\/examples\/sklep\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
  const links = await page.locator('a[href^="/"]:not([hreflang])').evaluateAll((list) => list.map((a) => a.getAttribute('href')));
  expect(links.filter((href) => /^\/(examples|docs|builder|contact)\//.test(href)), 'odnośniki do wersji angielskiej').toEqual([]);
  await expect(page.locator('.example-bar-back')).toHaveAttribute('href', '/pl/examples/');
});
