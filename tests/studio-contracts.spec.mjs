import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import { createStudio, limits, loadStudio } from '../build/studio/document.mjs';

const root = new URL('../', import.meta.url);
const cli = fileURLToPath(new URL('build/studio/export.mjs', root));
const fixture = (name) => JSON.parse(readFileSync(new URL(`build/studio/${name}.example.json`, root), 'utf8'));
const studio = loadStudio();
const catalog = JSON.parse(readFileSync(new URL('dist/manifest.json', root), 'utf8'));
const launch = (input, output, extra = [], env = process.env) => (
  spawnSync(process.execPath, [...extra, cli, input, output], { env, encoding: 'utf8' })
);

test('Studio preserves provenance and migrates a copy only after validating the target catalog', () => {
  const previous = { ...fixture('card-grid'), plossyVersion: '0.10.0' };
  const saved = studio.serialize(previous);
  expect(studio.parse(saved)).toEqual(previous);
  expect(studio.parse(studio.serialize({ ...previous, plossyVersion: '0.12.0' })).plossyVersion).toBe('0.12.0');
  expect(studio.render(previous)).toEqual(studio.render(studio.migrate(previous)));
  const migrated = studio.migrate(previous);
  expect(migrated.plossyVersion).toBe(catalog.version);
  expect(migrated.nodes).toEqual(previous.nodes);
  expect(migrated.nodes).not.toBe(previous.nodes);
  expect(JSON.parse(saved).plossyVersion).toBe('0.10.0');
  expect(previous.plossyVersion).toBe('0.10.0');

  const missing = structuredClone(catalog);
  delete missing.css.entries.card;
  const target = createStudio(missing, ['s', 'm', 'l', 'xl']);
  expect(() => target.migrate(previous)).toThrow(/catalog.*card/);
  expect(() => target.parse(saved)).toThrow(/catalog.*card/);
  expect(studio.serialize(previous)).toBe(saved);
  expect(() => studio.migrate({ ...previous, schemaVersion: 999 })).toThrow(/schemaVersion/);
  expect(() => createStudio({ ...catalog, schemaVersion: 999 }, [])).toThrow(/catalog.schemaVersion/);

  const unsafe = structuredClone(catalog);
  unsafe.css.entries.card.file = '../private.css';
  expect(() => createStudio(unsafe, ['s', 'm', 'l', 'xl']).parse(saved)).toThrow(/catalog.*invalid CSS path/);
});

test('Studio limits input, edits and copies while preserving the original snapshot', () => {
  const initial = { schemaVersion: 1, plossyVersion: catalog.version, title: 'Limits', lang: 'en', nodes: [] };
  const text = (id, value) => ({ id, kind: 'text', props: { text: value } });
  const a = { ...initial, nodes: [text('first', 'ą'.repeat(limits.bytes / 3))] };
  const saved = studio.serialize(a);
  expect(studio.parse(saved)).toEqual(a);
  expect(() => studio.edit(a, { type: 'copy', id: 'first', destination: { parent: null, slot: 'root', index: 1 } })).toThrow(/2 MiB/);
  expect(studio.serialize(a)).toBe(saved);
  expect(() => studio.parse(JSON.stringify({ ...a, title: 'ć'.repeat(limits.bytes) }))).toThrow(/2 MiB/);
  expect(() => studio.render({ ...a, title: 'ą'.repeat(limits.bytes) })).toThrow(/2 MiB/);
  const maxNodes = { ...initial, nodes: Array.from({ length: limits.nodes }, (_, index) => text(`x${index}`, 'x')) };
  expect(studio.parse(studio.serialize(maxNodes)).nodes).toHaveLength(limits.nodes);
  expect(() => studio.edit(maxNodes, { type: 'copy', id: 'x0', destination: { parent: null, slot: 'root', index: 1 } })).toThrow(/10000 nodes/);
  expect(() => studio.parse(JSON.stringify({ ...maxNodes, nodes: [...maxNodes.nodes, text('extra', 'x')] }))).toThrow(/10000 nodes/);
  expect(() => studio.editBatch(a, Array(limits.operations + 1).fill({ type: 'remove', id: 'first' }))).toThrow(/256 operations/);
  expect(maxNodes.nodes).toHaveLength(limits.nodes);
  let deep = text('deep-leaf', 'x');
  for (let n = limits.depth - 1; n >= 1; n--) deep = { id: `card-${n}`, kind: 'card', slots: { body: [deep] } };
  const branch = { id: 'outside', kind: 'card', slots: { body: [text('outside-leaf', 'x')] } };
  const before = { ...initial, nodes: [deep, branch] };
  const serialized = studio.serialize(before);
  const move = { type: 'move', id: 'outside', destination: { parent: 'card-63', slot: 'body', index: 1 } };
  const revert = { type: 'move', id: 'outside', destination: { parent: null, slot: 'root', index: 1 } };
  expect(() => studio.editBatch(before, [{ ...revert, destination: { ...revert.destination, index: 0 } }, move, revert])).toThrow(/depth.*64/);
  expect(studio.serialize(before)).toBe(serialized);
  expect(studio.serialize(a)).toBe(saved);
});

const move = (id, index, parent = null, slot = 'root') => ({ type: 'move', id, destination: { parent, slot, index } });

test('Studio indexes mixed slot edits and preserves identity, owned relations and snapshot ordering', () => {
  const project = fixture('accordion');
  project.nodes = project.nodes.slice(0, 1);
  const wrap = (id, kind, props) => ({ id, kind, props });
  const heading = wrap('card-heading', 'heading', { text: 'Heading', level: 2 });
  const copyTarget = { id: 'copy-target', kind: 'card', props: { labelledBy: heading.id }, slots: { body: [heading, wrap('one', 'text', { text: 'one' }), wrap('two', 'text', { text: 'two' })] } };
  project.nodes.push(copyTarget, wrap('last', 'text', { text: 'last' }));
  const prior = studio.serialize(project);
  const copy = studio.editBatch(project, [
    move('last', 0), move('copy-target', 1),
    move('two', 0, 'copy-target', 'body'), move('card-heading', 0, 'copy-target', 'header'),
    move('two', 1, 'copy-target', 'body'),
    { type: 'copy', id: 'copy-target', destination: { parent: null, slot: 'root', index: 2 } },
    { type: 'remove', id: 'one' }, move('copy-target', 3),
  ]);
  const [last, copied, accordion, original] = copy.nodes;
  expect(last.id).toBe('last');
  expect(accordion).toEqual(project.nodes[0]);
  expect(original.slots.body.map(({ id }) => id)).toEqual(['two']);
  expect(original.slots.header[0].id).toBe('card-heading');
  expect(original.props.labelledBy).toBe('card-heading');
  expect(copied.id).toMatch(/^copy-/);
  expect(copied.slots.body.map(({ props }) => props.text)).toEqual(['one', 'two']);
  expect(copied.props.labelledBy).toBe(copied.slots.header[0].id);
  expect(studio.parse(studio.serialize(copy))).toEqual(copy);
  expect(studio.serialize(project)).toBe(prior);

  expect(() => studio.editBatch(copy, [move('last', 3), { type: 'remove', id: 'card-heading' }]))
    .toThrow(/labelledBy.*card-heading/);
  expect(copy.nodes[0].id).toBe('last');
});

test('Studio permits a permutation at exact limits and rejects transient limit violations after a permutation', () => {
  const nodes = Array.from({ length: limits.nodes }, (_, index) => ({ id: `text-${index}`, kind: 'text', props: { text: 'x' } }));
  const project = { schemaVersion: 1, plossyVersion: catalog.version, title: 'Limit', lang: 'pl', nodes };
  const free = limits.bytes - Buffer.byteLength(JSON.stringify(project));
  project.title += 'ą'.repeat(Math.floor(free / 2)) + 'x'.repeat(free % 2);
  const original = studio.serialize(project);
  expect(Buffer.byteLength(original)).toBe(limits.bytes);
  const operations = Array.from({ length: limits.operations }, (_, index) => move(`text-${index}`, nodes.length - 1));
  const result = studio.editBatch(project, operations);
  expect(result.nodes.slice(-limits.operations).map(({ id }) => id)).toEqual(nodes.slice(0, limits.operations).map(({ id }) => id));
  expect(result.nodes[0].id).toBe(`text-${limits.operations}`);
  expect(Buffer.byteLength(studio.serialize(result))).toBe(limits.bytes);
  expect(() => studio.editBatch(project, [...operations, move('text-1', 0)])).toThrow(/256 operations/);
  const copy = { type: 'copy', id: 'text-2', destination: { parent: null, slot: 'root', index: 1 } };
  expect(() => studio.editBatch(project, [move('text-0', 1), copy, { type: 'remove', id: 'text-3' }])).toThrow(/10000 nodes/);
  expect(() => studio.editBatch(project, [move('text-0', 1), move('text-0', nodes.length)])).toThrow(/destination.index: out of bounds/);
  expect(studio.serialize(project)).toBe(original);
  const large = { ...project, title: 'Limit', nodes: [{ ...nodes[0], props: { text: 'ą'.repeat(limits.bytes / 3) } }, nodes[1]] };
  expect(() => studio.editBatch(large, [move('text-1', 0), { ...copy, id: 'text-0' }, { type: 'remove', id: 'text-0' }])).toThrow(/2 MiB/);
  expect(large.nodes.map(({ id }) => id)).toEqual(['text-0', 'text-1']);
});

test('Studio export publishes a complete directory only and keeps an existing destination intact on write failure', () => {
  const directory = mkdtempSync(join(tmpdir(), 'plossy-studio-contract-'));
  try {
    const input = join(directory, 'project.json');
    const output = join(directory, 'site');
    const preserve = join(directory, 'existing');
    const injection = join(directory, 'inject.mjs');
    writeFileSync(input, studio.serialize(fixture('card-grid')));
    writeFileSync(injection, `
      import fs from 'node:fs';
      import { syncBuiltinESMExports } from 'node:module';
      const write = fs.writeFileSync;
      fs.writeFileSync = function(path, ...args) {
        if (!process.env.PLOSSY_TEST_RENAME_FAILURE && String(path).endsWith('studio-scopes.css')) {
          throw Object.assign(new Error('simulated out of space'), { code: 'ENOSPC' });
        }
        return write.call(this, path, ...args);
      };
      const rename = fs.renameSync;
      fs.renameSync = function(from, to) {
        if (process.env.PLOSSY_TEST_RENAME_FAILURE) {
          throw Object.assign(new Error('simulated publish failure'), { code: 'EACCES' });
        }
        return rename.call(this, from, to);
      };
      syncBuiltinESMExports();
    `);
    mkdirSync(output);
    const originalDirectory = statSync(output).ino;
    const failure = launch(input, output, ['--import', injection]);
    expect(failure.status).not.toBe(0);
    expect(failure.stderr).toContain('simulated out of space');
    expect(statSync(output).ino).toBe(originalDirectory);
    expect(readdirSync(output)).toEqual([]);
    expect(readdirSync(directory).filter((file) => file.startsWith('.plossy-studio-'))).toEqual([]);

    const failedNew = launch(input, join(directory, 'not-created'), ['--import', injection]);
    expect(failedNew.status).not.toBe(0);
    expect(readdirSync(directory)).not.toContain('not-created');
    expect(readdirSync(directory).filter((file) => file.startsWith('.plossy-studio-'))).toEqual([]);

    const failedPublish = launch(input, output, ['--import', injection], { ...process.env, PLOSSY_TEST_RENAME_FAILURE: '1' });
    expect(failedPublish.status).not.toBe(0);
    expect(failedPublish.stderr).toContain('simulated publish failure');
    expect(statSync(output).ino).toBe(originalDirectory);
    expect(readdirSync(output)).toEqual([]);
    expect(readdirSync(directory).filter((file) => file.startsWith('.plossy-studio-'))).toEqual([]);

    mkdirSync(preserve);
    writeFileSync(join(preserve, 'my-file.txt'), 'Keep me');
    const rejected = launch(input, preserve);
    expect(rejected.status).not.toBe(0);
    expect(rejected.stderr).toContain('new path or an empty directory');
    expect(readdirSync(preserve)).toEqual(['my-file.txt']);
    expect(readFileSync(join(preserve, 'my-file.txt'), 'utf8')).toBe('Keep me');

    const success = launch(input, output);
    expect(success.status, success.stderr).toBe(0);
    const manifest = JSON.parse(readFileSync(join(output, 'plossy-assets.json')));
    expect(manifest.files.map(({ path }) => path)).toContain('studio-scopes.css');
    for (const { path, sha256, bytes } of manifest.files) {
      const file = readFileSync(join(output, path));
      expect(file.length).toBe(bytes);
      expect(createHash('sha256').update(file).digest('hex')).toBe(sha256);
    }
    writeFileSync(input, ' '.repeat(limits.bytes + 1));
    expect(launch(input, join(directory, 'too-big')).stderr).toContain('2 MiB');
    expect(readdirSync(directory)).not.toContain('too-big');
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test('The generated Studio page preserves scopes and runs under a restrictive CSP', async ({ context }) => {
  const document = fixture('card-grid');
  document.nodes.push(...fixture('form-combobox').nodes);
  const preview = studio.render(document);
  const directory = mkdtempSync(join(tmpdir(), 'plossy-studio-csp-'));
  const policy = "default-src 'none'; script-src 'self'; style-src 'self'; style-src-attr 'none'; script-src-attr 'none'; img-src 'self' data:; form-action 'self'; base-uri 'none'";
  try {
    const input = join(directory, 'project.json');
    const output = join(directory, 'site');
    writeFileSync(input, studio.serialize(document));
    const result = launch(input, output);
    expect(result.status, result.stderr).toBe(0);
    const html = readFileSync(join(output, 'index.html'), 'utf8');
    expect(html).toBe(preview.html);
    expect(html).not.toMatch(/\sstyle=/);
    expect(html).toContain('href="studio-scopes.css"');
    for (const exported of [false, true]) {
      const page = await context.newPage();
      await page.addInitScript(() => {
        window.violations = [];
        document.addEventListener('securitypolicyviolation', ({ effectiveDirective }) => violations.push(effectiveDirective));
      });
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.route('http://studio-csp.test/**', (route) => {
        const path = new URL(route.request().url()).pathname.slice(1);
        if (!path) return route.fulfill({ contentType: 'text/html', headers: { 'Content-Security-Policy': policy }, body: exported ? html : preview.html });
        const generated = preview.generated.find((asset) => asset.path === path);
        if (!generated && !preview.css.some((asset) => asset.path === path) && !preview.js.files.includes(path)) return route.abort();
        const body = exported ? readFileSync(join(output, path)) : generated?.content ?? readFileSync(new URL(path, root));
        return route.fulfill({ contentType: path.endsWith('.css') ? 'text/css' : 'text/javascript', body });
      });
      await page.goto('http://studio-csp.test/');
      const accents = await page.locator('#layout, #panel, #inner-card').evaluateAll((nodes) =>
        nodes.map((node) => getComputedStyle(node).getPropertyValue('--pl-accent-h').trim()));
      expect(accents).toEqual(['52', '85', '245']);
      const combobox = page.getByRole('combobox', { name: 'Shipping' });
      await combobox.click();
      await expect(page.getByRole('option', { name: 'Standard' })).toBeVisible();
      await page.getByRole('option', { name: 'Standard' }).click();
      expect(await page.locator('#signup').evaluate((form) => new FormData(form).get('shipping'))).toBe('standard');
      expect(await page.evaluate(() => violations)).toEqual([]);
      expect(errors).toEqual([]);
      await page.close();
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
