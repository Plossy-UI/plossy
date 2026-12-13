import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

const runner = fileURLToPath(new URL('../build/performance-budget.mjs', import.meta.url));
const config = JSON.parse(readFileSync(new URL('../build/performance-budget.json', import.meta.url), 'utf8'));

test('Performance Budget detects mismatched manifest bytes and a changed split file', () => {
  const project = fileURLToPath(new URL('../', import.meta.url));
  const dir = mkdtempSync(join(tmpdir(), 'plossy-size-manifest-'));
  try {
    for (const path of ['build', 'src', 'dist', 'package.json']) cpSync(join(project, path), join(dir, path), { recursive: true });
    const manifestPath = join(dir, 'dist/manifest.json');
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
    manifest.js.fullEsm.brotli++;
    manifest.js.bootstrap.gzip++;
    writeFileSync(manifestPath, JSON.stringify(manifest));
    const path = 'dist/esm/locale/pl.js';
    const original = readFileSync(join(dir, path), 'utf8');
    writeFileSync(join(dir, path), original + '\n');
    const run = spawnSync(process.execPath, [join(dir, 'build/performance-budget.mjs'), '--measure'], { encoding: 'utf8' });
    expect(run.status, run.stderr).toBe(1);
    const { errors, measuredJs } = JSON.parse(run.stdout);
    expect(measuredJs[path].bytes).toBe(manifest.js.files[path].bytes + 1);
    expect(errors).toEqual(expect.arrayContaining([
      expect.stringMatching(/^dist\/plossy\.esm\.min\.js: brotli /),
      expect.stringMatching(/^dist\/plossy\.bootstrap\.min\.js: gzip /),
      expect.stringMatching(/^dist\/esm\/locale\/pl\.js: bytes /),
    ]));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('Performance Budget uses the nearest-rank Studio p95 and rejects incomplete or excessive samples', () => {
  const dir = mkdtempSync(join(tmpdir(), 'plossy-performance-budget-'));
  try {
    const path = join(dir, 'studio.json');
    const samples = Object.fromEntries(Object.entries(config.studio.p95).map(([key, max]) => [key.split('/')[1], Array(config.studio.trials).fill(max)]));
    const measure = () => {
      writeFileSync(path, JSON.stringify({ scenarios: { '9999-nodes': { samples } } }));
      const run = spawnSync(process.execPath, [runner, '--studio', path], { encoding:'utf8' });
      return { status:run.status, ...JSON.parse(run.stdout) };
    };
    samples.batch256[samples.batch256.length - 1] = 1000;
    const passes = measure();
    expect(passes.errors).toEqual([]);
    expect(passes.status).toBe(0);
    expect(passes.studio['9999-nodes/batch256'].p95).toBe(100);

    samples.batch256[samples.batch256.length - 2] = 100.01;
    const exceeds = measure();
    expect(exceeds.status).toBe(1);
    expect(exceeds.errors).toContain('9999-nodes/batch256: p95 100.01 ms exceeds 100 ms');

    samples.batch256.pop();
    const incomplete = measure();
    expect(incomplete.status).toBe(1);
    expect(incomplete.errors).toContain('9999-nodes/batch256: expected 25 valid Studio samples');
  } finally { rmSync(dir, { recursive:true, force:true }); }
});
