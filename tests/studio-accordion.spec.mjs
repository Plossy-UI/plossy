import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import { loadStudio } from '../build/studio/document.mjs';

const root = new URL('../', import.meta.url);
const fixture = readFileSync(new URL('build/studio/accordion.example.json', root), 'utf8');
const studio = loadStudio();
const reorder = { type: 'move', id: 'delivery', destination: { parent: 'information', slot: 'items', index: 1 } };

test('Accordion keeps the initially open ID and remaps only owned relations on copy', () => {
  const initial = studio.parse(fixture);
  const reordered = studio.edit(initial, reorder);
  expect(reordered.nodes[0].slots.items.map(({ id }) => id)).toEqual(['returns', 'delivery']);
  expect(reordered.nodes[0].props.initialOpen).toEqual(['delivery']);
  expect(studio.parse(studio.serialize(reordered))).toEqual(reordered);

  const withCopy = studio.edit(initial, { type: 'copy', id: 'information', destination: { parent: null, slot: 'root', index: 2 } });
  const copied = withCopy.nodes[2];
  const item = copied.slots.items[0];
  expect(copied.id).not.toBe('information');
  expect(item.id).not.toBe('delivery');
  expect(copied.props.initialOpen).toEqual([item.id]);
  const card = item.slots.panel[0];
  expect(card.props.labelledBy).toBe(card.slots.header[0].id);
  expect(card.props.labelledBy).not.toBe('delivery-title');

  const withItem = studio.edit(initial, { type: 'copy', id: 'delivery', destination: { parent: 'help', slot: 'items', index: 1 } });
  expect(withItem.nodes[1].props?.initialOpen).toBeUndefined();
  expect(withItem.nodes[1].slots.items[1].id).not.toBe('delivery');
  const moved = { type: 'move', id: 'delivery', destination: { parent: 'help', slot: 'items', index: 1 } };
  expect(() => studio.edit(initial, moved)).toThrow(/initialOpen.*not owned/);
  expect(() => studio.edit(initial, { type: 'remove', id: 'delivery' })).toThrow(/initialOpen.*not owned/);

  const clear = { type: 'set-initial-open', id: 'information', items: [] };
  const transferred = studio.editBatch(initial, [clear, moved, { type: 'set-initial-open', id: 'help', items: ['delivery'] }]);
  expect(transferred.nodes[1].slots.items[1].id).toBe('delivery');
  expect(transferred.nodes[1].props.initialOpen).toEqual(['delivery']);
  const removed = studio.editBatch(initial, [clear, { type: 'remove', id: 'delivery' }]);
  expect(removed.nodes[0].slots.items.map(({ id }) => id)).toEqual(['returns']);
  expect(() => studio.editBatch(initial, [clear, { ...moved, destination: { ...moved.destination, index: 42 } }])).toThrow(/bounds/);
  expect(initial).toEqual(JSON.parse(fixture));
});

test('Accordion validates its ownership, author options and slot structure', () => {
  const fails = (change) => {
    const initial = studio.parse(fixture);
    change(initial.nodes[0]);
    return () => studio.serialize(initial);
  };
  expect(fails((node) => { node.props.initialOpen = ['delivery', 'delivery']; })).toThrow(/unique/);
  expect(fails((node) => { node.props.initialOpen = ['delivery', 'returns']; })).toThrow(/multiple: true/);
  expect(fails((node) => { node.props.initialOpen = ['contact']; })).toThrow(/not owned/);
  expect(fails((node) => { node.props.media = '@bogus'; })).toThrow(/breakpoint/);
  expect(fails((node) => { node.props.active = 0; })).toThrow(/unknown property/);
  expect(fails((node) => { node.slots.items = []; })).toThrow(/cardinality/);
  expect(fails((node) => { node.slots.items[0].slots.panel = []; })).toThrow(/cardinality/);
  const multiple = studio.parse(fixture);
  multiple.nodes[0].props = {
    ...multiple.nodes[0].props, multiple: true, collapsible: false, initialOpen: ['delivery', 'returns'],
  };
  for (const media of [850.5, '850', '(max-width: 959px)', null, false]) {
    multiple.nodes[0].props.media = media;
    const reopened = studio.parse(studio.serialize(multiple));
    expect(reopened.nodes[0].props.media).toBe(media);
    expect(studio.render(reopened).html.match(/class="pl-accordion-item pl-open"/g)).toHaveLength(2);
  }

  const hostile = studio.parse(fixture);
  hostile.nodes[0].props.media = '(min-width: 700px)" onload="untrusted';
  hostile.nodes[0].slots.items[0].props.title = '<script>alert(1)</script>';
  const { html } = studio.render(hostile);
  expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
  expect(html).not.toContain(' onload="untrusted');
});

test('preview and CLI export use Accordion runtime, ID-based defaults, keyboard and media', async ({ context }) => {
  const document = studio.edit(studio.parse(fixture), reorder);
  const preview = studio.render(studio.parse(studio.serialize(document)));
  expect(preview.js.entries.map(({ specifier }) => specifier)).toEqual(['plossy/accordion']);
  expect(preview.css.some(({ path }) => path.endsWith('/accordion.css'))).toBe(true);
  expect(preview.css.some(({ path }) => path.endsWith('/card.css'))).toBe(true);
  const directory = mkdtempSync(join(tmpdir(), 'plossy-studio-accordion-'));
  try {
    const input = join(directory, 'project.json');
    const output = join(directory, 'site');
    writeFileSync(input, studio.serialize(document));
    execFileSync(process.execPath, [fileURLToPath(new URL('build/studio/export.mjs', root)), input, output]);
    expect(readFileSync(join(output, 'index.html'), 'utf8')).toBe(preview.html);
    const screenshots = [];
    for (const saved of [false, true]) {
      const page = await context.newPage();
      const paths = new Set([...preview.css.map(({ path }) => path), ...preview.js.files]);
      await page.route('http://plossy-studio-accordion.test/**', (route) => {
        const path = new URL(route.request().url()).pathname.slice(1);
        if (!path) return route.fulfill({ contentType: 'text/html',
          body: saved ? readFileSync(join(output, 'index.html')) : preview.html });
        const generated = preview.generated.find((asset) => asset.path === path);
        if (generated) return route.fulfill({ contentType: 'text/css', body: saved ? readFileSync(join(output, path)) : generated.content });
        if (!paths.has(path)) return route.abort();
        return route.fulfill({
          contentType: path.endsWith('.css') ? 'text/css' : 'text/javascript',
          body: readFileSync(saved ? join(output, path) : new URL(path, root)),
        });
      });
      await page.setViewportSize({ width: 1100, height: 900 });
      await page.goto('http://plossy-studio-accordion.test/');
      const accordion = page.locator('#information');
      const delivery = accordion.getByRole('button', { name: 'Delivery' });
      const returns = accordion.getByRole('button', { name: 'Returns' });
      const deliveryPanel = accordion.getByRole('region', { name: 'Delivery', includeHidden: true });
      const returnsPanel = accordion.locator('[id="returns:panel"]');
      await expect(delivery).toHaveAttribute('aria-controls', 'delivery:panel');
      await expect(deliveryPanel).toHaveAttribute('aria-labelledby', 'delivery:title');
      await expect(delivery).toHaveAttribute('aria-expanded', 'true');
      await expect(deliveryPanel.getByRole('article', { name: 'Shipping terms' })).toBeVisible();

      await delivery.press('Home');
      await expect(returns).toBeFocused();
      await returns.press('End');
      await expect(delivery).toBeFocused();
      await delivery.press('ArrowDown');
      await expect(returns).toBeFocused();
      await returns.press('Space');
      await expect(returns).toHaveAttribute('aria-expanded', 'true');
      await expect(delivery).toHaveAttribute('aria-expanded', 'false');
      await expect(deliveryPanel).toBeHidden();
      await expect(returns).toBeFocused();

      await page.setViewportSize({ width: 700, height: 900 });
      await expect(accordion).toHaveClass(/pl-accordion-off/);
      await expect(delivery).toHaveAttribute('aria-disabled', 'true');
      await expect(delivery).not.toHaveAttribute('aria-expanded', /.+/);
      await expect(deliveryPanel).toBeVisible();
      await expect(returnsPanel).toBeVisible();
      await page.setViewportSize({ width: 1100, height: 900 });
      await expect(deliveryPanel).toBeHidden();
      await expect(returnsPanel).toBeVisible();
      screenshots.push(await accordion.screenshot({ animations: 'disabled' }));
      await page.reload();
      await expect(delivery).toHaveAttribute('aria-expanded', 'true');
      await expect(returns).toHaveAttribute('aria-expanded', 'false');
      await page.close();
    }
    expect(screenshots[0].equals(screenshots[1])).toBe(true);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test('a batch can swap the sole items of two accordions before validating the final relations', () => {
  const initial = studio.parse(fixture);
  initial.nodes[0].slots.items.pop();
  initial.nodes[1].props = { initialOpen: ['contact'] };
  const saved = studio.serialize(initial);
  const moveDelivery = { type: 'move', id: 'delivery', destination: { parent: 'help', slot: 'items', index: 1 } };
  const moveContact = { type: 'move', id: 'contact', destination: { parent: 'information', slot: 'items', index: 0 } };
  expect(() => studio.edit(initial, moveDelivery)).toThrow(/cardinality/);
  expect(() => studio.editBatch(initial, [moveDelivery, moveContact])).toThrow(/initialOpen.*not owned/);
  const swapped = studio.editBatch(initial, [
    moveDelivery,
    moveContact,
    { type: 'set-initial-open', id: 'information', items: ['contact'] },
    { type: 'set-initial-open', id: 'help', items: ['delivery'] },
  ]);
  expect(swapped.nodes.map((node) => node.slots.items.map(({ id }) => id))).toEqual([['contact'], ['delivery']]);
  expect(swapped.nodes.map((node) => node.props.initialOpen)).toEqual([['contact'], ['delivery']]);
  expect(studio.serialize(initial)).toBe(saved);
});
