import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import postcss from 'postcss';
import { resolveFromManifest } from '../../src/css/resolve.mjs';
import { resolveJs } from '../../src/js-distribution/resolve.mjs';
import { escape, object, requireValid } from './validation.mjs';
import { formProps, formNode, renderField, validateFormNode } from './forms.mjs';

export const schemaVersion = 1;
export const limits = Object.freeze({ bytes: 2 * 1024 * 1024, nodes: 10000, depth: 64, operations: 256 });
const versionPattern = /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;
const assetPath = /^dist\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)+$/;

function checkBytes(json) {
  requireValid(typeof json === 'string' && Buffer.byteLength(json) <= limits.bytes, 'document', 'expected JSON within the 2 MiB limit');
  return json;
}
const root = new URL('../../', import.meta.url);
const slug = /^[A-Za-z][A-Za-z0-9_-]*$/;
const content = ['card', 'grid', 'accordion', 'form', 'field', 'combobox', 'heading', 'text'];
const variants = ['default', 'muted', 'outline'];
const widths = ['1-1', '1-2', '1-3', '1-4', '1-5', '1-6', 'auto', 'expand'];
const contracts = {
  card: { slots: { header: [0, Infinity, content], body: [1, Infinity, content], footer: [0, Infinity, content] }, props: ['variant', 'labelledBy'] },
  grid: { slots: { cells: [1, Infinity, ['cell']] }, props: ['columns'] },
  cell: { slots: { body: [1, Infinity, content] }, props: ['width'] },
  accordion: { slots: { items: [1, Infinity, ['accordion-item']] }, props: ['initialOpen', 'multiple', 'collapsible', 'media', 'duration'] },
  'accordion-item': { slots: { panel: [1, Infinity, content] }, props: ['title'] },
  form: { slots: { body: [1, Infinity, content] }, props: formProps.form },
  field: { props: formProps.field },
  combobox: { props: formProps.combobox },
  heading: { props: ['text', 'level'] },
  text: { props: ['text'] },
};
const tokenRules = {
  '--pl-accent-l': (value) => Number.isFinite(value) && value >= 0 && value <= 1,
  '--pl-accent-c': (value) => Number.isFinite(value) && value >= 0,
  '--pl-accent-h': (value) => Number.isFinite(value) && value >= 0 && value < 360,
  '--pl-radius-md': (value) => typeof value === 'string' && /^(?:0|\d+(?:\.\d+)?(?:px|rem))$/.test(value),
};
export function loadStudio() {
  const catalog = JSON.parse(readFileSync(new URL('dist/manifest.json', root), 'utf8'));
  const breakpoints = [];
  postcss.parse(readFileSync(new URL('dist/css/base.css', root), 'utf8')).walkDecls(/^--pl-breakpoint-/, (decl) => {
    breakpoints.push(decl.prop.slice('--pl-breakpoint-'.length));
  });
  if (!breakpoints.length || new Set(breakpoints).size !== breakpoints.length) throw new Error('Invalid Plossy breakpoint catalogue');
  return createStudio(catalog, breakpoints);
}

export function createStudio(catalog, breakpoints) {
  requireValid(catalog?.schemaVersion === 1, 'catalog.schemaVersion', 'unsupported distribution catalog');
  requireValid(typeof catalog.version === 'string' && versionPattern.test(catalog.version), 'catalog.version', 'invalid Plossy version');
  requireValid(Array.isArray(breakpoints) && breakpoints.every((key) => /^[a-z][a-z0-9-]*$/.test(key) && key !== 'base') &&
    new Set(breakpoints).size === breakpoints.length, 'catalog.breakpoints', 'invalid responsive keys');
  requireValid(Array.isArray(catalog.css?.presets) && Array.isArray(catalog.css?.accents), 'catalog.css', 'missing presets or accents');
  requireValid(catalog.components && catalog.js?.entries && catalog.js?.files, 'catalog.js', 'incomplete distribution catalog');
  const responsiveKeys = ['base', ...breakpoints];
  const accents = catalog.css.accents.map(({ id }) => id);
  const scopeKeys = ['theme', 'style', 'accent', 'tokens'];

  function visit(state, list, allowed, parent, path, depth, form) {
    const { index, seen, components, enhancements, presets, selectedAccents } = state;
    requireValid(Array.isArray(list), path, 'expected an ordered list');
    requireValid(depth <= limits.depth, path, 'tree exceeds the maximum depth of 64');
    for (const [position, node] of list.entries()) {
      const at = `${path}[${position}]`;
      object(node, ['id', 'kind', 'props', 'scope', 'slots'], at);
      requireValid(!seen.has(node), at, 'shared node or cycle');
      seen.add(node);
      requireValid(allowed.includes(node.kind), at, 'unsupported node kind for this slot');
      requireValid(typeof node.id === 'string' && slug.test(node.id), at, 'invalid instance ID');
      requireValid(!index.has(node.id), at, `duplicate instance ID ${node.id}`);
      requireValid(index.size < limits.nodes, at, 'tree exceeds the maximum of 10000 nodes');
      index.set(node.id, { node, list, position, parent, path: at });
      const contract = contracts[node.kind];
      const props = Object.hasOwn(node, 'props') ? node.props : {};
      object(props, contract.props, `${at}.props`);
      if (formNode(node.kind)) validateFormNode(node, props, form, at);
      if (['card', 'grid', 'accordion', 'form', 'combobox'].includes(node.kind)) components.add(node.kind);
      if (['accordion', 'combobox'].includes(node.kind) || (node.kind === 'form' && props.validate)) enhancements.add(node.kind);
      if (node.kind === 'form' && (props.submitLabel || props.resetLabel)) components.add('button');
      if (node.kind === 'cell' && props.width) state.cellWidths ||= Object.keys(props.width).length > 0;
      for (const [key, value] of formNode(node.kind) ? [] : Object.entries(props)) {
        const field = `${at}.props.${key}`;
        if (key === 'columns' || key === 'width') {
          object(value, responsiveKeys, field);
          for (const [bp, width] of Object.entries(value)) requireValid(widths.includes(width), `${field}.${bp}`, 'invalid Plossy width');
        } else if (node.kind === 'accordion') {
          if (key === 'initialOpen') {
            requireValid(Array.isArray(value) && value.every((item) => typeof item === 'string' && slug.test(item)) &&
              new Set(value).size === value.length, field, 'expected unique item IDs');
          } else if (key === 'media') {
            const valid = value === false || value === null ||
              (Number.isFinite(value) && value >= 0) ||
              (typeof value === 'string' && value.trim() === value && value.length > 0 &&
                (value.startsWith('@') ? breakpoints.includes(value.slice(1)) : !/[\u0000-\u001f\u007f]/.test(value)));
            requireValid(valid, field, 'expected false, null, a pixel width, a Plossy breakpoint or a media query');
          } else {
            const valid = key === 'duration' ? Number.isFinite(value) && value >= 0 && value <= 600000
              : typeof value === 'boolean';
            requireValid(valid, field, 'invalid Accordion option');
          }
        } else {
          const valid = key === 'text' ? typeof value === 'string' && (node.kind !== 'heading' || value.trim())
            : key === 'title' ? typeof value === 'string' && value.trim()
            : key === 'level' ? Number.isInteger(value) && value >= 2 && value <= 6
            : key === 'variant' ? variants.includes(value)
            : typeof value === 'string' && slug.test(value);
          requireValid(valid, field, 'invalid value');
        }
      }
      if (node.kind === 'accordion-item') requireValid(Object.hasOwn(props, 'title'), at, 'missing Accordion title');
      if (!contract.slots) {
        if (!formNode(node.kind)) requireValid(Object.hasOwn(props, 'text'), at, 'missing text');
        requireValid(!Object.hasOwn(node, 'slots') && !Object.hasOwn(node, 'scope'), at, 'leaf nodes have no slots or scope');
        continue;
      }
      if (Object.hasOwn(node, 'scope')) {
        const scope = node.scope;
        object(scope, scopeKeys, `${at}.scope`);
        const allowedValues = { theme: ['light', 'dark', 'auto'], style: catalog.css.presets, accent: [...accents, 'custom'] };
        for (const [key, value] of Object.entries(scope)) {
          const field = `${at}.scope.${key}`;
          if (key === 'tokens') {
            object(value, Object.keys(tokenRules), field);
            for (const [name, token] of Object.entries(value)) requireValid(tokenRules[name](token), `${field}.${name}`, 'invalid token value');
          } else requireValid(typeof value === 'string' && slug.test(value) && allowedValues[key].includes(value), field, 'unsupported scope value');
        }
        if (scope.style) presets.add(scope.style);
        if (scope.accent && scope.accent !== 'custom') selectedAccents.add(scope.accent);
      }
      object(node.slots, Object.keys(contract.slots), `${at}.slots`);
      for (const [name, [min, max, kinds]] of Object.entries(contract.slots)) {
        const children = Object.hasOwn(node.slots, name) ? node.slots[name] : [];
        const field = `${at}.slots.${name}`;
        requireValid(Array.isArray(children) && children.length >= min && children.length <= max, field, 'invalid slot cardinality');
        if (children.length) visit(state, children, kinds, node.id, field, depth + 1, node.kind === 'form' ? node : form);
      }
    }
  }

  function validate(document) {
    object(document, ['schemaVersion', 'plossyVersion', 'title', 'lang', 'nodes'], 'document');
    requireValid(document.schemaVersion === schemaVersion, 'schemaVersion', 'unsupported Studio schema');
    requireValid(typeof document.plossyVersion === 'string' && versionPattern.test(document.plossyVersion),
      'plossyVersion', 'expected the Plossy version that authored the document');
    requireValid(typeof document.title === 'string' && document.title.trim(), 'title', 'expected non-empty text');
    requireValid(typeof document.lang === 'string' && /^[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/.test(document.lang), 'lang', 'invalid language tag');
    const index = new Map();
    const seen = new Set();
    const components = new Set();
    const enhancements = new Set();
    const presets = new Set();
    const selectedAccents = new Set();
    const state = { index, seen, components, enhancements, presets, selectedAccents, cellWidths: false };

    visit(state, document.nodes, content, null, 'nodes', 1);
    for (const { node, path } of index.values()) {
      if (node.kind === 'accordion') {
        const open = node.props?.initialOpen ?? [];
        const field = `${path}.props.initialOpen`;
        const items = new Set(node.slots.items.map(({ id }) => id));
        for (const id of open) requireValid(items.has(id), field, `item ${id} is not owned by Accordion ${node.id}`);
        requireValid(node.props?.multiple || open.length <= 1, field, 'multiple initially open items require multiple: true');
      }
      if (!node.props?.labelledBy) continue;
      const target = index.get(node.props.labelledBy);
      requireValid(target?.node.kind === 'heading', `${path}.props.labelledBy`, `missing or invalid heading ${node.props.labelledBy}`);
    }
    checkBytes(JSON.stringify(document));
    try {
      for (const id of enhancements) requireValid(catalog.components[id]?.js === id, `components.${id}`, 'missing JS entry');
      const css = resolveFromManifest(catalog.css, {
        components: [...components], presets: [...presets], accents: [...selectedAccents],
        utilities: state.cellWidths ? ['width'] : 'minimal',
      });
      const js = resolveJs(catalog, { mode: 'esm', components: [...enhancements], locale: document.lang.toLowerCase().split('-')[0] });
      requireValid(js.entries.every(({ path }) => js.files.includes(path)), 'assets', 'unresolved JS entry');
      for (const { path } of css) requireValid(typeof path === 'string' && assetPath.test(path) && path.endsWith('.css'), 'assets', 'invalid CSS path');
      for (const path of js.files) requireValid(typeof path === 'string' && assetPath.test(path) && path.endsWith('.js'), 'assets', 'invalid JS path');
      return { index, css, js };
    } catch (error) {
      throw new TypeError(`catalog: ${error.message}`, { cause: error });
    }
  }

  // Draft locations enforce resource limits without applying the final slot and relation rules.
  function locations(nodes) {
    const index = new Map();
    function locate(list, depth) {
      if (!list.length) return;
      requireValid(depth <= limits.depth, 'operation', 'tree exceeds the maximum depth of 64');
      for (const [position, node] of list.entries()) {
        requireValid(index.size < limits.nodes, 'operation', 'tree exceeds the maximum of 10000 nodes');
        index.set(node.id, { node, list, position });
        for (const children of Object.values(node.slots || {})) locate(children, depth + 1);
      }
    }
    locate(nodes, 1);
    return index;
  }

  function applyEdit(draft, operation, index) {
    requireValid(operation && typeof operation === 'object', 'operation', 'expected an operation');
    const source = index.get(operation.id);
    requireValid(source, 'operation.id', 'unknown instance');
    if (operation.type === 'set-initial-open') {
      requireValid(source.node.kind === 'accordion', 'operation.id', 'expected Accordion');
      requireValid(Array.isArray(operation.items) && operation.items.length <= limits.nodes && operation.items.every((id) => typeof id === 'string' && slug.test(id)),
        'operation.items', 'expected item IDs');
      source.node.props = { ...source.node.props, initialOpen: [...operation.items] };
      return;
    }
    const subtree = new Set();
    function collect(node) {
      subtree.add(node.id);
      for (const children of Object.values(node.slots || {})) children.forEach(collect);
    }
    collect(source.node);

    const { type, destination } = operation;
    requireValid(['move', 'copy', 'remove'].includes(type), 'operation.type', 'unknown operation');
    if (type !== 'copy') source.list.splice(source.position, 1);
    if (type === 'remove') return;

    requireValid(destination && typeof destination === 'object', 'destination', 'expected destination');
    requireValid(type === 'copy' || !subtree.has(destination.parent), 'destination.parent', 'cannot move into own subtree');
    let target = draft.nodes;
    if (destination.parent === null) {
      requireValid(destination.slot === 'root', 'destination.slot', 'expected root');
    } else {
      const parent = index.get(destination.parent)?.node;
      requireValid(parent?.slots && Object.hasOwn(contracts[parent.kind].slots, destination.slot), 'destination.slot', 'unknown destination slot');
      target = parent.slots[destination.slot] ??= [];
    }
    const position = destination.index;
    requireValid(Number.isInteger(position) && position >= 0 && position <= target.length, 'destination.index', 'out of bounds');
    if (type === 'copy') requireValid(index.size + subtree.size <= limits.nodes, 'operation', 'copy would exceed 10000 nodes');
    const node = type === 'copy' ? structuredClone(source.node) : source.node;
    if (type === 'copy') {
      const external = operation.external ?? 'reject';
      requireValid(['reject', 'preserve'].includes(external), 'operation.external', 'unknown external relation policy');
      const ids = new Map([...subtree].map((id) => [id, `copy-${randomUUID()}`]));
      const rekeyReference = (id) => {
        requireValid(ids.has(id) || external === 'preserve', 'operation.external', `external relation to ${id}`);
        return ids.get(id) ?? id;
      };
      function rekey(item) {
        item.id = ids.get(item.id);
        if (item.props?.initialOpen) item.props.initialOpen = item.props.initialOpen.map(rekeyReference);
        if (item.props?.labelledBy) item.props.labelledBy = rekeyReference(item.props.labelledBy);
        for (const children of Object.values(item.slots || {})) children.forEach(rekey);
      }
      rekey(node);
    }
    target.splice(position, 0, node);
    if (type !== 'move' || target !== source.list) return;

    // A permutation preserves slot membership, depth, node count and serialized byte length.
    const first = Math.min(source.position, position);
    const last = Math.max(source.position, position);
    for (let indexInSlot = first; indexInSlot <= last; indexInSlot++) {
      index.get(target[indexInSlot].id).position = indexInSlot;
    }
    return true;
  }

  function editBatch(document, operations) {
    validate(document);
    requireValid(Array.isArray(operations) && operations.length <= limits.operations, 'operations', 'expected at most 256 operations');
    if (!operations.length) return document;
    const draft = structuredClone(document);
    let index = locations(draft.nodes);
    checkBytes(JSON.stringify(draft));
    for (const operation of operations) {
      if (applyEdit(draft, operation, index)) continue;
      index = locations(draft.nodes);
      checkBytes(JSON.stringify(draft));
    }
    validate(draft);
    return draft;
  }

  function render(document) {
    const { index, css, js } = validate(document);
    const rules = [];
    const generated = [];
    const responsive = (prefix, values) => responsiveKeys.flatMap((bp) =>
      values && Object.hasOwn(values, bp) ? [`${prefix}-${values[bp]}${bp === 'base' ? '' : `@${bp}`}`] : []);
    const attributes = (node) => {
      const scope = node.scope || {};
      const tokens = Object.entries(scope.tokens || {}).map(([key, value]) => `${key}:${value}`).join(';');
      if (tokens) rules.push(`#${node.id}{${tokens}}`);
      return `id="${node.id}"` + ['theme', 'style', 'accent'].map((key) =>
        scope[key] ? ` data-pl-${key}="${scope[key]}"` : '').join('');
    };
    const children = (nodes) => (nodes || []).map(renderNode).join('\n');
    function renderNode(node) {
      const attr = attributes(node);
      const props = node.props || {};
      if (node.kind === 'text') return `<p ${attr}>${escape(props.text)}</p>`;
      if (node.kind === 'heading') {
        const tag = `h${props.level ?? 2}`;
        return `<${tag} ${attr}>${escape(props.text)}</${tag}>`;
      }
      if (node.kind === 'cell') {
        const classes = responsive('pl-width', props.width);
        return `<div ${attr}${classes.length ? ` class="${classes.join(' ')}"` : ''}>${children(node.slots.body)}</div>`;
      }
      if (node.kind === 'form') {
        const action = props.action === undefined ? '' : ` action="${escape(props.action)}"`;
        const validation = props.validate ? ' data-pl-form-validate' : '';
        const submit = props.submitLabel ? `<button class="pl-button" type="submit">${escape(props.submitLabel)}</button>` : '';
        const reset = props.resetLabel ? `<button class="pl-button" type="reset">${escape(props.resetLabel)}</button>` : '';
        const controls = submit || reset ? `<div class="pl-form-actions">${submit}${reset}</div>` : '';
        return `<form ${attr} method="${props.method ?? 'get'}"${action}${validation}>\n${children(node.slots.body)}\n${controls}\n</form>`;
      }
      if (node.kind === 'field' || node.kind === 'combobox') {
        return renderField(node, attr);
      }
      if (node.kind === 'accordion') {
        const { initialOpen = [], ...options } = props;
        const open = new Set(initialOpen);
        const items = node.slots.items.map((item) => `<div ${attributes(item)} class="pl-accordion-item${open.has(item.id) ? ' pl-open' : ''}">
<button id="${item.id}:title" class="pl-accordion-title" type="button">${escape(item.props.title)}</button>
<div id="${item.id}:panel" class="pl-accordion-content">${children(item.slots.panel)}</div>
</div>`).join('\n');
        return `<div ${attr} class="pl-accordion" data-pl-accordion="${escape(JSON.stringify(options))}">\n${items}\n</div>`;
      }
      if (node.kind === 'grid') {
        const classes = ['pl-grid', ...responsive('pl-child-width', props.columns)];
        return `<div ${attr} class="${classes.join(' ')}">${children(node.slots.cells)}</div>`;
      }
      const variant = props.variant && props.variant !== 'default' ? ` pl-card-${props.variant}` : '';
      const label = props.labelledBy ? ` aria-labelledby="${index.get(props.labelledBy).node.id}"` : '';
      const slots = Object.keys(contracts.card.slots).map((name) =>
        node.slots[name]?.length ? `<div class="pl-card-${name}">${children(node.slots[name])}</div>` : '').join('\n');
      return `<article ${attr} class="pl-card${variant}"${label}>${slots}</article>`;
    }
    const body = `<main>\n${children(document.nodes)}\n</main>`;
    if (rules.length) generated.push({ path: 'studio-scopes.css', content: rules.join('\n') + '\n' });
    const html = `<!doctype html>
<html lang="${document.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(document.title)}</title>
${[...css, ...generated].map(({ path }) => `<link rel="stylesheet" href="${path}">`).join('\n')}
${js.entries.map(({ path }) => `<script type="module" src="${path}"></script>`).join('\n')}
</head>
<body>
${body}
</body>
</html>\n`;
    return { html, css, js, generated };
  }

  return {
    parse(json) {
      const document = JSON.parse(checkBytes(json));
      validate(document);
      return document;
    },
    serialize(document) {
      validate(document);
      const pretty = JSON.stringify(document, null, 2) + '\n';
      return Buffer.byteLength(pretty) <= limits.bytes ? pretty : JSON.stringify(document);
    },
    migrate(document) {
      validate(document);
      const copy = structuredClone(document);
      copy.plossyVersion = catalog.version;
      validate(copy);
      return copy;
    },
    edit: (document, operation) => editBatch(document, [operation]),
    editBatch,
    render,
  };
}
