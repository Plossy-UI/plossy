// Wstawia pod nagłówkiem „## API" strony komponentu linijkę z jej plikiem SCSS,
// np. „SCSS: @use 'pkg:plossy/scss/components/form';". Mapa: src/scss-map.mjs.
import { scssNoteNode } from '../scss-map.mjs';

const PAGE = /\/content\/(docs|docs-en)\/([^/]+\/[^/]+)\.md$/;

export default function remarkScss() {
  return (tree, file) => {
    const match = (file.path ?? file.history?.[0] ?? '').replace(/\\/g, '/').match(PAGE);
    if (!match) return;
    const [, dir, id] = match;
    const index = tree.children.findIndex(
      (node) => node.type === 'heading' && node.depth === 2 && node.children?.[0]?.value?.trim() === 'API',
    );
    if (index === -1) return;
    const note = scssNoteNode(id, dir === 'docs-en' ? 'en' : 'pl');
    if (note) tree.children.splice(index + 1, 0, note);
  };
}
