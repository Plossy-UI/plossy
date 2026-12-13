import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { build } from 'esbuild';

// The two generated dictionaries contain Lucide artwork, including Feather-derived icons.
// Lightbox embeds Lucide's chevron-left and chevron-right paths directly.
const lucideSources = new Set([
  'src/js/icons.js',
  'src/js/icons-ui.js',
  'src/js/components/lightbox.js',
]);
// These sources wrap already attributed artwork and do not provide their own paths.
const svgWrappers = new Set([
  'src/js/components/combobox.js',
  'src/js/components/datepicker.js',
  'src/js/components/icon.js',
  'src/js/components/upload.js',
]);

const svg = /<svg\b|<(?:path|polyline|polygon|rect|circle|ellipse|line)\s+[^>]*\b(?:d|points|fill|stroke|cx|x|x1)=|data:image\/svg/i;
const portable = (path) => path.replaceAll('\\', '/');
const comment = (text) => `/*!\n${text.split(/\r?\n/).map((line) => ` * ${line}`.trimEnd()).join('\n')}\n */`;

export function jsArtifactBuilder({ root, version, lucideLicense }) {
  const projectLicense = readFileSync(join(root, 'LICENSE'), 'utf8').trim();
  const iconLicense = lucideLicense.trim();
  const projectBanner = comment(`Plossy v${version}\n\n${projectLicense}`);
  const iconNotice = comment(`Includes Lucide artwork (https://lucide.dev), including Feather-derived icons.\n\n${iconLicense}`);
  const suffix = `\n${iconNotice}\n`;
  const artwork = {
    name: 'plossy-artwork-notice',
    setup(plugin) {
      plugin.onLoad({ filter: /(?:icons(?:-ui)?|lightbox)\.js$/ }, ({ path }) => {
        if (!lucideSources.has(portable(relative(root, path)))) return;
        return { contents: readFileSync(path, 'utf8') + suffix, loader: 'js' };
      });
    },
  };

  return async (options) => {
    const result = await build({
      ...options,
      absWorkingDir: root,
      banner: { js: projectBanner },
      legalComments: 'eof',
      metafile: true,
      write: false,
      plugins: [...(options.plugins || []), artwork],
    });

    for (const input of Object.keys(result.metafile.inputs).map(portable)) {
      if (input.startsWith('plossy-entry:')) continue;
      if (!input.startsWith('src/js/')) throw new Error(`Review licenses for JavaScript input ${input}`);
      if (!lucideSources.has(input) && !svgWrappers.has(input) && svg.test(readFileSync(join(root, input), 'utf8'))) {
        throw new Error(`Review artwork provenance in ${input} before building the distribution`);
      }
    }

    for (const output of result.outputFiles) {
      mkdirSync(dirname(output.path), { recursive: true });
      if (!output.path.endsWith('.js.map')) {
        writeFileSync(output.path, output.contents);
        continue;
      }
      const map = JSON.parse(output.text);
      let containsArtwork = false;
      for (const [index, source] of map.sources.entries()) {
        if (!lucideSources.has(portable(relative(root, resolve(dirname(output.path), source))))) continue;
        const content = map.sourcesContent[index];
        if (!content.endsWith(suffix)) throw new Error(`Missing source notice in ${source}`);
        // The build-only comment was appended outside the mapped source.
        map.sourcesContent[index] = content.slice(0, -suffix.length);
        containsArtwork = true;
      }
      // A downloaded map also carries the notices for its embedded sources.
      map.x_plossy_licenses = { Plossy: projectLicense, ...(containsArtwork ? { Lucide: iconLicense } : {}) };
      writeFileSync(output.path, JSON.stringify(map, null, 2) + '\n');
    }
    return result;
  };
}
