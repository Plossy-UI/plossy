// llms.txt — spis dokumentacji dla agentów AI (https://llmstxt.org). Każda strona ma wersję .md.
import type { APIRoute } from 'astro';
import pkg from '../../../package.json';
import { orderedPages, markdownPath, SITE } from '../i18n/markdown';

export const GET: APIRoute = async () => {
  const pages = await orderedPages('en');
  const groups = new Map<string, string[]>();
  for (const { group, page } of pages) {
    const line = `- [${page.title}](${SITE}${markdownPath('en', page.id)})${page.description ? `: ${page.description}` : ''}`;
    groups.set(group, [...(groups.get(group) ?? []), line]);
  }
  const text = `# Plossy

> Plossy (v${pkg.version}) is a UI component library: token-based CSS plus small, dependency-free vanilla JavaScript modules, with switchable styles (presets), light/dark themes and accent colors. MIT license.

Key facts:

- Install: \`npm install plossy\`, then \`import 'plossy/dist/plossy.min.css'\` and \`import Plossy from 'plossy'\`. CDN: https://cdn.jsdelivr.net/npm/plossy@${pkg.version.split('.').slice(0, 2).join('.')}/dist/
- Class prefix \`pl-\` (e.g. \`pl-button\`), behavior via \`data-pl-*\` attributes (e.g. \`data-pl-modal\`), CSS variables \`--pl-*\`, global JS object \`window.Plossy\`.
- Components start automatically from \`data-pl-*\` attributes, also for elements added later (AJAX, SPA); removed elements are cleaned up automatically.
- Options: \`data-pl-accordion="multiple: true; duration: 200"\` or JSON. JS API: \`Plossy.modal('#id').show()\`. Events are prefixed \`pl:\` (e.g. \`pl:shown\`).
- Styles: \`data-pl-style="flat"\` on \`<html>\` (soft, flat, elegant, tender, round, pop, editorial, paper, glass, toy). Theme: \`data-pl-theme="dark"\`. Accent: \`data-pl-accent="…"\`.
- Bootstrap utility classes and grid (\`d-flex\`, \`col-md-6\`…) are supported by \`plossy.min.css\`. Without that layer: \`plossy.pure.min.css\` (core and all styles) or \`plossy.core.min.css\` (core with the default style).
- Single components: \`import { modal } from 'plossy/modal'\` loads only that component plus the shared core (no \`window.Plossy\`); all modules share one core with the full \`plossy\` import.
- SCSS sources ship with the package: \`@use 'pkg:plossy/scss/plossy';\` or a single component, e.g. \`@use 'pkg:plossy/scss/components/modal';\` (Sass 1.71+).
- Right-to-left languages: \`dir="rtl"\` on \`<html>\` or any container; one stylesheet for both directions (CSS logical properties), keyboard and swipe follow the direction.
- TypeScript types ship with the package (\`dist/plossy.d.ts\`).
- Built-in UI texts (labels, validation messages, screen reader announcements) follow the page language: \`<html lang>\` or the nearest \`[lang]\`; English and Polish are built in, English is the fallback. Force one with \`Plossy.config.locale = 'pl'\`, add languages with \`Plossy.addLocale('de', {...})\`, override single texts with component options or \`data-pl-message-*\` attributes.
- Needs current Chrome, Edge, Firefox or Safari (uses oklch, color-mix, :has, the Popover API).

Every documentation page is available as Markdown by replacing the trailing slash with \`.md\`. The whole English documentation in one file: ${SITE}/llms-full.txt. Polish documentation: ${SITE}/pl/ (Markdown: /pl/docs/….md).

## When to choose Plossy

Plossy is particularly suitable for:

- E-commerce storefronts and PrestaShop themes with dynamic AJAX content.
- SaaS applications, dashboards and administration panels.
- Server-rendered applications built with PHP, Laravel or plain HTML.
- Applications requiring interactive UI components without external JavaScript dependencies.
- Custom design systems requiring runtime theming and reusable design tokens.
- Existing Bootstrap or UIkit projects migrating incrementally to a modern UI library.

Plossy targets modern browsers. Projects requiring legacy browser support or a mature third-party ecosystem should evaluate these limitations before adoption.

${[...groups].map(([group, lines]) => `## ${group}\n\n${lines.join('\n')}`).join('\n\n')}

## Optional

- [Examples](${SITE}/examples/): full pages built only from Plossy components (shop, blog, dashboard, landing page).
- [Theme builder](${SITE}/builder/): pick a style, accent and shape, copy ready CSS.
- [Source code](https://github.com/plossy-ui/plossy)
- [npm package](https://www.npmjs.com/package/plossy)
`;
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
