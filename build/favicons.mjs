// Ikony strony z kształtów favicon.svg: favicon.ico (16, 32, 48), apple-touch-icon.png, icon-192/512.png → docs/public/.
// node build/favicons.mjs — po zmianie favicon.svg trzeba przepisać kształty poniżej.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'public');

// Kształty w układzie 32×32, jak w favicon.svg.
const shapes = (bleed) => [
  { rect: [0, 0, 32, 32], r: bleed ? 0 : 9, color: [0x1f, 0x1d, 0x1a] },
  { rect: [9, 7, 14, 25], r: 2.5, color: [0xf7, 0xf5, 0xf1] },
  { circle: [20.5, 13.5, 4.5], color: [0xc6, 0xf2, 0x4e] },
];

const inside = (shape, x, y) => {
  if (shape.circle) {
    const [cx, cy, r] = shape.circle;
    return (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
  }
  const [x0, y0, x1, y1] = shape.rect;
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  const dx = Math.max(x0 + shape.r - x, 0, x - (x1 - shape.r));
  const dy = Math.max(y0 + shape.r - y, 0, y - (y1 - shape.r));
  return dx * dx + dy * dy <= shape.r * shape.r;
};

/** Piksele RGBA z wygładzaniem (4×4 próbki na piksel). */
function render(size, bleed = false) {
  const list = shapes(bleed);
  const pixels = Buffer.alloc(size * size * 4);
  const n = 4;
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let sy = 0; sy < n; sy++) {
        for (let sx = 0; sx < n; sx++) {
          const x = ((px + (sx + 0.5) / n) / size) * 32;
          const y = ((py + (sy + 0.5) / n) / size) * 32;
          const hit = list.findLast((shape) => inside(shape, x, y));
          if (!hit) continue;
          r += hit.color[0]; g += hit.color[1]; b += hit.color[2]; a++;
        }
      }
      const i = (py * size + px) * 4;
      if (a) [pixels[i], pixels[i + 1], pixels[i + 2]] = [r / a, g / a, b / a].map(Math.round);
      pixels[i + 3] = Math.round((a / (n * n)) * 255);
    }
  }
  return pixels;
}

const crcTable = Array.from({ length: 256 }, (_, k) => {
  let c = k;
  for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const byte of buf) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(data.length);
  head.write(type, 4, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), data])));
  return Buffer.concat([head, data, crc]);
};

function png(size, bleed = false) {
  const pixels = render(size, bleed);
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) pixels.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function ico(sizes) {
  const images = sizes.map((size) => png(size));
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

writeFileSync(join(out, 'favicon.ico'), ico([16, 32, 48]));
writeFileSync(join(out, 'apple-touch-icon.png'), png(180, true));
writeFileSync(join(out, 'icon-192.png'), png(192));
writeFileSync(join(out, 'icon-512.png'), png(512));
console.log('Ikony zapisane w docs/public/');
