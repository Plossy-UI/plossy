import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';

const { name, version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
export const filename = `${name}-${version}.tgz`;

// Both the installer and the release gate use the digest from the pack job.
export function verifyTarball(path, expected) {
  if (!path) throw new Error('Missing candidate tarball');
  if (!/^[a-f0-9]{64}$/.test(expected ?? '')) throw new Error('Missing or invalid expected SHA-256');
  const file = resolve(path);
  if (basename(file) !== filename || !lstatSync(file).isFile()) throw new Error(`Expected a regular ${filename}`);
  const actual = createHash('sha256').update(readFileSync(file)).digest('hex');
  if (actual !== expected) throw new Error(`SHA-256 mismatch for ${filename}: ${actual} != ${expected}`);

  const metadata = JSON.parse(execFileSync('tar', ['-xOzf', file, 'package/package.json'], { encoding: 'utf8' }));
  if (metadata.name !== name || metadata.version !== version) throw new Error('Package name or version mismatch');
  console.error(`Verified ${filename} SHA-256 ${actual}`);
  return file;
}
