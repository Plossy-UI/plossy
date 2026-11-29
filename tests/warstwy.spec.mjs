// plossy.layered.css (warstwy @layer) kontra plossy.pure.css (bez warstw).
// 1. Ten sam wygląd: każdy element z przykładów dokumentacji ma identyczne obliczone style
//    (z ::before i ::after) w obu wersjach — we wszystkich stylach i motywach.
// 2. Kaskada: CSS motywu spoza warstw wygrywa z wersją warstwową, a z wersją bez warstw — nie.
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import { STYLES, THEMES } from './helpers.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ORIGIN = 'http://warstwy.test';
const CSS = { pure: 'plossy.pure.min.css', layered: 'plossy.layered.min.css' };

/** Przykłady HTML (```html example) ze wszystkich stron komponentów jednej grupy dokumentacji. */
function examples(group) {
  const dir = join(root, 'docs/src/content/docs-en', group);
  return readdirSync(dir)
    .sort()
    .flatMap((file) => [...readFileSync(join(dir, file), 'utf8').matchAll(/^```html example[^\n]*\n([\s\S]*?)^```/gm)].map((m) => m[1]))
    .map((html, i) => `<section class="probka" data-i="${i}">${html}</section>`)
    .join('\n');
}

const pageHtml = (css, body, { style, theme, extraCss = '' }) => `<!doctype html>
<html lang="en" data-pl-style="${style}" data-pl-theme="${theme}"><head><meta charset="utf-8">
<link rel="stylesheet" href="${ORIGIN}/dist/${css}">
${extraCss ? `<style>${extraCss}</style>` : ''}
</head><body>${body}<script src="${ORIGIN}/dist/plossy.min.js"></script></body></html>`;

async function open(page, css, body, options) {
  await page.route(`${ORIGIN}/**`, (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/') return route.fulfill({ contentType: 'text/html', body: pageHtml(css, body, options) });
    const file = path.startsWith('/dist/') ? join(root, path) : join(root, 'docs/dist', path);
    const type = file.endsWith('.css') ? 'text/css' : file.endsWith('.js') ? 'text/javascript' : file.endsWith('.svg') ? 'image/svg+xml' : undefined;
    try {
      return route.fulfill({ contentType: type, body: readFileSync(file) });
    } catch {
      return route.fulfill({ status: 404, body: '' });
    }
  });
  await page.goto(`${ORIGIN}/`);
  await page.evaluate(() => document.fonts.ready);
  // Komponenty mierzące się po starcie (np. wskaźnik zakładek) — poczekaj, aż skończą.
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 150)))));
}

/** Obliczone style wszystkich elementów (i ich ::before/::after): „nazwa: wartość", nazwy posortowane. */
const computedStyles = (page) =>
  page.evaluate(() => {
    const names = [...getComputedStyle(document.body)].filter((p) => !p.startsWith('transition') && !p.startsWith('animation')).sort();
    const read = (el, pseudo) => {
      const cs = getComputedStyle(el, pseudo);
      return names.map((p) => `${p}: ${cs.getPropertyValue(p)}`);
    };
    // Pogrupowane według przykładu (section.probka) — elementy dobudowane przez skrypty w innym
    // momencie (różna liczba) nie mogą przesunąć porównania w pozostałych przykładach.
    return [...document.querySelectorAll('section.probka')].map((section) =>
      [section, ...section.querySelectorAll('*:not(script)')].flatMap((el, i) =>
        ['', '::before', '::after'].map((pseudo) => ({
          element: `przykład ${section.dataset.i}, #${i} <${el.tagName.toLowerCase()} class="${el.className}">${pseudo}`,
          styles: read(el, pseudo),
        })),
      ),
    );
  });

// Animacje zatrzymane — inaczej np. spinner byłby złapany w różnych klatkach.
const FREEZE = '*, *::before, *::after { animation: none !important; transition: none !important; }';

test.use({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });

const GROUPS = ['elements', 'forms', 'layout', 'navigation', 'overlays', 'interactive', 'utilities'];

for (const group of GROUPS) {
  // W `npm test` lekko: styl domyślny, jasny motyw. Przed wydaniem pełna wersja
  // (`npm run test:warstwy`): obie wersje motywu, a elementy we wszystkich stylach.
  const combos = process.env.WARSTWY_PELNE
    ? [
        ...THEMES.map((theme) => ({ style: 'soft', theme })),
        ...(group === 'elements' ? STYLES.filter((style) => style !== 'soft').map((style) => ({ style, theme: 'light' })) : []),
      ]
    : [{ style: 'soft', theme: 'light' }];

  test(`warstwy: ten sam wygląd — ${group}`, async ({ browser }) => {
    test.setTimeout(120_000 + combos.length * 60_000);
    const body = examples(group);
    for (const combo of combos) {
      const results = {};
      for (const [name, css] of Object.entries(CSS)) {
        const page = await browser.newPage();
        await open(page, css, body, { ...combo, extraCss: FREEZE });
        results[name] = await computedStyles(page);
        await page.close();
      }
      const { pure, layered } = results;
      expect(layered.length, `${combo.style}/${combo.theme}: liczba przykładów`).toBe(pure.length);
      for (let n = 0; n < pure.length; n++) {
        // CSS nie zmienia liczby elementów — różnica to skrypt przykładu (licznik, losowe dane).
        if (pure[n].length !== layered[n].length) {
          test.info().annotations.push({ type: 'pominięty przykład', description: `${combo.style}/${combo.theme}: przykład ${n} (elementy dobudowane przez skrypt)` });
          continue;
        }
        for (let i = 0; i < pure[n].length; i++) {
          const at = pure[n][i].styles.findIndex((line, j) => line !== layered[n][i].styles[j]);
          if (at !== -1) {
            throw new Error(`${combo.style}/${combo.theme}: ${pure[n][i].element}\n  pure:    ${pure[n][i].styles[at]}\n  layered: ${layered[n][i].styles[at]}`);
          }
        }
      }
    }
  });
}

test.describe('warstwy: kaskada z CSS motywu', () => {
  const body = `
    <button class="pl-button pl-button-primary" id="przycisk" type="button">Kup</button>
    <p class="pl-margin-remove tytul" id="narzedzie">Tytuł</p>
    <div class="motyw-flex" id="ukryty" hidden>Ukryty</div>`;
  // Typowe reguły motywu: słaby selektor elementu, zwykła klasa, display na elemencie z [hidden].
  const themeCss = `button { background: rgb(255, 0, 0); }
    .tytul { margin: 20px; }
    .motyw-flex { display: flex; }`;
  const combo = { style: 'soft', theme: 'light', extraCss: themeCss };

  test('plossy.layered.css: motyw wygrywa bez !important, [hidden] dalej ukrywa', async ({ page }) => {
    await open(page, CSS.layered, body, combo);
    await expect(page.locator('#przycisk')).toHaveCSS('background-color', 'rgb(255, 0, 0)');
    await expect(page.locator('#narzedzie')).toHaveCSS('margin-top', '20px');
    await expect(page.locator('#ukryty')).toBeHidden();
  });

  test('plossy.pure.css: bez warstw Plossy wygrywa z tymi samymi regułami', async ({ page }) => {
    await open(page, CSS.pure, body, combo);
    await expect(page.locator('#przycisk')).not.toHaveCSS('background-color', 'rgb(255, 0, 0)');
    await expect(page.locator('#narzedzie')).toHaveCSS('margin-top', '0px');
    await expect(page.locator('#ukryty')).toBeHidden();
  });
});
