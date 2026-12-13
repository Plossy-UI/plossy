import { fileURLToPath } from 'node:url';
import { compile } from 'sass';
import postcss from 'postcss';
import { dtcgSchema } from './manifest.mjs';

export const types = {
  '--pl-accent-l': 'number',
  '--pl-accent-c': 'number',
  '--pl-accent-h': 'number',
  '--pl-accent-shift': 'number',
  '--pl-primary': 'color',
  '--pl-primary-soft': 'color',
  '--pl-on-primary': 'color',
  '--pl-surface': 'color',
};

const entry = new URL('../../src/scss/plossy.scss', import.meta.url);

export function tokenMetadata() {
  const declarations = new Map();
  postcss.parse(compile(fileURLToPath(entry)).css).walkDecls(/^--/, (decl) => {
    const conditions = [];
    for (let parent = decl.parent; parent.type !== 'root'; parent = parent.parent) {
      conditions.unshift(parent.type === 'rule' ? parent.selector : `@${parent.name} ${parent.params}`);
    }
    const dependencies = [...new Set([...decl.value.matchAll(/var\(\s*(--[\w-]+)/g)].map((match) => match[1]))];
    const records = declarations.get(decl.prop) || [];
    records.push({ conditions, css: decl.value, dependencies });
    declarations.set(decl.prop, records);
  });
  const result = {};
  const collect = (name) => {
    if (Object.hasOwn(result, name)) return;
    const records = declarations.get(name) || [];
    result[name] = { type: types[name] ?? null, declarations: records };
    for (const { dependencies } of records) for (const dependency of dependencies) collect(dependency);
  };
  Object.keys(types).forEach(collect);
  return { source: 'src/scss/plossy.scss', properties: result };
}

const cssNumber = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
const number = (value) => cssNumber.test(value?.trim()) ? Number(value) : NaN;

function oklch(value) {
  const match = /^oklch\(\s*(\S+)\s+(\S+)\s+([^\s/)]+)\s*(?:\/\s*([^\s)]+))?\s*\)$/.exec(value);
  if (!match) throw new TypeError(`Browser did not return OKLCH: ${value}`);
  const components = match.slice(1, 4).map((part) => part === 'none' ? part : number(part));
  const alpha = match[4] === undefined ? 1 : number(match[4]);
  return { colorSpace: 'oklch', components, alpha };
}

export function toDtcg(values) {
  const document = { $schema: dtcgSchema };
  for (const [cssName, type] of Object.entries(types)) {
    const value = values[cssName];
    document[cssName.slice(5)] = {
      $type: type,
      $value: type === 'color' ? oklch(value) : number(value),
      $extensions: { 'com.plossy': { cssName } },
    };
  }
  validateDtcg(document);
  return document;
}

// Validate the subset emitted here against DTCG Format and Color 2025.10.
// This deliberately supports only explicit numbers and OKLCH colors.
export function validateDtcg(document) {
  if (!document || document.$schema !== dtcgSchema || Object.keys(document).length !== Object.keys(types).length + 1) {
    throw new TypeError('Invalid DTCG document');
  }
  const inRange = (value, min, max) => Number.isFinite(value) && value >= min && value <= max;
  for (const [cssName, type] of Object.entries(types)) {
    const token = document[cssName.slice(5)];
    if (token?.$type !== type || Object.keys(token).length !== 3 ||
        token.$extensions?.['com.plossy']?.cssName !== cssName) {
      throw new TypeError(`Invalid DTCG token: ${cssName}`);
    }
    const value = token.$value;
    if (type === 'number' && Number.isFinite(value)) continue;
    if (type === 'color' && value?.colorSpace === 'oklch' && inRange(value.alpha, 0, 1) &&
        Object.keys(value).length === 3 && Array.isArray(value.components) && value.components.length === 3) {
      const [l, c, h] = value.components;
      if ((l === 'none' || inRange(l, 0, 1)) && (c === 'none' || inRange(c, 0, Infinity)) &&
          (h === 'none' || (Number.isFinite(h) && h >= 0 && h < 360))) continue;
    }
    throw new TypeError(`Invalid DTCG value: ${cssName}`);
  }
}
