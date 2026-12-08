import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const scss = fileURLToPath(new URL('../src/scss/', import.meta.url));

// Required modules style generated markup or a documented part of the component.
// Optional modules style author-composed markup or options that use another widget.
const required = {
  alert: ['close'],
  drop: ['icon'],
  form: ['form-fields', 'form-extras'],
  'form-extras': ['form-fields'],
  lightbox: ['close', 'slidenav'],
  modal: ['button', 'close', 'form-fields'],
  notification: ['close', 'icon'],
  offcanvas: ['close'],
  popover: ['close'],
  slideshow: ['slider'], // Shared fallback rules for both carousels live in the Slider partial.
  sticky: ['utility/animation'],
  toggle: ['utility/animation'],
  scrollspy: ['utility/animation'],
};

const optional = {
  alert: ['icon'],
  article: ['avatar'],
  avatar: ['icon'],
  badge: ['button', 'icon'],
  breadcrumb: ['icon'],
  button: ['badge', 'icon', 'spinner'],
  card: ['image'],
  chip: ['icon'],
  combobox: ['form'],
  comment: ['icon'],
  datepicker: ['form-fields'],
  drop: ['badge', 'label', 'nav'],
  form: ['button', 'icon', 'combobox'],
  grid: ['divider'],
  iconnav: ['icon', 'badge'],
  label: ['icon'],
  list: ['icon', 'badge', 'label'],
  marker: ['icon'],
  modal: ['form', 'toggle'],
  nav: ['icon', 'badge', 'label'],
  navbar: ['drop', 'icon'],
  offcanvas: ['button', 'nav', 'toggle'],
  overlay: ['icon'],
  pagination: ['icon'],
  range: ['form'],
  search: ['button', 'icon'],
  slider: ['slidenav', 'dotnav', 'thumbnav'],
  slideshow: ['slidenav', 'dotnav', 'thumbnav'],
  spinner: ['button'],
  stepper: ['icon'],
  sticky: ['navbar'],
  subnav: ['icon', 'switcher'],
  switcher: ['tab', 'subnav', 'nav'],
  tab: ['icon', 'switcher'],
  totop: ['icon'],
  upload: ['form', 'button', 'progress', 'icon'],
};

const imports = (file, folder) => [...readFileSync(join(scss, file), 'utf8')
  .matchAll(new RegExp(`^@use '${folder}/([a-z-]+)';`, 'gm'))].map((match) => match[1]);

export function cssCatalog() {
  const sources = {};
  const entries = {};
  function add(name, file, ...sass) {
    entries[name] = { file, requires: required[name] || [], optional: optional[name] || [] };
    if (sass.length) sources[file] = sass;
  }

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
  return { manifest: { components, utilities, presets, loadOrder: Object.keys(entries), entries }, sources };
}
