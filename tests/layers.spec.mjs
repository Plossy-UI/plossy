// plossy.layered.css (@layer) versus plossy.pure.css (no layers).
// 1. Same look: every element of the docs examples has identical computed styles
//    (including ::before and ::after) in both versions — in every style and theme.
// 2. Cascade: theme CSS outside layers beats the layered version, but not the unlayered one.
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import { STYLES, THEMES } from './helpers.mjs';

const ACCENTS = ['moss', 'coral', 'ocean', 'plum', 'ink'];

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ORIGIN = 'http://layers.test';
// CSS_BASELINE=/path/to/old/dist compares that build's plossy.min.css with the current one instead
// (e.g. after a CSS optimization in the build).
const BASELINE = process.env.CSS_BASELINE;
const CSS = BASELINE ? { pure: 'baseline/plossy.min.css', layered: 'plossy.min.css' } : { pure: 'plossy.pure.min.css', layered: 'plossy.layered.min.css' };

/** HTML examples (```html example) from all component pages of one docs group. */
function examples(group) {
  const dir = join(root, 'docs/src/content/docs-en', group);
  return readdirSync(dir)
    .sort()
    .flatMap((file) => [...readFileSync(join(dir, file), 'utf8').matchAll(/^```html example[^\n]*\n([\s\S]*?)^```/gm)].map((m) => m[1]))
    .map((html, i) => `<section class="sample" data-i="${i}">${html}</section>`)
    .join('\n');
}

const pageHtml = (css, body, { style, theme, accent, extraCss = '' }) => `<!doctype html>
<html lang="en" data-pl-style="${style}" data-pl-theme="${theme}"${accent ? ` data-pl-accent="${accent}"` : ''}><head><meta charset="utf-8">
<link rel="stylesheet" href="${ORIGIN}/dist/${css}">
${extraCss ? `<style>${extraCss}</style>` : ''}
</head><body>${body}<script src="${ORIGIN}/dist/plossy.min.js"></script></body></html>`;

async function open(page, css, body, options) {
  await page.route(`${ORIGIN}/**`, (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/') return route.fulfill({ contentType: 'text/html', body: pageHtml(css, body, options) });
    const file = path.startsWith('/dist/baseline/')
      ? join(BASELINE, path.slice('/dist/baseline/'.length))
      : path.startsWith('/dist/')
        ? join(root, path)
        : join(root, 'docs/dist', path);
    const type = file.endsWith('.css') ? 'text/css' : file.endsWith('.js') ? 'text/javascript' : file.endsWith('.svg') ? 'image/svg+xml' : undefined;
    try {
      return route.fulfill({ contentType: type, body: readFileSync(file) });
    } catch {
      return route.fulfill({ status: 404, body: '' });
    }
  });
  await page.goto(`${ORIGIN}/`);
  await page.evaluate(() => document.fonts.ready);
  // Components measuring themselves after start (e.g. the tab indicator) — wait until they finish.
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 150)))));
}

/**
 * Computed styles of all elements (and their ::before/::after): "name: value", names sorted.
 * `compact` returns one hash per element instead — Firefox runs out of memory on the full lists.
 */
const computedStyles = (page, compact) =>
  page.evaluate((compact) => {
    const names = [...getComputedStyle(document.body)].filter((p) => !p.startsWith('transition') && !p.startsWith('animation')).sort();
    const hash = (text) => {
      let h = 0x811c9dc5;
      for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
      return `hash ${(h >>> 0).toString(16)}`;
    };
    const read = (el, pseudo) => {
      const cs = getComputedStyle(el, pseudo);
      const lines = names.map((p) => `${p}: ${cs.getPropertyValue(p)}`);
      return compact ? [hash(lines.join('\n'))] : lines;
    };
    // Grouped by example (section.sample) — elements added by scripts at a different moment
    // (a different count) must not shift the comparison in other examples.
    return [...document.querySelectorAll('section.sample')].map((section) =>
      [section, ...section.querySelectorAll('*:not(script)')].flatMap((el, i) =>
        ['', '::before', '::after'].map((pseudo) => ({
          element: `example ${section.dataset.i}, #${i} <${el.tagName.toLowerCase()} class="${el.className}">${pseudo}`,
          styles: read(el, pseudo),
        })),
      ),
    );
  }, compact);

// Animations stopped — otherwise e.g. a spinner would be caught in different frames.
const FREEZE = '*, *::before, *::after { animation: none !important; transition: none !important; }';

test.use({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });

const GROUPS = ['elements', 'forms', 'layout', 'navigation', 'overlays', 'interactive', 'utilities'];

for (const group of GROUPS) {
  // Light in `npm test`: default style, light theme. Before a release the full run
  // (`npm run test:layers`): both themes, and elements in every style and accent.
  const combos = process.env.LAYERS_FULL
    ? [
        ...THEMES.map((theme) => ({ style: 'soft', theme })),
        ...(group === 'elements' ? STYLES.filter((style) => style !== 'soft').map((style) => ({ style, theme: 'light' })) : []),
        ...(group === 'elements' ? ACCENTS.map((accent) => ({ style: 'soft', theme: 'dark', accent })) : []),
      ]
    : [{ style: 'soft', theme: 'light' }];

  test(`layers: same look — ${group}`, async ({ browser, browserName }) => {
    test.setTimeout(120_000 + combos.length * 60_000);
    const body = examples(group);
    for (const combo of combos) {
      const results = {};
      for (const [name, css] of Object.entries(CSS)) {
        const page = await browser.newPage();
        await open(page, css, body, { ...combo, extraCss: FREEZE });
        results[name] = await computedStyles(page, browserName !== 'chromium');
        await page.close();
      }
      const { pure, layered } = results;
      expect(layered.length, `${combo.style}/${combo.theme}: number of examples`).toBe(pure.length);
      for (let n = 0; n < pure.length; n++) {
        // CSS doesn't change the element count — the difference is the example's script (counter, random data).
        if (pure[n].length !== layered[n].length) {
          test.info().annotations.push({ type: 'skipped example', description: `${combo.style}/${combo.theme}: example ${n} (elements added by a script)` });
          continue;
        }
        for (let i = 0; i < pure[n].length; i++) {
          const at = pure[n][i].styles.findIndex((line, j) => line !== layered[n][i].styles[j]);
          if (at !== -1) {
            throw new Error(`${combo.style}/${combo.theme}/${combo.accent || 'iris'}: ${pure[n][i].element}\n  pure:    ${pure[n][i].styles[at]}\n  layered: ${layered[n][i].styles[at]}`);
          }
        }
      }
    }
  });
}

test.describe('layers: cascade with theme CSS', () => {
  const body = `
    <button class="pl-button pl-button-primary" id="buy" type="button">Buy</button>
    <p class="pl-margin-remove title" id="utility">Title</p>
    <div class="theme-flex" id="hidden" hidden>Hidden</div>`;
  // Typical theme rules: a weak element selector, a plain class, display on an element with [hidden].
  const themeCss = `button { background: rgb(255, 0, 0); }
    .title { margin: 20px; }
    .theme-flex { display: flex; }`;
  const combo = { style: 'soft', theme: 'light', extraCss: themeCss };

  test('plossy.layered.css: the theme wins without !important, [hidden] still hides', async ({ page }) => {
    await open(page, CSS.layered, body, combo);
    await expect(page.locator('#buy')).toHaveCSS('background-color', 'rgb(255, 0, 0)');
    await expect(page.locator('#utility')).toHaveCSS('margin-top', '20px');
    await expect(page.locator('#hidden')).toBeHidden();
  });

  test('plossy.pure.css: without layers Plossy wins over the same rules', async ({ page }) => {
    await open(page, CSS.pure, body, combo);
    await expect(page.locator('#buy')).not.toHaveCSS('background-color', 'rgb(255, 0, 0)');
    await expect(page.locator('#utility')).toHaveCSS('margin-top', '0px');
    await expect(page.locator('#hidden')).toBeHidden();
  });
});
