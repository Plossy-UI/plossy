import { createHash } from 'node:crypto';
import { closeSync, lstatSync, mkdirSync, mkdtempSync, openSync, readFileSync, readSync, readdirSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { limits, loadStudio } from './document.mjs';

const [input, output] = process.argv.slice(2);
if (!input || !output || process.argv.length !== 4) {
  throw new Error('Usage: node build/studio/export.mjs PROJECT.json OUTPUT_DIRECTORY');
}

function readProject(path) {
  const descriptor = openSync(path, 'r');
  try {
    const bytes = Buffer.alloc(limits.bytes + 1);
    let offset = 0;
    while (offset < bytes.length) {
      const count = readSync(descriptor, bytes, offset, bytes.length - offset, null);
      if (!count) break;
      offset += count;
    }
    if (offset > limits.bytes) throw new RangeError('document: expected JSON within the 2 MiB limit');
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, offset));
  } finally {
    closeSync(descriptor);
  }
}

function checkDestination(directory) {
  // lstat also catches a dangling symlink. An empty real directory can be replaced atomically.
  let info;
  try {
    info = lstatSync(directory);
  } catch (error) {
    if (error.code === 'ENOENT') return;
    throw error;
  }
  if (!info.isDirectory() || readdirSync(directory).length) {
    throw new Error('Studio export needs a new path or an empty directory.');
  }
}

const directory = resolve(output);
checkDestination(directory);
const studio = loadStudio();
const { html, css, js, generated } = studio.render(studio.parse(readProject(input)));
const files = new Map([
  ['index.html', Buffer.from(html)],
  ...generated.map(({ path, content }) => [path, Buffer.from(content)]),
]);
const dist = realpathSync(new URL('../../dist/', import.meta.url));
for (const path of new Set([...css.map((asset) => asset.path), ...js.files])) {
  const file = realpathSync(new URL(`../../${path}`, import.meta.url));
  const inside = relative(dist, file);
  if (!inside || inside === '..' || inside.startsWith('../') || inside.startsWith('..\\') || isAbsolute(inside)) {
    throw new Error(`Studio asset is outside the distribution: ${path}`);
  }
  files.set(path, readFileSync(file));
}
const checksums = [...files.entries()].sort(([a], [b]) => a.localeCompare(b, 'en')).map(([path, bytes]) => ({
  path, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex'),
}));
files.set('plossy-assets.json', Buffer.from(JSON.stringify({ algorithm: 'sha256', files: checksums }, null, 2) + '\n'));

mkdirSync(dirname(directory), { recursive: true });
const staging = mkdtempSync(join(dirname(directory), '.plossy-studio-'));
let published = false;
try {
  for (const [path, bytes] of files) {
    const target = join(staging, path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, bytes, { flag: 'wx' });
  }
  // The destination sees the completed directory in one rename on the same filesystem.
  checkDestination(directory);
  renameSync(staging, directory);
  published = true;
} finally {
  if (!published) rmSync(staging, { recursive: true, force: true });
}
