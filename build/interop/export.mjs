import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, firefox, webkit } from '@playwright/test';
import { createManifest } from './manifest.mjs';
import { catalog, probeTokens, probeOptions } from './probe.mjs';
import { tokenMetadata } from './tokens.mjs';

const [directory, engine = 'chromium'] = process.argv.slice(2);
const engines = { chromium, firefox, webkit };
if (!directory || !Object.hasOwn(engines, engine)) {
  throw new Error('Usage: node build/interop/export.mjs OUTPUT_DIRECTORY [chromium|firefox|webkit]');
}
const browser = await engines[engine].launch();
try {
  const page = await browser.newPage();
  const samples = await probeTokens(page);
  const manifest = createManifest(catalog, tokenMetadata(), samples.map(({ id, context }) => ({
    id, context, engine, engineVersion: browser.version(), css: probeOptions, file: `${id}.tokens.json`,
  })));
  mkdirSync(directory, { recursive: true });
  const write = (file, value) => writeFileSync(join(directory, file), JSON.stringify(value, null, 2) + '\n');
  for (const { id, dtcg } of samples) write(`${id}.tokens.json`, dtcg);
  write('manifest.json', manifest);
  console.log(`Exported ${samples.length} ${engine} samples to ${directory}`);
} finally {
  await browser.close();
}
