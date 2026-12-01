// Dokumentacja jako czysty Markdown — dla agentów AI i narzędzi (pliki .md, llms.txt, llms-full.txt).
import pkg from '../../../package.json';
import { getNav, type Page } from '../nav';
import { localize, pathFor, type Lang } from '.';
import { scssNoteMarkdown } from '../scss-map.mjs';

export const SITE = 'https://plossyui.com';
const version = `plossy@${pkg.version.split('.').slice(0, 2).join('.')}`;

/** Adres wersji Markdown strony dokumentacji: /docs/forms/select/ → /docs/forms/select.md */
export const markdownPath = (lang: Lang, id: string) => pathFor(lang, `docs/${id}`).replace(/\/$/, '.md');

/** Treść strony jako samodzielny Markdown: tytuł, opis, treść; odnośniki pełne i w języku strony. */
export function pageMarkdown(page: Page, lang: Lang) {
  const note = scssNoteMarkdown(page.id, lang);
  const body = (page.entry.body ?? '')
    .replace(/^## API[ \t]*$/m, (heading) => (note ? `${heading}\n\n${note}` : heading))
    .replace(/<!-- \/?size(?::[\w-]+)? -->/g, '')
    .replace(/plossy@\d+\.\d+(?:\.\d+)?/g, version)
    .replace(/\]\((\/[^)\s]*)\)/g, (_, href) => `](${SITE}${localize(href, lang)})`)
    .trim();
  const head = [`# ${page.title}`, page.description ? `> ${page.description}` : '', `Source: ${SITE}${page.href}`].filter(Boolean);
  return `${head.join('\n\n')}\n\n${body}\n`;
}

/** Wszystkie strony w kolejności nawigacji. */
export async function orderedPages(lang: Lang) {
  const nav = await getNav(lang);
  return nav.flatMap((group) => group.items.map((page) => ({ group: group.label, page })));
}
