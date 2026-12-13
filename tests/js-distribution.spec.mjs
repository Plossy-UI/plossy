import { installConsumer } from './install-consumer.mjs';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { SourceMap } from 'node:module';
import { tmpdir } from 'node:os';
import { basename, dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test as base } from '@playwright/test';
import { build } from 'esbuild';
import ts from 'typescript';
import { measureSize } from '../build/measure-size.mjs';
import { resolveJs, selectComponents } from '../src/js-distribution/resolve.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const catalog = JSON.parse(readFileSync(join(root, 'dist/manifest.json'), 'utf8'));
const selection = { mode: 'esm', components: ['button', 'tooltip'], scenarios: ['toggle-modal'], locale: 'pl' };
const selected = resolveJs(catalog, selection);
const full = resolveJs(catalog);
const fullEsmPath = 'dist/plossy.esm.min.js';
const readableEsmPath = 'dist/plossy.esm.js';
const prefix = `https://cdn.jsdelivr.net/npm/plossy@${catalog.version}/`;
const origin = 'http://js-distribution.test';
const scripts = (html) => [...html.matchAll(/<script (?:type="module" )?src="([^"]+)"/g)].map(([, src]) => src);
const markup = `
  <main>
    <button id="open" class="pl-button pl-button-primary" data-pl-toggle="target: #dialog">Otwórz</button>
    <dialog id="dialog" class="pl-modal" aria-labelledby="title" data-pl-modal>
      <div class="pl-modal-dialog"><div class="pl-modal-body">
        <h2 id="title">Modal</h2>
        <button id="tip" autofocus class="pl-button" data-pl-tooltip="Treść podpowiedzi">Podpowiedź</button>
      </div></div>
    </dialog>
    <input id="date" class="pl-input" data-pl-datepicker aria-label="Data">
  </main>`;

const test = base.extend({
  installedPackage: async ({}, use) => {
    const consumer = mkdtempSync(join(tmpdir(), 'plossy-distribution-'));
    try {
      installConsumer(consumer);
      const dir = join(consumer, 'node_modules/plossy');
      await use({ consumer, dir });
    } finally {
      rmSync(consumer, { recursive: true, force: true });
    }
  },
});

test('catalog resolves scenarios, static imports and locales without importing CSS-only components', () => {
  expect(resolveJs(catalog, { mode: 'esm', components: ['button', 'card'] })).toEqual({ entries: [], files: [] });
  expect(selected.entries.map(({ specifier }) => specifier)).toEqual([
    'plossy/locale/pl', 'plossy/modal', 'plossy/toggle', 'plossy/tooltip',
  ]);
  expect(selected.files).toHaveLength(new Set(selected.files).size);
  expect(resolveJs(catalog, { ...selection, components: [...selection.components, 'toggle', 'modal', 'tooltip'] })).toEqual(selected);
  expect(resolveJs(catalog, { mode: 'none', scenarios: selection.scenarios })).toEqual({ entries: [], files: [] });
  expect(() => resolveJs(catalog, { mode: 'esm', scenarios: ['constructor'] })).toThrow(/Unknown scenario/);
  expect(() => resolveJs(catalog, { mode: 'esm', components: ['../modal'] })).toThrow(/Unknown component/);
  expect(selectComponents(catalog, ['button'], ['toggle-modal']).map(({ css }) => css)).toEqual(['button', 'modal', 'toggle']);
  const offcanvas = resolveJs(catalog, { mode: 'esm', components: ['offcanvas'] });
  const modal = resolveJs(catalog, { mode: 'esm', components: ['modal'] });
  expect(modal.files.slice(1).every((path) => offcanvas.files.includes(path))).toBe(true);
});

test('npm exports and the Builder bundling recipe work from an installed tarball', async ({ installedPackage }) => {
  const { consumer, dir } = installedPackage;
  const installed = JSON.parse(readFileSync(join(dir, 'dist/manifest.json'), 'utf8'));
  expect(installed).toEqual(catalog);
  const verify = `
    import assert from 'node:assert/strict';
    import { api, getInstance } from 'plossy/core';
    import { modal } from 'plossy/modal';
    import { toggle } from 'plossy/toggle';
    import { tooltip } from 'plossy/tooltip';
    import 'plossy/locale/pl';
    assert.equal(import.meta.resolve('plossy/manifest.json').endsWith('/dist/manifest.json'), true);
    assert.equal(modal, api.modal);
    assert.equal(toggle, api.toggle);
    assert.equal(tooltip, api.tooltip);
    assert.equal(typeof getInstance, 'function');
  `;
  execFileSync(process.execPath, ['--input-type=module', '--eval', verify], { cwd: consumer });
  for (const path of selected.files) {
    const file = readFileSync(join(dir, path));
    const { imports, ...sizes } = catalog.js.files[path];
    const { minified: bytes, gzip, brotli } = measureSize(file);
    expect({ bytes, gzip, brotli }).toEqual(sizes);
  }

  writeFileSync(join(consumer, 'plossy-entry.js'), selected.entries.map(({ specifier }) => `import "${specifier}";`).join('\n'));
  writeFileSync(join(consumer, 'plossy-entry.css'), '@import "plossy/dist/plossy.min.css";');
  const options = { absWorkingDir: consumer, bundle: true, minify: true, format: 'esm', write: false, outdir: 'assets' };
  const bundled = await build({ ...options, entryPoints: ['plossy-entry.css', 'plossy-entry.js'], metafile: true });
  const expected = selected.files.map((path) => `node_modules/plossy/${path}`).sort();
  expect(Object.keys(bundled.metafile.inputs).filter((path) => path.endsWith('.js') && path.startsWith('node_modules/')).sort()).toEqual(expected);
  expect(bundled.outputFiles.map(({ path }) => path.split('/').at(-1)).sort()).toEqual(['plossy-entry.css', 'plossy-entry.js']);
});

function expectLicense(text, license, count, path) {
  const comments = [...text.matchAll(/^\/\*!\n([\s\S]*?)^ \*\//gm)]
    .map(([, body]) => body.replace(/^ \* ?/gm, ''));
  expect(comments.filter((comment) => comment.includes(license)), path).toHaveLength(count);
}

test('every installed split module has the published imports and a linked map to original sources', ({ installedPackage }) => {
  const { dir } = installedPackage;
  const project = readFileSync(join(dir, 'LICENSE'), 'utf8').trim();
  const icons = readFileSync(join(dir, 'dist/LICENSE-LUCIDE'), 'utf8').trim();
  const originalRoot = fileURLToPath(new URL('../', import.meta.url));
  let mappedCore = false;
  const bearingArtwork = new Set();
  for (const [path, { imports }] of Object.entries(catalog.js.files)) {
    const text = readFileSync(join(dir, path), 'utf8');
    const generated = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, false, ts.ScriptKind.JS);
    const dependencies = generated.statements.flatMap((statement) =>
      (ts.isImportDeclaration(statement) || ts.isExportDeclaration(statement)) && statement.moduleSpecifier
        ? [posix.normalize(posix.join(posix.dirname(path), statement.moduleSpecifier.text))] : []);
    expect([...new Set(dependencies)].sort(), path).toEqual([...new Set(imports)].sort());
    expect(dependencies.every((dependency) => Object.hasOwn(catalog.js.files, dependency)), path).toBe(true);

    const mapName = text.match(/^\/\/# sourceMappingURL=(.+)$/m)?.[1];
    expect(mapName, path).toBe(`${basename(path)}.map`);
    const payload = JSON.parse(readFileSync(join(dir, dirname(path), mapName), 'utf8'));
    expect(payload.version, path).toBe(3);
    const artwork = payload.sources.filter((source) => /\/src\/js\/(?:icons(?:-ui)?|components\/lightbox)\.js$/.test(source));
    artwork.forEach((source) => bearingArtwork.add(basename(source)));
    expectLicense(text, project, 1, path);
    expectLicense(text, icons, artwork.length ? 1 : 0, path);
    expect(payload.x_plossy_licenses, path).toEqual({ Plossy: project, ...(artwork.length ? { Lucide: icons } : {}) });
    if (!payload.sources.length) {
      expect(generated.statements.every((statement) => ts.isImportDeclaration(statement) || ts.isExportDeclaration(statement)), path).toBe(true);
      expect(payload.mappings, path).toBe('');
      continue;
    }
    expect(payload.mappings.length, path).toBeGreaterThan(0);
    const maps = new SourceMap(payload);
    for (const [index, source] of payload.sources.entries()) {
      if (!source.startsWith('../')) continue;
      expect(payload.sourcesContent[index], source).toBe(readFileSync(join(originalRoot, dirname(path), source), 'utf8'));
    }
    const needle = '[Plossy] register: invalid name';
    const marker = text.indexOf(needle);
    if (marker === -1) continue;
    const lines = text.slice(0, marker).split('\n');
    const original = maps.findEntry(lines.length - 1, lines.at(-1).length);
    expect(original.originalSource).toMatch(/\/src\/js\/core\.js$/);
    const coreSource = payload.sourcesContent[payload.sources.findIndex((source) => source.endsWith('/src/js/core.js'))];
    expect(coreSource.split('\n')[original.originalLine]).toContain(needle);
    mappedCore = true;
  }
  expect(mappedCore).toBe(true);
  expect([...bearingArtwork].sort()).toEqual(['icons-ui.js', 'icons.js', 'lightbox.js']);
});

test('installed standalone ES modules have the same exports, names and declarations', ({ installedPackage }) => {
  const { consumer, dir } = installedPackage;
  const verify = `
    import assert from 'node:assert/strict';
    import * as readable from 'plossy/${readableEsmPath}';
    import * as minified from 'plossy/${fullEsmPath}';
    import * as split from 'plossy';
    assert.deepEqual(Object.keys(minified), Object.keys(readable));
    assert.deepEqual(Object.keys(minified), Object.keys(split));
    for (const [name, value] of Object.entries(readable)) {
      assert.equal(typeof minified[name], typeof value, name);
      if (typeof value === 'function') {
        assert.equal(minified[name].name, value.name, name);
        assert.equal(minified[name].length, value.length, name);
      }
    }
    assert.equal(minified.default, minified.api);
    assert.equal(minified.default.version, readable.default.version);
    assert.deepEqual(minified.default.icons.names(), readable.default.icons.names());
    for (const name of minified.default.icons.names()) {
      assert.equal(minified.default.icons.get(name), readable.default.icons.get(name), name);
    }
  `;
  execFileSync(process.execPath, ['--input-type=module', '--eval', verify], { cwd: consumer });
  const declarations = [readableEsmPath, fullEsmPath].map((path) => readFileSync(join(dir, path.replace(/\.js$/, '.d.ts')), 'utf8'));
  expect(declarations[1]).toBe(declarations[0]);
  expect(declarations[1]).toContain("export * from './plossy.js'");
  const { minified: bytes, gzip, brotli } = measureSize(readFileSync(join(dir, fullEsmPath)));
  expect(catalog.js.fullEsm).toEqual({ path: fullEsmPath, specifier: `plossy/${fullEsmPath}`, bytes, gzip, brotli });
});

test('standalone bundles and linked maps carry the notices for their actual contents', ({ installedPackage }) => {
  const { dir } = installedPackage;
  const project = readFileSync(join(dir, 'LICENSE'), 'utf8').trim();
  const icons = readFileSync(join(dir, 'dist/LICENSE-LUCIDE'), 'utf8').trim();
  for (const file of ['plossy', 'plossy.min', 'plossy.esm', 'plossy.esm.min', 'plossy.bootstrap', 'plossy.bootstrap.min']) {
    const path = `dist/${file}.js`;
    const text = readFileSync(join(dir, path), 'utf8');
    const includesIcons = !file.startsWith('plossy.bootstrap');
    expectLicense(text, project, 1, path);
    expectLicense(text, icons, includesIcons ? 1 : 0, path);
    if (!file.endsWith('.min')) continue;
    expect(text.match(/^\/\/# sourceMappingURL=(.+)$/m)?.[1]).toBe(`${file}.js.map`);
    const map = JSON.parse(readFileSync(join(dir, `${path}.map`), 'utf8'));
    expect(map.x_plossy_licenses).toEqual({ Plossy: project, ...(includesIcons ? { Lucide: icons } : {}) });
    for (const [index, source] of map.sources.entries()) {
      expect(source).toMatch(/^\.\.\/src\/js\//);
      expect(map.sourcesContent[index], source).toBe(readFileSync(join(root, 'dist', source), 'utf8'));
    }
    if (path === fullEsmPath) {
      for (const [fragment, sourceName] of [
        ['[Plossy] register: invalid name', 'core.js'],
        ['M8 5.5v13a1', 'components/lightbox.js'],
      ]) {
        expect(text).toContain(fragment);
        const lines = text.slice(0, text.indexOf(fragment)).split('\n');
        const source = new SourceMap(map).findEntry(lines.length - 1, lines.at(-1).length);
        expect(source.originalSource).toBe(`../src/js/${sourceName}`);
        expect(readFileSync(join(root, source.originalSource.slice(3)), 'utf8').split('\n')[source.originalLine]).toContain(fragment);
      }
    }
  }
});

test('Builder keeps CSS and JS modes independent, restores settings and reports exact CDN bytes', async ({ page }) => {
  await page.goto('/builder/#style=toy&theme=dark&css=modules&component=button');
  const html = page.locator('[data-kreator-html]');
  const jsImports = page.locator('[data-kreator-npm-js]');
  const migration = page.locator('[data-kreator-markup-migration]');
  await expect(html).toContainText(`${prefix}dist/plossy.min.js`);
  await page.locator('#k-css-mode input[value=full]').check();
  await page.locator('#k-js-mode input[value=esm]').check();
  await expect(page.getByRole('checkbox', { name: 'button', exact: true })).toHaveAccessibleDescription('CSS');
  await expect(page.getByRole('checkbox', { name: 'tooltip', exact: true })).toHaveAccessibleDescription('Has a JS module');
  await page.locator('#k-js-scenarios input[value=toggle-modal]').check();
  await page.locator('#k-css-components input[value=tooltip]').check();
  await expect(html).toContainText(`${prefix}dist/plossy.min.css`);
  await expect(html).toContainText('dist/esm/modal.js');
  await expect(html).not.toContainText('dist/esm/button.js');
  await expect(jsImports).toContainText('import "plossy/toggle";');
  await expect(migration).toBeVisible();
  await expect(migration.getByRole('link')).toHaveAttribute('href', '/docs/guides/migration/#tooltip-popover-notification');
  await page.reload();
  await expect(page.locator('#k-js-scenarios input[value=toggle-modal]')).toBeChecked();
  const measured = resolveJs(catalog, { ...selection, locale: 'en' });
  expect(scripts(await html.textContent())).toEqual(measured.entries.map(({ path }) => prefix + path));
  for (const metric of ['files', 'bytes', 'gzip', 'brotli']) {
    const actual = metric === 'files' ? measured.files.length : measured.files.reduce((sum, path) => sum + catalog.js.files[path][metric], 0);
    await expect(page.locator(`[data-js-size="${metric}"] [data-js-size-selected]`))
      .toHaveText(new Intl.NumberFormat('en').format(actual) + (metric === 'files' ? '' : ' B'));
  }
  await expect(page.locator('[data-kreator-js-command]')).toContainText('node build/js-sizes.mjs');
  await page.locator('#k-css-mode input[value=modules]').check();
  await expect(html).toContainText('dist/css/components/modal.css');
  await page.locator('#k-js-mode input[value=none]').check();
  await expect(migration).toBeHidden();
  await expect(html).not.toContainText('<script');
  await expect(html).toContainText('dist/css/components/modal.css');
  await expect(page.locator('[data-kreator-npm-command]')).not.toContainText('plossy-entry.js');
  await page.reload();
  await expect(page.locator('#k-js-mode input[value=none]')).toBeChecked();
  await expect(html).not.toContainText('<script');

  const params = new URLSearchParams({ style: 'soft', theme: 'light', css: 'full', js: 'esm' });
  for (const id of Object.keys(catalog.components)) params.append('component', id);
  await page.goto(`/builder/#${params}`);
  await expect(page.locator('[data-kreator-js-verdict]')).toContainText('The full bundle is smaller');
  await page.goto(`/pl/kreator/#${params}`);
  await expect(page.locator('[data-kreator-js-verdict]')).toContainText('Pełny pakiet JavaScript zajmuje mniej bajtów');
});

test('exact Builder CDN export matches all full bundles in a nested layer', async ({ page, context, installedPackage }) => {
  await page.goto('/pl/kreator/#style=toy&theme=dark&accent=ink&css=modules&selectAccents=1&js=esm&scenario=toggle-modal&component=tooltip&component=datepicker');
  const html = page.locator('[data-kreator-html]');
  await expect(html).toContainText('dist/esm/locale/pl.js');
  const exact = await html.textContent();
  const recipe = resolveJs(catalog, { ...selection, components: ['tooltip', 'datepicker'] });
  expect(scripts(exact)).toEqual(recipe.entries.map(({ path }) => prefix + path));
  const reference = exact.replace(/<link rel="stylesheet" href="[^"]+">/g, '')
    .replace('</head>', `<link rel="stylesheet" href="${prefix}dist/plossy.min.css"></head>`)
    .replace(/<script type="module" src="[^"]+"><\/script>/g, '');
  const fullHtml = (path, type) => reference.replace('</head>', `<script ${type} src="${prefix}${path}"></script></head>`);
  const variants = [
    { html: fullHtml(full.entries[0].path, 'defer'), files: full.files },
    { html: exact, files: recipe.files },
    ...[readableEsmPath, fullEsmPath].map((path) => ({ html: fullHtml(path, 'type="module"'), files: [path] })),
  ];
  const results = [];
  const backgrounds = [];
  for (const variant of variants) {
    const exported = await context.newPage();
    await exported.emulateMedia({ reducedMotion: 'reduce' });
    const received = [];
    const errors = [];
    exported.on('pageerror', (error) => errors.push(error.message));
    await exported.route(`${prefix}**`, async (route) => {
      const path = route.request().url().slice(prefix.length);
      const css = path.endsWith('.css');
      if (!css) received.push(path);
      const body = readFileSync(join(installedPackage.dir, path), 'utf8');
      await route.fulfill({ contentType: css ? 'text/css' : 'text/javascript', headers: { 'Access-Control-Allow-Origin': '*' }, body });
    });
    await exported.route(`${origin}/`, (route) => route.fulfill({
      contentType: 'text/html; charset=utf-8',
      body: `<!doctype html>${variant.html}<body>${markup}</body></html>`,
    }));
    await exported.goto(origin);
    backgrounds.push(await exported.locator('#open').evaluate((button) => getComputedStyle(button).backgroundColor));
    await exported.locator('#open').press('Enter');
    await expect(exported.locator('#tip')).toBeFocused();
    await expect(exported.locator('html')).toHaveClass(/pl-scroll-lock/);
    await expect(exported.getByRole('tooltip')).toBeVisible();
    const tooltipColors = () => exported.getByRole('tooltip').evaluate((tip) => {
      const css = getComputedStyle(tip);
      return [css.color, css.backgroundColor, css.getPropertyValue('--pl-primary'), Boolean(tip.closest('dialog:modal'))];
    });
    const dark = await tooltipColors();
    await exported.evaluate(() => { document.documentElement.dataset.plTheme = 'light'; });
    await expect.poll(tooltipColors).not.toEqual(dark);
    results.push([dark, await tooltipColors()]);
    await exported.keyboard.press('Escape');
    await expect(exported.getByRole('tooltip')).toBeHidden();
    await expect(exported.locator('dialog')).toBeVisible();
    await exported.keyboard.press('Escape');
    await expect(exported.locator('#open')).toBeFocused();
    await expect(exported.locator('html')).not.toHaveClass(/pl-scroll-lock/);
    await exported.locator('#date').click();
    await expect(exported.getByRole('button', { name: /poprzedni miesiąc/i })).toBeVisible();
    expect(received.toSorted()).toEqual(variant.files.toSorted());
    expect(errors).toEqual([]);
    await exported.close();
  }
  expect(results.slice(1)).toEqual([results[0], results[0], results[0]]);

  await page.locator('#k-js-mode input[value=none]').check();
  const cssOnlyCode = await html.textContent();
  expect(scripts(cssOnlyCode)).toEqual([]);
  const cssOnly = await context.newPage();
  const jsRequests = [];
  cssOnly.on('request', (request) => {
    if (request.resourceType() === 'script') jsRequests.push(request.url());
  });
  await cssOnly.route(`${prefix}**/*.css`, (route) => route.fulfill({
    path: join(installedPackage.dir, route.request().url().slice(prefix.length)), contentType: 'text/css',
  }));
  await cssOnly.route(`${origin}/`, (route) => route.fulfill({
    contentType: 'text/html; charset=utf-8',
    body: `<!doctype html>${cssOnlyCode}<body>${markup}</body></html>`,
  }));
  await cssOnly.goto(origin);
  await expect(cssOnly.locator('#open')).toHaveCSS('background-color', backgrounds[0]);
  await cssOnly.locator('#open').press('Enter');
  await expect(cssOnly.locator('dialog')).toBeHidden();
  expect(jsRequests).toEqual([]);
});
