/**
 * Resolve one stylesheet's worth of modules. Dependencies decide membership,
 * while the canonical Sass order decides precedence.
 */
export function resolveFromManifest(manifest, { components = [], presets = [], accents, utilities = 'minimal' } = {}) {
  const { entries, loadOrder } = manifest;
  const list = (values, allowed, kind) => {
    if (!Array.isArray(values)) throw new TypeError(`CSS ${kind} must be an array`);
    for (const value of values) {
      if (!allowed.includes(value)) throw new RangeError(`Unknown CSS ${kind}: ${String(value)}`);
    }
    return values;
  };
  const selected = new Set();
  const visiting = new Set();
  function visit(name) {
    if (visiting.has(name)) throw new Error(`Circular CSS dependency: ${name}`);
    if (selected.has(name)) return;
    if (!Object.hasOwn(entries, name)) throw new Error(`Missing CSS dependency: ${name}`);
    visiting.add(name);
    for (const dependency of entries[name].requires) visit(dependency);
    visiting.delete(name);
    selected.add(name);
  }

  if (accents === undefined) {
    visit('base');
  } else {
    visit('base/selective');
    for (const id of list(accents, manifest.accents.map(({ id }) => id), 'accent')) visit(`accent/${id}`);
  }
  for (const name of list(components, manifest.components, 'component')) visit(name);
  for (const name of list(presets, manifest.presets, 'preset')) {
    if (name !== 'soft') visit(`preset/${name}`);
  }
  if (utilities === 'all') {
    for (const name of selected) {
      if (name.startsWith('utility/')) selected.delete(name);
    }
    visit('utilities');
  } else {
    if (utilities !== 'minimal') {
      for (const name of list(utilities, manifest.utilities, 'utility')) visit(`utility/${name}`);
    }
    if ([...selected].some((name) => name.startsWith('utility/') && name !== 'utility/inverse')) {
      if (!selected.has('utility/utility')) visit('utility/helpers');
      visit('utility/inverse');
      visit('utility/hidden');
    } else {
      selected.delete('utility/inverse');
      visit('shared');
    }
  }
  const ordered = loadOrder.filter((name) => selected.has(name));
  if (ordered.length !== selected.size) throw new Error('CSS dependency missing from the canonical load order');
  return ordered.flatMap((name) => {
    const file = entries[name].file;
    if (!file) return [];
    const path = file.startsWith('presets/') ? `css/${file.replace(/\.min\.css$/, '.css')}` : file;
    return [{ path: `dist/${file}`, specifier: `plossy/${path}` }];
  });
}
