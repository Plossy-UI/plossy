// Check text tokens at 4.5:1 and the quantity field boundary at 3:1 in every style and theme (WCAG AA).
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { STYLES, THEMES, bare, open } from './helpers.mjs';

// [text color, background]
const PAIRS = [
  ['text', 'bg'],
  ['text-muted', 'bg'],
  ['text-muted', 'muted'],
  ['text-muted', 'muted-strong'],
  ['text-subtle', 'bg'],
  ['text-subtle', 'surface'],
  ['text-subtle', 'muted'],
  ['on-primary', 'primary'],
  ['on-primary-hover', 'primary-hover'],
  ['primary-text', 'bg'],
  ['primary-text', 'surface'],
  ['primary-text', 'primary-soft'],
  ['on-success', 'success'],
  ['on-warning', 'warning'],
  ['on-danger', 'danger'],
  ['on-info', 'info'],
  ['success-text', 'surface'],
  ['warning-text', 'surface'],
  ['danger-text', 'surface'],
  ['info-text', 'surface'],
  ['success-text', 'success-soft'],
  ['warning-text', 'warning-soft'],
  ['danger-text', 'danger-soft'],
  ['info-text', 'info-soft'],
];

function samplePrimary(button, expected) {
  return button.evaluate((element, expected) => {
    const canvas = document.createElement('canvas').getContext('2d', { colorSpace: 'srgb', willReadFrequently: true });
    const rgb = (color) => {
      canvas.fillStyle = 'white';
      canvas.fillRect(0, 0, 1, 1);
      canvas.fillStyle = color;
      canvas.fillRect(0, 0, 1, 1);
      return [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3);
    };
    const luminance = (pixel) => {
      const [r, g, b] = pixel.map((channel) => (channel /= 255) <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const { color, backgroundColor } = getComputedStyle(element);
    const background = rgb(backgroundColor);
    const levels = [luminance(background), luminance(rgb(color))].sort((a, b) => a - b);
    return { background, expectedBackground: expected ? rgb(expected) : null, contrast: (levels[1] + 0.05) / (levels[0] + 0.05) };
  }, expected);
}

function buttonContrast(button, foregroundToken) {
  return button.evaluate((element, foregroundToken) => {
    const context = document.createElement('canvas').getContext('2d', { colorSpace: 'srgb', willReadFrequently: true });
    const paint = (color) => {
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
    };
    const pixel = () => [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
    const luminance = (pixel) => {
      const [r, g, b] = pixel.map((channel) => (channel /= 255) <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const style = getComputedStyle(element);
    const ancestors = [];
    for (let node = element; node; node = node.parentElement) ancestors.unshift(node);
    paint('white');
    for (const node of ancestors) paint(getComputedStyle(node).backgroundColor);
    const background = context.getImageData(0, 0, 1, 1);
    paint(style.color);
    const foreground = pixel();
    let expected;
    if (foregroundToken) {
      const sample = element.appendChild(document.createElement('span'));
      sample.style.color = `var(${foregroundToken})`;
      context.putImageData(background, 0, 0);
      paint(getComputedStyle(sample).color);
      expected = pixel();
      sample.remove();
    }
    const levels = [luminance(foreground), luminance([...background.data].slice(0, 3))].sort((a, b) => a - b);
    return { contrast: (levels[1] + 0.05) / (levels[0] + 0.05), foreground, expected };
  }, foregroundToken);
}

test('custom accent scope recomputes when channels, style or theme change locally', async ({ page }) => {
  await bare(page, `
    <style>button.pl-button { transition: none; }</style>
    <main data-pl-style="toy" data-pl-theme="light">
      <button id="outside" class="pl-button pl-button-primary" type="button">Outside</button>
      <section id="scope" data-pl-accent="custom" style="--pl-accent-l:.32; --pl-accent-c:0; --pl-accent-h:0">
        <button id="local" class="pl-button pl-button-primary" type="button">Local</button>
        <div data-pl-theme="dark">
          <section data-pl-accent="custom">
            <button id="dark" class="pl-button pl-button-primary" type="button">Nested dark</button>
            <div data-pl-theme="light">
              <button id="light" class="pl-button pl-button-primary" type="button">Nested light</button>
            </div>
          </section>
        </div>
      </section>
    </main>
  `);
  const outside = await samplePrimary(page.locator('#outside'));
  const scope = page.locator('#scope');
  const check = async (target, lightness) => {
    const result = await samplePrimary(page.locator(target), `oklch(${lightness} 0 0)`);
    expect(result.background, target).toEqual(result.expectedBackground);
    expect(result.contrast, target).toBeGreaterThanOrEqual(4.5);
  };
  await check('#local', 0.32);
  await scope.evaluate((el) => { el.dataset.plStyle = 'toy'; });
  await check('#local', 0.32);
  await scope.evaluate((el) => { el.dataset.plTheme = 'light'; });
  await check('#local', 0.32);
  await check('#dark', 0.42);
  await check('#light', 0.32);
  await scope.evaluate((el) => {
    delete el.dataset.plStyle;
    delete el.dataset.plTheme;
    el.style.setProperty('--pl-accent-l', '.72');
  });
  await check('#local', 0.72);
  await check('#dark', 0.82);
  await check('#light', 0.72);
  expect(await samplePrimary(page.locator('#outside'))).toEqual(outside);
});

for (const mode of ['sRGB with native support', 'relative sRGB', 'OKLab lightness']) {
  test(`rendered contrast for custom accent — ${mode}`, async ({ page }) => {
    await bare(page, `
      <style>button.pl-button { transition: none; }</style>
      <section data-pl-style="toy" data-pl-theme="light">
        <button id="sample" class="pl-button pl-button-primary" type="button" data-pl-accent="custom">Accent</button>
      </section>
    `);
    // Test the built stylesheet with feature branches selectively disabled. The
    // canvas measures sRGB, so use the same fallback on wide-gamut test devices.
    const disabled = '@supports (not (display: block))';
    const css = readFileSync(new URL('../dist/plossy.min.css', import.meta.url), 'utf8');
    let fallback = css;
    if (mode !== 'sRGB with native support') {
      fallback = css.replace(/@supports[^{}]*contrast-color\(white\)[^{}]*/g, disabled);
      expect(fallback).not.toBe(css);
    }
    if (mode === 'OKLab lightness') {
      const legacy = fallback.replace(/@supports[^{}]*color\(from red xyz-d65[^{}]*/g, disabled);
      expect(legacy).not.toBe(fallback);
      fallback = legacy;
    } else {
      const srgb = fallback.replace(/@media[^{}]*color-gamut:\s*srgb[^{}]*color-gamut:\s*p3[^{}]*/g, '@media all');
      expect(srgb).not.toBe(fallback);
      fallback = srgb;
    }
    await page.evaluate(() => document.querySelector('link[href="/dist/plossy.min.css"]').remove());
    await page.addStyleTag({ content: fallback });

    const button = page.locator('#sample');
    const cases = mode === 'OKLab lightness' ? [[0.58, 0, 0]] : [[0.6, 0.3, 0], [0.6, 0.3, 180]];
    for (const [lightness, chroma, hue] of cases) {
      await page.mouse.move(900, 600);
      await button.evaluate((el, [l, c, h]) => {
        el.style.setProperty('--pl-accent-l', l);
        el.style.setProperty('--pl-accent-c', c);
        el.style.setProperty('--pl-accent-h', h);
      }, [lightness, chroma, hue]);
      const background = `oklch(${lightness} ${chroma} ${hue})`;
      const normal = await samplePrimary(button, background);
      expect(normal.background).toEqual(normal.expectedBackground);
      expect(normal.contrast, `${background} normal`).toBeGreaterThanOrEqual(4.5);
      await button.hover();
      const hover = await samplePrimary(button, `color-mix(in oklab, ${background}, black 14%)`);
      expect(hover.background).toEqual(hover.expectedBackground);
      expect(hover.contrast, `${background} hover`).toBeGreaterThanOrEqual(4.5);
    }
  });
}

for (const style of STYLES) {
  for (const theme of THEMES) {
    test(`contrast — ${style} / ${theme}`, async ({ page }) => {
      await open(page, '/docs/elements/leader/', { style, theme });
      const { ratios, quantityBorders, quantityHasBorder, quantityFocused, accents } = await page.evaluate((pairs) => {
        const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
        const paint = (color, under) => {
          canvas.clearRect(0, 0, 1, 1);
          canvas.fillStyle = `rgb(${under.join(',')})`;
          canvas.fillRect(0, 0, 1, 1);
          canvas.fillStyle = color;
          canvas.fillRect(0, 0, 1, 1);
          return [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3);
        };
        const probe = document.createElement('div');
        probe.style.position = 'fixed';
        document.body.append(probe);
        // Token colors may be translucent, e.g. in the glass style.
        const token = (name, under) => {
          probe.style.background = `var(--pl-${name})`;
          return paint(getComputedStyle(probe).backgroundColor, under);
        };
        const luminance = (rgb) => {
          const [r, g, b] = rgb.map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const ratio = (foreground, background) => {
          const a = luminance(foreground);
          const b = luminance(background);
          return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        };
        const page = token('bg', [255, 255, 255]);
        const ratios = pairs.map(([text, ground]) => {
          const back = ground === 'bg' ? page : token(ground, page);
          return ratio(token(text, back), back);
        });
        const root = document.documentElement;
        const css = document.createElement('style');
        document.head.prepend(css);
        const accent = () => ['l', 'c', 'h'].map((channel) =>
          Number(getComputedStyle(probe).getPropertyValue(`--pl-accent-${channel}`)));
        const primaryContrast = () => {
          const background = token('primary', page);
          return ratio(token('on-primary', background), background);
        };
        const defaults = accent();
        const custom = [0.32, 0.06, 135];
        css.textContent = ':root { --pl-accent-l: 0.32; --pl-accent-c: 0.06; --pl-accent-h: 135; }';
        const rootAccent = accent();
        const darkAccentContrast = primaryContrast();
        css.sheet.cssRules[0].style.setProperty('--pl-accent-l', '0.76');
        const lightAccentContrast = primaryContrast();
        css.sheet.cssRules[0].style.setProperty('--pl-accent-l', String(custom[0]));

        const local = document.createElement('section');
        // A nested style with its own defaults, in the opposite theme.
        local.dataset.plStyle = 'elegant';
        local.dataset.plTheme = root.dataset.plTheme === 'dark' ? 'light' : 'dark';
        document.body.append(local);
        local.append(probe);
        const nestedDefault = accent();
        local.dataset.plAccent = 'coral';
        const named = accent();
        local.dataset.plAccent = 'custom';
        const inherited = accent();
        local.style.setProperty('--pl-accent-h', '25');
        const localCustom = accent();
        const localContrast = primaryContrast();
        css.remove();
        document.body.append(probe);
        local.remove();
        const restored = accent();
        const surface = token('surface', page);
        probe.remove();

        const quantity = document.createElement('div');
        quantity.className = 'pl-quantity';
        quantity.style.cssText = 'position:fixed;inset:auto auto 0 0;transition:none';
        const input = document.createElement('input');
        input.type = 'number';
        input.className = 'pl-quantity-input';
        quantity.append(input);
        document.body.append(quantity);
        const borderRatios = (state) => {
          const { backgroundColor, borderTopColor } = getComputedStyle(quantity);
          return [['page', page], ['surface', surface]].map(([label, under]) => [
            `${state} / ${label}`, ratio(paint(borderTopColor, paint(backgroundColor, under)), under),
          ]);
        };
        const { borderTopStyle, borderTopWidth } = getComputedStyle(quantity);
        const quantityHasBorder = borderTopStyle === 'solid' && parseFloat(borderTopWidth) > 0;
        const normal = borderRatios('normal');
        input.focus({ preventScroll: true });
        const quantityFocused = document.activeElement === input;
        const focused = borderRatios('focused');
        quantity.remove();
        return {
          ratios, quantityBorders: [...normal, ...focused], quantityHasBorder, quantityFocused,
          accents: { defaults, restored, rootAccent, nestedDefault, named, inherited, localCustom, darkAccentContrast, lightAccentContrast, localContrast },
        };
      }, PAIRS);
      const failing = PAIRS.flatMap(([text, ground], i) => ratios[i] < 4.5 ? [`${text} on ${ground}: ${ratios[i].toFixed(4)}`] : []);
      expect(failing, 'pairs below 4.5:1').toEqual([]);
      expect(quantityHasBorder, 'quantity has a visible border').toBe(true);
      expect(quantityFocused, 'quantity input could receive focus').toBe(true);
      expect(quantityBorders.flatMap(([label, ratio]) => ratio < 3 ? [`${label}: ${ratio.toFixed(4)}`] : []), 'quantity borders below 3:1').toEqual([]);
      expect(accents.restored).toEqual(accents.defaults);
      expect(accents.rootAccent).toEqual([0.32, 0.06, 135]);
      expect(accents.nestedDefault).toEqual(theme === 'light' ? [0.67, 0.09, 82] : [0.34, 0.03, 60]);
      expect(accents.named).toEqual([0.57, 0.19, 32]);
      expect(accents.inherited).toEqual(accents.rootAccent);
      expect(accents.localCustom).toEqual([0.32, 0.06, 25]);
      expect(accents.darkAccentContrast).toBeGreaterThanOrEqual(4.5);
      expect(accents.lightAccentContrast).toBeGreaterThanOrEqual(4.5);
      expect(accents.localContrast).toBeGreaterThanOrEqual(4.5);
    });
  }
}

const ACCENTS = {
  iris: null, moss: null, coral: null, ocean: null, plum: null, ink: null,
  'dark neutral': [0.32, 0, 0],
  'neutral below crossover': [0.56, 0, 0],
  'neutral above crossover': [0.57, 0, 0],
  'Toy regression': [0.595, 0, 0],
  'light neutral': [0.76, 0, 0],
  'documented coral': [0.58, 0.18, 15],
  'violet near crossover': [0.57, 0.19, 290],
  'saturated violet': [0.6, 0.19, 290],
  'saturated green': [0.55, 0.15, 145],
};

for (const style of STYLES) {
  for (const theme of THEMES) {
    test(`primary button contrast — ${style} / ${theme}`, async ({ page }) => {
      await bare(page, `
        <style>
          .samples { display: grid; grid-template-columns: repeat(4, max-content); gap: 12px; }
          .samples button { transition: none; }
        </style>
        <button id="before" type="button">Before samples</button>
        <section class="samples" data-pl-style="${style}" data-pl-theme="${theme}"></section>
      `);
      await page.evaluate((accents) => {
        const samples = document.querySelector('.samples');
        document.documentElement.dataset.plTheme = samples.dataset.plTheme === 'light' ? 'dark' : 'light';
        for (const [name, channels] of Object.entries(accents)) {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'pl-button pl-button-primary';
          button.textContent = name;
          if (channels) {
            for (const [i, channel] of ['l', 'c', 'h'].entries()) {
              button.style.setProperty(`--pl-accent-${channel}`, channels[i]);
            }
            button.dataset.plStyle = samples.dataset.plStyle;
            button.dataset.plTheme = samples.dataset.plTheme;
            button.dataset.plAccent = 'custom';
          } else {
            button.dataset.plAccent = name;
          }
          samples.append(button);
        }
      }, ACCENTS);
      const ink = page.locator('button[data-pl-accent="ink"]');
      expect(await ink.evaluate((element) => Number(getComputedStyle(element).getPropertyValue('--pl-accent-l'))))
        .toBe(theme === 'light' ? 0.27 : 0.84);

      const buttons = page.locator('.samples button');
      const ratio = async (button) => (await buttonContrast(button)).contrast;

      for (const [index, name] of Object.keys(ACCENTS).entries()) {
        const button = buttons.nth(index);
        await page.mouse.move(0, 0);
        expect.soft(await ratio(button), `${name} / normal`).toBeGreaterThanOrEqual(4.5);
        await button.hover();
        expect.soft(await ratio(button), `${name} / hover`).toBeGreaterThanOrEqual(4.5);
        await page.mouse.down();
        expect(await button.evaluate((element) => element.matches(':active'))).toBe(true);
        expect.soft(await ratio(button), `${name} / active`).toBeGreaterThanOrEqual(4.5);
        await page.mouse.up();
        await page.mouse.move(0, 0);
        // Actual keyboard focus, with the pointer away from the button.
        await (index ? buttons.nth(index - 1) : page.locator('#before')).focus();
        await page.keyboard.press('Tab');
        await expect(button).toBeFocused();
        expect(await button.evaluate((element) => element.matches(':focus-visible'))).toBe(true);
        expect.soft(await ratio(button), `${name} / focus`).toBeGreaterThanOrEqual(4.5);
      }
    });
  }
}

const VARIANT_FOREGROUNDS = {
  solid: '--pl-on-primary',
  soft: '--_pl-button-soft-text',
  outline: '--pl-tone-text',
  ghost: '--pl-tone-text',
  text: '--pl-text',
  link: '--pl-primary-text',
};

for (const style of STYLES) {
  for (const theme of THEMES) {
    test(`primary button variants preserve their foreground — ${style} / ${theme}`, async ({ page }) => {
      const accents = ['iris', 'moss', 'coral', 'ocean', 'plum', 'ink', 'custom'];
      const field = (accent, channels = '') => `
        <div class="samples" data-pl-accent="${accent}" style="${channels}">
          <button type="button">Before samples</button>
          ${Object.keys(VARIANT_FOREGROUNDS).map((variant) => `
            <button type="button" class="pl-button pl-button-primary ${variant === 'solid' ? '' : 'pl-button-' + variant}">${variant}</button>
          `).join('')}
        </div>`;
      await bare(page, `
        <style>
          #ground { background: var(--pl-bg); padding: 18px; }
          .samples {
            background: color-mix(in srgb, var(--pl-bg) 92%, var(--pl-text) 3%);
            display: flex;
            align-items: center;
            gap: 20px;
            padding: 18px;
          }
          .samples button { transition: none; }
        </style>
        <main id="ground" data-pl-style="${style}" data-pl-theme="${theme}">
          ${accents.slice(0, -1).map((accent) => field(accent)).join('')}
          ${field('custom', `--pl-accent-l:${theme === 'light' ? '.32' : '.75'};--pl-accent-c:0;--pl-accent-h:0`)}
        </main>
      `);
      for (const accent of accents) {
        const scope = page.locator(`[data-pl-accent="${accent}"]`);
        let previous = scope.getByRole('button', { name: 'Before samples' });
        for (const [variant, token] of Object.entries(VARIANT_FOREGROUNDS)) {
          const button = scope.getByRole('button', { name: variant, exact: true });
          const check = async (state) => {
            const hover = state === 'hover' || state === 'active';
            let foregroundToken = token;
            if (hover && variant === 'solid') foregroundToken = '--pl-on-primary-hover';
            if (hover && (variant === 'outline' || variant === 'ghost')) foregroundToken = '--_pl-button-primary-text-hover';
            const { contrast, foreground, expected } = await buttonContrast(button, foregroundToken);
            expect.soft(foreground, `${accent} / ${variant} / ${state} foreground`).toEqual(expected);
            expect.soft(contrast, `${accent} / ${variant} / ${state} contrast`).toBeGreaterThanOrEqual(4.5);
          };
          await page.mouse.move(0, 0);
          await check('normal');
          await button.hover();
          await check('hover');
          await page.mouse.down();
          expect(await button.evaluate((element) => element.matches(':active'))).toBe(true);
          await check('active');
          await page.mouse.up();
          await page.mouse.move(0, 0);
          await previous.focus();
          await page.keyboard.press('Tab');
          await expect(button).toBeFocused();
          expect(await button.evaluate((element) => element.matches(':focus-visible'))).toBe(true);
          await check('focus');
          previous = button;
        }
      }
    });
  }
}

for (const stylesheet of ['full', 'layered', 'core with presets']) {
  test(`nearest theme and style determine the palette — ${stylesheet}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    const extra = stylesheet === 'core with presets'
      ? ['plossy.core', ...STYLES.filter((style) => style !== 'soft').map((style) => 'presets/' + style)]
      : stylesheet === 'layered' ? ['plossy.layered'] : [];
    await bare(page, `
      <main id="examples" data-pl-theme="dark" data-pl-style="tender">
        <div data-pl-theme="dark"><div data-pl-theme="light"><div id="light-anchor" data-pl-theme="light"></div></div></div>
        <div data-pl-theme="light"><div data-pl-theme="dark"><div id="dark-anchor" data-pl-theme="dark"></div></div></div>
      </main>
      <aside id="references"></aside>
      <section id="reference-toy"><section data-pl-theme="light"><div id="toy" data-pl-style="toy"></div></section></section>
    `, { script: '' });
    if (extra.length) {
      await page.locator('head link[href="/dist/plossy.min.css"]').evaluate((link) => link.remove());
      for (const name of extra) await page.addStyleTag({ url: '/dist/' + name + '.min.css' });
    }
    await page.evaluate((styles) => {
      const probe = (parent, style, theme) => {
        const node = document.createElement('section');
        if (style) node.dataset.plStyle = style;
        if (theme) node.dataset.plTheme = theme;
        node.style.backgroundColor = 'var(--pl-bg)';
        parent.append(node);
        return node;
      };
      const palette = (node) => {
        const style = getComputedStyle(node);
        return [style.colorScheme, style.backgroundColor, ...[
          'surface', 'surface-raised', 'border', 'text', 'spark', 'secondary', 'overlay',
          'glass-edge', 'pop-edge', 'pop-shadow',
        ].map((token) => style.getPropertyValue('--pl-' + token).trim())];
      };
      const accent = (node) => {
        const style = getComputedStyle(node);
        return [style.getPropertyValue('--pl-accent-l'), style.getPropertyValue('--pl-accent-c'),
          style.getPropertyValue('--pl-accent-h'), style.getPropertyValue('--pl-accent-shift')].map(Number);
      };
      const references = document.querySelector('#references');
      const reference = Object.fromEntries(styles.flatMap((style) => ['light', 'dark'].map((theme) =>
        [style + '/' + theme, probe(references, style, theme)])));
      const cases = [];
      for (const theme of ['light', 'dark']) {
        const anchor = document.querySelector('#' + theme + '-anchor');
        const opposite = theme === 'light' ? 'dark' : 'light';
        for (const [index, style] of styles.entries()) {
          const scoped = probe(anchor, style);
          const nestedStyle = styles[(index + 3) % styles.length];
          const nested = probe(scoped, nestedStyle);
          const toggled = probe(nested, null, opposite);
          const ownTheme = probe(toggled, style, theme);
          const automatic = probe(ownTheme, null, 'auto');
          cases.push({ label: theme + '/' + style, theme, style, scoped, nestedStyle, nested, toggled, ownTheme, automatic });
        }
      }
      const custom = probe(document.querySelector('#light-anchor'), null);
      custom.dataset.plAccent = 'custom';
      custom.style.cssText += '--pl-accent-l: .32; --pl-accent-c: 0; --pl-accent-h: 0;';
      const customTheme = probe(custom, null, 'dark');
      const customStyle = probe(customTheme, 'toy');
      customStyle.dataset.plAccent = 'custom';
      const customLocal = probe(customStyle, null, 'light');
      customLocal.dataset.plAccent = 'custom';
      customLocal.style.setProperty('--pl-accent-l', '.72');
      const ink = probe(customTheme, null);
      ink.dataset.plAccent = 'ink';

      window.themeCases = () => cases.flatMap(({ label, theme, style, scoped, nestedStyle, nested, toggled, ownTheme, automatic }) => {
        const nearest = scoped.closest('[data-pl-theme]').dataset.plTheme;
        const opposite = theme === 'light' ? 'dark' : 'light';
        const system = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        const scenarios = [
          ['style inherits nearest theme', scoped, style, nearest, true],
          ['nested style replaces palette', nested, nestedStyle, nearest, true],
          ['theme-only boundary keeps nearest style', toggled, nestedStyle, opposite],
          ['explicit local theme wins', ownTheme, style, theme, true],
          ['system theme updates locally', automatic, style, system],
        ];
        return scenarios.map(([description, node, style, mode, checkAccent]) => {
          const expected = reference[style + '/' + mode];
          const defaultAccent = checkAccent && !['soft', 'round', 'glass'].includes(style);
          return { label: label + ' / ' + description, palette: palette(node), expected: palette(expected),
            accent: defaultAccent && accent(node), expectedAccent: defaultAccent && accent(expected) };
        });
      });
      window.customThemeCases = () => [custom, customTheme, customStyle, customLocal, ink].map(accent);
    }, STYLES);

    const check = async () => {
      for (const { label, palette, expected, accent, expectedAccent } of await page.evaluate(() => window.themeCases())) {
        expect.soft(palette, label).toEqual(expected);
        expect.soft(accent, label + ' accent').toEqual(expectedAccent);
      }
    };
    await check();
    await page.locator('#reference-toy').evaluate((element) => { element.dataset.plTheme = 'dark'; });
    const toy = page.locator('#toy');
    await expect(toy).toHaveCSS('color-scheme', 'light');
    expect(await toy.evaluate((element) => Number(getComputedStyle(element).getPropertyValue('--pl-accent-l')))).toBe(0.74);
    await toy.locator('..').evaluate((element) => { element.dataset.plTheme = 'dark'; });
    await expect(toy).toHaveCSS('color-scheme', 'dark');
    expect(await toy.evaluate((element) => Number(getComputedStyle(element).getPropertyValue('--pl-accent-l')))).toBe(0.66);
    expect(await page.evaluate(() => window.customThemeCases())).toEqual([
      [0.32, 0, 0, 0], [0.32, 0, 0, 0.1], [0.32, 0, 0, 0.1], [0.72, 0, 0, 0], [0.84, 0.015, 85, 0.1],
    ]);
    await page.evaluate(() => {
      document.querySelector('#light-anchor').dataset.plTheme = 'dark';
      document.querySelector('#dark-anchor').dataset.plTheme = 'light';
      document.querySelector('#light-anchor [data-pl-accent="custom"]').style.setProperty('--pl-accent-h', '125');
    });
    await page.emulateMedia({ colorScheme: 'light' });
    await check();
    expect(await page.evaluate(() => window.customThemeCases())).toEqual([
      [0.32, 0, 125, 0.1], [0.32, 0, 125, 0.1], [0.32, 0, 125, 0.1], [0.72, 0, 125, 0], [0.84, 0.015, 85, 0.1],
    ]);
    await page.evaluate(() => {
      for (const name of ['light', 'dark']) document.querySelector('#' + name + '-anchor').removeAttribute('data-pl-theme');
    });
    await check();
  });
}
