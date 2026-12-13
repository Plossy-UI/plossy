import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

for (const kind of ['select', 'text', 'options']) {
  test(`Combobox icons match the full bundle — ${kind}`, async ({ page, context }) => {
    const names = kind === 'options' ? ['truck', 'package', 'store', 'globe', 'heart']
      : [kind === 'select' ? 'chevrons-up-down' : 'chevron-down'];
    const html = kind === 'text' ? '<input id="field" list="items"><datalist id="items"></datalist>'
      : `<select id="field">${names.map(name =>
        `<option data-icon="${name}" ${name === 'globe' ? 'disabled' : ''}>${name}</option>`).join('')}</select>`;
    const script = `<script type="module">
      import { combobox } from '/dist/esm/combobox.js';
      window.Plossy = { combobox };
    </script>`;
    const read = async (target, esm) => {
      const errors = await bare(target, html, esm ? { script } : {});
      const icons = await target.evaluate(async kind => {
        const api = Plossy.combobox('#field');
        if (kind === 'options') {
          api.open();
          const list = document.querySelector('.pl-combobox-list');
          await Promise.all(list.getAnimations().map(animation => animation.finished));
        }
        const selector = kind === 'options' ? '.pl-combobox-option-icon svg' : '.pl-combobox-caret svg';
        return [...document.querySelectorAll(selector)].map(svg => {
          const { width, height } = svg.getBoundingClientRect();
          const box = svg.getBBox();
          return {
            svg: svg.outerHTML, width, height, drawn: box.width > 0 && box.height > 0,
            visible: svg.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }),
          };
        });
      }, kind);
      expect(errors).toEqual([]);
      return icons;
    };
    const full = await read(page, false);
    const standalone = await read(await context.newPage(), true);
    await test.info().attach('icons', { body: JSON.stringify({ names, full, standalone }), contentType: 'application/json' });
    expect(full).toHaveLength(names.length);
    for (const [index, icon] of full.entries()) {
      expect(icon.visible && icon.drawn).toBe(true);
      expect(icon.width).toBeGreaterThan(0);
      expect(icon.height).toBeGreaterThan(0);
      const body = await page.evaluate(name => {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.innerHTML = Plossy.icons.get(name);
        return svg.innerHTML;
      }, names[index]);
      expect(body).not.toBe('');
      expect(icon.svg).toContain(body);
    }
    expect(standalone).toEqual(full);
  });
}

test('Combobox leaves data-pl-icon untouched until Icon is imported', async ({ page }) => {
  const errors = await bare(page, `
    <span id="marker" data-pl-icon="truck">Fallback</span>
    <select id="field" data-pl-combobox><option data-icon="truck">Courier</option></select>
  `, { script: '<script type="module" src="/dist/esm/combobox.js"></script>' });
  const result = await page.evaluate(async () => {
    const marker = document.querySelector('#marker');
    const field = document.querySelector('#field');
    const { getInstance } = await import('/dist/esm/core.js');
    const read = () => ({
      mounted: !!getInstance(marker, 'icon'),
      decorated: marker.classList.contains('pl-icon'),
      fallback: marker.innerHTML === 'Fallback',
      drawn: !!marker.querySelector('svg path'),
    });
    const combo = getInstance(field, 'combobox');
    combo.open();
    const before = read();
    const truck = document.querySelector('.pl-combobox-option-icon svg').innerHTML;
    const { Icon } = await import('/dist/esm/icon.js');
    return {
      before, after: read(),
      instance: getInstance(marker, 'icon') instanceof Icon,
      sameDrawing: !!truck && marker.querySelector('svg')?.innerHTML === truck,
      sameCombo: combo === getInstance(field, 'combobox'),
    };
  });
  await test.info().attach('states', { body: JSON.stringify(result), contentType: 'application/json' });
  expect(result).toEqual({
    before: { mounted: false, decorated: false, fallback: true, drawn: false },
    after: { mounted: true, decorated: true, fallback: false, drawn: true },
    instance: true, sameDrawing: true, sameCombo: true,
  });
  expect(errors).toEqual([]);
});

test('Combobox and Icon share icons.add() after Combobox has mounted', async ({ page }) => {
  const errors = await bare(page, `
    <span id="marker"></span>
    <select id="field" data-pl-combobox>
      <option data-icon="custom-test">Custom</option>
      <option data-icon="constructor">Unknown</option>
    </select>
  `, { script: '<script type="module" src="/dist/esm/combobox.js"></script>' });
  const result = await page.evaluate(async () => {
    const { getInstance } = await import('/dist/esm/core.js');
    const combo = getInstance(document.querySelector('#field'), 'combobox');
    const { icons, icon } = await import('/dist/esm/icon.js');
    const body = '<path d="M2 3L19 20"></path>';
    icons.add({ 'custom-test': body });
    icon('#marker', { name: 'custom-test' });
    combo.open();
    return {
      registered: icons.get('custom-test'), inherited: icons.get('constructor'),
      marker: document.querySelector('#marker svg').innerHTML,
      options: [...document.querySelectorAll('.pl-combobox-option-icon svg')].map(svg => svg.innerHTML),
    };
  });
  const body = '<path d="M2 3L19 20"></path>';
  expect(result).toEqual({ registered: body, inherited: null, marker: body, options: [body, ''] });
  expect(errors).toEqual([]);
});
