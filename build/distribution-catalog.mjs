import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { cssCatalog } from './css-catalog.mjs';
import { componentCatalog } from './component-catalog.mjs';
import { measureSize } from './measure-size.mjs';
import { resolveJs } from '../src/js-distribution/resolve.mjs';

function fileSize(file) {
  const { minified: bytes, gzip, brotli } = measureSize(readFileSync(file));
  return { bytes, gzip, brotli };
}

export function writeDistributionCatalog({ root, dist, version, registrations, locales, metafile }) {
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const css = cssCatalog().manifest;
  const catalog = componentCatalog(css, registrations);
  const files = Object.fromEntries(Object.entries(metafile.outputs)
    .filter(([path]) => path.endsWith('.js'))
    .map(([path, output]) => {
      if (output.imports.some(({ external }) => external)) throw new Error(`External runtime import in ${path}`);
      return [path, { imports: output.imports.map(({ path }) => path), ...fileSize(join(root, path)) }];
    }));
  const entries = Object.fromEntries([...Object.keys(registrations), ...locales.map((locale) => `locale/${locale}`)]
    .map((id) => {
      const path = `dist/esm/${id}.js`;
      if (!files[path] || pkg.exports[`./${id}`]?.default !== `./${path}`) throw new Error(`Missing public JS entry: ${id}`);
      return [id, { path, specifier: `plossy/${id}` }];
    }));
  const path = 'dist/plossy.min.js';
  const full = { path, specifier: 'plossy', ...fileSize(join(root, path)) };
  const esmPath = 'dist/plossy.esm.min.js';
  const fullEsm = { path: esmPath, specifier: `plossy/${esmPath}`, ...fileSize(join(root, esmPath)) };
  const bootstrapPath = 'dist/plossy.bootstrap.min.js';
  const bootstrap = { path: bootstrapPath, ...fileSize(join(root, bootstrapPath)) };
  const manifest = { schemaVersion: 1, version, ...catalog, css, js: { entries, files, full, fullEsm, bootstrap } };
  resolveJs(manifest, { mode: 'esm', components: Object.keys(catalog.components) });
  writeFileSync(join(dist, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
}
