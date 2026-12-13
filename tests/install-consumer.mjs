import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { verifyTarball } from '../build/tarball.mjs';

export function installConsumer(consumer) {
  const npm = (args, cwd) => execFileSync('npm', args, {
    cwd, encoding: 'utf8', env: { ...process.env, npm_config_cache: join(consumer, '.npm') },
  });
  const { CI, GITHUB_ACTIONS, PLOSSY_TARBALL, EXPECTED_SHA256 } = process.env;
  let file;
  // Local Playwright runs without the CI artifact still exercise npm packaging.
  if (!CI && !GITHUB_ACTIONS && PLOSSY_TARBALL === undefined && EXPECTED_SHA256 === undefined) {
    const root = fileURLToPath(new URL('../', import.meta.url));
    const [archive] = JSON.parse(npm(['pack', '--ignore-scripts', '--json', '--pack-destination', consumer], root));
    file = join(consumer, archive.filename);
  } else {
    file = verifyTarball(PLOSSY_TARBALL, EXPECTED_SHA256);
  }
  writeFileSync(join(consumer, 'package.json'), '{"private":true,"type":"module"}');
  npm(['install', '--offline', '--ignore-scripts', '--no-package-lock', '--no-audit', '--no-fund', file], consumer);
}
