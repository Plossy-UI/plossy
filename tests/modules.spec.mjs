// Single-component imports (dist/esm/): a module starts only its component, and all modules share one core.
import { expect, test } from '@playwright/test';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = join(fileURLToPath(new URL('..', import.meta.url)), 'dist');

const PAGE = `<!doctype html>
<html lang="pl"><head><meta charset="utf-8"><link rel="stylesheet" href="/__dist/plossy.css"></head>
<body>
  <button class="pl-button" type="button" id="open" data-pl-modal-open="#dialog">Open</button>
  <dialog class="pl-modal" id="dialog" data-pl-modal><div class="pl-modal-dialog"><div class="pl-modal-body">Content</div></div></dialog>
  <button class="pl-button" type="button">Menu</button>
  <div class="pl-drop" id="menu" data-pl-drop><p>Pozycja</p></div>
  <script type="module">
    import { modal, Modal } from '/__dist/esm/modal.js';
    import { getInstance } from '/__dist/esm/core.js';
    window.__esm = { modal, Modal, getInstance };
  </script>
</body></html>`;

test('plossy/modal: works alone, starts no other components; shares the core with plossy', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/__dist/**', (route) => {
    const path = new URL(route.request().url()).pathname.replace('/__dist/', '');
    route.fulfill({ path: join(dist, path), contentType: path.endsWith('.css') ? 'text/css' : 'text/javascript' });
  });
  await page.route('**/__moduly.html', (route) => route.fulfill({ contentType: 'text/html', body: PAGE }));
  await page.goto('/__moduly.html');
  await page.waitForFunction(() => window.__esm);

  expect(await page.evaluate(() => typeof window.Plossy), 'the module does not create a global Plossy').toBe('undefined');
  await page.locator('#open').click();
  await expect(page.locator('#dialog')).toHaveJSProperty('open', true);
  await page.keyboard.press('Escape');
  await expect(page.locator('#dialog')).toHaveJSProperty('open', false);
  expect(await page.evaluate(() => Boolean(window.__esm.getInstance(document.getElementById('menu'), 'drop'))), 'drop nieuruchomiony').toBe(false);

  const shared = await page.evaluate(async () => {
    const before = window.__esm.getInstance(document.getElementById('dialog'), 'modal');
    const { default: Plossy } = await import('/__dist/esm/index.js');
    await new Promise((resolve) => setTimeout(resolve, 50));
    return {
      global: window.Plossy === Plossy,
      sameFactory: Plossy.modal === window.__esm.modal,
      sameInstance: Plossy.getInstance(document.getElementById('dialog'), 'modal') === before,
      instanceOfClass: before instanceof window.__esm.Modal,
      drop: Boolean(Plossy.getInstance(document.getElementById('menu'), 'drop')),
    };
  });
  expect(shared).toEqual({ global: true, sameFactory: true, sameInstance: true, instanceOfClass: true, drop: true });
  expect(errors).toEqual([]);
});
