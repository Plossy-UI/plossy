// Site icons rendered from docs/public/favicon.svg: favicon.ico (16, 32, 48), apple-touch-icon.png,
// icon-192/512.png, icon-maskable-512.png → docs/public/. Run: node build/favicons.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'public');

const rounded = readFileSync(join(out, 'favicon.svg'), 'utf8');
const bleed = rounded.replace('rx="9"', 'rx="0"');
const maskable = bleed.replace('<g ', '<g transform="translate(16 16) scale(0.72) translate(-16 -16)"><g ').replace('</g>', '</g></g>');

const png = (svg, size) => sharp(Buffer.from(svg), { density: (72 * size) / 32 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

async function ico(sizes) {
  const images = await Promise.all(sizes.map((size) => png(rounded, size)));
  const header = Buffer.alloc(6 + 16 * sizes.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(sizes.length, 4);
  let offset = header.length;
  sizes.forEach((size, i) => {
    const entry = 6 + 16 * i;
    header[entry] = size;
    header[entry + 1] = size;
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(images[i].length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += images[i].length;
  });
  return Buffer.concat([header, ...images]);
}

writeFileSync(join(out, 'favicon.ico'), await ico([16, 32, 48]));
writeFileSync(join(out, 'apple-touch-icon.png'), await png(bleed, 180));
writeFileSync(join(out, 'icon-192.png'), await png(rounded, 192));
writeFileSync(join(out, 'icon-512.png'), await png(rounded, 512));
writeFileSync(join(out, 'icon-maskable-512.png'), await png(maskable, 512));
console.log('Ikony zapisane w docs/public/');
