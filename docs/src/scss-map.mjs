// Mapa „strona komponentu → plik SCSS" (np. forms/switch → components/form).
// Liczona przy budowaniu: każdy plik z src/scss/components i src/scss/utilities jest kompilowany osobno,
// a strona dostaje ten plik, który definiuje najwięcej klas z jej tabeli API „Classes".
// Dzięki temu mapa nie rozjedzie się ze źródłami, gdy pliki SCSS zmienią nazwy lub zawartość.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import * as sass from 'sass';

// Katalog repozytorium szukany od bieżącego folderu w górę — nie z import.meta.url,
// bo przy budowaniu Vite przenosi ten moduł do docs/dist/ i ścieżki względne by się rozjechały.
function repoRoot() {
  for (let dir = process.cwd(); ; dir = dirname(dir)) {
    if (existsSync(join(dir, 'src/scss/plossy.scss'))) return dir;
    if (dirname(dir) === dir) throw new Error('scss-map: nie znaleziono src/scss/plossy.scss');
  }
}
const ROOT = repoRoot();
const SCSS = join(ROOT, 'src/scss/');
const DOCS_EN = join(ROOT, 'docs/src/content/docs-en/');

let partials = null;

/** Plik SCSS → zbiór klas pl-*, które definiuje (skompilowany samodzielnie). */
function loadPartials() {
  if (partials) return partials;
  partials = new Map();
  for (const dir of ['components', 'utilities']) {
    for (const file of readdirSync(SCSS + dir)) {
      if (!file.endsWith('.scss')) continue;
      const name = `${dir}/${file.replace(/^_|\.scss$/g, '')}`;
      const { css } = sass.compileString(`@use '${name}';`, { loadPaths: [SCSS] });
      partials.set(name, new Set(css.match(/\.pl-[\w-]+/g)?.map((c) => c.slice(1))));
    }
  }
  return partials;
}

/** Klasy z tabeli „### Classes" angielskiej strony komponentu. */
function apiClasses(body) {
  const section = body.split(/^### Classes\s*$/m)[1]?.split(/^#{2,3} /m)[0] ?? '';
  const firstCells = [...section.matchAll(/^\|\s*(.*?)\s*\|/gm)].map((m) => m[1]);
  return [...new Set(firstCells.flatMap((cell) => [...cell.matchAll(/`\.(pl-[\w-]+)/g)].map((m) => m[1])))];
}

const cache = new Map();

/**
 * Plik SCSS dla strony dokumentacji, np. 'forms/switch' → 'components/form'.
 * null, gdy strona nie ma własnego pliku (komponenty tylko z JS) albo wynik nie jest jednoznaczny.
 */
export function scssPartialFor(id) {
  if (cache.has(id)) return cache.get(id);
  let result = null;
  const source = `${DOCS_EN}${id}.md`;
  if (!id.startsWith('start/') && !id.startsWith('guides/') && existsSync(source)) {
    const classes = apiClasses(readFileSync(source, 'utf8'));
    const scores = [...loadPartials()]
      .map(([name, defined]) => [name, classes.filter((c) => defined.has(c)).length])
      .filter(([, n]) => n > 0)
      .sort((a, b) => b[1] - a[1]);
    const [best, second] = scores;
    // Jednoznaczny zwycięzca, który pokrywa co najmniej połowę klas strony.
    if (best && (!second || best[1] > second[1]) && best[1] * 2 >= classes.length) result = best[0];
    // Strona bez tabeli klas, ale z plikiem o tej samej nazwie (np. interactive/switcher).
    if (!result && !classes.length) {
      const own = `components/${id.split('/')[1]}`;
      if (loadPartials().has(own)) result = own;
    }
  }
  cache.set(id, result);
  return result;
}

const TEXT = {
  en: { before: ' — together with ', and: ' and ', after: '; see ', link: 'SCSS sources', href: '/docs/start/wprowadzenie/#scss-sources' },
  pl: { before: ' — razem z ', and: ' i ', after: '; zob. ', link: 'Źródła SCSS', href: '/docs/start/wprowadzenie/#źródła-scss' },
};

/** Linijka „SCSS: …" jako Markdown (dla wersji .md i llms-full.txt). */
export function scssNoteMarkdown(id, lang) {
  const partial = scssPartialFor(id);
  if (!partial) return '';
  const t = TEXT[lang] ?? TEXT.en;
  return `**SCSS:** \`@use 'pkg:plossy/scss/${partial}';\`${t.before}\`tokens\`${t.and}\`base\`${t.after}[${t.link}](${t.href}).`;
}

/** Ta sama linijka jako węzeł mdast (dla wtyczki remark). */
export function scssNoteNode(id, lang) {
  const partial = scssPartialFor(id);
  if (!partial) return null;
  const t = TEXT[lang] ?? TEXT.en;
  const text = (value) => ({ type: 'text', value });
  const code = (value) => ({ type: 'inlineCode', value });
  return {
    type: 'paragraph',
    children: [
      { type: 'strong', children: [text('SCSS:')] },
      text(' '),
      code(`@use 'pkg:plossy/scss/${partial}';`),
      text(t.before),
      code('tokens'),
      text(t.and),
      code('base'),
      text(t.after),
      { type: 'link', url: t.href, children: [text(t.link)] },
      text('.'),
    ],
  };
}
