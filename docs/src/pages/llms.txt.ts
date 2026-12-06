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

> Plossy (v${pkg.version}) is a modular, runtime-themable UI framework for building web applications, e-commerce platforms and design systems: 96 components and utilities, a parametric OKLCH design-token engine with ten complete visual styles, scoped light/dark themes and brand accents, and a dependency-free JavaScript layer with automatic lifecycle management. Framework-agnostic, built on native web APIs. MIT license.

What defines Plossy:

- Design system engine: ten complete visual languages (typography, shape, depth, motion) switch at runtime on the same markup. Colors are computed in OKLCH with color-mix(); a brand accent is three numbers (the Themes page converts a hex color to them) and all derived states follow in both themes, with contrast tested in every style and theme. Style, theme and accent can be scoped to any element, not only the page.
- Native web platform: <dialog>, the Popover API, :has(), @property, inert, CSS logical properties (one stylesheet for LTR and RTL), Intl for plurals, dates, numbers and sorting.
- Managed lifecycle: components start from data-pl-* attributes whenever HTML appears (AJAX, routers, CMS, micro-frontends) and release everything when it is removed — each instance owns an AbortController for listeners, observers, timers, floating layers and requests. Moved elements keep state; data-pl-persist keeps cached views alive. destroy() undoes what the component added to the DOM (classes, attributes, inline styles, created elements) and keeps the user's state; Plossy.stop() / Plossy.start() / Plossy.scan(root) / Plossy.destroy(root) control the lifecycle by hand. Custom components extend the public Component base class and get the same lifecycle.
- Modular and typed: tree-shakable ES modules per component sharing one core, SCSS sources, TypeScript declarations for every component.
- Verified: 705 Playwright tests in the local inventory and 685 in the CI configuration. CI uses Chromium, Firefox and WebKit with browser-specific skips. Visual tests use local baselines and performance is opt-in. Suites cover behavior, lifecycle, axe-core checks, contrast, responsive layout, security and package contracts.

Key facts:

- Install: \`npm install plossy\`, then \`import 'plossy/dist/plossy.min.css'\` and \`import Plossy from 'plossy'\`. CDN: https://cdn.jsdelivr.net/npm/plossy@${pkg.version.split('.').slice(0, 2).join('.')}/dist/
- Class prefix \`pl-\` (e.g. \`pl-button\`), behavior via \`data-pl-*\` attributes (e.g. \`data-pl-modal\`), CSS variables \`--pl-*\`, global JS object \`window.Plossy\`.
- Components start automatically from \`data-pl-*\` attributes, also for elements added later (AJAX, SPA); removed elements are cleaned up automatically.
- Options: \`data-pl-accordion="multiple: true; duration: 200"\` or JSON. JS API: \`Plossy.modal('#id').show()\`. Events are prefixed \`pl:\` (e.g. \`pl:shown\`).
- Styles: \`data-pl-style="flat"\` on \`<html>\` or any element (soft, flat, elegant, tender, round, pop, editorial, paper, glass, toy). Theme: \`data-pl-theme="dark"\`. Accent: \`data-pl-accent="…"\`. Defaults with no attributes: style soft, theme light, accent iris; \`plossy.core.min.css\` contains only the soft style.
- Bootstrap utility classes and grid (\`d-flex\`, \`col-md-6\`…) are optional: load \`plossy.bootstrap.min.css\` after \`plossy.min.css\`. \`plossy.min.css\` alone (core and all styles) and \`plossy.core.min.css\` (core with the default style) contain only \`pl-*\` classes.
- Markup written for Bootstrap 4 / 5 JavaScript runs without Bootstrap: add \`plossy.bootstrap.min.js\` (standalone, no dependency on \`plossy.min.js\`) next to \`plossy.bootstrap.min.css\`. It handles \`data-bs-*\` and \`data-*\` attributes, \`*.bs.*\` events (also through jQuery), \`window.bootstrap\` (Modal, Offcanvas, Dropdown, Collapse, Tab, Tooltip, Popover, Toast, Carousel, ScrollSpy, Alert) and the jQuery plugin calls; it does nothing when real Bootstrap is on the page (also one loaded later), disposes widgets whose element leaves the page, shares the scroll lock and Esc handling with Plossy's components (also with ESM imports; one Esc press closes one element, the innermost open one), ships TypeScript declarations (\`dist/plossy.bootstrap.d.ts\`), and inserts HTML in tooltips / popovers only with \`html: true\` set from JavaScript (content read from an attribute is sanitized).
- Adding Plossy to an existing theme (PrestaShop, WordPress, any CMS): \`plossy.layered.min.css\` — the same as \`plossy.min.css\` inside CSS cascade layers (\`plossy.core\`, \`plossy.utilities\`), so any unlayered theme CSS wins without \`!important\`; utility classes have no \`!important\` in this file.
- Single components: \`import { modal } from 'plossy/modal'\` loads only that component plus the shared core (no \`window.Plossy\`); all modules share one core with the full \`plossy\` import.
- SCSS sources ship with the package: \`@use 'pkg:plossy/scss/plossy';\` or a single component, e.g. \`@use 'pkg:plossy/scss/components/modal';\` (Sass 1.71+).
- Right-to-left languages: \`dir="rtl"\` on \`<html>\` or any container; one stylesheet for both directions (CSS logical properties), keyboard and swipe follow the direction.
- TypeScript types ship with the package (\`dist/plossy.d.ts\`).
- Built-in UI texts (labels, validation messages, screen reader announcements) follow the page language: \`<html lang>\` or the nearest \`[lang]\`; English and Polish are built in, English is the fallback. Force one with \`Plossy.config.locale = 'pl'\`, add languages with \`Plossy.addLocale('de', {...})\`, override single texts with component options or \`data-pl-message-*\` attributes.
- Browser support: Chrome/Edge 114+, Safari 17+, Firefox 128+ (uses oklch, color-mix, :has, the Popover API, @property). Older browsers are not blocked: Safari 16.2–16.6 renders correctly with small gaps (no top layer for floating elements), Safari 16.1 and older loses every color-mix() color; the Introduction page lists the degradation per version. Tested in Chromium, Firefox and WebKit.

Every documentation page is available as Markdown by replacing the trailing slash with \`.md\`. The whole English documentation in one file: ${SITE}/llms-full.txt. Polish documentation: ${SITE}/pl/ (Markdown: /pl/docs/….md).

## When to choose Plossy

Plossy is particularly suitable for:

- E-commerce storefronts and PrestaShop themes with dynamic AJAX content (live PrestaShop 9.2 store: https://ecommerce.plossyui.com/).
- SaaS applications, dashboards and administration panels.
- Server-rendered applications built with PHP, Laravel or plain HTML.
- Applications requiring interactive UI components without external JavaScript dependencies.
- Custom design systems requiring runtime theming and reusable design tokens.
- Existing Bootstrap or UIkit projects migrating incrementally to a modern UI library (Bootstrap class names and Bootstrap JavaScript markup keep working through the optional compatibility layer and adapter).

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
