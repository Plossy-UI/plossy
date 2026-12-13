// Editor hints for data-pl-* attributes, generated from the components' defaults and the option
// descriptions in plossy.d.ts:
//   dist/plossy.html-data.json — VS Code (setting "html.customData")
//   dist/web-types.json        — JetBrains IDEs (found automatically through package.json "web-types")
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const esm = join(dist, 'esm');
const site = 'https://plossyui.com';
const version = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version;
const pascal = (name) => name.replace(/(^|-)([a-z])/g, (_, __, c) => c.toUpperCase());

/** interface → { option: { type, doc } } from plossy.d.ts. */
function optionDocs() {
  const file = join(root, 'src/types/plossy.d.ts');
  const program = ts.createProgram([file], { skipLibCheck: true });
  const checker = program.getTypeChecker();
  const out = new Map();
  ts.forEachChild(program.getSourceFile(file), (node) => {
    if (!ts.isInterfaceDeclaration(node) || !node.name.text.endsWith('Options')) return;
    const type = checker.getDeclaredTypeOfSymbol(checker.getSymbolAtLocation(node.name));
    const props = {};
    for (const prop of checker.getPropertiesOfType(type)) {
      const decl = prop.declarations?.[0];
      props[prop.name] = {
        type: decl ? checker.typeToString(checker.getTypeOfSymbolAtLocation(prop, decl)).replace(/ \| undefined$/, '') : '',
        doc: ts.displayPartsToString(prop.getDocumentationComment(checker)),
      };
    }
    out.set(node.name.text, props);
  });
  return out;
}

/** component name → docs URL, from the English docs folders. */
function docUrls() {
  const urls = new Map();
  const content = join(root, 'docs/src/content/docs-en');
  for (const group of readdirSync(content, { withFileTypes: true }).filter((d) => d.isDirectory())) {
    for (const file of readdirSync(join(content, group.name)).filter((f) => f.endsWith('.md'))) {
      urls.set(file.slice(0, -3), `${site}/docs/${group.name}/${file.slice(0, -3)}/`);
    }
  }
  return urls;
}

const kebab = (s) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

export async function editorData() {
  const { Component } = await import(pathToFileURL(join(esm, 'core.js')).href);
  const docs = optionDocs();
  const urls = docUrls();
  const components = new Map();
  for (const file of readdirSync(esm).filter((f) => f.endsWith('.js') && !['core.js', 'index.js'].includes(f))) {
    const module = await import(pathToFileURL(join(esm, file)).href);
    for (const value of Object.values(module)) {
      if (typeof value !== 'function' || !(value.prototype instanceof Component) || !value.componentName) continue;
      components.set(value.componentName, { C: value, page: file.slice(0, -3) });
    }
  }

  const attributes = [...components.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .flatMap(([name, { C, page }]) => {
      const options = docs.get(`${pascal(name)}Options`) || {};
      const scriptOnly = new Set(C.scriptOnly || []);
      const rows = Object.entries(C.defaults)
        .filter(([key]) => !scriptOnly.has(key))
        .map(([key, value]) => {
          const info = options[key] || {};
          const shown = value === null || value === '' ? '' : ` (default: \`${typeof value === 'object' ? JSON.stringify(value) : value}\`)`;
          const rule = C.schema?.[key];
          const allowed = !rule
            ? ''
            : rule.values
              ? ` — one of ${rule.values.map((v) => `\`${v === '' ? "''" : v}\``).join(', ')}`
              : rule.min !== undefined || rule.max !== undefined
                ? ` — ${rule.integer ? 'integer' : 'number'} ${rule.min ?? '−∞'}–${rule.max ?? '∞'}`
                : '';
          return `- \`${kebab(key)}\`${info.type ? ` — ${info.type}` : ''}${allowed}${shown}${info.doc ? `: ${info.doc}` : ''}`;
        });
      const lead = C.primary ? `A bare value sets \`${kebab(C.primary)}\`. ` : '';
      const description = `Plossy ${name}. ${lead}Options as \`key: value; key: value\`.${rows.length ? `\n\n${rows.join('\n')}` : ''}`;
      const attribute = `data-pl-${name}`;
      const url = urls.get(name) || urls.get(page) || `${site}/docs/`;
      if (!C.literalContent) return [{ name: attribute, description, url }];
      const list = [
        { name: attribute, description: `Literal text for Plossy ${name}. Set options separately in \`${attribute}-options\`.`, url },
        { name: `${attribute}-options`, description: `Author-controlled options for Plossy ${name} (JSON or \`key: value; key: value\`).\n\n${rows.join('\n')}`, url },
      ];
      if (name === 'popover') list.push({ name: 'data-pl-popover-content', description: 'Allows a declaratively configured Popover to move this element while open.', url });
      return list;
    });

  writeFileSync(
    join(dist, 'plossy.html-data.json'),
    `${JSON.stringify(
      {
        version: 1.1,
        globalAttributes: attributes.map(({ name, description, url }) => ({
          name,
          description: { kind: 'markdown', value: description },
          references: [{ name: 'Plossy docs', url }],
        })),
      },
      null,
      2,
    )}\n`,
  );
  writeFileSync(
    join(dist, 'web-types.json'),
    `${JSON.stringify(
      {
        $schema: 'https://json.schemastore.org/web-types',
        name: 'plossy',
        version,
        'description-markup': 'markdown',
        contributions: {
          html: {
            attributes: attributes.map(({ name, description, url }) => ({ name, description, 'doc-url': url })),
          },
        },
      },
      null,
      2,
    )}\n`,
  );
  return attributes.length;
}
