// Buduje dist/: plossy(.min).css (wszystko), plossy.pure(.min).css (bez Bootstrapa), plossy.core(.min).css (sam rdzeń),
// plossy.bootstrap(.min).css (zgodność z Bootstrapem), presets/{nazwa}(.min).css, plossy.js (IIFE), plossy.min.js, plossy.esm.js, plossy.d.ts (typy), LICENSE-LUCIDE
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import * as sass from 'sass';
import { build, transform } from 'esbuild';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
mkdirSync(dist, { recursive: true });

// Licencja ikon (Lucide — ISC, część pochodząca z Feather — MIT): kopiowana do dist/ przy każdym
// buildzie i wklejana w całości do nagłówków, żeby pliki pobrane osobno (CDN) niosły pełne noty.
const lucideLicense = readFileSync(join(root, 'node_modules/lucide-static/LICENSE'), 'utf8');
writeFileSync(join(dist, 'LICENSE-LUCIDE'), lucideLicense);

const version = process.env.npm_package_version || JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version;
const notice = lucideLicense
  .trim()
  .replaceAll('*/', '* /') // tekst nie może zamknąć komentarza
  .split(/\r?\n/)
  .map((line) => (` * ${line}`).trimEnd())
  .join('\n');
// „/*!" — komentarz prawny: minifikatory i CDN-y go zachowują.
const banner = `/*!
 * Plossy v${version} | MIT License
 *
 * Includes icons from Lucide (https://lucide.dev), some of them derived from Feather.
 * Full third-party notices (also shipped as LICENSE-LUCIDE):
 *
${notice}
 */`;

/**
 * Dzieli CSS na dwie kopie: tylko zwykłe deklaracje i tylko deklaracje z !important (bez flagi).
 * Zachowuje @media/@supports/@container; reguły bez deklaracji danego rodzaju są pomijane.
 * @keyframes i @font-face trafiają w całości do części zwykłej. Wystarcza dla CSS-a z Sassa (bez zagnieżdżeń).
 */
function splitImportant(css) {
  const normal = [];
  const important = [];
  let i = 0;
  // Koniec bloku: pozycja pasującej klamry zamykającej (z pominięciem napisów i nawiasów).
  const blockEnd = (from) => {
    let depth = 0;
    for (let j = from; j < css.length; j++) {
      const c = css[j];
      if (c === '"' || c === "'") j = css.indexOf(c, j + 1);
      else if (c === '/' && css[j + 1] === '*') j = css.indexOf('*/', j) + 1;
      else if (c === '{') depth++;
      else if (c === '}' && --depth === 0) return j;
    }
    throw new Error('splitImportant: niedomknięty blok');
  };
  const declarations = (body) => {
    const out = [];
    let depth = 0;
    let start = 0;
    for (let j = 0; j < body.length; j++) {
      const c = body[j];
      if (c === '"' || c === "'") j = body.indexOf(c, j + 1);
      else if (c === '(') depth++;
      else if (c === ')') depth--;
      else if (c === ';' && depth === 0) {
        out.push(body.slice(start, j).trim());
        start = j + 1;
      }
    }
    if (body.slice(start).trim()) out.push(body.slice(start).trim());
    return out.filter(Boolean);
  };
  while (i < css.length) {
    const open = css.indexOf('{', i);
    const semi = css.indexOf(';', i);
    if (open === -1) break;
    // Instrukcja bez bloku (@charset, @import) — pomijamy, nie występuje w narzędziach.
    if (semi !== -1 && semi < open && css.slice(i, semi).trim().startsWith('@')) {
      i = semi + 1;
      continue;
    }
    const prelude = css.slice(i, open).replace(/\/\*[\s\S]*?\*\//g, '').trim();
    const end = blockEnd(open);
    const body = css.slice(open + 1, end);
    if (/^@(media|supports|container|layer)\b/.test(prelude)) {
      const inner = splitImportant(body);
      if (inner.normal.trim()) normal.push(`${prelude} {\n${inner.normal}\n}`);
      if (inner.important.trim()) important.push(`${prelude} {\n${inner.important}\n}`);
    } else if (prelude.startsWith('@')) {
      normal.push(`${prelude} {${body}}`);
    } else {
      const decls = declarations(body.replace(/\/\*[\s\S]*?\*\//g, ''));
      const imp = decls.filter((d) => /!\s*important$/i.test(d)).map((d) => d.replace(/\s*!\s*important$/i, ''));
      const reg = decls.filter((d) => !/!\s*important$/i.test(d));
      if (reg.length) normal.push(`${prelude} {\n  ${reg.join(';\n  ')};\n}`);
      if (imp.length) important.push(`${prelude} {\n  ${imp.join(';\n  ')};\n}`);
    }
    i = end + 1;
  }
  return { normal: normal.join('\n'), important: important.join('\n') };
}

const scss = join(root, 'src/scss');
const compile = (file) => sass.compile(join(scss, file), { style: 'expanded' }).css;
const writeCss = async (name, css, head) => {
  writeFileSync(join(dist, `${name}.css`), `${head}\n${css}`);
  const min = await transform(css, { loader: 'css', minify: true });
  writeFileSync(join(dist, `${name}.min.css`), `${head}\n${min.code}`);
};

// Pełny arkusz i sam rdzeń (bez presetów data-pl-style).
await writeCss('plossy', compile('plossy.scss'), banner);
await writeCss('plossy.pure', compile('plossy.pure.scss'), banner);
await writeCss('plossy.core', compile('plossy.core.scss'), banner);

// Wersja w warstwach kaskady — do wpinania w istniejący motyw lub CMS. Dwie warstwy:
//   plossy.core       wszystko w tej samej kolejności co plossy.pure.css: tokeny, baza, komponenty,
//                     zwykłe deklaracje narzędzi, [hidden], presety — więc wygląd jest identyczny;
//   plossy.utilities  deklaracje narzędzi, które miały !important — już BEZ flagi: wygrywają z resztą
//                     Plossy dzięki kolejności warstw, a motyw nadpisze je zwykłą regułą.
// Każdy CSS spoza warstw (motyw sklepu, CMS-a) wygrywa z całym Plossy.
const part = (source) => sass.compileString(source, { loadPaths: [scss], style: 'expanded' }).css.replace(/^@charset "UTF-8";\n/, '');
const { normal: utilitiesNormal, important: utilitiesImportant } = splitImportant(part("@use 'utilities';"));
const layeredCore = [
  part("@use 'tokens';\n@use 'base';\n@use 'components';"),
  utilitiesNormal,
  "[hidden]:not([hidden='until-found']) {\n  display: none !important;\n}",
  part("@use 'presets';"),
].join('\n');
await writeCss(
  'plossy.layered',
  `@charset "UTF-8";\n@layer plossy.core, plossy.utilities;\n\n@layer plossy.core {\n${layeredCore}\n}\n\n@layer plossy.utilities {\n${utilitiesImportant}\n}\n`,
  // Jasno w nagłówku: to odpowiednik plossy.pure.css — bez klas Bootstrapa (d-flex, col-md-6…).
  banner.replace(
    ' | MIT License',
    ' | MIT License\n * plossy.layered.css: core + all 10 styles inside CSS cascade layers (plossy.core, plossy.utilities).\n * Same as plossy.pure.css — WITHOUT the Bootstrap compatibility layer (no d-flex, col-md-6…).',
  ),
);

// Wspólny początek (tokeny rdzenia) jest odcinany z plików ładowanych po rdzeniu.
const tokensCss = compile('_tokens.scss');
const withoutTokens = (css) => (css.startsWith(tokensCss) ? css.slice(tokensCss.length).trimStart() : css);

// Warstwa zgodności z Bootstrapem — osobno, do ładowania po rdzeniu.
await writeCss(
  'plossy.bootstrap',
  withoutTokens(compile('plossy.bootstrap.scss')),
  `/*! Plossy v${version} | zgodność z klasami Bootstrapa | MIT License | wymaga plossy.core.css */`,
);

// Presety osobno — do ładowania po rdzeniu.
const presetsDir = join(dist, 'presets');
rmSync(presetsDir, { recursive: true, force: true });
mkdirSync(presetsDir);
const presets = readdirSync(join(scss, 'styles'))
  .filter((file) => file.endsWith('.scss') && file !== '_engine.scss')
  .map((file) => file.slice(1, -5))
  .sort();
for (const name of presets) {
  const compiled = compile(`styles/_${name}.scss`);
  const head = `/*! Plossy v${version} | preset „${name}” (data-pl-style="${name}") | MIT License | wymaga plossy.core.css */`;
  await writeCss(`presets/${name}`, withoutTokens(compiled), head);
}

const define = { __PLOSSY_VERSION__: JSON.stringify(version) };
const common = { entryPoints: [join(root, 'src/js/index.js')], bundle: true, banner: { js: banner }, target: 'es2020', define };
await build({ ...common, format: 'iife', outfile: join(dist, 'plossy.js') });
await build({ ...common, format: 'iife', minify: true, outfile: join(dist, 'plossy.min.js') });
await build({ ...common, format: 'esm', outfile: join(dist, 'plossy.esm.js') });

// Deklaracje typów (utrzymywane ręcznie w src/types/).
writeFileSync(join(dist, 'plossy.d.ts'), readFileSync(join(root, 'src/types/plossy.d.ts'), 'utf8'));

// ESM z podziałem na moduły: `plossy`, `plossy/core` i `plossy/<komponent>` dzielą jeden rdzeń (dist/esm/).
const jsDir = join(root, 'src/js');
const esmDir = join(dist, 'esm');
rmSync(esmDir, { recursive: true, force: true });
const pascal = (name) => name.replace(/(^|-)([a-z])/g, (_, __, c) => c.toUpperCase());
const camelName = (name) => name.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const EXTRA = { lightbox: ['lightboxPanel'], icon: ['icons'] };
const entries = {};
const types = {};
for (const file of readdirSync(join(jsDir, 'components')).filter((f) => f.endsWith('.js')).sort()) {
  const name = file.slice(0, -3);
  const source = readFileSync(join(jsDir, 'components', file), 'utf8');
  const registered = [...source.matchAll(/register\('([a-z-]+)'/g)].map((m) => m[1]);
  const named = new Set([...source.matchAll(/^export \{([^}]*)\}/gm)].flatMap((m) => m[1].split(',').map((s) => s.trim())));
  const main = source.match(/^export default (\w+);/m)?.[1];
  const classes = registered.map(pascal);
  const factories = [...registered.map(camelName), ...(EXTRA[name] || [])];
  const imports = [main && `default as ${main}`, ...classes.filter((c) => c !== main && named.has(c))].filter(Boolean);
  const exported = new Set([main, ...imports.map((i) => i.split(' as ').pop())]);
  const missing = classes.filter((c) => !exported.has(c));
  if (missing.length) throw new Error(`${file}: brak eksportu klas ${missing.join(', ')}`);
  entries[name] = [
    `import { api, start } from ${JSON.stringify(join(jsDir, 'core.js'))};`,
    `import { ${imports.join(', ')} } from ${JSON.stringify(join(jsDir, 'components', file))};`,
    `export default ${main};`,
    `export { ${[...exported].join(', ')} };`,
    ...factories.map((f) => `export const ${f} = api.${f};`),
    'start();',
  ].join('\n');
  types[name] = [
    "import type { PlossyApi } from '../plossy';",
    `export { ${main} as default, ${classes.join(', ')} } from '../plossy';`,
    ...factories.map((f) => `export declare const ${f}: PlossyApi['${f}'];`),
  ].join('\n');
}
await build({
  entryPoints: [
    { in: join(jsDir, 'index.js'), out: 'index' },
    { in: join(jsDir, 'core.js'), out: 'core' },
    ...Object.keys(entries).map((name) => ({ in: `plossy-entry:${name}`, out: name })),
  ],
  bundle: true,
  splitting: true,
  define,
  format: 'esm',
  target: 'es2020',
  outdir: esmDir,
  chunkNames: 'chunks/[name]-[hash]',
  banner: { js: banner },
  plugins: [
    {
      name: 'plossy-entries',
      setup(b) {
        b.onResolve({ filter: /^plossy-entry:/ }, (args) => ({ path: args.path.slice(13), namespace: 'plossy-entry' }));
        b.onLoad({ filter: /.*/, namespace: 'plossy-entry' }, (args) => ({ contents: entries[args.path], resolveDir: jsDir, loader: 'js' }));
      },
    },
  ],
});
writeFileSync(join(esmDir, 'core.d.ts'), "export * from '../plossy';\n");
for (const [name, dts] of Object.entries(types)) writeFileSync(join(esmDir, `${name}.d.ts`), `${dts}\n`);

console.log('dist/ gotowe');

// Rozmiary plików → tabele w README i we wprowadzeniu dokumentacji.
await import('./sizes.mjs');
