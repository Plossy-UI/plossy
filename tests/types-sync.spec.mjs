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
        if (value == null) {
          if (!rule.nullable) problems.push(`${name}: default is null but the rule isn't nullable`);
        } else if (rule.values) {
          if (!rule.values.includes(value)) problems.push(`${name}: default ${JSON.stringify(value)} not in values`);
        } else if (rule.type === 'number') {
          if (typeof value !== 'number' || value < (rule.min ?? -Infinity) || value > (rule.max ?? Infinity)) problems.push(`${name}: default ${value} out of range`);
        } else problems.push(`${name}: unknown rule`);
      }
    }
  }
  expect(problems).toEqual([]);
  expect(rules).toBeGreaterThan(50);
});

test('package.json exports list exactly the public ESM entry points', async () => {
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const exported = Object.entries(pkg.exports)
    .filter(([key]) => !key.includes('*') && key !== './package.json')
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
