// Shared test helpers: page list, styles, opening a page with a given look.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'dist');

export const STYLES = ['soft', 'flat', 'elegant', 'tender', 'round', 'pop', 'editorial', 'paper', 'glass', 'toy'];
export const THEMES = ['light', 'dark'];
export const PHONE = { width: 390, height: 844 };
export const DESKTOP = { width: 1440, height: 900 };
export const TABLET = { width: 1024, height: 768 };

/** All pages of the built docs (paths ending with "/").
 *  Polish component pages (/pl/docs/…) are skipped: they have the same example code as the English ones
 *  and would double the test time. The Polish home page, builder, contact and "Start" pages stay, and the Polish examples gallery. */
export function allPages() {
  if (!existsSync(dist)) throw new Error('Brak docs/dist — najpierw `npm run docs` (robi to `npm test`).');
  const pages = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (name === 'index.html') pages.push(path.slice(dist.length).replace(/index\.html$/, ''));
    }
  };
  walk(dist);
  return pages
    .filter((path) => !path.startsWith('/pl/docs/') || path.startsWith('/pl/docs/start/'))
    .filter((path) => !path.startsWith('/pl/examples/') || path === '/pl/examples/')
    .sort();
}

/** Key pages: checked in every style and theme. */
export const KEY_PAGES = [
  '/',
  '/docs/elements/button/',
  '/docs/elements/card/',
  '/docs/forms/form/',
  '/docs/forms/checkbox-radio/',
  '/docs/navigation/navbar/',
  '/docs/overlays/modal/',
  '/examples/shop/',
  '/examples/cart/',
  '/examples/panel/',
];

export const slug = (path) => (path === '/' ? 'start' : path.replace(/^\/|\/$/g, '').replaceAll('/', '-'));

/** Collects JS and console errors. Call before `open()`. */
const FONT_DOWNLOAD_ABORTED = /downloadable font: download failed.*status=2152398850/;

const OPTION_REJECTED = /^\[Plossy\] [\w-]+: "\w+" (must be|is not valid)/;

export function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error' && !FONT_DOWNLOAD_ABORTED.test(message.text())) errors.push(`console: ${message.text()}`);
    // An option rejected by a component's schema: the page uses a value the component doesn't take.
    if (message.type() === 'warning' && OPTION_REJECTED.test(message.text())) errors.push(`console: ${message.text()}`);
  });
  return errors;
}

/** Opens a page in the given style and theme and waits until it has loaded (with fonts). */
export async function open(page, path, { style = 'soft', theme = 'light' } = {}) {
  await page.goto(`${path}?theme=${theme}&style=${style}`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
}

/** How many pixels the page overflows horizontally (0 = fits). */
export const overflowX = (page) =>
  page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth));

const distRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
export const BARE_ORIGIN = 'http://audit.test';
export const fullEsmScript = '<script type="module" src="/dist/plossy.esm.js"></script>';
export const fullMinEsmScript = '<script type="module" src="/dist/plossy.esm.min.js"></script>';

/** A bare page with only dist/plossy.min.css and dist/plossy.min.js; returns collected errors. */
export async function bare(page, body, { lang = 'en', hash = '', headers, script = '<script src="/dist/plossy.min.js"></script>' } = {}) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  await page.route(`${BARE_ORIGIN}/**`, (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/') {
      return route.fulfill({
        contentType: 'text/html',
        headers,
        body: `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><link rel="stylesheet" href="/dist/plossy.min.css"></head><body>${body}${script}</body></html>`,
      });
    }
    try {
      return route.fulfill({ body: readFileSync(join(distRoot, path)), contentType: path.endsWith('.css') ? 'text/css' : 'text/javascript' });
    } catch {
      return route.fulfill({ status: 404, body: '' });
    }
  });
  await page.goto(`${BARE_ORIGIN}/${hash}`);
  return errors;
}

