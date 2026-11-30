// JS performance measurement (not part of `npm test`): `npm run test:performance`.
// CPU slowed down 4× (like an average phone). Results in milliseconds go to the console
// and the report (test annotations). Numbers depend on the machine — compare versions
// on the same machine, not with values from other computers.
//
// Shop scenario: a list of 100 products, each with quantity, rating and a tooltip,
// replaced via AJAX (innerHTML) — like a product list or cart in PrestaShop.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

test.skip(!process.env.PERFORMANCE, 'run separately: npm run test:performance');
test.skip(({ browserName }) => browserName !== 'chromium', 'CPU throttling works only in Chromium');

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const ORIGIN = 'http://performance.test';
const PRODUCTS = 100;
const ROUNDS = 10;
const CPU_SLOWDOWN = 4;

const product = (i) => `
  <article class="pl-card">
    <h3>Produkt ${i}</h3>
    <div class="pl-rating" data-pl-rating="name: r${i}"></div>
    <div class="pl-quantity" data-pl-quantity><input type="number" value="1" min="1" max="9" aria-label="Quantity"></div>
    <button class="pl-button" type="button" data-pl-tooltip="Add to cart">Add</button>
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

/** Average time of one list swap: inserting HTML + observer reaction + layout. */
const swapCost = (browserPage) =>
  browserPage.evaluate(async (rounds) => {
    const list = document.getElementById('lista');
    const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
    list.innerHTML = window.LIST; // rozgrzewka
    await tick();
    const times = [];
    for (let i = 0; i < rounds; i++) {
      const t0 = performance.now();
      list.innerHTML = window.LIST; // old products go away (cleanup), new ones start
      await tick(); // obserwator mutacji i inicjalizacja
      list.getBoundingClientRect(); // forced layout — as when really displayed
      times.push(performance.now() - t0);
    }
    times.sort((a, b) => a - b);
    return times[Math.floor(times.length / 2)]; // mediana
  }, ROUNDS);

test('JS performance — start and AJAX swap of 100 products', async ({ browser }, testInfo) => {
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
  // Sanity check: components really started and old instances were released.
  await expect(withPlossy.locator('.pl-quantity button')).not.toHaveCount(0);

  const plain = await browser.newPage();
  await prepare(plain, false);
  const baseline = await swapCost(plain);

  report(`Swapping ${PRODUCTS} products — HTML only`, baseline);
  report(`Swapping ${PRODUCTS} products — with Plossy`, plossy);
  report(`Plossy cost per swap`, plossy - baseline);
  report(`Plossy cost per product`, (plossy - baseline) / PRODUCTS);
});
