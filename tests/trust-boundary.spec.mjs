import { expect, test } from '@playwright/test';
import { bare, fullEsmScript, fullMinEsmScript } from './helpers.mjs';

const profiles = {
  'Full readable ESM': fullEsmScript,
  'Full minified ESM': fullMinEsmScript,
  full: '<script src="/dist/plossy.min.js"></script>',
  ESM: `<script type="module">
    import { api, start } from '/dist/esm/core.js';
    import '/dist/esm/tooltip.js';
    import '/dist/esm/popover.js';
    import '/dist/esm/notification.js';
    import '/dist/esm/lightbox.js';
    window.Plossy = api;
    start();
  </script>`,
};

for (const [profile, script] of Object.entries(profiles)) {
  test(`Trust Boundary Integrity holds through mount, configure and remount in ${profile}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const text = '<em>Release notes</em>; delay: 0; target: #details';
    const errors = await bare(page, `
      <button id="tip" data-pl-tooltip="&lt;em&gt;Release notes&lt;/em&gt;; delay: 0; target: #details"
        data-pl-tooltip-options="delay: 100">Hint</button>
      <button id="pop" data-pl-popover="&lt;em&gt;Release notes&lt;/em&gt;; delay: 0; target: #details"
        data-pl-popover-options="target: #details; focus: false">Details</button>
      <button id="notice" data-pl-notification="&lt;em&gt;Release notes&lt;/em&gt;; delay: 0; target: #details"
        data-pl-notification-options="timeout: 0">Notify</button>
      <section id="home"><div id="details" hidden>Unmarked details</div></section>
    `, { script });

    const showTooltip = (phase) => page.evaluate((phase) => {
      const element = document.getElementById('tip');
      let instance = Plossy.getInstance(element, 'tooltip');
      if (phase === 'configure') instance.configure({ html: true });
      if (phase === 'remount') {
        instance.destroy();
        instance = Plossy.tooltip(element, { html: true });
      }
      instance.show();
      return instance.options.delay;
    }, phase);

    for (const phase of ['mount', 'configure', 'remount']) {
      expect(await showTooltip(phase)).toBe(100);
      const tooltip = page.locator('.pl-tooltip.pl-open');
      await expect(tooltip).toHaveText(text);
      await expect(tooltip.locator('em')).toHaveCount(0);
    }
    await page.evaluate(() => {
      Plossy.getInstance(document.getElementById('tip'), 'tooltip').destroy();
      const popover = Plossy.getInstance(document.getElementById('pop'), 'popover');
      popover.configure({ html: true });
      popover.show();
    });
    const popover = page.locator('.pl-popover-body');
    await expect(popover).toHaveText(text);
    await expect(popover.locator('em')).toHaveCount(0);
    await expect(page.locator('#home > #details')).toBeHidden();

    await page.evaluate(() => {
      Plossy.getInstance(document.getElementById('pop'), 'popover').destroy();
      Plossy.notification.defaults.html = true;
      const toast = Plossy.getInstance(document.getElementById('notice'), 'notification').show();
      window.updateNotice = () => toast.update('<em>Updated</em>');
    });
    const notice = page.locator('.pl-notification-text');
    await expect(notice).toHaveText(text);
    await page.evaluate(() => window.updateNotice());
    await expect(notice).toHaveText('<em>Updated</em>');
    await expect(notice.locator('em')).toHaveCount(0);
    await page.evaluate(() => Plossy.notification({ message: '<strong>Trusted</strong>', timeout: 0 }));
    await expect(page.locator('.pl-notification-text strong')).toHaveText('Trusted');
    expect(errors).toEqual([]);
  });

  test(`Trust Boundary Integrity keeps Lightbox isolated without optional presentation support in ${profile}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(() => {
      const supports = DOMTokenList.prototype.supports;
      DOMTokenList.prototype.supports = function (token) {
        return token === 'allow-presentation' ? false : supports.call(this, token);
      };
    });
    const errors = await bare(page, '<a id="open" data-pl-lightbox href="/isolation-check" data-type="iframe">Preview</a>', { script });
    const address = new URL('/isolation-check', page.url()).href;
    await page.route(address, (route) => route.fulfill({ contentType: 'text/html', body: '<p>Isolated preview</p>' }));
    await page.locator('#open').click();

    const iframe = page.locator('iframe.pl-lightbox-media');
    await expect(iframe).toHaveAttribute('sandbox', 'allow-scripts');
    await expect(iframe.contentFrame().getByText('Isolated preview')).toBeVisible();
    const frame = page.frames().find((candidate) => candidate.url() === address);
    expect(await frame.evaluate(() => {
      try {
        return { origin: window.origin, canReadParent: Boolean(window.parent.document) };
      } catch (error) {
        return { origin: window.origin, canReadParent: false, error: error.name };
      }
    })).toEqual({ origin: 'null', canReadParent: false, error: 'SecurityError' });
    expect(errors).toEqual([]);
  });
}
