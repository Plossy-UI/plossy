import { readdirSync, readFileSync } from 'node:fs';
import { resolveFromManifest } from '../src/css/resolve.mjs';
import { resolveJs } from '../src/js-distribution/resolve.mjs';
import { measureSize } from './measure-size.mjs';

const root = new URL('../', import.meta.url);
const read = (file) => JSON.parse(readFileSync(new URL(file, root), 'utf8'));
const budget = read('build/performance-budget.json');
const manifest = read('dist/manifest.json');
const args = process.argv.slice(2);
const measure = (files, sizes) => ({
  files: files.length,
  ...Object.fromEntries(['bytes', 'gzip', 'brotli'].map((key) => [key, sizes.reduce((n, size) => n + size[key], 0)])),
});
const fromDisk = (path) => {
  const { minified: bytes, gzip, brotli } = measureSize(readFileSync(new URL(path, root)));
  return { bytes, gzip, brotli };
};
const errors = [];
const splitPaths = readdirSync(new URL('dist/esm/', root), { recursive: true })
  .filter((name) => name.endsWith('.js')).map((name) => `dist/esm/${name.replaceAll('\\', '/')}`).sort();
const js = new Map();
function checkJs(path, recorded) {
  const actual = fromDisk(path);
  js.set(path, actual);
  for (const [metric, value] of Object.entries(actual)) {
    if (recorded?.[metric] !== value) errors.push(`${path}: ${metric} is ${value}, manifest reports ${recorded?.[metric] ?? 'no value'}`);
  }
}
for (const path of splitPaths) checkJs(path, manifest.js.files[path]);
for (const path of Object.keys(manifest.js.files)) {
  if (!js.has(path)) errors.push(`${path}: manifest names a missing split ESM file`);
}
const fullPaths = {
  full: 'dist/plossy.min.js',
  fullEsm: 'dist/plossy.esm.min.js',
  bootstrap: 'dist/plossy.bootstrap.min.js',
};
for (const [key, path] of Object.entries(fullPaths)) {
  if (manifest.js[key]?.path !== path) errors.push(`js.${key}: manifest must identify ${path}`);
  checkJs(path, manifest.js[key]);
}
if (errors.length) {
  console.log(JSON.stringify({ measuredJs: Object.fromEntries(js), errors }, null, 2));
  process.exit(1);
}
const cssSize = (files) => measure(files, files.map(fromDisk));
const jsSize = (files) => measure(files, files.map((path) => js.get(path)));
const core = new Set();
function visitCore(path) {
  if (core.has(path)) return;
  core.add(path);
  for (const dep of manifest.js.files[path].imports) visitCore(dep);
}
visitCore('dist/esm/core.js');
const assets = {
  fullJs: jsSize([fullPaths.full]),
  fullEsm: jsSize([fullPaths.fullEsm]),
  bootstrap: jsSize([fullPaths.bootstrap]),
  fullCss: cssSize(['dist/plossy.min.css']),
  core: jsSize([...core]),
};
for (const [id, { js = [], css = [] }] of Object.entries(budget.profiles)) {
  assets[`${id}.js`] = jsSize(resolveJs(manifest, { mode: 'esm', components: js }).files);
  if (css.length) assets[`${id}.css`] = cssSize(resolveFromManifest(manifest.css, { components: css }).map(({ path }) => path));
}

const packageJson = read('package.json');
const result = { assets, measuredJs: Object.fromEntries(js), studio: {}, browser: {}, errors };
function timing(samples) {
  const sorted = samples.toSorted((a, b) => a - b);
  const n = sorted.length;
  const middle = (n - 1) / 2;
  return { n, median: (sorted[Math.floor(middle)] + sorted[Math.ceil(middle)]) / 2, p95: sorted[Math.ceil(n * .95) - 1] };
}
for (const key of ['dependencies', 'optionalDependencies', 'peerDependencies']) {
  if (Object.keys(packageJson[key] ?? {}).length) errors.push(`Unexpected runtime dependencies in ${key}`);
}

if (args.length === 1 && args[0] === '--measure') {
  console.log(JSON.stringify(result, null, 2));
  if (errors.length) process.exitCode = 1;
} else {
  for (const [name, measured] of Object.entries(assets)) {
    const reference = budget.reference[name];
    const rules = budget.absolute[name];
    const maxFiles = rules?.files ?? reference.files;
    const maxBrotli = rules?.brotli ?? reference.brotli + Math.max(budget.assetGrowth.bytes, Math.floor(reference.brotli * budget.assetGrowth.ratio));
    if (measured.files > maxFiles) errors.push(`${name}: ${measured.files} files exceeds ${maxFiles}`);
    if (measured.brotli > maxBrotli) errors.push(`${name}: ${measured.brotli} B Brotli exceeds ${maxBrotli}`);
  }
  for (let index = 0; index < args.length; index += 2) {
    const [option, input] = args.slice(index, index + 2);
    if (!input || !['--studio', '--browser'].includes(option)) throw new Error('Usage: node build/performance-budget.mjs [--measure | --studio FILE | --browser FILE]');
    const data = JSON.parse(readFileSync(input, 'utf8'));
    if (option === '--studio') {
      for (const [key, max] of Object.entries(budget.studio.p95)) {
        const [profile, operation] = key.split('/');
        const samples = data.scenarios?.[profile]?.samples?.[operation] ?? [];
        if (samples.length < budget.studio.trials || !samples.every((value) => Number.isFinite(value) && value >= 0)) {
          errors.push(`${key}: expected ${budget.studio.trials} valid Studio samples`);
          continue;
        }
        const stats = timing(samples);
        const { p95 } = stats;
        result.studio[key] = { ...stats, max };
        if (p95 > max) errors.push(`${key}: p95 ${p95.toFixed(2)} ms exceeds ${max} ms`);
      }
    } else {
      for (const [profile, states] of Object.entries(budget.browser.reference[data.engine] ?? {})) {
        for (const [state, metrics] of Object.entries(states)) {
          for (const [metric, reference] of Object.entries(metrics)) {
            const key = `${data.engine}/${profile}/${state}/${metric}`;
            const samples = data.samples?.[profile]?.samples?.map((row) => row[state]?.[metric]) ?? [];
            if (samples.length < budget.browser.trials || !samples.every((value) => Number.isFinite(value) && value >= 0)) {
              errors.push(`${key}: expected ${budget.browser.trials} valid browser samples`);
              continue;
            }
            const stats = timing(samples);
            const { median, p95 } = stats;
            result.browser[key] = stats;
            for (const [stat, value] of Object.entries({ median, p95 })) {
              const { ratio, ms } = budget.browser.growth[stat];
              if (value > reference[stat] + Math.max(reference[stat] * ratio, ms)) {
                errors.push(`${key}: ${stat} ${value.toFixed(2)} ms exceeds the reference tolerance; repeat on the reference machine`);
              }
            }
          }
        }
      }
      if (!Object.hasOwn(budget.browser.reference, data.engine)) errors.push(`No browser reference for ${data.engine}`);
      if (data.engine === 'chromium') {
        const { trials, ratio, bytes, reference } = budget.browser.heap;
        for (const [profile, expected] of Object.entries(reference)) {
          const samples = data.samples?.[profile]?.resources?.map(({ heap }) => heap?.mounted - heap?.blank) ?? [];
          if (samples.length < trials || !samples.every((value) => Number.isFinite(value) && value >= 0)) {
            errors.push(`${profile}: expected ${trials} valid Chromium heap samples`);
            continue;
          }
          const stats = timing(samples);
          const { median } = stats;
          result.browser[`chromium/${profile}/heap`] = stats;
          if (median > expected + Math.max(expected * ratio, bytes)) errors.push(`${profile}: Chromium heap ${median} B exceeds the reference tolerance; repeat on the reference machine`);
        }
      }
    }
  }
  console.log(JSON.stringify(result, null, 2));
  if (errors.length) process.exitCode = 1;
}
