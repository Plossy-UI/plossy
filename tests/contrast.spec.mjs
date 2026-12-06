// Check text tokens at 4.5:1 and the quantity field boundary at 3:1 in every style and theme (WCAG AA).
import { expect, test } from '@playwright/test';
import { STYLES, THEMES, open } from './helpers.mjs';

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
  ['on-primary', 'primary-hover'],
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

for (const style of STYLES) {
  for (const theme of THEMES) {
    test(`contrast — ${style} / ${theme}`, async ({ page }) => {
      await open(page, '/docs/elements/leader/', { style, theme });
      const { ratios, quantityBorders, quantityHasBorder, quantityFocused } = await page.evaluate((pairs) => {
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
        return { ratios, quantityBorders: [...normal, ...focused], quantityHasBorder, quantityFocused };
      }, PAIRS);
      const failing = PAIRS.flatMap(([text, ground], i) => ratios[i] < 4.5 ? [`${text} on ${ground}: ${ratios[i].toFixed(4)}`] : []);
      expect(failing, 'pairs below 4.5:1').toEqual([]);
      expect(quantityHasBorder, 'quantity has a visible border').toBe(true);
      expect(quantityFocused, 'quantity input could receive focus').toBe(true);
      expect(quantityBorders.flatMap(([label, ratio]) => ratio < 3 ? [`${label}: ${ratio.toFixed(4)}`] : []), 'quantity borders below 3:1').toEqual([]);
    });
  }
}
