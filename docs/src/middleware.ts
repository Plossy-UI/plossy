// Odnośniki w treści dokumentacji (pliki Markdown) są pisane zwykłymi adresami, np. /docs/start/motywy/.
// Tu, przy budowaniu każdej strony, przenosimy je do języka tej strony: na stronie polskiej → /pl/docs/start/motywy/,
// na angielskiej → /docs/start/theming/. Pomijamy pliki i odnośniki z hreflang (przełącznik języka).
import { defineMiddleware } from 'astro:middleware';
import { langFromPath, localize } from './i18n';

export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();
  const path = context.url.pathname;
  if (!response.headers.get('content-type')?.includes('text/html')) return response;
  const lang = langFromPath(path);
  const html = (await response.text())
    .replace(/<a\b[^>]*>/g, (tag) =>
      /\shreflang=/.test(tag) ? tag : tag.replace(/(\shref=")(\/[^"]*)"/, (_, start, href) => `${start}${localize(href, lang)}"`),
    )
    .replace(/<form\b[^>]*>/g, (tag) => tag.replace(/(\saction=")(\/[^"]*)"/, (_, start, href) => `${start}${localize(href, lang)}"`));
  return new Response(html, { status: response.status, statusText: response.statusText, headers: response.headers });
});
