import { compileString } from 'sass';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import { bare, STYLES } from './helpers.mjs';

const engine = fileURLToPath(new URL('../src/scss/styles', import.meta.url));

function compile(source) {
  const warnings = [];
  const { css } = compileString("@use 'engine' as *;\n" + source, {
    loadPaths: [engine],
    logger: { warn: (message) => warnings.push(message) },
  });
  return { css, warnings };
}

const documented = `
  @include preset('mine') {
    --pl-radius-md: 4px;
    --pl-shadow-scale: 0.5;
    --pl-font-display: 'Fraunces', serif;
    --pl-bg: oklch(0.98 0.01 90);
  }
  @include preset-dark('mine') {
    --pl-bg: oklch(0.16 0.01 90);
  }
  @include preset-accent('mine', 0.55, 0.2, 30);
  [data-pl-style='mine'] {
    @include no-depth;
    .pl-button { --pl-button-px: 2em; }
  }
`;

const consumer = `
  @include preset('old') {
    --pl-bg: #f0e2d4;
  }
  @include preset-dark('old') {
    --pl-bg: #172033;
    --pl-border-w: 4px;
  }
  @include preset-accent('old', 0.55, 0.13, 30, $on: #fff);
  @include preset-accent-dark('old', 0.72, 0.08, 250, $on: #101725) {
    --brand-border: #b7c8e8;
    .author-mark { outline: 2px solid var(--brand-border); }
  }
  @include preset-accent-dark('auto-foreground', 0.32, 0, 0);
`;

test('the 0.9.1 documented Sass preset still styles its own light and dark scopes', async ({ page }) => {
  const { css, warnings } = compile(documented);
  expect(warnings).toEqual([
    expect.stringContaining('Pass palette overrides as $light and $dark maps'),
    expect.stringContaining('Pass the dark palette as the $dark map to preset()'),
  ]);
  await bare(page, `
    <main data-pl-theme="dark">
      <section id="mine" data-pl-style="mine" style="background:var(--pl-bg)">
        <button id="action" class="pl-button" type="button">Action</button>
        <section id="local-theme" data-pl-theme="light" style="background:var(--pl-bg)"></section>
      </section>
    </main>
  `, { script: '' });
  await page.addStyleTag({ content: css });
  await expect(page.locator('#mine')).toHaveCSS('background-color', 'oklch(0.16 0.01 90)');
  await expect(page.locator('#action')).toHaveCSS('border-radius', '4px');
  await expect(page.locator('#action')).toHaveCSS('padding-inline-start', '30px');
  await expect(page.locator('#local-theme')).toHaveCSS('background-color', 'oklch(0.98 0.01 90)');
  await page.locator('#local-theme').evaluate((element) => { element.dataset.plTheme = 'dark'; });
  await expect(page.locator('#local-theme')).toHaveCSS('background-color', 'oklch(0.16 0.01 90)');
});

test('legacy dark accent supports explicit and automatic foregrounds and the optional content block', async ({ page }) => {
  const { css, warnings } = compile(consumer);
  const accentWarnings = warnings.filter((message) => message.includes('preset-accent-dark() is deprecated'));
  expect(accentWarnings).toHaveLength(2);
  expect(accentWarnings[0]).toContain('to preset-accent()');
  await bare(page, `
    <main data-pl-theme="dark">
      <section data-pl-style="old">
        <button id="inherited" class="pl-button pl-button-primary" type="button">Inherited dark</button>
        <section data-pl-style="toy" data-pl-accent="coral">
          <span id="author" class="author-mark">Author's descendant selector</span>
        </section>
      </section>
      <section id="explicit" data-pl-style="old" data-pl-theme="dark">
        <button class="pl-button pl-button-primary" type="button">Explicit dark</button>
      </section>
      <section data-pl-style="old" data-pl-accent="coral">
        <button id="named" class="pl-button pl-button-primary author-mark" type="button">Named</button>
      </section>
      <section data-pl-style="auto-foreground">
        <button id="automatic" class="pl-button pl-button-primary" type="button">Automatic foreground</button>
      </section>
    </main>
  `, { script: '' });
  await page.addStyleTag({ content: css });
  for (const selector of ['#inherited', '#explicit button']) {
    await expect(page.locator(selector)).toHaveCSS('background-color', 'oklch(0.82 0.08 250)');
    await expect(page.locator(selector)).toHaveCSS('color', 'rgb(16, 23, 37)');
  }
  await page.locator('#inherited').hover();
  await expect(page.locator('#inherited')).toHaveCSS('color', 'rgb(16, 23, 37)');
  await expect(page.locator('#author')).toHaveCSS('outline-color', 'rgb(183, 200, 232)');
  await expect(page.locator('#author')).toHaveCSS('outline-width', '2px');
  await expect(page.locator('#named')).toHaveCSS('background-color', 'oklch(0.67 0.19 32)');
  await expect(page.locator('#named')).toHaveCSS('outline-style', 'none');
  await expect(page.locator('#automatic')).toHaveCSS('background-color', 'oklch(0.42 0 0)');
  expect(await page.locator('#automatic').evaluate((element) => {
    const color = getComputedStyle(element).color;
    const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    canvas.fillStyle = color;
    canvas.fillRect(0, 0, 1, 1);
    return [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3);
  })).toEqual([255, 255, 255]);
  await page.locator('#explicit').evaluate((element) => { element.dataset.plTheme = 'light'; });
  await expect(page.locator('#explicit button')).toHaveCSS('background-color', 'oklch(0.55 0.13 30)');
  await expect(page.locator('#explicit button')).toHaveCSS('color', 'rgb(255, 255, 255)');
});

test('Plossy legacy rules stay within the old style when mixed with built-in and map presets', async ({ page }) => {
  const found = compile(`
    @include preset('mapped', $light: ('--pl-bg': #fefefe), $dark: ('--pl-bg': #121212));
    @include preset-accent('mapped', 0.45, 0.1, 85, $dark: (0.7, 0.08, 85));
    @include preset('knobs-only', $light: ()) { --pl-radius-md: 2px; }
  `);
  expect(found.warnings).toEqual([]);
  await bare(page, `
    <style>#nested button { transition: none; }</style>
    <main data-pl-theme="dark">
      <section id="old" data-pl-style="old" style="background:var(--pl-bg)">
        <div id="nested">
          ${[...STYLES, 'mapped', 'knobs-only', 'toy', 'mapped'].map((name, index) => `
            <section data-pl-style="${name}" ${index < STYLES.length + 2 ? 'data-pl-accent="ink"' : ''}>
              <section data-pl-theme="light" style="background:var(--pl-bg)" data-probe>
                <button class="pl-button pl-button-primary" type="button">Light</button>
                <section data-pl-theme="dark" style="background:var(--pl-bg)" data-probe>
                  <button class="pl-button pl-button-primary" type="button">Dark</button>
                </section>
              </section>
            </section>
          `).join('')}
        </div>
      </section>
    </main>
  `, { script: '' });
  await page.addStyleTag({ content: found.css });
  const nested = page.locator('#nested');
  const read = () => nested.evaluate((element) => [...element.querySelectorAll('[data-probe], button')].map((node) => {
    const css = getComputedStyle(node);
    return [css.colorScheme, css.backgroundColor, css.color, css.borderTopWidth, css.borderTopLeftRadius,
      css.boxShadow, css.paddingInlineStart, css.getPropertyValue('--pl-primary')];
  }));
  const before = await read();
  await page.addStyleTag({ content: compile(consumer).css });
  await expect(page.locator('#old')).toHaveCSS('background-color', 'rgb(23, 32, 51)');
  expect(await read()).toEqual(before);
});
