import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { filename, verifyTarball } from './tarball.mjs';

const [directory, expected] = process.argv.slice(2);
const entries = readdirSync(directory);
if (!entries.includes(filename)) throw new Error(`Expected only ${filename}`);
const file = verifyTarball(join(directory, filename), expected);
if (entries.length !== 1) throw new Error(`Expected only ${filename}`);
console.log(file);
