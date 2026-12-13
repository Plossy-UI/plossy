export function selectComponents(catalog, components = [], scenarios = []) {
  const ids = new Set(components);
  for (const scenario of scenarios) {
    if (!Object.hasOwn(catalog.scenarios, scenario)) throw new RangeError(`Unknown scenario: ${scenario}`);
    for (const id of catalog.scenarios[scenario]) ids.add(id);
  }
  for (const id of ids) {
    if (!Object.hasOwn(catalog.components, id)) throw new RangeError(`Unknown component: ${id}`);
  }
  return Object.keys(catalog.components).filter((id) => ids.has(id)).map((id) => catalog.components[id]);
}

export function resolveJs(catalog, { mode = 'full', components, scenarios, locale } = {}) {
  const selected = selectComponents(catalog, components, scenarios);
  const { entries, files, full } = catalog.js;
  if (mode === 'none') return { entries: [], files: [] };
  if (mode === 'full') return { entries: [full], files: [full.path] };
  if (mode !== 'esm') throw new RangeError(`Unknown JS mode: ${mode}`);
  const roots = new Set(selected.flatMap(({ js }) => js ? [js] : []));
  const localeEntry = entries[`locale/${locale}`];
  // Register translations before any component entry starts scanning the DOM.
  const assets = [...roots].map((id) => entries[id]);
  if (assets.length && localeEntry) assets.unshift(localeEntry);
  const visited = new Set();
  function visit(path) {
    if (visited.has(path)) return;
    if (!Object.hasOwn(files, path)) throw new Error(`Missing JS dependency: ${path}`);
    visited.add(path);
    for (const dependency of files[path].imports) visit(dependency);
  }
  for (const { path } of assets) visit(path);
  return { entries: assets, files: [...visited] };
}
