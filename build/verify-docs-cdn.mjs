// Public documentation must match the package that actually serves its Builder exports.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const root = new URL('../', import.meta.url);
const read = (file) => readFileSync(new URL(file, root));

export function builderAssets(manifest) {
  return [...new Set([
    'dist/plossy.min.css', 'dist/plossy.core.min.css', manifest.js.full.path,
    ...(manifest.js.fullEsm ? [manifest.js.fullEsm.path] : []),
    ...Object.values(manifest.css.entries).flatMap(({ file }) => file ? [`dist/${file}`] : []),
    ...Object.keys(manifest.js.files),
  ])];
}

export async function verifyDocsCdn(version, manifest, fetchFile = fetch) {
  if (manifest.version !== version) throw new Error('Build dist for the current package version before checking the CDN.');
  const registry = await fetchFile(`https://registry.npmjs.org/plossy/${version}`, { signal: AbortSignal.timeout(15000) });
  if (!registry.ok || (await registry.json()).version !== version) {
    throw new Error(`The exact package plossy@${version} is unavailable on npm (HTTP ${registry.status}).`);
  }
  const assets = builderAssets(manifest);
  for (let i = 0; i < assets.length; i += 8) {
    const failures = await Promise.all(assets.slice(i, i + 8).map(async (path) => {
      const url = `https://cdn.jsdelivr.net/npm/plossy@${version}/${path}`;
      const response = await fetchFile(url, { signal: AbortSignal.timeout(15000) });
      if (!response.ok) return `${path}: HTTP ${response.status}`;
      if (!read(path).equals(Buffer.from(await response.arrayBuffer()))) return `${path}: bytes differ from dist`;
      return null;
    }));
    const failed = failures.filter(Boolean);
    if (failed.length) throw new Error(`Public docs blocked for plossy@${version}:\n${failed.join('\n')}`);
  }
  return assets.length;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { version } = JSON.parse(read('package.json'));
  const manifest = JSON.parse(read('dist/manifest.json'));
  const count = await verifyDocsCdn(version, manifest);
  console.log(`Verified npm plossy@${version} and ${count} byte-identical CDN assets`);
}
