import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

const { js } = JSON.parse(readFileSync(new URL('../dist/manifest.json', import.meta.url)));
const graph = new Set();
function visit(path) {
  if (graph.has(path)) return;
  graph.add(path);
  js.files[path].imports.forEach(visit);
}
visit(js.entries.upload.path);

const cases = [
  ['image', 'photo.png', 'image/png'],
  ['film', 'clip.mp4', 'video/mp4'],
  ['music', 'sound.mp3', 'audio/mpeg'],
  ['package', 'archive.ZIP', 'application/zip'],
  ['code', 'app.js', 'text/javascript'],
  ['table', 'sales.csv', 'text/csv'],
  ['file-text', 'document.pdf', 'application/pdf'],
  ['file', 'other.bin', 'application/octet-stream'],
  ['x', 'remove.txt', 'text/plain'],
  ['circle-alert', 'rejected.txt', 'text/plain'],
];

for (const [name, filename, type] of cases) {
  test(`Upload icon ${name} matches IIFE with only the Upload entry`, async ({ page, context }) => {
    const read = async (target, esm) => {
      const scripts = [];
      target.on('request', request => {
        if (request.resourceType() === 'script') scripts.push(new URL(request.url()).pathname.slice(1));
      });
      const script = `<script type="module">
        import { upload } from '/dist/esm/upload.js';
        window.Plossy = { upload };
      </script>`;
      const errors = await bare(target, `
        <div class="pl-upload" id="zone"><input type="file"></div>
        <span data-pl-icon="cloud-upload">Fallback</span>
      `, esm ? { script } : {});
      const result = await target.evaluate(async ({ name, filename, type }) => {
        const error = name === 'circle-alert';
        const api = Plossy.upload('#zone', { thumbnails: false, accept: error ? '.pdf' : '' });
        api.add([new File(['test'], filename, { type })]);
        const selector = error ? '.pl-upload-error' : name === 'x' ? '.pl-upload-remove' : '.pl-upload-thumb';
        const svg = document.querySelector(selector + ' svg');
        await Promise.all(document.getAnimations().filter(a => a.effect.getTiming().iterations !== Infinity)
          .map(a => a.finished));
        const { width, height } = svg.getBoundingClientRect();
        const box = svg.getBBox();
        return {
          files: api.files.map(file => file.name), svg: svg.outerHTML, width, height,
          drawn: box.width > 0 && box.height > 0,
          visible: svg.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }),
          authorIcon: !!document.querySelector('[data-pl-icon] svg'),
        };
      }, { name, filename, type });
      expect(errors).toEqual([]);
      return { result, scripts: scripts.sort() };
    };
    const full = await read(page, false);
    const standalone = await read(await context.newPage(), true);
    await test.info().attach('icons', { body: JSON.stringify({ full, standalone }), contentType: 'application/json' });
    expect(full.scripts).toEqual(['dist/plossy.min.js']);
    expect(standalone.scripts).toEqual([...graph].sort());
    const body = await page.evaluate(name => {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.innerHTML = Plossy.icons.get(name);
      return svg.innerHTML;
    }, name);
    expect(body).not.toBe('');
    expect(full.result.svg).toContain(body);
    expect(full.result).toMatchObject({
      drawn: true, visible: true, authorIcon: true, files: name === 'circle-alert' ? [] : [filename],
    });
    expect(full.result.width).toBeGreaterThan(0);
    expect(full.result.height).toBeGreaterThan(0);
    expect(standalone.result).toEqual({ ...full.result, authorIcon: false });
  });
}
