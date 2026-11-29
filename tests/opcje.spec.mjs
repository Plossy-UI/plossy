// configure(): zmiana opcji działającego komponentu.
// 1. Żaden komponent nie przykrywa configure() własną metodą (tak zepsuło się update() w 0.7.1 —
//    slider, popover, datepicker… miały już własne update() o innym znaczeniu).
// 2. Na wszystkich przykładach z dokumentacji configure() działa dla każdego uruchomionego komponentu.
// 3. Przykład z dokumentacji naprawdę zmienia opcję: Plossy.slider('#hero').configure({ autoplay: false }).
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const esm = join(root, 'dist/esm');
const ORIGIN = 'http://opcje.test';

test('żaden komponent nie przykrywa configure()', async () => {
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

/** Wszystkie przykłady HTML z dokumentacji jednej grupy na jednej stronie. */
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
  test(`configure() na każdym komponencie z przykładów — ${group}`, async ({ page }) => {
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
            if (returned !== instance) failures.push(`${name}: zwrócono inną instancję`);
            if (window.Plossy.getInstance(el, name) !== instance) failures.push(`${name}: instancja zniknęła z elementu`);
          } catch (error) {
            failures.push(`${name}: ${error.message}`);
          }
        }
      }
      return { tried: [...tried], failures };
    });
    expect(result.failures).toEqual([]);
    // Układ (layout) to sam CSS — tam nie ma czego sprawdzać.
    if (group !== 'layout') expect(result.tried.length).toBeGreaterThan(0);
    expect(errors).toEqual([]);
  });
}

test('przykład z dokumentacji: configure({ autoplay: false }) zmienia opcję slidera', async ({ page }) => {
  await open(page, `<div class="pl-slider" id="hero" data-pl-slider="autoplay: true"><div class="pl-slider-container"><ul class="pl-slider-items"><li>1</li><li>2</li><li>3</li></ul></div></div>`);
  const result = await page.evaluate(() => {
    const before = window.Plossy.slider('#hero');
    const after = before.configure({ autoplay: false });
    return { same: before === after, autoplay: after.options.autoplay };
  });
  expect(result).toEqual({ same: true, autoplay: false });
});
