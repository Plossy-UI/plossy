import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Strony dokumentacji po polsku (oryginał). Ścieżka pliku = klucz strony.
const docs = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/docs' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    order: z.number().optional(),
    // Znaczek w nawigacji i nagłówku: „JS" dla komponentów ze skryptem, „Nowy" itp.
    badge: z.string().optional(),
  }),
});

// Tłumaczenia: te same ścieżki plików co w `content/docs/`. Kolejność i znaczek są brane z oryginału.
const translation = (lang: string) =>
  defineCollection({
    loader: glob({ pattern: '**/*.md', base: `./src/content/docs-${lang}` }),
    schema: z.object({
      title: z.string(),
      description: z.string().optional(),
    }),
  });

export const collections = { docs, 'docs-en': translation('en') };
