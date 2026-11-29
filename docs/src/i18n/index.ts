// Języki dokumentacji.
//
// Nowy język:
//   1. dopisz go do `languages` poniżej,
//   2. dodaj słownik `i18n/{kod}.ts` (te same klucze co `pl.ts`) i podłącz go w `dictionaries`,
//   3. strony dokumentacji tłumacz w `content/docs-{kod}/` — te same ścieżki plików co w `content/docs/`
//      (oraz dodaj kolekcję w `content.config.ts`). Strona bez tłumaczenia pokazuje tekst polski z informacją.
//   4. jeśli adres strony ma być w tym języku inny, dopisz go w `slugs`.
import pl from './pl';
import en from './en';

export const languages = {
  en: { label: 'English', switchTo: 'English version' },
  pl: { label: 'Polski', switchTo: 'Wersja polska' },
} as const;

export type Lang = keyof typeof languages;
export type Key = keyof typeof pl;

/** Język pod głównym adresem (bez przedrostka). Pozostałe mają przedrostek `/{kod}/`. */
export const defaultLang: Lang = 'en';
/** Język, w którym napisano oryginał dokumentacji (pliki `content/docs/`). */
export const sourceLang: Lang = 'pl';

const dictionaries: Record<Lang, Record<Key, string>> = { pl, en };

export const langs = Object.keys(languages) as Lang[];

/** Funkcja tłumacząca: t('nav.docs'), t('home.count', { count: 12 }). Brak klucza → wersja polska. */
export function useT(lang: Lang) {
  return (key: Key, vars: Record<string, string | number> = {}) => {
    const text = dictionaries[lang][key] ?? dictionaries[sourceLang][key] ?? key;
    return text.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? String(vars[name]) : match));
  };
}

/** Wybrane klucze jako obiekt — do przekazania skryptom w przeglądarce. */
export function pick(lang: Lang, prefix: string) {
  const t = dictionaries[lang];
  return Object.fromEntries(
    (Object.keys(dictionaries[sourceLang]) as Key[])
      .filter((key) => key.startsWith(prefix))
      .map((key) => [key.slice(prefix.length), t[key] ?? dictionaries[sourceLang][key]]),
  );
}

// ── Adresy ──────────────────────────────────────────────────────────────────
// Klucz strony to jej ścieżka w wersji polskiej, bez ukośników na brzegach (tak jak nazwy plików):
// '' (strona główna), 'kreator', 'docs/start/wprowadzenie', 'docs/forms/select'…

/** Strony, których adres różni się między językami. Brak wpisu = adres taki sam jak klucz. */
export const slugs: Record<string, Partial<Record<Lang, string>>> = {
  'docs/start/wprowadzenie': { en: 'docs/start/introduction' },
  'docs/start/instalacja-krok-po-kroku': { en: 'docs/start/install-step-by-step' },
  'docs/start/motywy': { en: 'docs/start/theming' },
  'docs/start/jezyki': { en: 'docs/start/localization' },
  kreator: { en: 'builder' },
  kontakt: { en: 'contact' },
  'examples/sklep': { en: 'examples/shop' },
  'examples/kategoria': { en: 'examples/category' },
  'examples/produkt': { en: 'examples/product' },
  'examples/koszyk': { en: 'examples/cart' },
  'examples/kontakt': { en: 'examples/contact' },
  'examples/wpis': { en: 'examples/post' },
  'examples/blad-404': { en: 'examples/not-found' },
  'examples/logowanie': { en: 'examples/login' },
  'examples/karty': { en: 'examples/cards' },
  'examples/slidery': { en: 'examples/sliders' },
};

const prefixed = langs.filter((lang) => lang !== defaultLang);

/** Język strony na podstawie adresu. */
export function langFromPath(pathname: string): Lang {
  const first = pathname.split('/')[1] as Lang;
  return prefixed.includes(first) ? first : defaultLang;
}

function stripLang(pathname: string) {
  const lang = langFromPath(pathname);
  return lang === defaultLang ? pathname : pathname.slice(lang.length + 1) || '/';
}

/** Czy adres prowadzi do strony dokumentacji, która istnieje w każdym języku (a nie np. do przykładu czy pliku). */
export function isPage(pathname: string) {
  const path = stripLang(pathname);
  if (path === '/') return true;
  if (!path.endsWith('/')) return false;
  const key = path.slice(1, -1);
  return key.startsWith('docs/') || key === 'examples' || key.startsWith('examples/') || toKeyMap.has(key);
}

const toKeyMap = new Map<string, string>();
for (const [key, names] of Object.entries(slugs)) {
  toKeyMap.set(key, key);
  for (const name of Object.values(names)) toKeyMap.set(name!, key);
}

/** Klucz strony z adresu w dowolnym języku: '/pl/kreator/' i '/builder/' → 'kreator'. */
export function toKey(pathname: string) {
  const key = stripLang(pathname).replace(/^\/|\/$/g, '');
  return toKeyMap.get(key) ?? key;
}

/** Adres strony w danym języku: pathFor('pl', 'kreator') → '/pl/kreator/'. */
export function pathFor(lang: Lang, key: string) {
  const slug = slugs[key]?.[lang] ?? key;
  const prefix = lang === defaultLang ? '' : `/${lang}`;
  return `${prefix}/${slug ? `${slug}/` : ''}`;
}

/** Przenosi odnośnik do wersji językowej: localize('/docs/start/motywy/#opcje', 'en') → '/docs/start/theming/#opcje'. */
export function localize(href: string, lang: Lang) {
  const match = href.match(/^([^?#]*)(.*)$/)!;
  const [, path, rest] = match;
  if (!path.startsWith('/') || !isPage(path)) return href;
  return pathFor(lang, toKey(path)) + rest;
}
