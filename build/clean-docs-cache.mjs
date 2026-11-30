// Clears Astro's content cache before building the docs.
// Astro caches rendered Markdown and misses changes in plugins and the package.json version —
// without clearing, pages could show stale example code or old CDN URLs.
import { rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

for (const path of ['../docs/.astro/data-store.json', '../docs/node_modules/.astro/data-store.json']) {
  rmSync(fileURLToPath(new URL(path, import.meta.url)), { force: true });
}
