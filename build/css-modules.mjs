import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { build, transform } from 'esbuild';
import { cssCatalog } from './css-catalog.mjs';
import { dedupeDerived } from './dedupe-tokens.mjs';
import { resolveFromManifest } from '../src/css/resolve.mjs';

export async function buildCssModules({ root, dist, scss, part, banner, version }) {
  const { manifest, sources } = cssCatalog();
  const { components, presets, utilities, accents, entries } = manifest;
  const files = Object.values(entries).map(({ file }) => file).filter(Boolean);
  if (new Set(files).size !== files.length) throw new Error('Duplicate file in the CSS catalogue');
  // Traverse every recipe, including utility dependencies hidden by the aggregate.
  resolveFromManifest(manifest, { components, presets, utilities, accents: accents.map(({ id }) => id) });

  const target = join(dist, 'css');
  rmSync(target, { recursive: true, force: true });
  mkdirSync(target, { recursive: true });
  const license = `/*! Plossy v${version} | MIT License */`;
  const sassSources = Object.entries(sources).map(([file, imports]) =>
    [file, imports.map((name) => `@use '${name}';`).join('\n')]);
  for (const { id } of accents) {
    sassSources.push([entries[`accent/${id}`].file, `
      @use 'sass:map';
      @use 'accents';
      #{accents.selector('${id}')} {
        @include accents.channels(map.get(accents.$built-in, '${id}'));
      }
    `]);
  }
  for (const [file, source] of sassSources) {
    const css = dedupeDerived(part(source), scss);
    const { code } = await transform(css, { loader: 'css', minify: true });
    const dest = join(dist, file);
    mkdirSync(dirname(dest), { recursive: true });
    // Keep the full third-party notice with fragments containing embedded SVG.
    writeFileSync(dest, `${css.includes('data:image/svg+xml') ? banner : license}\n${code}`);
  }
  writeFileSync(join(target, 'components/form.css'), `${license}\n@import "./form-fields.css";\n@import "./form-extras.css";\n`);
  writeFileSync(join(target, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  writeFileSync(join(target, 'resolve.d.ts'), readFileSync(join(root, 'src/types/css-resolve.d.ts'), 'utf8'));
  await build({
    stdin: {
      contents: `import { resolveFromManifest } from './src/css/resolve.mjs';
const manifest = ${JSON.stringify(manifest)};
export const resolveCss = (selection) => resolveFromManifest(manifest, selection);
`,
      resolveDir: root,
    },
    bundle: true,
    format: 'esm',
    target: 'es2022',
    outfile: join(target, 'resolve.js'),
  });
}
