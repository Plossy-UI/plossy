// Exercise the same verifier used by the download and publish steps on disposable copies.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';

const { PLOSSY_TARBALL: source, EXPECTED_SHA256: digest } = process.env;
const dir = mkdtempSync(join(tmpdir(), 'plossy-verify-'));
const file = join(dir, basename(source));
function check(label, sha, failure) {
  const result = spawnSync(process.execPath, ['build/verify-tarball.mjs', dir, sha], { encoding: 'utf8' });
  assert.ifError(result.error);
  if (failure) {
    assert.equal(result.status, 1, result.stderr);
    assert.match(result.stderr, failure);
    assert.equal(result.stdout, '');
  } else {
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout.trim(), file);
  }
  console.log(`${label}: exit ${result.status} (expected)`);
}
function rejectInstall(label, env, failure) {
  const script = "import { installConsumer } from './tests/install-consumer.mjs'; installConsumer(process.argv[1]);";
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', script, dir], {
    encoding: 'utf8', env: { CI: 'true', PATH: '', ...env },
  });
  assert.ifError(result.error);
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, failure);
  console.log(`Consumer rejected ${label} before npm`);
}
try {
  rejectInstall('missing arguments', {}, /Missing candidate tarball/);
  rejectInstall('missing path', { EXPECTED_SHA256: digest }, /Missing candidate tarball/);
  rejectInstall('missing file', { PLOSSY_TARBALL: file, EXPECTED_SHA256: digest }, /ENOENT.*lstat/);
  check('Missing archive', digest, /Expected only/);
  copyFileSync(source, file);
  check('Original archive', digest);
  check('Empty digest', '', /invalid expected SHA-256/);
  check('Different digest', (digest[0] === 'a' ? 'b' : 'a') + digest.slice(1), /SHA-256 mismatch/);
  const bytes = readFileSync(file);
  bytes[bytes.length - 1] ^= 1;
  writeFileSync(file, bytes);
  check('One byte changed', digest, /SHA-256 mismatch/);
  const replacement = createHash('sha256').update(bytes).digest('hex');
  writeFileSync(file + '.sha256', `${replacement}  ${basename(file)}\n`);
  check('Changed archive with matching sidecar', digest, /SHA-256 mismatch/);
  check('Matching sidecar without CI digest', '', /invalid expected SHA-256/);
  rejectInstall('matching sidecar without CI digest', { PLOSSY_TARBALL: file }, /invalid expected SHA-256/);
  rejectInstall('replaced pair', { PLOSSY_TARBALL: file, EXPECTED_SHA256: digest }, /SHA-256 mismatch/);
  rmSync(file + '.sha256');
  copyFileSync(source, file);
  copyFileSync(source, join(dir, 'other.tgz'));
  check('Ambiguous archive', digest, /Expected only/);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
