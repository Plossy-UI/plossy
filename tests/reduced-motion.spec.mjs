import { expect, test } from '@playwright/test';
import { resolveCss } from 'plossy/css/resolve';
import { bare, STYLES, THEMES } from './helpers.mjs';

const COMPONENTS = `
  <a href="#link" data-motion="link">Link</a>
  <button type="button" class="pl-button pl-button-primary" data-motion="button">Action</button>
  <article class="pl-card" data-motion="card">Card</article>
`;

const DISTRIBUTIONS = Object.fromEntries(Object.entries({
  full: ['plossy'],
  layered: ['plossy.layered'],
  pure: ['plossy.pure'],
  'core with presets': ['plossy.core', ...STYLES.filter((style) => style !== 'soft').map((style) => 'presets/' + style)],
}).map(([name, paths]) => [name, paths.map((path) => `/dist/${path}.min.css`)]));
DISTRIBUTIONS.modular = resolveCss({ components: ['button', 'card'], presets: STYLES }).map(({ path }) => `/${path}`);

function expectedDurations(style, preference) {
  const [fast, control, surface, slow] = preference === 'reduce'
    ? [1, 1, 1, 1]
    : {
        elegant: [140, 260, 420, 640],
        tender: [140, 220, 400, 620],
      }[style] ?? [140, 220, 380, 560];
  return {
    link: [fast],
    button: [control, control, control, surface, surface],
    card: [slow, surface, control, control],
  };
}

for (const [distribution, files] of Object.entries(DISTRIBUTIONS)) {
  test(`reduced motion follows the system across style and theme scopes — ${distribution}`, async ({ page }) => {
    await bare(page, `
      <main>
        <section data-motion-scope="root">${COMPONENTS}</section>
        <section data-pl-style="elegant" data-pl-theme="dark">
          <section data-pl-theme="light">
            <section data-pl-style="tender" data-pl-theme="dark">
              ${STYLES.map((style) => `
                <section data-pl-style="${style}" data-pl-theme="light">
                  <section data-pl-theme="dark" data-motion-scope="${style}">${COMPONENTS}</section>
                </section>
              `).join('')}
            </section>
          </section>
        </section>
      </main>
    `, { script: '' });
    if (distribution !== 'full') {
      await page.locator('head link[href="/dist/plossy.min.css"]').evaluate((link) => link.remove());
      for (const file of files) await page.addStyleTag({ url: file });
    }

    for (const preference of ['no-preference', 'reduce', 'no-preference']) {
      await test.step(preference, async () => {
        await page.emulateMedia({ reducedMotion: preference });
        const durations = await page.evaluate(({ styles, themes }) => {
          const root = document.documentElement;
          function measure(scope) {
            return Object.fromEntries([...scope.querySelectorAll('[data-motion]')].map((element) => [
              element.dataset.motion,
              getComputedStyle(element).transitionDuration.split(',').map((seconds) => parseFloat(seconds) * 1000),
            ]));
          }
          const snapshots = {};
          const rootScope = document.querySelector('[data-motion-scope="root"]');
          for (const theme of themes) {
            root.dataset.plTheme = theme;
            for (const style of styles) {
              if (style) root.dataset.plStyle = style;
              else root.removeAttribute('data-pl-style');
              snapshots[`${style || 'default'} / root / ${theme}`] = measure(rootScope);
            }
          }
          for (const scope of document.querySelectorAll('[data-motion-scope]:not([data-motion-scope="root"])')) {
            snapshots[`${scope.dataset.motionScope} / nested`] = measure(scope);
          }
          return snapshots;
        }, { styles: ['', ...STYLES], themes: THEMES });

        const expected = Object.fromEntries([
          ...THEMES.flatMap((theme) => ['default', ...STYLES].map((style) => [
            `${style} / root / ${theme}`, expectedDurations(style, preference),
          ])),
          ...STYLES.map((style) => [`${style} / nested`, expectedDurations(style, preference)]),
        ]);
        expect(durations).toEqual(expected);
      });
    }
  });
}
