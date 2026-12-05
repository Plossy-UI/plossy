// Guards the public interface against accidental changes: every name in it is recorded in
// api-snapshot.json. Record an intended change with `npm run test:api-snapshot` (needs a built dist/).
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const esm = join(root, 'dist/esm');
const file = join(here, 'api-snapshot.json');
const UPDATE = !!process.env.API_SNAPSHOT;

// Marked @internal in the types and in the README: free to change, so not recorded.
const INTERNAL = ['$', '$$', 'uid', 'clamp', 'parseOptions', 'queryTargets'];

const unique = (list) => [...new Set(list)].sort();
const promised = (names) => unique(names.filter((name) => !INTERNAL.includes(name)));

function shown(value) {
  if (typeof value === 'function') return 'function';
  if (value instanceof RegExp) return String(value);
  return JSON.stringify(value, (key, inner) => (typeof inner === 'function' ? 'function' : inner)) ?? 'undefined';
}

async function surface() {
  const core = await import(pathToFileURL(join(esm, 'core.js')).href);
  const out = {
    api: unique(Object.keys(core.api)),
    util: promised(Object.keys(core.api.util)),
    core: promised(Object.keys(core)),
    config: unique(Object.keys(core.config).map((key) => `${key} = ${shown(core.config[key])}`)),
    exports: unique(Object.keys(JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).exports)),
    components: [],
    options: [],
    events: [],
  };

  for (const name of readdirSync(esm).filter((f) => f.endsWith('.js') && !['core.js', 'index.js'].includes(f))) {
    const module = await import(pathToFileURL(join(esm, name)).href);
    for (const value of new Set(Object.values(module))) {
      if (typeof value !== 'function' || !(value.prototype instanceof core.Component)) continue;
      out.components.push(value.componentName);
      for (const [option, initial] of Object.entries(value.defaults)) out.options.push(`${value.componentName}.${option} = ${shown(initial)}`);
    }
  }

  const sources = join(root, 'src/js/components');
  for (const name of readdirSync(sources).filter((f) => f.endsWith('.js'))) {
    const code = readFileSync(join(sources, name), 'utf8');
    for (const [, argument] of code.matchAll(/(?:\.emit\(|\bfire\([^,()]+,)([^,)]*)/g)) {
      for (const [, type] of argument.matchAll(/'([a-z]+)'/g)) out.events.push(`${name.replace('.js', '')}: pl:${type}`);
    }
    for (const [, type] of code.matchAll(/CustomEvent\('pl:([a-z]+)'/g)) out.events.push(`${name.replace('.js', '')}: pl:${type}`);
  }

  const css = readFileSync(join(root, 'dist/plossy.css'), 'utf8');
  // The documentation defines which attributes are public (helpers like data-pl-modal-close included).
  const pages = join(root, 'docs/src/content/docs-en');
  const docs = readdirSync(pages, { recursive: true })
    .filter((name) => name.endsWith('.md'))
    .map((name) => readFileSync(join(pages, name), 'utf8'))
    .join('\n');
  out.attributes = unique(docs.match(/data-pl-[a-z]+(?:-[a-z]+)*/g));
  out.values = unique([...css.matchAll(/\[(data-pl-(?:style|theme|accent))=["']?([a-z]+)/g)].map((match) => `${match[1]}=${match[2]}`));
  out.files = unique([
    ...readdirSync(join(root, 'dist'), { withFileTypes: true }).filter((entry) => entry.isFile()).map((entry) => entry.name),
    ...readdirSync(join(root, 'dist/presets')).map((name) => `presets/${name}`),
  ]);
  const adapter = readFileSync(join(root, 'src/js/bootstrap.js'), 'utf8').match(/^const adapter = \{([^}]*)\}/m);
  out.bootstrap = unique(adapter[1].split(',').map((entry) => entry.split(':')[0].trim()));
  out.bootstrapMethods = unique(
    [...readFileSync(join(root, 'src/js/bootstrap.js'), 'utf8').matchAll(/^class (\w+) extends \w+ \{\n  static METHODS = \[([^\]]*)\]/gm)]
      .filter((match) => adapter[1].includes(match[1]))
      .flatMap((match) => match[2].split(',').map((name) => `${match[1]}.${name.trim().replace(/'/g, '')}`)),
  );
  out.classes = unique([...css.matchAll(/\.(pl-(?:[\w-]|\\.)+)/g)].map((match) => match[1].replace(/\\/g, '')));
  out.tokens = unique([...css.matchAll(/(--pl-[\w-]+)\s*:/g)].map((match) => match[1]));

  for (const key of ['components', 'options', 'events']) out[key] = unique(out[key]);
  return out;
}

test('the public interface matches api-snapshot.json', async () => {
  const actual = await surface();
  if (UPDATE) {
    writeFileSync(file, `${JSON.stringify(actual, null, 2)}\n`);
    return;
  }
  expect(existsSync(file), 'tests/api-snapshot.json is missing — run: npm run test:api-snapshot').toBe(true);
  const recorded = JSON.parse(readFileSync(file, 'utf8'));

  const removed = [];
  const added = [];
  for (const group of unique([...Object.keys(recorded), ...Object.keys(actual)])) {
    const before = recorded[group] || [];
    const now = actual[group] || [];
    for (const name of before) if (!now.includes(name)) removed.push(`${group}: ${name}`);
    for (const name of now) if (!before.includes(name)) added.push(`${group}: ${name}`);
  }

  expect(removed, 'removed from the public interface or changed default — a breaking change: restore it, or list it in the changelog and record it').toEqual([]);
  expect(added, 'added to the public interface — document it, then record it: npm run test:api-snapshot').toEqual([]);
});
