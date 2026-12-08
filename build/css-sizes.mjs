// Sizes of shipped CSS, with independent compression for each CDN response.
// Run after npm run dist: node build/css-sizes.mjs [selection JSON]
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { resolveCss } from '../dist/css/resolve.js';
import { measureSize } from './measure-size.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const manifest = JSON.parse(readFileSync(join(root, 'dist/css/manifest.json'), 'utf8'));
const measured = new Map();
function asset(path) {
  if (!measured.has(path)) measured.set(path, measureSize(readFileSync(join(root, path))));
  return measured.get(path);
}
const sum = (sizes) => sizes.reduce((total, size) => ({
  minified: total.minified + size.minified,
  gzip: total.gzip + size.gzip,
  brotli: total.brotli + size.brotli,
}), { minified: 0, gzip: 0, brotli: 0 });

async function profile(selection) {
  const assets = resolveCss(selection);
  const { outputFiles } = await build({
    absWorkingDir: root,
    stdin: { contents: assets.map(({ specifier }) => `@import "${specifier}";`).join('\n'), loader: 'css', resolveDir: root },
    bundle: true,
    minify: true,
    write: false,
  });
  return {
    requests: assets.length,
    cdn: sum(assets.map(({ path }) => asset(path))),
    bundled: measureSize(outputFiles[0].contents),
  };
}

const selection = process.argv[2];
const report = selection ? {
  ...await profile(JSON.parse(selection)),
  full: asset('dist/plossy.min.css'),
} : {
  existing: Object.fromEntries(['plossy.min.css', 'plossy.core.min.css', 'plossy.layered.min.css', 'plossy.pure.min.css',
    'plossy.bootstrap.min.css'].map((file) => [file, asset(`dist/${file}`)])),
  profiles: {
    base: await profile({}),
    button: await profile({ components: ['button'] }),
    modal: await profile({ components: ['modal'] }),
    modalAllPresets: await profile({ components: ['modal'], presets: manifest.presets }),
    modalFormAllPresets: await profile({ components: ['modal', 'form'], presets: manifest.presets }),
    fullSelection: await profile({ components: manifest.components, presets: manifest.presets, utilities: 'all' }),
  },
  files: Object.fromEntries(Object.values(manifest.entries).filter(({ file }) => file)
    .map(({ file }) => [file, asset(`dist/${file}`)])),
};
console.log(JSON.stringify(report, null, 2));
