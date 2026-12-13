import { installConsumer } from './install-consumer.mjs';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { compile, NodePackageImporter } from 'sass';

test('installed npm tarball exposes configurable accents through Sass package entry points', () => {
  const consumer = mkdtempSync(join(tmpdir(), 'plossy-sass-'));
  try {
    installConsumer(consumer);

    const file = join(consumer, 'entry.scss');
    const compileInstalled = (source) => {
      writeFileSync(file, source);
      return compile(file, { importers: [new NodePackageImporter(consumer)] }).css;
    };
    const installedManifest = JSON.parse(readFileSync(join(consumer, 'node_modules/plossy/dist/css/manifest.json'), 'utf8'));
    const full = compileInstalled("@use 'pkg:plossy';");
    for (const { id } of installedManifest.accents) expect(full).toContain(`[data-pl-accent=${id}]`);
    for (const entry of ['pkg:plossy', 'pkg:plossy/scss/plossy.core.scss', 'pkg:plossy/scss/tokens']) {
      const empty = compileInstalled(`@use '${entry}' with ($accents: ());`);
      expect(empty).not.toContain("[data-pl-accent=ink]");
      expect(empty).toContain("[data-pl-accent=custom]");
      const [l, c, h] = installedManifest.baseAccent;
      expect(empty).toContain(`:where(:root) {\n  --pl-accent-l: ${l};\n  --pl-accent-c: ${c};\n  --pl-accent-h: ${h};`);
    }
    const custom = compileInstalled(`
      @use 'sass:map';
      @use 'pkg:plossy/scss/default-accents' as palette;
      @use 'pkg:plossy' with ($accents: map.merge(map.remove(palette.$built-in, 'coral'), ('lagoon': (0.54, 0.13, 210))));
    `);
    expect(custom).toContain("[data-pl-accent=lagoon] {\n  --pl-accent-l: 0.54;\n  --pl-accent-c: 0.13;\n  --pl-accent-h: 210;");
    expect(custom).toContain("[data-pl-accent=ink]");
    expect(custom).not.toContain("[data-pl-accent=coral]");
    expect(custom).toContain("[data-pl-style=toy]");
  } finally {
    rmSync(consumer, { recursive: true, force: true });
  }
});
