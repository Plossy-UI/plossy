import { expect, test } from '@playwright/test';
import { resolveCss } from 'plossy/css/resolve';
import { bare, STYLES, THEMES } from './helpers.mjs';

const COMPONENTS = `
  <h2 class="pl-heading-medium" data-part="heading"><em>Heading</em></h2>
  <p data-part="text">Text <code data-part="code">code</code> <mark data-part="mark">mark</mark></p>
  <blockquote data-part="quote">Quote</blockquote>
  <button class="pl-button" data-part="button">Action</button>
  <button class="pl-button pl-button-primary" data-part="primary">Primary</button>
  <button class="pl-button pl-button-primary pl-button-soft" data-part="soft">Soft</button>
  <div class="pl-button-group"><button class="pl-button pl-button-primary" data-part="group">Group</button></div>
  <div class="pl-card" data-part="card">Card</div>
  <div class="pl-card pl-card-primary" data-part="primaryCard">Primary card</div>
  <label>Input <input class="pl-input" data-part="input"></label>
  <label>Switch <input type="checkbox" class="pl-switch" data-part="switch" checked></label>
  <span class="pl-label" data-part="label">Label</span>
  <span class="pl-badge" data-part="badge">Badge</span>
  <span class="pl-chip" data-part="chip">Chip</span>
`;

const DISTRIBUTIONS = {
  full: ['/dist/plossy.min.css'],
  layered: ['/dist/plossy.layered.min.css'],
  'core with presets': ['/dist/plossy.core.min.css', ...STYLES.filter((style) => style !== 'soft').map((style) => `/dist/presets/${style}.min.css`)],
  modular: resolveCss({ components: ['heading', 'button', 'card', 'form', 'label', 'badge', 'chip'], presets: STYLES }).map(({ path }) => `/${path}`),
};

for (const [distribution, files] of Object.entries(DISTRIBUTIONS)) {
  for (const theme of THEMES) {
    test(`component styles resolve from the nearest preset — all 100 pairs / ${theme} / ${distribution}`, async ({ page }) => {
      await bare(page, `
        <style>[data-part] { transition: none; }</style>
        <main data-pl-theme="${theme}"></main>
      `);
      if (distribution !== 'full') {
        await page.locator('head link[href="/dist/plossy.min.css"]').evaluate((link) => link.remove());
        for (const file of files) await page.addStyleTag({ url: file });
      }
      const mismatches = await page.evaluate(({ styles, markup }) => {
        const host = document.querySelector('main');
        function scope(style, parent = host) {
          const node = document.createElement('section');
          node.dataset.plStyle = style;
          parent.append(node);
          return node;
        }
        const properties = [
          'backgroundColor', 'backgroundImage', 'borderTopColor', 'borderTopWidth', 'borderTopLeftRadius',
          'boxShadow', 'backdropFilter', 'color', 'fontFamily', 'fontSize', 'fontWeight', 'fontStyle',
          'letterSpacing', 'lineHeight', 'paddingInlineStart', 'paddingInlineEnd', 'textTransform',
        ];
        function snapshot(node) {
          return Object.fromEntries([...node.querySelectorAll('[data-part]')].map((element) => {
            const css = getComputedStyle(element);
            return [element.dataset.part, Object.fromEntries(properties.map((property) => [property, css[property]]))];
          }));
        }
        function fixedAccent(node) {
          node.dataset.plAccent = 'ink';
          node.innerHTML = markup;
          return node;
        }
        const standalone = Object.fromEntries(styles.map((name) => {
          const element = fixedAccent(scope(name));
          const values = snapshot(element);
          element.remove();
          return [name, values];
        }));
        const differences = [];
        function compare(node, style, scenario) {
          for (const [part, values] of Object.entries(snapshot(node))) {
            for (const [key, actual] of Object.entries(values)) {
              const expected = standalone[style][part][key];
              if (actual !== expected) differences.push({ scenario, part, key, actual, expected });
            }
          }
        }
        for (const outer of styles) {
          const parent = scope(outer);
          for (const inner of styles) {
            const element = fixedAccent(scope(inner, parent));
            compare(element, inner, `${outer}/${inner}`);
            element.remove();
          }
          parent.remove();
        }

        const chain = scope('flat', scope('toy', scope('elegant', scope('pop'))));
        const deepest = fixedAccent(scope('toy', chain));
        compare(deepest, 'toy', 'four ancestors');
        deepest.dataset.plStyle = 'paper';
        compare(deepest, 'paper', 'runtime style change');
        deepest.removeAttribute('data-pl-style');
        compare(deepest, 'flat', 'runtime style removal');
        return differences;
      }, { styles: STYLES, markup: COMPONENTS });
      expect(mismatches.slice(0, 25), `${mismatches.length} style differences`).toEqual([]);
    });
  }
}

test('direct styles and shadow opt-ins resolve within their own scopes', async ({ page }) => {
  await bare(page, `
    <main data-pl-theme="light" data-pl-style="flat">
      <article id="flat" data-pl-style="flat" class="pl-card pl-card-primary">Flat card</article>
      <article id="toy" data-pl-style="toy" class="pl-card pl-card-primary">Toy card</article>
      <article id="opt-in" data-pl-style="flat" data-pl-flat-shadows class="pl-card pl-card-primary">Flat with shadow</article>
      <section data-pl-style="elegant">
        <article id="elegant" class="pl-card pl-card-primary">Elegant card</article>
        <article id="elegant-opt-in" data-pl-style="elegant" data-pl-elegant-shadows class="pl-card pl-card-primary">Elegant with shadow</article>
        <section data-pl-style="toy">
          <button id="toy-button" class="pl-button pl-button-primary">Toy</button>
          <button id="flat-button" data-pl-style="flat" class="pl-button pl-button-primary">Flat</button>
          <button id="custom-button" data-pl-style="toy" class="pl-button" style="--pl-control-text: 19px; --pl-button-px: 2rem">Custom</button>
        </section>
      </section>
    </main>
  `);
  await expect(page.locator('#flat')).toHaveCSS('box-shadow', 'none');
  await expect(page.locator('#elegant')).toHaveCSS('box-shadow', 'none');
  for (const selector of ['#toy', '#opt-in', '#elegant-opt-in', '#toy-button']) {
    await expect(page.locator(selector)).not.toHaveCSS('box-shadow', 'none');
  }
  await expect(page.locator('#flat-button')).toHaveCSS('box-shadow', 'none');
  await expect(page.locator('#custom-button')).toHaveCSS('font-size', '19px');
  await expect(page.locator('#custom-button')).toHaveCSS('padding-inline-start', '32px');

  await page.locator('#opt-in').evaluate((element) => element.removeAttribute('data-pl-flat-shadows'));
  await expect(page.locator('#opt-in')).toHaveCSS('box-shadow', 'none');
  await page.locator('#flat-button').evaluate((element) => { element.dataset.plStyle = 'toy'; });
  const toyShadow = await page.locator('#toy-button').evaluate((element) => getComputedStyle(element).boxShadow);
  await expect(page.locator('#flat-button')).toHaveCSS('box-shadow', toyShadow);
});
