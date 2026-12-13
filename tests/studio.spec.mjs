import { expect, test } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadStudio } from '../build/studio/document.mjs';

const root = new URL('../', import.meta.url);
const fixture = readFileSync(new URL('build/studio/card-grid.example.json', root), 'utf8');
const studio = loadStudio();

test('Studio round-trips the design and edits trees atomically', () => {
  const initial = studio.parse(fixture);
  expect(studio.parse(studio.serialize(initial))).toEqual(initial);
  expect(studio.editBatch(initial, [])).toBe(initial);
  expect(() => studio.editBatch({ ...initial, schemaVersion: 0 }, [])).toThrow(/unsupported Studio schema/);
  const move = { type: 'move', id: 'panel', destination: { parent: 'second', slot: 'body', index: 0 } };
  expect(() => studio.edit(initial, move)).toThrow(/cardinality/);
  const copy = studio.edit(initial, {
    type: 'copy', id: 'panel', destination: { parent: 'first', slot: 'body', index: 1 },
  });
  const copied = copy.nodes[0].slots.cells[0].slots.body[1];
  expect(copied.id).not.toBe('panel');
  expect(copied.props.labelledBy).toBe(copied.slots.header[0].id);
  expect(copied.slots.body[0].id).not.toBe('inner-grid');
  const moved = studio.edit(copy, move);
  expect(moved.nodes[0].slots.cells[1].slots.body[0].id).toBe('panel');
  const reordered = studio.edit(moved, {
    type: 'move', id: 'second', destination: { parent: 'layout', slot: 'cells', index: 0 },
  });
  expect(reordered.nodes[0].slots.cells.map(({ id }) => id)).toEqual(['second', 'first']);
  expect(() => studio.edit(reordered, { type: 'remove', id: copied.slots.body[0].slots.cells[0].slots.body[0].id }))
    .toThrow(/cardinality/);
  const deleted = studio.edit(reordered, { type: 'remove', id: 'another' });
  expect(deleted.nodes[0].slots.cells[0].slots.body.map(({ id }) => id)).toEqual(['panel']);
  expect(studio.parse(studio.serialize(initial))).toEqual(JSON.parse(fixture));
});

test('Studio diagnoses broken relations and refuses unsupported input', () => {
  const initial = studio.parse(fixture);
  expect(() => studio.edit(initial, { type: 'remove', id: 'panel-title' })).toThrow(/missing or invalid heading/);
  expect(() => studio.edit(initial, {
    type: 'move', id: 'panel', destination: { parent: 'inner-cell', slot: 'body', index: 0 },
  })).toThrow(/own subtree/);
  const external = studio.parse(fixture);
  external.nodes[0].slots.cells[1].slots.body[0].props = { labelledBy: 'panel-title' };
  const operation = { type: 'copy', id: 'another', destination: { parent: 'second', slot: 'body', index: 1 } };
  expect(() => studio.edit(external, operation)).toThrow(/external relation/);
  const copied = studio.edit(external, { ...operation, external: 'preserve' });
  expect(copied.nodes[0].slots.cells[1].slots.body[1].props.labelledBy).toBe('panel-title');
  expect(() => studio.parse(JSON.stringify({ ...initial, schemaVersion: 2 }))).toThrow(/unsupported Studio schema/);
  expect(() => studio.parse(fixture.replace('"m": "1-2"', '"unknown": "1-2"'))).toThrow(/unknown property/);
  expect(() => studio.parse(fixture.replace('245', '"1; color: red"'))).toThrow(/invalid token value/);
  const hostile = studio.parse(fixture);
  hostile.title = '<script>alert(1)</script>';
  hostile.nodes[0].slots.cells[1].slots.body[0].slots.body[0].props.text = '<img src=x onerror=alert(1)>';
  const { html } = studio.render(hostile);
  expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
  expect(html).toContain('&lt;script&gt;');
  expect(html).not.toContain('<script>');
});

test('Studio preview and saved export match and use real Plossy scopes and breakpoints', async ({ context }) => {
  const initial = studio.parse(fixture);
  const edited = studio.edit(initial, { type: 'move', id: 'second', destination: { parent: 'layout', slot: 'cells', index: 0 } });
  const preview = studio.render(edited);
  const exported = studio.render(studio.parse(studio.serialize(edited)));
  expect(exported).toEqual(preview);
  expect(exported.js).toEqual({ entries: [], files: [] });
  for (const suffix of ['grid.css', 'card.css', 'width.css', 'ink.css', 'toy.min.css']) {
    expect(exported.css.some(({ path }) => path.endsWith(suffix))).toBe(true);
  }
  const directory = mkdtempSync(join(tmpdir(), 'plossy-studio-test-'));
  try {
    const input = join(directory, 'project.json');
    const output = join(directory, 'site');
    writeFileSync(input, studio.serialize(edited));
    execFileSync(process.execPath, [fileURLToPath(new URL('build/studio/export.mjs', root)), input, output]);
    expect(readFileSync(join(output, 'index.html'), 'utf8')).toBe(preview.html);
    const pages = [await context.newPage(), await context.newPage()];
    for (const [i, page] of pages.entries()) {
      await page.route('http://plossy-studio.test/**', (route) => {
        const path = new URL(route.request().url()).pathname.slice(1);
        if (!path) {
          const body = i ? readFileSync(join(output, 'index.html')) : preview.html;
          return route.fulfill({ contentType: 'text/html', body });
        }
        const generated = preview.generated.find((asset) => asset.path === path);
        if (generated) return route.fulfill({ contentType: 'text/css', body: i ? readFileSync(join(output, path)) : generated.content });
        const asset = exported.css.find((asset) => asset.path === path);
        if (!asset) return route.abort();
        const body = readFileSync(i ? join(output, asset.path) : new URL(asset.path, root));
        return route.fulfill({ contentType: 'text/css', body });
      });
      await page.setViewportSize({ width: 800, height: 900 });
      await page.goto('http://plossy-studio.test/');
      await expect(page.getByRole('article', { name: 'Project details' })).toBeVisible();
      const colors = await page.locator('#layout, #panel, #inner-card').evaluateAll((nodes) =>
        nodes.map((node) => getComputedStyle(node).getPropertyValue('--pl-accent-h').trim()));
      expect(colors).toEqual(['52', '85', '245']);
      const rows = () => page.locator('#layout > div').evaluateAll((nodes) =>
        nodes.map((node) => node.getBoundingClientRect().top));
      const narrow = await rows();
      expect(narrow[0]).not.toBe(narrow[1]);
      await page.setViewportSize({ width: 1100, height: 900 });
      const wide = await rows();
      expect(wide[0]).toBe(wide[1]);
    }
    const [a, b] = await Promise.all(pages.map((page) => page.locator('main').screenshot({ animations: 'disabled' })));
    expect(a.equals(b)).toBe(true);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
