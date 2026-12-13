// The public contract must match the code: option interfaces vs defaults, ESM exports vs .d.ts,
// static schema vs defaults, and package.json exports vs the built entry points.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';
import ts from 'typescript';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const esm = join(root, 'dist/esm');

/** interface name → property names, following `extends`. */
function interfaces() {
  const file = join(root, 'src/types/plossy.d.ts');
  const program = ts.createProgram([file], { skipLibCheck: true });
  const checker = program.getTypeChecker();
  const source = program.getSourceFile(file);
  const out = new Map();
  ts.forEachChild(source, (node) => {
    if (!ts.isInterfaceDeclaration(node)) return;
    const type = checker.getDeclaredTypeOfSymbol(checker.getSymbolAtLocation(node.name));
    out.set(node.name.text, checker.getPropertiesOfType(type).map((p) => p.name).sort());
  });
  return out;
}

test('component defaults match the option interfaces in plossy.d.ts', async () => {
  const { Component } = await import(pathToFileURL(join(esm, 'core.js')).href);
  const types = interfaces();
  const problems = [];
  let checked = 0;
  for (const file of readdirSync(esm).filter((f) => f.endsWith('.js') && !['core.js', 'index.js'].includes(f))) {
    const module = await import(pathToFileURL(join(esm, file)).href);
    for (const value of new Set(Object.values(module))) {
      if (typeof value !== 'function' || !(value.prototype instanceof Component)) continue;
      // Bundled class names can be renamed (e.g. _Icon), so derive the name from the registration.
      const name = `${value.componentName.replace(/(^|-)([a-z])/g, (_, __, c) => c.toUpperCase())}Options`;
      const declared = types.get(name);
      const actual = Object.keys(value.defaults).sort();
      if (!declared) {
        if (actual.length) problems.push(`${name}: missing in plossy.d.ts (${actual.join(', ')})`);
        continue;
      }
      checked++;
      const missing = actual.filter((key) => !declared.includes(key));
      const extra = declared.filter((key) => !actual.includes(key));
      if (missing.length) problems.push(`${name}: not declared: ${missing.join(', ')}`);
      if (extra.length) problems.push(`${name}: declared but not in defaults: ${extra.join(', ')}`);
    }
  }
  expect(problems).toEqual([]);
  expect(checked).toBeGreaterThan(30);
});

/** Value exports (things that exist at runtime) declared by a .d.ts file. */
function declaredValues(file) {
  const program = ts.createProgram([file], { skipLibCheck: true });
  const checker = program.getTypeChecker();
  const symbol = checker.getSymbolAtLocation(program.getSourceFile(file));
  return checker
    .getExportsOfModule(symbol)
    .filter((s) => {
      const target = s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s;
      if (target.declarations?.every((d) => ts.isTypeOnlyImportOrExportDeclaration?.(d) || d.isTypeOnly)) return false;
      // `export type { X }` re-exports are aliases marked type-only.
      if (s.declarations?.some((d) => ts.isExportSpecifier(d) && (d.isTypeOnly || d.parent.parent.isTypeOnly))) return false;
      return (target.flags & ts.SymbolFlags.Value) !== 0;
    })
    .map((s) => s.name)
    .sort();
}

test('every ESM module exports exactly the values its .d.ts declares', async () => {
  const problems = [];
  const files = [
    ...readdirSync(esm).filter((f) => f.endsWith('.js')),
    ...readdirSync(join(esm, 'locale')).map((f) => `locale/${f}`).filter((f) => f.endsWith('.js')),
  ];
  for (const file of files) {
    const runtime = Object.keys(await import(pathToFileURL(join(esm, file)).href)).sort();
    const dts = file === 'index.js' ? join(root, 'dist/plossy.d.ts') : join(esm, file.replace(/\.js$/, '.d.ts'));
    const declared = declaredValues(dts);
    const missing = declared.filter((name) => !runtime.includes(name));
    const undeclared = runtime.filter((name) => !declared.includes(name));
    if (missing.length) problems.push(`${file}: declared but not exported: ${missing.join(', ')}`);
    if (undeclared.length) problems.push(`${file}: exported but not declared: ${undeclared.join(', ')}`);
  }
  expect(problems).toEqual([]);
});

// How a default value is matched against a rule type (defaults are never elements or dates).
const text = (value) => typeof value === 'string';
const MATCHES = {
  number: (value) => typeof value === 'number',
  boolean: (value) => typeof value === 'boolean',
  string: text,
  function: (value) => typeof value === 'function',
  array: Array.isArray,
  object: (value) => typeof value === 'object' && !Array.isArray(value),
  element: () => false,
  date: () => false,
  selector: text,
  target: text,
  placement: (value) => /^(top|bottom|left|right)(-(start|end|center))?$/.test(value),
  class: (value) => text(value) && /^\S+$/.test(value),
};

test('static schema: rules describe existing options, and the defaults satisfy them', async () => {
  const { Component } = await import(pathToFileURL(join(esm, 'core.js')).href);
  const problems = [];
  let rules = 0;
  for (const file of readdirSync(esm).filter((f) => f.endsWith('.js') && !['core.js', 'index.js'].includes(f))) {
    const module = await import(pathToFileURL(join(esm, file)).href);
    for (const C of new Set(Object.values(module))) {
      if (typeof C !== 'function' || !(C.prototype instanceof Component)) continue;
      for (const [key, rule] of Object.entries(C.schema)) {
        rules++;
        const name = `${C.componentName}.${key}`;
        if (!(key in C.defaults)) problems.push(`${name}: not an option`);
        const value = C.defaults[key];
        const types = rule.type ? [].concat(rule.type) : [];
        for (const type of types) if (!(type in MATCHES)) problems.push(`${name}: unknown type "${type}"`);
        if (value == null) {
          if (!rule.nullable) problems.push(`${name}: default is null but the rule isn't nullable`);
        } else if (rule.values?.includes(value)) {
          // listed
        } else if (!types.length) {
          if (rule.values) problems.push(`${name}: default ${JSON.stringify(value)} not in values`);
          else if (typeof rule.validate !== 'function') problems.push(`${name}: unknown rule`);
        } else if (!types.some((type) => MATCHES[type]?.(value))) {
          problems.push(`${name}: default ${JSON.stringify(value)} is not ${types.join(' | ')}`);
        } else if (typeof value === 'number' && (value < (rule.min ?? -Infinity) || value > (rule.max ?? Infinity))) {
          problems.push(`${name}: default ${value} out of range`);
        }
        if (value != null && typeof rule.validate === 'function' && ![true, undefined].includes(rule.validate(value, C.defaults))) problems.push(`${name}: default fails validate()`);
      }
    }
  }
  expect(problems).toEqual([]);
  expect(rules).toBeGreaterThan(280);
});

test('package.json exports list exactly the public ESM entry points', async () => {
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const exported = Object.entries(pkg.exports)
    .filter(([key]) => !key.includes('*') && key !== './package.json' && key !== './manifest.json' && !key.startsWith('./css/'))
    .map(([, target]) => target.default.replace('./dist/esm/', ''))
    .sort();
  const entries = [
    ...readdirSync(esm).filter((f) => f.endsWith('.js')),
    ...readdirSync(join(esm, 'locale')).filter((f) => f.endsWith('.js')).map((f) => `locale/${f}`),
  ].sort();
  expect(exported).toEqual(entries);
  for (const target of Object.values(pkg.exports).filter((t) => typeof t === 'object' && t.types)) {
    expect(existsSync(join(root, target.types)), target.types).toBe(true);
  }
});

test('plossy.bootstrap.d.ts declares what the adapter implements: classes, methods, options and events', async () => {
  const file = join(root, 'src/types/plossy.bootstrap.d.ts');
  expect(readFileSync(join(root, 'dist/plossy.bootstrap.d.ts'), 'utf8')).toBe(readFileSync(file, 'utf8'));
  const source = readFileSync(join(root, 'src/js/bootstrap.js'), 'utf8');
  const camel = (name) => name.replace(/-(\w)/g, (_, letter) => letter.toUpperCase());

  // Implementation.
  const adapter = source.match(/^const adapter = \{([^}]*)\}/m)[1].split(',').map((entry) => entry.split(':')[0].trim());
  const classes = new Map();
  for (const match of source.matchAll(/^class (\w+) extends (\w+) \{\n(?:  static METHODS = \[([^\]]*)\])?/gm)) {
    classes.set(match[1], { parent: match[2], methods: match[3]?.split(',').map((name) => name.trim().replace(/'/g, '')), at: match.index });
  }
  const methodsOf = (name) => classes.get(name).methods || methodsOf(classes.get(name).parent);
  const owner = (index) => [...classes].filter(([, value]) => value.at < index).pop()[0];
  const kinds = { Layer: ['modal', 'offcanvas'], Tooltip: ['tooltip', 'popover'] };
  const fired = new Set();
  for (const match of source.matchAll(/\b(?:fire|allow)\([\w.]+, '(\w+)', (?:'(\w+)'|kind)[,)]/g)) {
    for (const kind of match[2] ? [match[2]] : kinds[owner(match.index)]) fired.add(`${match[1]}.bs.${kind}`);
  }
  // The positioning diagnostic detects unsupported options to warn about them.
  const diagnostic = source.match(/^  checkPositioning\(config, raw\) \{\n[\s\S]*?^  \}/m);
  expect(diagnostic?.[0]).toContain('console.warn(');
  const unsupported = [...diagnostic[0].matchAll(/\bconfig\?\.(\w+)/g)].map((match) => match[1]);
  expect(unsupported).toEqual(['popperConfig']);
  const implementation = source.replace(diagnostic[0], '');
  const read = new Set();
  for (const match of implementation.matchAll(/\boption\('([\w-]+)'|\bthis\.(?:text|tipContent)\('(\w+)'|\b(?:_config|config\?)\.(\w+)/g)) read.add(camel(match[1] || match[2] || match[3]));

  // Declarations.
  const program = ts.createProgram([file], { skipLibCheck: true });
  const checker = program.getTypeChecker();
  const declared = { classes: new Map(), options: new Set(), events: [], adapter: [] };
  ts.forEachChild(program.getSourceFile(file), (node) => {
    if (ts.isClassDeclaration(node) && node.name.text !== 'Base') {
      const type = checker.getDeclaredTypeOfSymbol(checker.getSymbolAtLocation(node.name));
      const methods = checker.getPropertiesOfType(type).filter((p) => p.flags & ts.SymbolFlags.Method).map((p) => p.name);
      declared.classes.set(node.name.text, methods.sort());
    }
    if (!ts.isInterfaceDeclaration(node)) return;
    const names = checker.getPropertiesOfType(checker.getDeclaredTypeOfSymbol(checker.getSymbolAtLocation(node.name))).map((p) => p.name);
    if (node.name.text.endsWith('Options')) for (const name of names) declared.options.add(name);
    if (node.name.text === 'AdapterEventMap') declared.events = names;
    if (node.name.text === 'Adapter') declared.adapter = names;
  });

  expect(declared.adapter.sort()).toEqual([...adapter].sort());
  expect([...declared.classes.keys()].sort()).toEqual(adapter.filter((name) => name !== 'plossy').sort());
  for (const [name, methods] of declared.classes) expect(methods, name).toEqual([...methodsOf(name)].sort());
  expect([...declared.events].sort()).toEqual([...fired].sort());
  for (const name of unsupported) expect(declared.options.has(name), name).toBe(false);
  expect([...declared.options].sort()).toEqual([...read].sort());
});

test('the adapter script exports nothing, and its declarations export types only', async () => {
  expect(readFileSync(join(root, 'dist/plossy.bootstrap.js'), 'utf8')).not.toMatch(/^\s*export\s/m);
  expect(readFileSync(join(root, 'dist/plossy.bootstrap.min.js'), 'utf8')).not.toMatch(/\bexport\s*[{*]|\bexport (default|const|class|function)\b/);
  expect(declaredValues(join(root, 'src/types/plossy.bootstrap.d.ts'))).toEqual([]);
});

test('dist carries no local paths: source maps name their sources relatively', async () => {
  const files = readdirSync(join(root, 'dist'), { recursive: true }).map((name) => join(root, 'dist', name));
  const maps = files.filter((file) => file.endsWith('.map'));
  expect(maps.length).toBeGreaterThan(40);
  const problems = [];
  for (const file of maps) {
    const map = JSON.parse(readFileSync(file, 'utf8'));
    for (const source of map.sources) if (!/^(\.\.?\/|plossy-entry:)/.test(source)) problems.push(`${file}: ${source}`);
    if (map.sourcesContent.some((text) => text?.includes(root))) problems.push(`${file}: sourcesContent`);
  }
  for (const file of files.filter((name) => /\.(js|css|json|ts)$/.test(name))) if (readFileSync(file, 'utf8').includes(root)) problems.push(file);
  expect(problems).toEqual([]);
});
