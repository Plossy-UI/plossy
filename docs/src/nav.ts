import { getCollection, type CollectionEntry } from 'astro:content';
import { useT, pathFor, sourceLang, type Lang } from './i18n';

export const groups = ['start', 'guides', 'layout', 'elements', 'navigation', 'forms', 'overlays', 'interactive', 'utilities'] as const;

/** Strona dokumentacji w danym języku. Bez tłumaczenia: treść polska i `fallback: true`. */
export interface Page {
  id: string;
  href: string;
  title: string;
  description?: string;
  badge?: string;
  order: number;
  entry: CollectionEntry<'docs'> | CollectionEntry<'docs-en'>;
  fallback: boolean;
}

export interface NavGroup {
  id: string;
  label: string;
  items: Page[];
}

export async function getPages(lang: Lang): Promise<Page[]> {
  const t = useT(lang);
  const source = await getCollection('docs');
  const translated = lang === sourceLang ? [] : await getCollection(`docs-${lang}` as 'docs-en');
  const byId = new Map(translated.map((entry) => [entry.id, entry]));
  return source.map((original) => {
    const entry = byId.get(original.id) ?? original;
    const badge = original.data.badge;
    return {
      id: original.id,
      href: pathFor(lang, `docs/${original.id}`),
      title: entry.data.title,
      description: entry.data.description,
      badge: badge && badge !== 'JS' ? t(`badge.${badge}` as 'badge.Nowy') : badge,
      order: original.data.order ?? 100,
      entry,
      fallback: entry === original && lang !== sourceLang,
    };
  });
}

export async function getNav(lang: Lang): Promise<NavGroup[]> {
  const t = useT(lang);
  const pages = await getPages(lang);
  return groups
    .map((id) => ({
      id,
      label: t(`group.${id}`),
      items: pages
        .filter((page) => page.id.split('/')[0] === id)
        .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, lang)),
    }))
    .filter((group) => group.items.length);
}
