// Wersja Markdown każdej strony dokumentacji (polski): /pl/docs/forms/select.md
import type { APIRoute } from 'astro';
import { getPages, type Page } from '../../../nav';
import { pageMarkdown } from '../../../i18n/markdown';

export async function getStaticPaths() {
  const pages = await getPages('pl');
  return pages.map((page) => ({ params: { slug: page.id }, props: { page } }));
}

export const GET: APIRoute = ({ props }) =>
  new Response(pageMarkdown((props as { page: Page }).page, 'pl'), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
