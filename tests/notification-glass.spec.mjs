import { expect, test } from '@playwright/test';
import { bare, THEMES } from './helpers.mjs';

const GLASS_FILTER = 'blur(22px) saturate(1.9)';
const BACKDROP = `
  <style>
    .detailed-background {
      position: fixed;
      inset: 0;
      background:
        repeating-linear-gradient(90deg, transparent 0 3px, #798ba7 3px 6px),
        repeating-linear-gradient(0deg, #25354f 0 13px, #f8d8a8 13px 15px, #d6e5ff 15px 28px);
    }
  </style>
  <div class="detailed-background" aria-hidden="true"></div>
`;

test.use({ viewport: { width: 560, height: 360 }, deviceScaleFactor: 1 });

async function comparePixels(page, background, screenshot, points) {
  const png = (buffer) => 'data:image/png;base64,' + buffer.toString('base64');
  return page.evaluate(async ({ images, points }) => {
    const samples = await Promise.all(images.map(async (src) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      context.drawImage(img, 0, 0);
      return points.map(([x, y]) => [...context.getImageData(x, y, 1, 1).data]);
    }));
    return samples[0].map((pixel, index) => pixel.every((channel, i) => channel === samples[1][index][i]));
  }, { images: [png(background), png(screenshot)], points });
}

for (const theme of THEMES) {
  test(`Glass notification rounds the blur and keeps the gap sharp — ${theme}`, async ({ page }, testInfo) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await bare(page, BACKDROP);
    await page.evaluate((theme) => {
      document.documentElement.dataset.plStyle = 'glass';
      document.documentElement.dataset.plTheme = theme;
    }, theme);
    const background = await page.screenshot();
    const notify = (options) => page.evaluate((options) => { window.Plossy.notification({ timeout: 0, ...options }); }, options);
    const stack = page.locator('.pl-notification');
    const messages = stack.locator('.pl-notification-message');
    await notify({ title: 'Changes saved', message: 'Your preferences are up to date.', status: 'success' });
    await expect(messages).toHaveCount(1);
    await page.screenshot({ path: testInfo.outputPath('single.png') });

    // Sample blur independently of the translucent drop shadow.
    const noShadow = await page.addStyleTag({ content: '.pl-notification-message { box-shadow: none; }' });
    await expect(messages.first()).toHaveCSS('box-shadow', 'none');
    const single = await messages.first().boundingBox();
    const corner = (box) => [Math.floor(box.x + 2), Math.floor(box.y + 2)];
    const center = (box) => Math.floor(box.x + box.width / 2);
    expect.soft(await comparePixels(page, background, await page.screenshot(), [
      corner(single), [center(single), Math.floor(single.y + 8)],
    ])).toEqual([true, false]);

    await noShadow.evaluate((element) => { element.disabled = true; });
    await notify({ title: 'Update available', message: 'The new settings are ready to review.', status: 'primary' });
    await notify({ message: 'Solid variant stays opaque.', status: 'danger', cls: 'pl-notification-solid' });
    await expect(messages).toHaveCount(3);
    await page.screenshot({ path: testInfo.outputPath('stacked.png') });

    const glass = messages.nth(1);
    expect.soft(await stack.evaluate((node) => getComputedStyle(node).backdropFilter)).toBe('none');
    expect.soft(await glass.evaluate((node) => {
      const css = getComputedStyle(node);
      const border = document.createElement('i');
      node.append(border);
      border.style.color = 'var(--pl-glass-edge)';
      const edge = getComputedStyle(border).color;
      border.remove();
      return [css.backdropFilter, css.backgroundImage.startsWith('linear-gradient('), css.borderTopColor === edge, css.borderTopLeftRadius, css.boxShadow !== 'none'];
    })).toEqual([GLASS_FILTER, true, true, '18px', true]);
    expect.soft(await messages.first().evaluate((node) => {
      const css = getComputedStyle(node);
      const tone = document.createElement('i');
      tone.style.color = 'var(--pl-tone)';
      node.append(tone);
      const solidFill = css.backgroundColor === getComputedStyle(tone).color;
      tone.remove();
      return [css.backdropFilter, css.backgroundImage, css.borderTopColor, solidFill];
    })).toEqual(['none', 'none', 'rgba(0, 0, 0, 0)', true]);

    await noShadow.evaluate((element) => { element.disabled = false; });
    for (const message of await messages.all()) {
      await expect(message).toHaveCSS('box-shadow', 'none');
    }
    const middle = await glass.boundingBox();
    const bottom = await messages.last().boundingBox();
    const gap = Math.floor((middle.y + middle.height + bottom.y) / 2);
    expect.soft(await comparePixels(page, background, await page.screenshot(), [
      corner(middle), corner(bottom), [center(middle), gap], [center(middle), Math.floor(middle.y + 8)],
    ])).toEqual([true, true, true, false]);
  });

  test(`Glass notification follows the modal style and keeps close and swipe animations — ${theme}`, async ({ page }, testInfo) => {
    await bare(page, `
      <dialog id="dialog" class="pl-modal-dialog" data-pl-style="glass">
        <button type="button" autofocus>Inside modal</button>
      </dialog>
    `);
    const entering = await page.evaluate((theme) => {
      document.documentElement.dataset.plStyle = 'flat';
      document.documentElement.dataset.plTheme = theme;
      document.getElementById('dialog').showModal();
      window.note = window.Plossy.notification({ message: 'Swipe me', pos: 'top-left', timeout: 0 });
      return getComputedStyle(window.note.el).animationName;
    }, theme);
    expect(entering).toContain('pl-notification-in');
    const stack = page.locator('#dialog > .pl-notification');
    const message = stack.locator('.pl-notification-message');
    await expect(message).not.toHaveClass(/pl-enter/);
    await expect(message).toHaveCSS('backdrop-filter', GLASS_FILTER);
    await page.screenshot({ path: testInfo.outputPath('modal-glass.png') });
    const box = await message.boundingBox();
    const x = box.x + 55;
    const y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 95, y, { steps: 4 });
    await expect(message).toHaveClass(/pl-dragging/);
    await page.mouse.up();
    await expect(message).toHaveCount(0);

    await page.evaluate(() => {
      document.documentElement.dataset.plStyle = 'glass';
      document.getElementById('dialog').dataset.plStyle = 'flat';
      window.note = window.Plossy.notification({ message: 'Close me', pos: 'top-left', timeout: 0 });
    });
    await expect(message).toHaveCSS('backdrop-filter', 'none');
    await expect(message).toHaveCSS('background-image', 'none');
    const closing = await page.evaluate(() => {
      window.closed = window.note.close();
      return getComputedStyle(window.note.el).animationName;
    });
    expect(closing).toContain('pl-notification-out');
    await page.evaluate(() => window.closed);
    await expect(stack).toHaveCount(0);
    await expect(page.getByRole('dialog')).toBeVisible();
  });
}
