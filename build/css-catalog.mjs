import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { accentCatalog } from './accent-catalog.mjs';
import { optional, required } from './component-catalog.mjs';

const scss = fileURLToPath(new URL('../src/scss/', import.meta.url));

const imports = (file, folder) => [...readFileSync(join(scss, file), 'utf8')
  .matchAll(new RegExp(`^@use '${folder}/([a-z-]+)';`, 'gm'))].map((match) => match[1]);

export function cssCatalog() {
  const sources = {};
  const entries = {};
  function add(name, file, ...sass) {
    entries[name] = { file, requires: required[name] || [], optional: optional[name] || [] };
    if (sass.length) sources[file] = sass;
  }

  const { accents, baseAccent } = accentCatalog();
  add('base', 'css/base.css', 'tokens', 'base');
  const componentOrder = imports('_components.scss', 'components');
  const componentFiles = readdirSync(join(scss, 'components')).filter((file) => file.endsWith('.scss')).map((file) => file.slice(1, -5));
  if (componentFiles.length !== componentOrder.length || componentFiles.some((name) => !componentOrder.includes(name))) {
    throw new Error('The CSS catalogue must cover every component partial in _components.scss');
  }
  for (const name of componentOrder) {
    if (name === 'form') {
      add('form-fields', 'css/components/form-fields.css', 'form/fields');
      add('form-extras', 'css/components/form-extras.css', 'form/extras');
      add('form', null);
    } else {
      add(name, `css/components/${name}.css`, `components/${name}`);
    }
  }
  // These JS components use animation classes from the utilities.
  add('toggle', null);
  add('scrollspy', null);
  const components = Object.keys(entries).slice(1).filter((name) => name !== 'form-extras');

  add('base/selective', 'css/base-selective.css', 'modular-tokens', 'base');
  for (const { id } of accents) add(`accent/${id}`, `css/accents/${id}.css`);

  add('utilities', 'css/utilities.css', 'utilities', 'hidden');
  add('shared', 'css/shared.css', 'utilities/shared', 'utilities/inverse', 'hidden');
  const utilities = imports('_utilities.scss', 'utilities');
  for (const name of utilities) {
    if (name === 'utility') add('utility/helpers', 'css/utilities/helpers.css', 'utilities/shared');
    add(`utility/${name}`, `css/utilities/${name}.css`, `utilities/${name}`);
  }
  add('utility/hidden', 'css/utilities/hidden.css', 'hidden');
  const presets = ['soft', ...imports('_presets.scss', 'styles')];
  for (const name of presets.slice(1)) add(`preset/${name}`, `presets/${name}.min.css`);

  for (const name of new Set([...Object.keys(required), ...Object.keys(optional)])) {
    if (!Object.hasOwn(entries, name)) throw new Error(`Unlisted CSS entry: ${name}`);
    for (const dependency of [...entries[name].requires, ...entries[name].optional]) {
      if (!Object.hasOwn(entries, dependency)) throw new Error(`Unlisted CSS dependency for ${name}: ${dependency}`);
    }
  }
  const order = Object.keys(entries).filter((name) => name !== 'base/selective' && !name.startsWith('accent/'));
  const loadOrder = [order[0], 'base/selective', ...accents.map(({ id }) => `accent/${id}`), ...order.slice(1)];
  return { manifest: { components, utilities, presets, accents, baseAccent, loadOrder, entries }, sources };
}
