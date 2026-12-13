import { readFileSync } from 'node:fs';
import { resolveFromManifest } from '../../src/css/resolve.mjs';
import { resources } from './manifest.mjs';
import { createRecipeRenderer, exampleRecipe } from './recipe.mjs';
import { toDtcg, types } from './tokens.mjs';

const root = new URL('../../', import.meta.url);
export const origin = 'http://plossy-interop.test';
export const catalog = JSON.parse(readFileSync(new URL('dist/manifest.json', root), 'utf8'));
export const probeOptions = { presets: ['toy'], accents: ['ink'] };

export async function showRecipe(page, markup, { probe = false, full = false } = {}) {
  const { css, js } = resources(catalog, probe ? probeOptions : {});
  const cssFiles = full ? ['dist/plossy.min.css'] : css.map(({ path }) => path);
  // Tooltip is instrumentation for the relocated portal, outside the exported scenario.
  if (probe) {
    const tooltip = resolveFromManifest(catalog.css, { components: ['tooltip'] }).find(({ specifier }) => specifier.endsWith('/tooltip.css'));
    cssFiles.push(tooltip.path);
  }
  const scripts = full ? ['<script src="/dist/plossy.min.js" defer></script>']
    : js.entries.map(({ path }) => `<script type="module" src="/${path}"></script>`);
  if (probe) scripts.push('<script type="module" src="/dist/esm/tooltip.js"></script>');
  const html = `<!doctype html><html lang="en"><meta charset="utf-8">
${cssFiles.map((path) => `<link rel="stylesheet" href="/${path}">`).join('\n')}
${scripts.join('\n')}<body>${markup}</body></html>`;
  await page.route(`${origin}/**`, (route) => {
    const path = new URL(route.request().url()).pathname.slice(1);
    if (!path) return route.fulfill({ contentType: 'text/html; charset=utf-8', body: html });
    if (!/^dist\/[\w/.-]+\.(?:css|js)$/.test(path) || path.split('/').includes('..')) return route.abort();
    return route.fulfill({
      contentType: path.endsWith('.css') ? 'text/css' : 'text/javascript',
      body: readFileSync(new URL(path, root)),
    });
  });
  await page.goto(origin);
}

async function sample(locator) {
  return locator.evaluate((element, definitions) => {
    const probe = document.createElement('span');
    element.append(probe);
    const computed = getComputedStyle(probe);
    try {
      return Object.fromEntries(Object.entries(definitions).map(([name, type]) => {
        if (type === 'number') return [name, computed.getPropertyValue(name).trim()];
        // The browser evaluates the expression and converts the resulting color to OKLCH.
        probe.style.color = `oklch(from var(${name}) l c h / alpha)`;
        return [name, computed.color];
      }));
    } finally {
      probe.remove();
    }
  }, types);
}

export async function probeTokens(page) {
  const recipe = exampleRecipe();
  const html = createRecipeRenderer()(recipe);
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' });
  await showRecipe(page, `
    <div id="default"></div>
    <div id="ink-light" data-pl-theme="light" data-pl-accent="ink"></div>
    <div id="ink-dark" data-pl-theme="dark" data-pl-accent="ink"></div>
    <div id="custom" data-pl-accent="custom" style="--pl-accent-l:.53;--pl-accent-c:.12;--pl-accent-h:245"></div>
    <section id="toy" data-pl-style="toy" data-pl-theme="dark">
      <div id="nested" data-pl-theme="light">${html}</div>
    </section>
  `, { probe: true });

  const contexts = [
    ['default', {}],
    ['ink-light', { theme: 'light', accent: 'ink' }],
    ['ink-dark', { theme: 'dark', accent: 'ink' }],
    ['custom', { accent: 'custom', overrides: { '--pl-accent-l': 0.53, '--pl-accent-c': 0.12, '--pl-accent-h': 245 } }],
    ['toy', { style: 'toy', theme: 'dark' }],
    ['nested', { parent: 'toy', theme: 'light' }],
  ];
  const samples = [];
  const save = async (id, context, element) => {
    const values = await sample(element);
    samples.push({ id, context, values, dtcg: toDtcg(values) });
  };
  for (const [id, context] of contexts) await save(id, context, page.locator(`#${id}`));

  const dialog = page.locator(`#${recipe.target}:modal`);
  await page.locator(`#${recipe.trigger.id}`).press('Enter');
  await dialog.waitFor();
  await save('modal', { parent: 'nested', layer: 'native-modal' }, dialog);
  await dialog.evaluate((element) => {
    const section = document.createElement('section');
    section.dataset.plTheme = 'light';
    section.dataset.plAccent = 'ink';
    section.dir = 'rtl';
    const button = document.createElement('button');
    button.id = 'portal-anchor';
    button.type = 'button';
    button.textContent = 'Portal probe';
    button.dataset.plTooltip = 'title: Portal probe; delay: 0';
    section.append(button);
    element.querySelector('.pl-modal-body').append(section);
  });
  const anchor = page.locator('#portal-anchor');
  await anchor.hover();
  const portal = dialog.locator('[role="tooltip"]:popover-open');
  await portal.waitFor();
  if (await portal.evaluate((tip) => document.querySelector('#portal-anchor').parentElement.contains(tip) ||
      getComputedStyle(tip).direction !== 'rtl')) {
    throw new Error('Tooltip probe did not open in the relocated context');
  }
  await save('portal-light', { parent: 'modal', theme: 'light', accent: 'ink', direction: 'rtl', layer: 'relocated-tooltip' }, portal);
  if ((await sample(anchor))['--pl-primary'] !== samples.at(-1).values['--pl-primary']) throw new Error('Portal context diverged from anchor');
  await anchor.evaluate((el) => { el.parentElement.dataset.plTheme = 'auto'; });
  await page.waitForFunction(() => {
    const tip = document.querySelector('[role="tooltip"]:popover-open');
    const anchor = document.querySelector('#portal-anchor');
    return tip && getComputedStyle(tip).colorScheme === 'dark' &&
      getComputedStyle(tip).getPropertyValue('--pl-primary') === getComputedStyle(anchor).getPropertyValue('--pl-primary');
  });
  await save('portal-auto-dark', { parent: 'modal', theme: 'auto', preferredColorScheme: 'dark', accent: 'ink', direction: 'rtl', layer: 'relocated-tooltip' }, portal);
  return samples;
}
