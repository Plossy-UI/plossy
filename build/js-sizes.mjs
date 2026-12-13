// Run from the repository after npm run dist. The prototype is measured without modifying dist/.
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build, transform } from 'esbuild';
import { resolveJs } from '../src/js-distribution/resolve.mjs';
import { measureSize } from './measure-size.mjs';

const root = new URL('../', import.meta.url);

export async function minifyCdnModule(source) {
  // Keep public function and class names intact and leave the graph's import URLs untouched.
  const input = source.replace(/^\/\/# sourceMappingURL=.*$/gm, '');
  return (await transform(input, { target: 'es2020', minifySyntax: true, minifyWhitespace: true })).code;
}

function sum(sizes) {
  return sizes.reduce((total, size) => ({
    bytes: total.bytes + size.minified,
    gzip: total.gzip + size.gzip,
    brotli: total.brotli + size.brotli,
  }), { bytes: 0, gzip: 0, brotli: 0 });
}

async function profile(catalog, selection) {
  const { entries, files } = resolveJs(catalog, selection);
  const shipped = files.map((path) => readFileSync(new URL(path, root)));
  const cdn = sum(shipped.map(measureSize));
  const minifiedCdnPrototype = selection.mode === 'esm'
    ? sum(await Promise.all(shipped.map(async (source) =>
      measureSize(Buffer.from(await minifyCdnModule(source.toString()))))))
    : undefined;
  const bundle = entries.length ? await build({
    stdin: { contents: entries.map(({ specifier }) => `import "${specifier}";`).join('\n'), resolveDir: fileURLToPath(root) },
    target: 'es2020', bundle: true, minify: true, format: 'esm', write: false,
  }) : null;
  return { requests: files.length, cdn, minifiedCdnPrototype, bundled: bundle ? measureSize(bundle.outputFiles[0].contents) : { minified: 0, gzip: 0, brotli: 0 } };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const catalog = JSON.parse(readFileSync(new URL('dist/manifest.json', root)));
  const selection = process.argv[2] ? JSON.parse(process.argv[2]) : {
    mode: 'esm', components: ['tooltip'], scenarios: ['toggle-modal'],
  };
  console.log(JSON.stringify({ selected: await profile(catalog, selection), full: await profile(catalog, { mode: 'full' }) }, null, 2));
}
