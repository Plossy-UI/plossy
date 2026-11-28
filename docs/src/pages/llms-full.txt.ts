// llms-full.txt — cała angielska dokumentacja w jednym pliku Markdown (dla agentów AI).
import type { APIRoute } from 'astro';
import { orderedPages, pageMarkdown } from '../i18n/markdown';

export const GET: APIRoute = async () => {
  const pages = await orderedPages('en');
  const text = pages.map(({ page }) => pageMarkdown(page, 'en')).join('\n---\n\n');
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
