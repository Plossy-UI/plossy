import { defineConfig } from 'astro/config';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createCssVariablesTheme } from 'shiki';
import remarkExample from './src/plugins/remark-example.mjs';
import remarkVersion from './src/plugins/remark-version.mjs';
import remarkScss from './src/plugins/remark-scss.mjs';
import { cssCatalog } from '../build/css-catalog.mjs';
import { measureSize } from '../build/measure-size.mjs';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const theme = createCssVariablesTheme({ name: 'plossy', variablePrefix: '--shiki-', fontStyle: true });
const cssManifest = cssCatalog().manifest;
const cssFiles = ['plossy.min.css', 'plossy.core.min.css', ...Object.values(cssManifest.entries).map(({ file }) => file).filter(Boolean)];
const cssSizes = Object.fromEntries(cssFiles.flatMap((file) => {
  const path = new URL(`../dist/${file}`, import.meta.url);
  if (!existsSync(path)) return [];
  const data = readFileSync(path);
  return data.subarray(0, 100).includes(`Plossy v${pkg.version} |`) ? [[`dist/${file}`, measureSize(data)]] : [];
}));

export default defineConfig({
  // Adres strony: adresy kanoniczne i mapa strony (sitemap.xml).
  site: 'https://plossyui.com',
  devToolbar: { enabled: false },
  markdown: {
    // remarkVersion przed remarkExample: numer wersji trafia też do kodu przykładów.
    remarkPlugins: [remarkVersion, remarkExample, remarkScss],
    shikiConfig: { theme, wrap: false },
  },
  vite: {
    // Plossy.version w dokumentacji — tak jak w dist/ (build/dist.mjs).
    define: {
      __PLOSSY_VERSION__: JSON.stringify(pkg.version),
      __PLOSSY_CSS_MANIFEST__: JSON.stringify(cssManifest),
      __PLOSSY_CSS_SIZES__: JSON.stringify(cssSizes),
    },
    resolve: {
      alias: { '@plossy': fileURLToPath(new URL('../src', import.meta.url)) },
    },
    server: {
      fs: { allow: ['..'] },
      // Gdy system zgłasza ENOSPC (limit obserwatorów plików): PLOSSY_POLL=1 npm run dev
      watch: process.env.PLOSSY_POLL ? { usePolling: true, interval: 400 } : undefined,
    },
  },
});
