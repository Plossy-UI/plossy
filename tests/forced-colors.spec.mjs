import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

for (const colorScheme of ['light', 'dark']) {
  test(`forced colors: dotnav and default slideshow markers paint both states (${colorScheme})`, async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Compare rendered pixels with the Chromium forced-colors palette');
    await page.emulateMedia({ forcedColors: 'active', colorScheme, reducedMotion: 'reduce' });
    const dots = (cls) => `<ul class="${cls}"><li class="pl-active"><button>One</button></li><li><button>Two</button></li></ul>`;
    await bare(page, `
      <div id="canvas" style="background:Canvas;width:300px">
        <div id="palette" style="forced-color-adjust:none;display:flex">
          <span style="background:Canvas;width:8px;height:8px"></span>
          <span style="background:ButtonText;width:8px;height:8px"></span>
          <span style="background:Highlight;width:8px;height:8px"></span>
        </div>
        ${dots('pl-dotnav')}
        ${dots('pl-dotnav pl-dotnav-vertical')}
        <div class="pl-slideshow" data-pl-slideshow>
          <ul class="pl-slideshow-items"><li>Slide one</li><li>Slide two</li></ul>
          <ul class="pl-slideshow-nav"></ul>
        </div>
      </div>`);
    const slideshow = page.locator('.pl-slideshow');
    await expect(slideshow.locator('.pl-slideshow-nav > li')).toHaveCount(2);
    await expect(slideshow.locator('.pl-slideshow-items > li').first()).toHaveClass(/pl-active/);

    const pixelSamples = async (selector, vertical) => {
      const blocks = await page.locator(selector).evaluate((nav) => {
        const sample = (node) => {
          const { x, y, width, height } = node.getBoundingClientRect();
          return { x: x + width / 2, y: y + height / 2, width, height };
        };
        return {
          controls: [...nav.querySelectorAll('li > *')].map(sample),
          palette: [...document.querySelectorAll('#palette > span')].map(sample),
        };
      });
      for (const { width, height } of blocks.controls) {
        expect(width).toBeGreaterThanOrEqual(24);
        expect(height).toBeGreaterThanOrEqual(24);
      }
      const screenshot = await page.screenshot({ scale: 'css' });
      const { actual, palette } = await page.evaluate(async ({ blocks, vertical, png }) => {
        const image = new Image();
        image.src = `data:image/png;base64,${png}`;
        await image.decode();
        const canvas = new OffscreenCanvas(image.width, image.height);
        const context = canvas.getContext('2d');
        context.drawImage(image, 0, 0);
        const pixel = (x, y) => [...context.getImageData(Math.floor(x), Math.floor(y), 1, 1).data];
        return {
          actual: blocks.controls.map(({ x, y }) => [pixel(x, y), pixel(x + (vertical ? 0 : 7), y + (vertical ? 7 : 0))]),
          palette: blocks.palette.map(({ x, y }) => pixel(x, y)),
        };
      }, { blocks, vertical, png: screenshot.toString('base64') });
      return { actual, palette };
    };

    for (const [selector, vertical] of [['.pl-dotnav:not(.pl-dotnav-vertical)', false], ['.pl-dotnav-vertical', true], ['.pl-slideshow-nav', false]]) {
      const { actual, palette: [background, inactive, active] } = await pixelSamples(selector, vertical);
      expect(active).not.toEqual(background);
      expect(inactive).not.toEqual(background);
      expect(actual).toEqual([[active, active], [inactive, background]]);
    }

    await slideshow.locator('.pl-slideshow-nav > li > *').last().click();
    await expect(slideshow.locator('.pl-slideshow-items > li').last()).toHaveClass(/pl-active/);
    await page.mouse.move(0, 0);
    const { actual, palette: [background, inactive, active] } = await pixelSamples('.pl-slideshow-nav', false);
    expect(actual).toEqual([[inactive, background], [active, active]]);
  });
}
