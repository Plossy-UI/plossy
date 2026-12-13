// Builds dist/: plossy(.min).css (core + all styles), plossy.core (core only), plossy.layered,
// plossy.bootstrap (optional compatibility layer), plossy.pure (deprecated copy of plossy.css),
// presets/{name}, full IIFE and ESM builds, esm/, declarations and LICENSE-LUCIDE.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import * as sass from 'sass';
import { transform } from 'esbuild';
import { dedupeDerived } from './dedupe-tokens.mjs';
import { buildCssModules } from './css-modules.mjs';
import { writeDistributionCatalog } from './distribution-catalog.mjs';
import { jsArtifactBuilder } from './js-artifacts.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
mkdirSync(dist, { recursive: true });

// Preserve the complete Lucide and Feather notices in the package, SVG-bearing CSS and JS.
const lucideLicense = readFileSync(join(root, 'node_modules/lucide-static/LICENSE'), 'utf8');
writeFileSync(join(dist, 'LICENSE-LUCIDE'), lucideLicense);

const version = process.env.npm_package_version || JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version;
const notice = lucideLicense
  .trim()
  .replaceAll('*/', '* /') // the text must not close the comment
  .split(/\r?\n/)
  .map((line) => (` * ${line}`).trimEnd())
  .join('\n');
// "/*!" — legal comment: minifiers and CDNs keep it.
const banner = `/*!
 * Plossy v${version} | MIT License
 *
 * Includes icons from Lucide (https://lucide.dev), some of them derived from Feather.
 * Full third-party notices (also shipped as LICENSE-LUCIDE):
 *
${notice}
 */`;

/**
 * Splits CSS into two copies: only normal declarations, and only !important ones (without the flag).
 * Keeps @media/@supports/@container; rules without declarations of a kind are dropped.
 * @keyframes and @font-face go to the normal part whole. Enough for Sass output (no nesting).
 */
function splitImportant(css) {
  const normal = [];
  const important = [];
  let i = 0;
  // End of block: position of the matching closing brace (skipping strings and parentheses).
  const blockEnd = (from) => {
    let depth = 0;
    for (let j = from; j < css.length; j++) {
      const c = css[j];
      if (c === '"' || c === "'") j = css.indexOf(c, j + 1);
      else if (c === '/' && css[j + 1] === '*') j = css.indexOf('*/', j) + 1;
      else if (c === '{') depth++;
      else if (c === '}' && --depth === 0) return j;
    }
    throw new Error('splitImportant: unclosed block');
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
    // Statement without a block (@charset, @import) — skipped, doesn't occur in utilities.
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
  css = dedupeDerived(css, scss);
  writeFileSync(join(dist, `${name}.css`), `${head}\n${css}`);
  const min = await transform(css, { loader: 'css', minify: true });
  writeFileSync(join(dist, `${name}.min.css`), `${head}\n${min.code}`);
};

// Full stylesheet and core only (without data-pl-style presets).
await writeCss('plossy', compile('plossy.scss'), banner);
await writeCss('plossy.pure', compile('plossy.pure.scss'), banner.replace(' | MIT License', ' | MIT License\n * Deprecated: plossy.pure.css is now the same file as plossy.css and will be removed in 1.0.'));
await writeCss('plossy.core', compile('plossy.core.scss'), banner);

// Cascade-layer version — for plugging into an existing theme or CMS. Two layers:
//   plossy.core       everything in the same order as plossy.css: tokens, base, components,
//                     normal utility declarations, [hidden], presets — so it looks identical;
//   plossy.utilities  utility declarations that had !important — WITHOUT the flag: they beat the rest
//                     of Plossy by layer order, and a theme overrides them with a normal rule.
// Any CSS outside layers (shop theme, CMS) wins over all of Plossy.
const part = (source) => sass.compileString(source, { loadPaths: [scss], style: 'expanded' }).css.replace(/^@charset "UTF-8";\n/, '');
const { normal: utilitiesNormal, important: utilitiesImportant } = splitImportant(part("@use 'utilities';"));
const layeredCore = [
  part("@use 'tokens';\n@use 'base';\n@use 'components';"),
  utilitiesNormal,
  part("@use 'hidden';").replace('[hidden=until-found]', "[hidden='until-found']"),
  part("@use 'presets';"),
].join('\n');
await writeCss(
  'plossy.layered',
  `@charset "UTF-8";\n@layer plossy.core, plossy.utilities;\n\n@layer plossy.core {\n${layeredCore}\n}\n\n@layer plossy.utilities {\n${utilitiesImportant}\n}\n`,
  banner.replace(
    ' | MIT License',
    ' | MIT License\n * plossy.layered.css: core + all 10 styles inside CSS cascade layers (plossy.core, plossy.utilities).\n * Same look as plossy.css.',
  ),
);

// The shared start (core tokens) is cut from files loaded after the core.
const tokensCss = compile('_tokens.scss');
const withoutTokens = (css) => (css.startsWith(tokensCss) ? css.slice(tokensCss.length).trimStart() : css);

// Bootstrap compatibility layer — separate, loaded after the core.
await writeCss(
  'plossy.bootstrap',
  withoutTokens(compile('plossy.bootstrap.scss')),
  `/*! Plossy v${version} | Bootstrap class compatibility | MIT License | requires plossy.css or plossy.core.css */`,
);

// Presets separately — loaded after the core.
const presetsDir = join(dist, 'presets');
rmSync(presetsDir, { recursive: true, force: true });
mkdirSync(presetsDir);
const presets = readdirSync(join(scss, 'styles'))
  .filter((file) => file.endsWith('.scss') && file !== '_engine.scss')
  .map((file) => file.slice(1, -5))
  .sort();
for (const name of presets) {
  const compiled = compile(`styles/_${name}.scss`);
  const head = `/*! Plossy v${version} | preset "${name}" (data-pl-style="${name}") | MIT License | requires plossy.core.css */`;
  await writeCss(`presets/${name}`, withoutTokens(compiled), head);
}
await buildCssModules({ root, dist, scss, part, banner, version });

const define = { __PLOSSY_VERSION__: JSON.stringify(version) };
const buildJs = jsArtifactBuilder({ root, version, lucideLicense });
const common = { entryPoints: [join(root, 'src/js/index.js')], bundle: true, target: 'es2020', define };
// ESM consumers can inspect class and function names through the public exports.
const minifyEsm = { minifySyntax: true, minifyWhitespace: true, sourcemap: true };
await buildJs({ ...common, format: 'iife', outfile: join(dist, 'plossy.js') });
await buildJs({ ...common, format: 'iife', minify: true, sourcemap: true, outfile: join(dist, 'plossy.min.js') });
await buildJs({ ...common, format: 'esm', outfile: join(dist, 'plossy.esm.js') });
await buildJs({ ...common, ...minifyEsm, format: 'esm', outfile: join(dist, 'plossy.esm.min.js') });

const adapter = { ...common, entryPoints: [join(root, 'src/js/bootstrap.js')], format: 'iife' };
await buildJs({ ...adapter, outfile: join(dist, 'plossy.bootstrap.js') });
await buildJs({ ...adapter, minify: true, sourcemap: true, outfile: join(dist, 'plossy.bootstrap.min.js') });

// Type declarations (hand-maintained in src/types/).
for (const name of ['plossy.d.ts', 'plossy.bootstrap.d.ts']) writeFileSync(join(dist, name), readFileSync(join(root, 'src/types', name), 'utf8'));
for (const name of ['plossy.esm.d.ts', 'plossy.esm.min.d.ts']) {
  writeFileSync(join(dist, name), "export { default } from './plossy.js';\nexport * from './plossy.js';\n");
}

// Split ESM: `plossy`, `plossy/core` and `plossy/<component>` share one core (dist/esm/).
const jsDir = join(root, 'src/js');
const esmDir = join(dist, 'esm');
rmSync(esmDir, { recursive: true, force: true });
const pascal = (name) => name.replace(/(^|-)([a-z])/g, (_, __, c) => c.toUpperCase());
const camelName = (name) => name.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const EXTRA = { lightbox: ['lightboxPanel'], icon: ['icons'] };
const entries = {};
const registrations = {};
const types = {};
for (const file of readdirSync(join(jsDir, 'components')).filter((f) => f.endsWith('.js')).sort()) {
  const name = file.slice(0, -3);
  const source = readFileSync(join(jsDir, 'components', file), 'utf8');
  const registered = [...source.matchAll(/register\('([a-z-]+)'/g)].map((m) => m[1]);
  registrations[name] = registered;
  const named = new Set([...source.matchAll(/^export \{([^}]*)\}/gm)].flatMap((m) => m[1].split(',').map((s) => s.trim())));
  const main = source.match(/^export default (\w+);/m)?.[1];
  const classes = registered.map(pascal);
  const factories = [...registered.map(camelName), ...(EXTRA[name] || [])];
  const imports = [main && `default as ${main}`, ...classes.filter((c) => c !== main && named.has(c))].filter(Boolean);
  const exported = new Set([main, ...imports.map((i) => i.split(' as ').pop())]);
  const missing = classes.filter((c) => !exported.has(c));
  if (missing.length) throw new Error(`${file}: missing class exports ${missing.join(', ')}`);
  entries[name] = [
    // Relative to resolveDir: an absolute path would end up in the published source maps.
    "import { api, start } from './core.js';",
    `import { ${imports.join(', ')} } from ${JSON.stringify(`./components/${file}`)};`,
    `export default ${main};`,
    `export { ${[...exported].join(', ')} };`,
    ...factories.map((f) => `export const ${f} = api.${f};`),
    'start();',
  ].join('\n');
  types[name] = [
    "import type { PlossyApi } from '../plossy.js';",
    `export { ${main} as default, ${classes.join(', ')} } from '../plossy.js';`,
    ...factories.map((f) => `export declare const ${f}: PlossyApi['${f}'];`),
  ].join('\n');
}
// Languages other than English: `import 'plossy/locale/pl'`.
const locales = readdirSync(join(jsDir, 'locale')).filter((f) => f.endsWith('.js') && f !== 'en.js').map((f) => f.slice(0, -3));
for (const code of locales) {
  entries[`locale/${code}`] = [
    "import { addLocale } from './core.js';",
    `import messages from ${JSON.stringify(`./locale/${code}.js`)};`,
    `addLocale(${JSON.stringify(code)}, messages);`,
    'export default messages;',
  ].join('\n');
  types[`locale/${code}`] = 'declare const messages: Record<string, string | Record<string, string>>;\nexport default messages;';
}
const { metafile } = await buildJs({
  entryPoints: [
    { in: join(jsDir, 'index.js'), out: 'index' },
    { in: join(jsDir, 'core.js'), out: 'core' },
    ...Object.keys(entries).map((name) => ({ in: `plossy-entry:${name}`, out: name })),
  ],
  bundle: true,
  splitting: true,
  inject: [join(jsDir, 'build/esm-inject.js')],
  ...minifyEsm,
  define,
  format: 'esm',
  target: 'es2020',
  outdir: esmDir,
  chunkNames: 'chunks/[name]-[hash]',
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
writeDistributionCatalog({ root, dist, version, registrations, locales, metafile });

// plossy/core declares only what core.js really exports; everything else (option interfaces,
// component classes) is available as types only, so `import { Modal } from 'plossy/core'` is an error.
{
  const ts = (await import('typescript')).default;
  const { pathToFileURL } = await import('node:url');
  const runtime = new Set(Object.keys(await import(pathToFileURL(join(esmDir, 'core.js')).href)));
  const dtsFile = join(dist, 'plossy.d.ts');
  const program = ts.createProgram([dtsFile], { skipLibCheck: true });
  const checker = program.getTypeChecker();
  const all = checker.getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(dtsFile))).map((s) => s.name);
  const values = all.filter((name) => runtime.has(name) && name !== 'api').sort();
  const types = all.filter((name) => !runtime.has(name) && name !== 'default').sort();
  const missing = [...runtime].filter((name) => !all.includes(name));
  if (missing.length) throw new Error(`plossy.d.ts doesn't declare core exports: ${missing.join(', ')}`);
  writeFileSync(
    join(esmDir, 'core.d.ts'),
    `import type { PlossyCoreApi } from '../plossy.js';\nexport { ${values.join(', ')} } from '../plossy.js';\nexport type { ${types.join(', ')} } from '../plossy.js';\nexport declare const api: PlossyCoreApi;\n`,
  );
}
mkdirSync(join(esmDir, 'locale'), { recursive: true });
for (const [name, dts] of Object.entries(types)) writeFileSync(join(esmDir, `${name}.d.ts`), `${dts}\n`);

// Editor hints for data-pl-* (VS Code, JetBrains).
const { editorData } = await import('./editor-data.mjs');
console.log(`editor hints: ${await editorData()} attributes`);

console.log('dist/ ready');

// The package must not carry paths of a machine it was built on (source maps are published too):
// this folder in any spelling, a user's home on Linux, macOS or Windows, or a source map that names
// a source by an absolute path. A site address like example.com/home/ is not a path.
const HOME = /(?<![\w.-])(?:\/(?:home|Users)\/[^/\s"'\\]+\/|\/root\/|[A-Za-z]:(?:\\{1,2}|\/)Users[\\/])/;
const ABSOLUTE = /^(?:[/\\]|[A-Za-z]:[\\/]|file:)/;
const here = [...new Set([root, root.replaceAll('\\', '/'), JSON.stringify(root).slice(1, -1)])];
const leaks = [];
for (const entry of readdirSync(dist, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !/\.(js|css|map|json|ts|html)$/.test(entry.name)) continue;
  const file = join(entry.parentPath, entry.name);
  const text = readFileSync(file, 'utf8');
  const found = here.find((path) => text.includes(path)) || text.match(HOME)?.[0] || (entry.name.endsWith('.map') && JSON.parse(text).sources.find((source) => ABSOLUTE.test(source)));
  if (found) leaks.push(`${file.slice(dist.length + 1)}: ${found}`);
}
if (leaks.length) throw new Error(`dist contains local paths:\n${leaks.join('\n')}`);

// File sizes → tables in the README and the docs introduction.
await import('./sizes.mjs');
