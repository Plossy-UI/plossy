// Wersja Markdown każdej strony dokumentacji (angielski): /docs/forms/select.md
import type { APIRoute } from 'astro';
import { getPages, type Page } from '../../nav';
import { defaultLang, slugs } from '../../i18n';
import { pageMarkdown } from '../../i18n/markdown';

export async function getStaticPaths() {
  const pages = await getPages(defaultLang);
  return pages.map((page) => ({
    params: { slug: (slugs[`docs/${page.id}`]?.[defaultLang] ?? `docs/${page.id}`).slice('docs/'.length) },
    props: { page },
  }));
}

export const GET: APIRoute = ({ props }) =>
  new Response(pageMarkdown((props as { page: Page }).page, defaultLang), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
