import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';
import { build } from 'esbuild';
import { expect, test } from '@playwright/test';
import { compile, compileString } from 'sass';
import { resolveCss } from 'plossy/css/resolve';
import { cssCatalog } from '../build/css-catalog.mjs';
import { resolveFromManifest } from '../src/css/resolve.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const manifest = JSON.parse(readFileSync(new URL('../dist/css/manifest.json', import.meta.url)));
const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
const css = (file) => readFileSync(join(root, file), 'utf8');
const paths = (selection) => resolveCss(selection).map(({ path }) => path);
const full = ['dist/plossy.min.css'];
const lean = { components: ['modal'], presets: manifest.presets };
const fullForm = { components: ['modal', 'form', 'button'], presets: manifest.presets };
const seed = ['dist/css/base.css', 'dist/css/components/button.css', 'dist/css/components/close.css',
  'dist/css/components/form-fields.css', 'dist/css/components/modal.css', 'dist/css/shared.css'];

test('CSS resolver orders and deduplicates transitive dependencies, presets and utilities', () => {
  expect(paths({ components: ['modal', 'button', 'modal'], presets: ['soft', 'toy', 'flat', 'toy'] }))
    .toEqual([...seed, 'dist/presets/flat.min.css', 'dist/presets/toy.min.css']);
  const form = paths(fullForm);
  expect(form.filter((file) => file.endsWith('form-fields.css'))).toHaveLength(1);
  expect(form.filter((file) => file.endsWith('form-extras.css'))).toHaveLength(1);
  expect(form.filter((file) => !file.endsWith('form-extras.css'))).toEqual(paths(lean));
  expect(paths({ components: ['scrollspy', 'toggle', 'sticky'], utilities: ['animation', 'margin', 'utility'] }))
    .toEqual(['base', 'components/sticky', 'utilities/margin', 'utilities/utility', 'utilities/animation',
      'utilities/inverse', 'utilities/hidden'].map((name) => `dist/css/${name}.css`));
  expect(paths({ components: ['sticky'], utilities: 'all' })).toEqual(['dist/css/base.css', 'dist/css/components/sticky.css', 'dist/css/utilities.css']);
  expect(paths({ components: ['slideshow', 'notification', 'popover'] }).filter((file) => file.includes('/components/')))
    .toEqual(['close', 'icon', 'popover', 'notification', 'slider', 'slideshow'].map((name) => `dist/css/components/${name}.css`));
  const presets = ['glass', 'toy'];
  const utilities = ['utility', 'margin'];
  const composition = paths({ components: ['modal', 'notification', 'form'], presets, utilities });
  for (const components of [['form', 'modal', 'notification'], ['notification', 'form', 'modal', 'modal']]) {
    expect(paths({ components, presets: [...presets].reverse(), utilities: [...utilities].reverse() })).toEqual(composition);
  }
  for (const fragment of ['base', 'close', 'form-fields', 'icon']) {
    expect(composition.filter((file) => file.endsWith(`/${fragment}.css`))).toHaveLength(1);
  }
  expect(paths({ components: [...manifest.components].reverse(), presets: [...manifest.presets].reverse(), utilities: 'all' }))
    .toEqual(paths({ components: manifest.components, presets: manifest.presets, utilities: 'all' }));
  expect(() => resolveCss({ components: ['../modal'] })).toThrow(/Unknown CSS component/);
  expect(() => resolveCss({ presets: ['constructor'] })).toThrow(/Unknown CSS preset/);
  expect(() => resolveCss({ utilities: ['__proto__'] })).toThrow(/Unknown CSS utility/);
  expect(() => resolveCss({ components: 'modal' })).toThrow(/must be an array/);
  const cyclic = structuredClone(manifest);
  cyclic.entries.button.requires.push('modal');
  expect(() => resolveFromManifest(cyclic, { components: ['modal'] })).toThrow(/Circular CSS dependency/);
});

test('production npm CSS exports resolve in a bundler, preserving the order of every module', async () => {
  const assets = resolveCss({ components: manifest.components, presets: manifest.presets, utilities: manifest.utilities });
  expect(new Set(assets.map(({ path }) => path)).size).toBe(assets.length);
  expect(fileURLToPath(import.meta.resolve('plossy/css/manifest.json'))).toBe(join(root, 'dist/css/manifest.json'));
  expect(assets.every(({ path, specifier }) => existsSync(join(root, path)) && fileURLToPath(import.meta.resolve(specifier)) === join(root, path))).toBe(true);
  const imports = assets.map(({ specifier }) => `@import "${specifier}";`).join('\n');
  const result = await build({ absWorkingDir: root, stdin: { contents: imports, loader: 'css', sourcefile: 'entry.css', resolveDir: root },
    bundle: true, minify: true, write: false, metafile: true });
  expect(result.metafile.inputs['entry.css'].imports.map(({ path }) => path))
    .toEqual(assets.map(({ path }) => relative(root, join(root, path))));
  const form = await build({
    absWorkingDir: root,
    stdin: { contents: '@import "plossy/css/components/form.css";', loader: 'css', resolveDir: root },
    bundle: true, write: false, metafile: true,
  });
  expect(form.metafile.inputs['dist/css/components/form.css'].imports.map(({ path }) => path))
    .toEqual(['dist/css/components/form-fields.css', 'dist/css/components/form-extras.css']);

  const { sources } = cssCatalog();
  const importsInSassOrder = assets.flatMap(({ path }) => {
    const file = path.slice('dist/'.length);
    return file.startsWith('presets/') ? ['styles/' + file.slice('presets/'.length, -'.min.css'.length)] : sources[file];
  });
  const scss = join(root, 'src/scss');
  const assembled = compileString(importsInSassOrder.map((file, i) => `@use '${file}' as part${i};`).join('\n'), { loadPaths: [scss] }).css;
  expect(digest(assembled)).toBe(digest(compile(join(scss, 'plossy.scss')).css));
});

const origin = 'http://css-modules.test';
const MODAL = `<main style="width:min(90vw,640px);margin:2rem auto;min-height:1200px">
  <h1>Account settings</h1>
  <button id="open" class="pl-button pl-button-primary" data-pl-modal-open="#dialog">Settings</button>
  <button id="prompt" class="pl-button pl-button-soft pl-button-primary">Prompt</button>
  <section id="nested" data-pl-style="toy" data-pl-theme="light" data-pl-accent="custom"
     style="--pl-accent-l:.32;--pl-accent-c:0;--pl-accent-h:0;--pl-control-h:3.25rem">
    <button id="local" class="pl-button pl-button-primary">Local override</button>
    <span class="pl-light"><button id="inverse" class="pl-button pl-button-secondary">Inverted</button></span>
  </section>
  <button class="pl-button pl-disabled" aria-disabled="true" id="disabled">Unavailable</button>
  <dialog id="dialog" class="pl-modal pl-modal-center" data-pl-modal aria-labelledby="title">
    <div class="pl-modal-dialog"><header class="pl-modal-header">
      <h2 class="pl-modal-title" id="title">Settings</h2><button class="pl-close" data-pl-modal-close aria-label="Close settings"></button>
    </header><div class="pl-modal-body"><input class="pl-input" autofocus id="field" aria-label="Display name"></div></div>
  </dialog>
</main>`;
const ESM_MODAL = `<script type="module">
  import { api } from '/dist/esm/core.js';
  import '/dist/esm/modal.js';
  window.Plossy = api;
  document.querySelector('#prompt').onclick = () => {
    window.response = api.modal.prompt('Display name', 'Plossy', {title:'Edit name'});
  };
</script>`;

const links = (files) => files.map((name) => `<link rel="stylesheet" href="/${name}">`).join('\n');

async function display(page, styles, markup, script = '<script src="/dist/plossy.min.js"></script>') {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route(`${origin}/**`, (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname === '/') return route.fulfill({ contentType: 'text/html',
      body: `<!doctype html><html lang="en" data-pl-theme="light"><head><meta charset="utf-8">${links(styles)}</head><body>${markup}${script}</body></html>` });
    const path = pathname.slice(1);
    if (!path.startsWith('dist/')) return route.fulfill({ status: 404 });
    return route.fulfill({ contentType: path.endsWith('.css') ? 'text/css' : 'text/javascript', body: css(path) });
  });
  await page.goto(origin);
  await page.waitForFunction(() => window.Plossy);
  return errors;
}

function chooseLook(page, style, theme, dir = 'ltr') {
  return page.evaluate(({ style, theme, dir }) => {
    Object.assign(document.documentElement.dataset, { plStyle: style, plTheme: theme, plAccent: 'moss' });
    document.documentElement.dir = dir;
  }, { style, theme, dir });
}

async function appearance(page, selector) {
  await page.evaluate(async () => {
    // Let pending theme and focus transitions register before waiting for them.
    void document.body.getBoundingClientRect();
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const finite = document.getAnimations().filter((animation) => Number.isFinite(animation.effect?.getTiming().iterations));
    await Promise.allSettled(finite.map((animation) => animation.finished));
  });
  return page.locator(selector).evaluateAll((elements) => elements.map((el) => {
    const properties = ['display', 'color', 'background-color', 'background-image', 'border', 'border-radius',
      'box-shadow', 'outline', 'font', 'padding', 'width', 'height', 'opacity', 'pointer-events', 'transition-duration',
      'color-scheme', 'direction', 'backdrop-filter', '--pl-primary', '--pl-dur-2'];
    const style = getComputedStyle(el);
    const pseudo = getComputedStyle(el, el.matches('dialog') ? '::backdrop' : '::before');
    return [properties.map((name) => style.getPropertyValue(name)), pseudo.content, pseudo.backgroundColor, pseudo.borderColor];
  }));
}

const digest = (buffer) => createHash('sha256').update(buffer).digest('hex');
const screenshot = async (page) => digest(await page.screenshot({ animations: 'disabled', caret: 'hide' }));

test('minimal Modal matches the full CSS in every preset and theme and keeps keyboard and prompt behavior', async ({ context }) => {
  const reference = await context.newPage();
  const module = await context.newPage();
  const pages = [reference, module];
  for (const page of pages) await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = await Promise.all([display(reference, full, MODAL, ESM_MODAL), display(module, paths(lean), MODAL, ESM_MODAL)]);
  for (const style of manifest.presets) {
    for (const theme of ['light', 'dark']) {
      for (const page of pages) {
        await chooseLook(page, style, theme, theme === 'dark' ? 'rtl' : 'ltr');
        await page.locator('#open').focus();
      }
      const buttons = '#open, #prompt, #local, #inverse, #disabled';
      expect(await appearance(module, buttons), `${style}/${theme}`).toEqual(await appearance(reference, buttons));
    }
  }
  for (const page of pages) {
    await chooseLook(page, 'glass', 'dark', 'rtl');
    await page.locator('#open').press('Enter');
    await expect(page.locator('#field')).toBeFocused();
    await expect(page.locator('html')).toHaveClass(/pl-scroll-lock/);
  }
  const dialog = ':modal, .pl-modal-dialog, .pl-modal-header, .pl-close, #field';
  expect(await appearance(module, dialog)).toEqual(await appearance(reference, dialog));
  expect(await screenshot(module)).toBe(await screenshot(reference));
  for (const page of pages) {
    await page.keyboard.press('Escape');
    await expect(page.locator('#open')).toBeFocused();
    await page.locator('#prompt').press('Enter');
    await expect(page.locator(':modal input')).toBeFocused();
  }
  expect(await appearance(module, ':modal input, :modal button')).toEqual(await appearance(reference, ':modal input, :modal button'));
  for (const page of pages) {
    await page.locator(':modal input').fill('Saved');
    await page.locator(':modal input').press('Enter');
    expect(await page.evaluate(() => window.response)).toBe('Saved');
    await expect(page.locator('html')).not.toHaveClass(/pl-scroll-lock/);
  }
  expect(errors).toEqual([[], []]);
});

const COMPOSITION = `<main>
  <button id="notify" type="button" class="pl-button" data-pl-notification="Saved" data-pl-notification-options="status: success; timeout: 0">Notify</button>
  <button id="help" type="button" class="pl-button" data-pl-tooltip="More information">Help</button>
  <form id="form" data-pl-form-validate>
    <label for="city">City</label><select class="pl-select" name="city" id="city" required data-pl-combobox><option value="">Choose</option><option value="krk">Kraków</option></select>
  </form>
  <div class="pl-slideshow" data-pl-slideshow="animation: fade">
    <ul class="pl-slideshow-items"><li>Slide A</li><li>Slide B</li></ul>
    <ul class="pl-slideshow-nav" data-pl-slideshow-nav></ul>
  </div>
  <div class="pl-display-block" hidden id="hidden">Hidden</div>
</main>`;

test('independent utilities and widget recipes match full CSS during composed interactions', async ({ context }) => {
  const reference = await context.newPage();
  const module = await context.newPage();
  const selections = { components: ['button', 'form', 'combobox', 'notification', 'tooltip', 'slideshow'], utilities: ['utility', 'animation'], presets: ['glass'] };
  for (const page of [reference, module]) await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = await Promise.all([display(reference, full, COMPOSITION), display(module, paths(selections), COMPOSITION)]);
  for (const page of [reference, module]) {
    await chooseLook(page, 'glass', 'dark');
    await page.locator('#notify').click();
    await expect(page.getByText('Saved')).toBeVisible();
    await page.locator('#notify').press('Tab');
    await expect(page.locator('#help')).toBeFocused();
    await expect(page.getByRole('tooltip')).toBeVisible();
    await expect(page.locator('#hidden')).toBeHidden();
  }
  expect(await appearance(module, '.pl-notification-message, .pl-notification-icon, .pl-close, .pl-tooltip, .pl-slideshow li, .pl-slideshow-nav'))
    .toEqual(await appearance(reference, '.pl-notification-message, .pl-notification-icon, .pl-close, .pl-tooltip, .pl-slideshow li, .pl-slideshow-nav'));
  for (const page of [reference, module]) {
    await page.evaluate(() => Plossy.formValidate('#form').validate());
    const combo = page.getByRole('combobox');
    await expect(combo).toHaveAttribute('aria-invalid', 'true');
    await combo.press('ArrowDown');
    await page.getByRole('option', { name: 'Kraków' }).click();
    expect(await page.evaluate(() => [...new FormData(document.getElementById('form'))])).toEqual([['city', 'krk']]);
  }
  expect(await appearance(module, '.pl-combobox-control, .pl-combobox-input'))
    .toEqual(await appearance(reference, '.pl-combobox-control, .pl-combobox-input'));
  expect(errors).toEqual([[], []]);
});

test('Builder restores a modular share link and its exact CDN export works in isolation', async ({ page, browser }) => {
  await page.goto('/builder/#style=toy&theme=dark&accent=plum');
  await expect(page.locator('[data-kreator-html]')).toContainText('dist/plossy.core.min.css');
  await page.locator('#k-css-mode input[value=modules]').check();
  for (const name of ['modal', 'button']) {
    await page.locator(`#k-css-components input[value="${name}"]`).check();
  }
  for (const name of ['glass', 'flat']) {
    await page.locator(`#k-css-presets input[value="${name}"]`).check();
  }
  await page.locator('#k-css-utilities input[value=all]').check();
  await expect(page.locator('[data-kreator-html]')).toContainText('dist/css/utilities.css');
  const exported = await page.locator('[data-kreator-html]').textContent();
  const expected = paths({ components: ['modal', 'button'], presets: ['toy', 'glass', 'flat'], utilities: 'all' });
  const prefix = `https://cdn.jsdelivr.net/npm/plossy@${pkg.version}/`;
  expect([...exported.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(([, url]) => url)).toEqual(expected.map((name) => prefix + name));
  const clean = await browser.newContext({ reducedMotion: 'reduce' });
  try {
    const shared = await clean.newPage();
    const url = new URL(page.url());
    const params = new URLSearchParams(url.hash.slice(1));
    params.append('component', '../invalid');
    params.append('preset', '../invalid');
    url.hash = params.toString();
    await shared.goto(url.href);
    await expect(shared.locator('#k-css-mode input[value=modules]')).toBeChecked();
    await expect(shared.locator('#k-css-components input:checked')).toHaveCount(2);
    for (const name of ['button', 'modal']) {
      await expect(shared.locator(`#k-css-components input[value=${name}]`)).toBeChecked();
    }
    await expect(shared.locator('[data-kreator-html]')).toHaveText(exported);
    await shared.goto(new URL('/builder/#style=toy&theme=dark&accent=plum', url).href);
    await expect(shared.locator('#k-css-mode input[value=core]')).toBeChecked();
    await expect(shared.locator('[data-kreator-html]')).toContainText('dist/plossy.core.min.css');

    const isolated = await clean.newPage();
    const received = [];
    await isolated.route(`${prefix}**`, (route) => {
      const path = route.request().url().slice(prefix.length);
      if (![...expected, 'dist/plossy.min.js'].includes(path)) return route.fulfill({ status: 404 });
      received.push(path);
      return route.fulfill({ body: css(path), contentType: path.endsWith('.css') ? 'text/css' : 'text/javascript' });
    });
    await isolated.route(origin + '/', (route) => route.fulfill({ contentType: 'text/html; charset=utf-8',
      body: `<!doctype html>${exported}<body>${MODAL}</body></html>` }));
    await isolated.goto(origin);
    expect(received.toSorted()).toEqual([...expected, 'dist/plossy.min.js'].toSorted());
    await isolated.locator('#open').press('Enter');
    await expect(isolated.locator('#field')).toBeFocused();
    await expect(isolated.locator('html')).toHaveAttribute('data-pl-accent', 'plum');
    await isolated.keyboard.press('Escape');
    await expect(isolated.locator('#open')).toBeFocused();
  } finally { await clean.close(); }
});

test('Builder compares the unique CDN files with the full stylesheet in all three size formats', async ({ page }) => {
  const actual = (path) => {
    const bytes = readFileSync(join(root, path));
    return {
      minified: bytes.length,
      gzip: gzipSync(bytes, { level: 9 }).length,
      brotli: brotliCompressSync(bytes, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).length,
    };
  };
  const baseline = actual('dist/plossy.min.css');
  const details = page.locator('[data-kreator-css-combined]');
  const verdict = page.locator('[data-kreator-css-verdict]');

  async function check(assets, locale) {
    const number = new Intl.NumberFormat(locale);
    const row = (key) => page.locator(`[data-css-size="${key}"]`);
    const selected = row('files').locator('[data-css-size-selected]');
    await expect(selected).toHaveText(number.format(assets.length));
    await expect(row('files').locator('[data-css-size-full]')).toHaveText('1');
    const sizes = assets.map(actual);
    for (const [key, full] of Object.entries(baseline)) {
      const cdn = sizes.reduce((sum, size) => sum + size[key], 0);
      await expect(row(key).locator('[data-css-size-selected]')).toHaveText(`${number.format(cdn)} B`);
      await expect(row(key).locator('[data-css-size-full]')).toHaveText(`${number.format(full)} B`);
    }
  }

  await page.goto('/builder/#style=glass&theme=light&accent=default');
  await check(['dist/plossy.core.min.css', 'dist/presets/glass.min.css'], 'en');
  await expect(details).toBeHidden();

  await page.locator('#k-css-mode input[value=modules]').check();
  for (const name of ['modal', 'button']) {
    await page.locator(`#k-css-components input[value="${name}"]`).check();
  }
  for (const name of ['glass', 'toy']) {
    await page.locator(`#k-css-presets input[value="${name}"]`).check();
  }
  const assets = paths({ components: ['modal', 'button'], presets: ['glass', 'toy'] });
  await check(assets, 'en');
  await expect(verdict).toBeEmpty();
  await details.locator('summary').click();
  const command = await details.locator('code').textContent();
  const selection = command.match(/^node build\/css-sizes\.mjs '([^']+)'$/)?.[1];
  expect(JSON.parse(selection)).toEqual({ components: ['button', 'modal'], presets: ['glass', 'toy'], utilities: 'minimal' });
  const { cdn, bundled, full } = JSON.parse(execFileSync(process.execPath, ['build/css-sizes.mjs', selection], { cwd: root, encoding: 'utf8' }));
  expect(cdn.gzip).toBe(assets.map(actual).reduce((sum, file) => sum + file.gzip, 0));
  expect(bundled.gzip).toBeLessThan(cdn.gzip);
  expect(bundled.brotli).toBeLessThan(cdn.brotli);
  expect(full).toEqual(baseline);

  for (const name of manifest.components) {
    await page.locator(`#k-css-components input[value="${name}"]`).check();
  }
  for (const name of manifest.presets.filter((name) => name !== 'soft')) {
    await page.locator(`#k-css-presets input[value="${name}"]`).check();
  }
  await page.locator('#k-css-utilities input[value=all]').check();
  const complete = paths({ components: manifest.components, presets: manifest.presets, utilities: 'all' });
  await check(complete, 'en');
  await expect(verdict).toContainText('The full bundle is smaller');
  await expect(verdict).toContainText('gzip');
  await expect(verdict).toContainText('Brotli');

  await page.goto('/pl/kreator/#style=glass&theme=light&accent=default&css=modules&component=modal&component=button&preset=toy&preset=glass');
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole('table', { name: 'Rozmiar CSS Plossy' })).toBeVisible();
  await check(assets, 'pl');
  await expect(verdict).toBeEmpty();
  await expect.poll(() => page.locator('[data-kreator-css-size]').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
});

test('explicit accent selection resolves canonical package exports and distinguishes omission from empty', () => {
  expect(paths()).toEqual(['dist/css/base.css', 'dist/css/shared.css']);
  expect(paths({ accents: [] })).toEqual(['dist/css/base-selective.css', 'dist/css/shared.css']);
  const assets = resolveCss({ components: ['button'], accents: ['ink', 'moss', 'ink'] });
  expect(assets.map(({ path }) => path)).toEqual([
    'dist/css/base-selective.css', 'dist/css/accents/moss.css', 'dist/css/accents/ink.css',
    'dist/css/components/button.css', 'dist/css/shared.css',
  ]);
  for (const { path, specifier } of assets) {
    expect(fileURLToPath(import.meta.resolve(specifier))).toBe(join(root, path));
  }
  expect(() => resolveCss({ accents: null })).toThrow(/must be an array/);
  expect(() => resolveCss({ accents: ['custom'] })).toThrow(/Unknown CSS accent/);
  expect(() => resolveCss({ accents: ['../ink'] })).toThrow(/Unknown CSS accent/);
});

test('selective accents retain rendered colors, contrast and context across nested scopes and generated overlays', async ({ context }) => {
  const reference = await context.newPage();
  const selective = await context.newPage();
  const pages = [reference, selective];
  const accents = ['ink', 'moss', 'coral'];
  const markup = `<button id="root" class="pl-button pl-button-primary">Root</button>
    <section id="outer" data-pl-style="toy" data-pl-theme="dark" data-pl-accent="ink" dir="rtl">
      <button id="local-ink" class="pl-button pl-button-primary">Ink</button>
      <section id="inner" data-pl-style="glass" data-pl-theme="light">
        <button id="inherited" class="pl-button pl-button-primary">Inherited context</button>
        <button id="custom" class="pl-button pl-button-primary" data-pl-accent="custom"
          style="--pl-accent-l:.46;--pl-accent-c:.1;--pl-accent-h:250">Custom</button>
        <button id="tip" class="pl-button pl-button-primary" data-pl-tooltip="Local tooltip">Local tooltip</button>
      </section>
      <button id="prompt" class="pl-button pl-button-primary">Prompt</button>
    </section>`;
  const selection = { accents, components: ['button', 'tooltip', 'modal'], presets: manifest.presets };
  for (const page of pages) await page.emulateMedia({ reducedMotion: 'reduce' });
  await Promise.all([display(reference, full, markup), display(selective, paths(selection), markup)]);
  for (const page of pages) {
    await page.evaluate(() => {
      document.querySelector('#prompt').onclick = () => { void Plossy.modal.prompt('Name', 'Plossy'); };
    });
  }

  const compare = async (selector) => expect(await appearance(selective, selector)).toEqual(await appearance(reference, selector));
  for (const style of manifest.presets) {
    for (const theme of ['light', 'dark']) {
      for (const accent of [null, ...accents]) {
        for (const page of pages) {
          await page.evaluate(({ style, theme, accent }) => {
            const root = document.documentElement;
            Object.assign(root.dataset, { plStyle: style, plTheme: theme });
            if (accent) root.dataset.plAccent = accent;
            else delete root.dataset.plAccent;
            document.querySelector('#outer').dataset.plTheme = theme;
            document.querySelector('#inner').dataset.plTheme = theme === 'dark' ? 'light' : 'dark';
          }, { style, theme, accent });
        }
        await compare('#root, #local-ink, #inherited, #custom, #tip');
        if (accent === 'ink') {
          const samples = await selective.locator('#root, #local-ink').evaluateAll((buttons) => buttons.map((button) => {
            const css = getComputedStyle(button);
            const ctx = document.createElement('canvas').getContext('2d');
            const luminance = (color) => {
              ctx.fillStyle = color;
              ctx.fillRect(0, 0, 1, 1);
              return Array.from(ctx.getImageData(0, 0, 1, 1).data).slice(0, 3).reduce((sum, channel, i) => {
                const v = channel / 255;
                return sum + [0.2126, 0.7152, 0.0722][i] * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
              }, 0);
            };
            const ends = [luminance(css.color), luminance(css.backgroundColor)].sort((a, b) => a - b);
            return [Number(css.getPropertyValue('--pl-accent-l')), (ends[1] + 0.05) / (ends[0] + 0.05)];
          }));
          for (const [lightness, contrast] of samples) {
            expect(lightness).toBe(theme === 'dark' ? 0.84 : 0.27);
            expect(contrast).toBeGreaterThanOrEqual(4.5);
          }
        }
      }
    }
  }

  for (const colorScheme of ['light', 'dark']) {
    for (const page of pages) {
      await page.emulateMedia({ colorScheme });
      await page.evaluate(() => {
        document.documentElement.dataset.plTheme = 'auto';
        document.documentElement.dataset.plAccent = 'ink';
      });
    }
    await compare('#root, #local-ink, #inherited, #custom');
    expect(await selective.locator('#root').evaluate((button) =>
      Number(getComputedStyle(button).getPropertyValue('--pl-accent-l'))
    )).toBe(colorScheme === 'dark' ? 0.84 : 0.27);
  }

  for (const page of pages) {
    await page.locator('#tip').focus();
    await expect(page.getByRole('tooltip')).toBeVisible();
  }
  await compare('.pl-tooltip');
  for (const page of pages) {
    await page.evaluate(() => {
      const inner = document.querySelector('#inner');
      inner.dataset.plAccent = 'ink';
      inner.dataset.plTheme = 'light';
      inner.style.setProperty('--pl-radius-md', '19px');
    });
  }
  await compare('.pl-tooltip, #tip');
  for (const page of pages) {
    await page.keyboard.press('Escape');
    await expect(page.getByRole('tooltip')).toBeHidden();
    await page.locator('#prompt').press('Enter');
    await expect(page.locator(':modal input')).toBeFocused();
  }
  await compare(':modal, :modal input, :modal button');
  expect(await screenshot(selective)).toBe(await screenshot(reference));
  for (const page of pages) {
    await page.keyboard.press('Escape');
    await expect(page.locator('#prompt')).toBeFocused();
    await expect(page.locator('html')).not.toHaveClass(/pl-scroll-lock/);
  }
});

test('Builder serializes empty and explicit accent module selections while keeping legacy custom links', async ({ page }) => {
  const tags = page.locator('[data-kreator-html]');
  await page.goto('/builder/#style=toy&theme=dark&accent=default&css=modules');
  await expect(tags).toContainText('dist/css/base.css');
  await page.getByRole('switch', { name: 'Select accent modules' }).check();
  await expect(tags).toContainText('dist/css/base-selective.css');
  await expect(tags).not.toContainText('dist/css/accents/');
  await page.reload();
  await expect(tags).toContainText('dist/css/base-selective.css');
  await expect(tags).not.toContainText('dist/css/accents/');
  await page.locator('#k-accent input[value=ink]').check();
  await page.locator('#k-css-accents input[value=plum]').check();
  await expect(tags).toContainText('dist/css/accents/ink.css');
  await expect(tags).toContainText('dist/css/accents/plum.css');
  await page.reload();
  await expect(tags).toContainText('dist/css/accents/ink.css');
  await expect(tags).toContainText('dist/css/accents/plum.css');
  await page.locator('input[name=accentOn]').check();
  await expect(page.locator('#k-l')).toHaveValue('0.84');
  await page.reload();
  await expect(page.locator('#k-l')).toHaveValue('0.84');
  await expect(tags).not.toContainText('dist/css/accents/ink.css');
  await page.locator('input[name=accentOn]').uncheck();
  await expect(tags).toContainText('dist/css/accents/ink.css');
  await page.goto('/builder/#style=toy&theme=dark&accentOn=1&h=132&css=modules');
  await expect(tags).toContainText('data-pl-accent="custom"');
  await expect(tags).toContainText('dist/css/base.css');
  await expect(page.locator('[data-kreator-css]')).toContainText('--pl-accent-h: 132');
});

test('Builder module checkboxes fit the available space and update the export by keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/builder/#style=soft&theme=light&css=modules');
  const group = page.locator('#k-css-components');
  const columns = () => group.evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(' ').length);
  expect(await columns()).toBeGreaterThan(1);
  const modal = group.getByRole('checkbox', { name: 'modal', exact: true });
  await modal.focus();
  await modal.press('Space');
  await expect(modal).toBeChecked();
  await expect(page.locator('[data-kreator-html]')).toContainText('dist/css/components/modal.css');
  await page.setViewportSize({ width: 320, height: 800 });
  await expect.poll(columns).toBe(1);
  await expect(modal).toBeChecked();
  await expect(modal).toBeFocused();
});
