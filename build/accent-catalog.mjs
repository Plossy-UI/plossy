import { fileURLToPath } from 'node:url';
import { compileString, SassNumber, sassNull } from 'sass';

const scss = fileURLToPath(new URL('../src/scss/', import.meta.url));
let catalog;

export function accentCatalog() {
  if (catalog) return catalog;
  const channels = (value) => value.asList.toArray().map((channel) =>
    channel instanceof SassNumber && !channel.hasUnits ? channel.value : channel.toString()
  );
  compileString(`
    @use 'accents';
    $metadata: plossy-accent-metadata(accents.$accents, accents.$base-accent);
  `, {
    loadPaths: [scss],
    functions: {
      'plossy-accent-metadata($accents, $base)': ([accents, base]) => {
        catalog = {
          baseAccent: channels(base),
          accents: accents.assertMap().contents.entrySeq().map(([name, value]) => {
            const id = name.assertString().text;
            return { id, label: id.replace(/(^|-)([a-z])/g, (_, prefix, letter) =>
              (prefix ? ' ' : '') + letter.toUpperCase()), channels: channels(value) };
          }).toArray(),
        };
        return sassNull;
      },
    },
  });
  return catalog;
}
