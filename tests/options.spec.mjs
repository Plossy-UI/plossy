// configure(): changing options of a running component.
// 1. No component hides configure() behind its own method (that's how update() broke in 0.7.1 —
//    slider, popover, datepicker… already had their own update() meaning something else).
// 2. configure() works for every running component in all docs examples.
// 3. The docs example really changes the option: Plossy.slider('#hero').configure({ autoplay: false }).
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const esm = join(root, 'dist/esm');
const ORIGIN = 'http://options.test';

test('no component overrides configure()', async () => {
  const { Component } = await import(pathToFileURL(join(esm, 'core.js')).href);
  const overriding = [];
  let checked = 0;
  for (const file of readdirSync(esm).filter((f) => f.endsWith('.js') && !['core.js', 'index.js'].includes(f))) {
    const module = await import(pathToFileURL(join(esm, file)).href);
    for (const value of Object.values(module)) {
      if (typeof value !== 'function' || !(value.prototype instanceof Component)) continue;
      checked++;
      if (value.prototype.configure !== Component.prototype.configure) overriding.push(`${file}: ${value.name}`);
    }
  }
  expect(checked).toBeGreaterThan(30);
  expect(overriding).toEqual([]);
});

/** All HTML examples of one docs group on one page. */
function examples(group) {
  const dir = join(root, 'docs/src/content/docs-en', group);
  return readdirSync(dir)
    .sort()
    .flatMap((file) => [...readFileSync(join(dir, file), 'utf8').matchAll(/^```html example[^\n]*\n([\s\S]*?)^```/gm)].map((m) => m[1]))
    .map((html) => `<section>${html}</section>`)
    .join('\n');
}

async function open(page, body) {
  await page.route(`${ORIGIN}/**`, (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/') {
      return route.fulfill({
        contentType: 'text/html',
        body: `<!doctype html><html lang="en"><head><meta charset="utf-8"><link rel="stylesheet" href="/dist/plossy.min.css"></head><body>${body}<script src="/dist/plossy.min.js"></script></body></html>`,
      });
    }
    const file = path.startsWith('/dist/') ? join(root, path) : join(root, 'docs/dist', path);
    try {
      return route.fulfill({ body: readFileSync(file), contentType: file.endsWith('.css') ? 'text/css' : file.endsWith('.js') ? 'text/javascript' : undefined });
    } catch {
      return route.fulfill({ status: 404, body: '' });
    }
  });
  await page.goto(`${ORIGIN}/`);
}

for (const group of ['elements', 'forms', 'layout', 'navigation', 'overlays', 'interactive', 'utilities']) {
  test(`configure() on every component in the examples — ${group}`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await open(page, examples(group));
    const result = await page.evaluate(() => {
      const kebab = (s) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
      const names = Object.keys(window.Plossy)
        .filter((key) => typeof window.Plossy[key] === 'function' && !['register', 'scan', 'getInstance', 'addLocale', 'Component'].includes(key))
        .map(kebab);
      const tried = new Set();
      const failures = [];
      for (const el of document.querySelectorAll('body *')) {
        for (const name of names) {
          const instance = window.Plossy.getInstance(el, name);
          if (!instance) continue;
          tried.add(name);
          try {
            const returned = instance.configure({});
            if (returned !== instance) failures.push(`${name}: returned a different instance`);
            if (window.Plossy.getInstance(el, name) !== instance) failures.push(`${name}: the instance disappeared from the element`);
          } catch (error) {
            failures.push(`${name}: ${error.message}`);
          }
        }
      }
      return { tried: [...tried], failures };
    });
    expect(result.failures).toEqual([]);
    // Layout is CSS only — nothing to check there.
    if (group !== 'layout') expect(result.tried.length).toBeGreaterThan(0);
    expect(errors).toEqual([]);
  });
}

test('docs example: configure({ autoplay: false }) changes the slider option', async ({ page }) => {
  await open(page, `<div class="pl-slider" id="hero" data-pl-slider="autoplay: true"><div class="pl-slider-container"><ul class="pl-slider-items"><li>1</li><li>2</li><li>3</li></ul></div></div>`);
  const result = await page.evaluate(() => {
    const before = window.Plossy.slider('#hero');
    const after = before.configure({ autoplay: false });
    return { same: before === after, autoplay: after.options.autoplay };
  });
  expect(result).toEqual({ same: true, autoplay: false });
});

// Fuzzing numeric options: extreme or invalid values (as they could come from an attribute)
// must neither throw nor build huge DOM trees.
for (const group of ['elements', 'forms', 'navigation', 'overlays', 'interactive']) {
  test(`extreme numeric option values don't break components — ${group}`, async ({ page }) => {
    test.slow();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
    await open(page, examples(group));
    const result = await page.evaluate(() => {
      const kebab = (s) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
      const names = Object.keys(window.Plossy)
        .filter((key) => typeof window.Plossy[key] === 'function' && !['register', 'scan', 'getInstance', 'addLocale', 'Component'].includes(key))
        .map(kebab);
      const BASIC = [1e9, -1e9, Number.NaN, 'abc'];
      const before = document.getElementsByTagName('*').length;
      const tried = new Set();
      const failures = [];
      for (const el of document.querySelectorAll('body *')) {
        for (const name of names) {
          const instance = window.Plossy.getInstance(el, name);
          if (!instance) continue;
          const { defaults, schema } = instance.constructor;
          // Numeric by default value or by rule (e.g. counter `to`, quantity `min`, whose default is null).
          const numeric = Object.keys(defaults).filter((key) => typeof defaults[key] === 'number' || [].concat(schema[key]?.type).includes('number'));
          for (const key of numeric) {
            // The full list once per option; further instances get the short one (CI time).
            const values = tried.has(`${name}.${key}`) ? BASIC : [...BASIC, Infinity, -Infinity, null, undefined, true, false, '', [], {}, [42], 0.000001, -0.5];
            for (const value of values) {
              tried.add(`${name}.${key}`);
              try {
                instance.configure({ [key]: value });
              } catch (error) {
                failures.push(`${name}.${key} = ${value}: ${error.message}`);
              }
            }
            instance.configure({ [key]: instance.constructor.defaults[key] });
          }
        }
      }
      return { tried: tried.size, failures, growth: document.getElementsByTagName('*').length - before };
    });
    expect(result.failures).toEqual([]);
    expect(errors).toEqual([]);
    expect(result.tried).toBeGreaterThan(0);
    expect(result.growth, 'DOM nodes added').toBeLessThan(2000);
  });
}
