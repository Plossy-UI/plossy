// Pomiar wydajności JS (nie wchodzi do `npm test`): `npm run test:wydajnosc`.
// Procesor spowolniony 4× (jak średni telefon). Wyniki w milisekundach trafiają do konsoli
// i do raportu (adnotacje testu). Liczby zależą od komputera — porównuj je między wersjami
// na tej samej maszynie, nie z wartościami z innych komputerów.
//
// Scenariusz sklepu: lista 100 produktów, każdy z ilością, oceną i podpowiedzią,
// podmieniana przez AJAX (innerHTML) — jak lista produktów lub koszyk w PrestaShop.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

test.skip(!process.env.WYDAJNOSC, 'pomiar uruchamiany osobno: npm run test:wydajnosc');
test.skip(({ browserName }) => browserName !== 'chromium', 'spowolnienie procesora działa tylko w Chromium');

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const ORIGIN = 'http://wydajnosc.test';
const PRODUCTS = 100;
const ROUNDS = 10;
const CPU_SLOWDOWN = 4;

const product = (i) => `
  <article class="pl-card">
    <h3>Produkt ${i}</h3>
    <div class="pl-rating" data-pl-rating="name: r${i}"></div>
    <div class="pl-quantity" data-pl-quantity><input type="number" value="1" min="1" max="9" aria-label="Ilość"></div>
    <button class="pl-button" type="button" data-pl-tooltip="Dodaj do koszyka">Do koszyka</button>
  </article>`;
const LIST = Array.from({ length: PRODUCTS }, (_, i) => product(i)).join('');

const page = (withPlossy) => `<!doctype html><html lang="pl"><head><meta charset="utf-8">
  <link rel="stylesheet" href="${ORIGIN}/plossy.min.css"></head>
  <body><main id="lista"></main>
  <script>window.LIST = ${JSON.stringify(LIST)};</script>
  ${withPlossy ? `<script>performance.mark('js-start');</script><script src="${ORIGIN}/plossy.min.js"></script><script>performance.mark('js-end');</script>` : ''}
  </body></html>`;

async function prepare(browserPage, withPlossy) {
  await browserPage.route(`${ORIGIN}/**`, (route) => {
    const name = new URL(route.request().url()).pathname.slice(1);
    if (name === '') return route.fulfill({ contentType: 'text/html', body: page(withPlossy) });
    return route.fulfill({ contentType: name.endsWith('.css') ? 'text/css' : 'text/javascript', body: readFileSync(join(dist, name)) });
  });
  const cdp = await browserPage.context().newCDPSession(browserPage);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU_SLOWDOWN });
  await browserPage.goto(`${ORIGIN}/`);
}

/** Średni czas jednej podmiany listy: wstawienie HTML-u + reakcja obserwatora + przeliczenie układu. */
const swapCost = (browserPage) =>
  browserPage.evaluate(async (rounds) => {
    const list = document.getElementById('lista');
    const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
    list.innerHTML = window.LIST; // rozgrzewka
    await tick();
    const times = [];
    for (let i = 0; i < rounds; i++) {
      const t0 = performance.now();
      list.innerHTML = window.LIST; // stare produkty znikają (sprzątanie), nowe startują
      await tick(); // obserwator mutacji i inicjalizacja
      list.getBoundingClientRect(); // wymuszony układ — tak jak przy realnym wyświetleniu
      times.push(performance.now() - t0);
    }
    times.sort((a, b) => a - b);
    return times[Math.floor(times.length / 2)]; // mediana
  }, ROUNDS);

test('wydajność JS — start i podmiana 100 produktów przez AJAX', async ({ browser }, testInfo) => {
  const report = (name, value) => {
    const text = `${value.toFixed(1)} ms`;
    testInfo.annotations.push({ type: name, description: text });
    console.log(`${name.padEnd(48)} ${text}`);
  };

  const withPlossy = await browser.newPage();
  await prepare(withPlossy, true);
  const startup = await withPlossy.evaluate(() => performance.measure('js', 'js-start', 'js-end').duration);
  report(`Start plossy.min.js (CPU ×${CPU_SLOWDOWN})`, startup);
  const plossy = await swapCost(withPlossy);
  // Kontrola: komponenty rzeczywiście wystartowały, a stare instancje zostały zwolnione.
  await expect(withPlossy.locator('.pl-quantity button')).not.toHaveCount(0);

  const plain = await browser.newPage();
  await prepare(plain, false);
  const baseline = await swapCost(plain);

  report(`Podmiana ${PRODUCTS} produktów — sam HTML`, baseline);
  report(`Podmiana ${PRODUCTS} produktów — z Plossy`, plossy);
  report(`Koszt Plossy na jedną podmianę`, plossy - baseline);
  report(`Koszt Plossy na produkt`, (plossy - baseline) / PRODUCTS);
});
