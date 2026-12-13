// Required modules style generated markup or a documented part of the component.
// Optional modules style author-composed markup or options that use another widget.
export const required = {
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

export const optional = {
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

// Scenarios couple features chosen by authors. Static imports are generated from esbuild.
const scenarios = {
  'toggle-modal': ['toggle', 'modal'],
  'toggle-offcanvas': ['toggle', 'offcanvas'],
  'nav-accordion': ['nav', 'navbar'],
  'tabs-switcher': ['tab', 'switcher'],
};

export function componentCatalog(css, jsEntries, includeScenarios = true) {
  const ids = [...new Set([...css.components, ...Object.keys(jsEntries)])].sort();
  const components = Object.fromEntries(ids.map((id) => [id, {
    css: css.components.includes(id) ? id : null,
    js: Object.hasOwn(jsEntries, id) ? id : null,
    registrations: jsEntries[id] || [],
  }]));
  const availableScenarios = includeScenarios ? scenarios : {};
  for (const [id, members] of Object.entries(availableScenarios)) {
    if (members.some((name) => !Object.hasOwn(components, name))) throw new Error(`Unknown component in scenario ${id}`);
  }
  return { components, scenarios: availableScenarios };
}
