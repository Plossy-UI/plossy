// File sizes from dist/ (minified, gzip, brotli) — computed after every `npm run dist`
// and written into the tables in README.md and the docs introduction (EN and PL), between
// <!-- sizes --> … <!-- /sizes --> markers, so the numbers never fall behind.
// In the README it also updates the version in CDN URLs (plossy@X.Y).
// Standalone: `node build/sizes.mjs` (needs a built dist/).
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const minor = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version.split('.').slice(0, 2).join('.');
const dist = join(root, 'dist');

const kB = (bytes) => `${Math.round(bytes / 1000)} kB`;
const measure = (buf) => ({
  min: buf.length,
  gzip: gzipSync(buf, { level: 9 }).length,
  brotli: brotliCompressSync(buf, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).length,
});
const file = (name) => measure(readFileSync(join(dist, name)));

// A single component with the core — as a user's bundler would pack it.
async function bundled(entry) {
  const result = await build({ entryPoints: [join(dist, 'esm', entry)], bundle: true, minify: true, write: false, format: 'esm', logLevel: 'silent' });
  return measure(Buffer.from(result.outputFiles[0].contents));
}

// Average of the presets (they are all of similar size).
function presetAverage() {
  const names = ['editorial', 'elegant', 'flat', 'glass', 'paper', 'pop', 'round', 'tender', 'toy'];
  const all = names.map((n) => file(`presets/${n}.min.css`));
  const avg = (key) => all.reduce((sum, s) => sum + s[key], 0) / all.length;
  return { min: avg('min'), gzip: avg('gzip'), brotli: avg('brotli') };
}

const rows = [
  { file: '`plossy.min.css`', size: file('plossy.min.css'), en: 'Everything: core, all styles, Bootstrap layer', pl: 'Wszystko: rdzeń, wszystkie style, warstwa Bootstrapa' },
  { file: '`plossy.pure.min.css`', size: file('plossy.pure.min.css'), en: 'Core and all styles, without the Bootstrap layer', pl: 'Rdzeń i wszystkie style, bez warstwy Bootstrapa' },
  { file: '`plossy.layered.min.css`', size: file('plossy.layered.min.css'), en: 'Same as pure, inside CSS layers — for existing themes', pl: 'To samo co pure, w warstwach CSS — do istniejących motywów' },
  { file: '`plossy.core.min.css`', size: file('plossy.core.min.css'), en: 'Core with the default style, both themes, all accents', pl: 'Rdzeń z domyślnym stylem, oba motywy, wszystkie akcenty' },
  { file: '`presets/{style}.min.css`', size: presetAverage(), approx: true, en: 'One extra style', pl: 'Jeden dodatkowy styl' },
  { file: '`plossy.bootstrap.min.css`', size: file('plossy.bootstrap.min.css'), en: 'Bootstrap utility classes and grid', pl: 'Klasy narzędziowe i siatka Bootstrapa' },
  { file: '`plossy.min.js`', size: file('plossy.min.js'), en: 'All components, icons included', pl: 'Wszystkie komponenty z ikonami' },
  { file: "`import { modal } from 'plossy/modal'`", size: await bundled('modal.js'), en: 'One component with the shared core (after bundling)', pl: 'Jeden komponent ze wspólnym rdzeniem (po spakowaniu bundlerem)' },
];

const HEAD = {
  en: ['| File | What it is | Minified | gzip | Brotli |', '| --- | --- | --- | --- | --- |'],
  pl: ['| Plik | Co to jest | Zminifikowany | gzip | Brotli |', '| --- | --- | --- | --- | --- |'],
};

function table(lang) {
  const cell = (row, key) => `${row.approx ? '~' : ''}${kB(row.size[key])}`;
  const lines = rows.map((row) => `| ${row.file} | ${row[lang]} | ${cell(row, 'min')} | ${cell(row, 'gzip')} | ${cell(row, 'brotli')} |`);
  return [...HEAD[lang], ...lines].join('\n');
}

const TARGETS = [
  ['README.md', 'en'],
  ['docs/src/content/docs-en/start/wprowadzenie.md', 'en'],
  ['docs/src/content/docs/start/wprowadzenie.md', 'pl'],
];
const MARKERS = /(<!-- sizes -->)[\s\S]*?(<!-- \/sizes -->)/;

for (const [path, lang] of TARGETS) {
  const full = join(root, path);
  const text = readFileSync(full, 'utf8');
  if (!MARKERS.test(text)) {
    console.warn(`sizes: brak znaczników <!-- sizes --> w ${path}`);
    continue;
  }
  let next = text.replace(MARKERS, (_, open, close) => `${open}\n${table(lang)}\n${close}`);
  // README: CDN URLs (plossy@X.Y) always on the current release — remark-version does it in the docs.
  if (path === 'README.md') next = next.replace(/plossy@\d+\.\d+(?:\.\d+)?/g, `plossy@${minor}`);
  if (next !== text) writeFileSync(full, next);
}

// Sizes in running text: <!-- size:js -->83 kB<!-- /size --> (gzip, the same numbers as the table).
const gzip = (row) => rows[row].size.gzip;
const INLINE = { css: gzip(0), pure: gzip(1), core: gzip(3), bootstrap: gzip(5), js: gzip(6), module: gzip(7), saving: gzip(0) - gzip(3) };
const docs = (dir) => readdirSync(join(root, dir), { recursive: true }).filter((f) => f.endsWith('.md')).map((f) => join(dir, f));
for (const path of ['README.md', ...docs('docs/src/content/docs'), ...docs('docs/src/content/docs-en')]) {
  const full = join(root, path);
  const text = readFileSync(full, 'utf8');
  const next = text.replace(/<!-- size:([\w-]+) -->[^<]*<!-- \/size -->/g, (_, key) => {
    if (!(key in INLINE)) throw new Error(`sizes: unknown size "${key}" in ${path}`);
    return `<!-- size:${key} -->${kB(INLINE[key])}<!-- /size -->`;
  });
  if ((next.match(/<!-- size:/g) || []).length !== (next.match(/<!-- \/size -->/g) || []).length) throw new Error(`sizes: unclosed size marker in ${path}`);
  if (next !== text) writeFileSync(full, next);
}

console.log(table('en'));
