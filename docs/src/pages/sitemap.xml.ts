// Mapa strony dla wyszukiwarek: dokumentacja we wszystkich językach (bez stron jeszcze nieprzetłumaczonych),
// strona główna, kreator, kontakt i strony przykładowe. Każdy adres z odnośnikami do pozostałych wersji językowych.
import type { APIRoute } from 'astro';
import { getPages } from '../nav';
import { examples } from '../examples';
import { langs, pathFor } from '../i18n';

export const GET: APIRoute = async ({ site }) => {
  const url = (path: string) => new URL(path, site).href;
  const entries: string[] = [];
  // Jeden adres + odnośniki do wersji w językach, w których strona istnieje.
  const add = (key: string, versions: string[]) => {
    const links = versions.map((lang) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${url(pathFor(lang as never, key))}"/>`).join('\n');
    for (const lang of versions) entries.push(`  <url>\n    <loc>${url(pathFor(lang as never, key))}</loc>\n${links}\n  </url>`);
  };

  for (const key of ['', 'kreator', 'kontakt']) add(key, langs);
  const pages = new Map(await Promise.all(langs.map(async (lang) => [lang, await getPages(lang)] as const)));
  for (const page of pages.get(langs[0])!) {
    add(`docs/${page.id}`, langs.filter((lang) => !pages.get(lang)!.find((p) => p.id === page.id)!.fallback));
  }

  entries.push(`  <url><loc>${url('/examples/')}</loc></url>`);
  for (const example of examples) entries.push(`  <url><loc>${url(`/examples/${example.slug}/`)}</loc></url>`);
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
