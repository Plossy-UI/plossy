// Component behaviour: keyboard, focus, events, animations and elements added after load.
import { expect, test } from '@playwright/test';
import { DESKTOP, bare, open } from './helpers.mjs';

test.use({ viewport: DESKTOP });

/** Appends HTML at the end of the page — components must initialize on their own. */
async function mount(page, html) {
  await page.evaluate((markup) => {
    const box = document.createElement('div');
    box.id = 'test-box';
    box.style.cssText = 'position:fixed;top:80px;left:40px;z-index:5000;padding:16px;background:var(--pl-bg)';
    box.innerHTML = markup;
    document.body.append(box);
  }, html);
}

test('modal: opens, Escape closes, focus returns to the button', async ({ page }) => {
  await open(page, '/docs/overlays/modal/');
  const opener = page.locator('[data-pl-modal-open="#demo-modal"]').first();
  const modal = page.locator('#demo-modal');
  await opener.click();
  await expect(modal).toBeVisible();
  await expect(modal).toHaveJSProperty('open', true);
  await page.keyboard.press('Escape');
  await expect(modal).toBeHidden();
  await expect(opener).toBeFocused();
});

test('offcanvas: the panel slides in from the edge instead of appearing at once', async ({ page }) => {
  await open(page, '/examples/shop/');
  const result = await page.evaluate(async () => {
    const dialog = document.getElementById('shop-cart');
    const bar = dialog.querySelector('.pl-offcanvas-bar');
    document.querySelector('[data-pl-offcanvas-open="#shop-cart"]').click();
    const start = bar.getBoundingClientRect().left;
    await new Promise((resolve) => setTimeout(resolve, 1200));
    return { start, end: bar.getBoundingClientRect().left, scroll: dialog.scrollLeft, viewport: innerWidth };
  });
  expect(result.scroll, 'the panel dialog must not scroll').toBe(0);
  expect(result.start, 'panel startuje poza ekranem').toBeGreaterThan(result.end + 100);
  expect(result.end).toBeLessThan(result.viewport);
});

test('quantity: buttons, range and the pl:change event', async ({ page }) => {
  await open(page, '/docs/forms/quantity/');
  await mount(page, '<div class="pl-quantity" id="t-q" data-pl-quantity><input type="number" value="1" min="1" max="3" aria-label="Quantity"></div>');
  const input = page.locator('#t-q input');
  await page.evaluate(() => {
    window.__changes = [];
    document.getElementById('t-q').addEventListener('pl:change', (event) => window.__changes.push([event.detail.previous, event.detail.value]));
  });
  await expect(page.locator('#t-q .pl-quantity-minus')).toBeDisabled();
  await page.locator('#t-q .pl-quantity-plus').click();
  await page.locator('#t-q .pl-quantity-plus').click();
  await expect(input).toHaveValue('3');
  await expect(page.locator('#t-q .pl-quantity-plus')).toBeDisabled();
  await input.press('ArrowDown');
  await expect(input).toHaveValue('2');
  expect(await page.evaluate(() => window.__changes)).toEqual([[1, 2], [2, 3], [3, 2]]);
});

test('rating: picking a star, clicking it again clears', async ({ page }) => {
  await open(page, '/docs/forms/rating/');
  await mount(page, '<div class="pl-rating" id="t-r" data-pl-rating="name: score" aria-label="Rating"></div>');
  const stars = page.locator('#t-r .pl-rating-star');
  await expect(stars).toHaveCount(5);
  await stars.nth(3).click();
  expect(await page.evaluate(() => window.Plossy.rating('#t-r').value)).toBe(4);
  await expect(stars.nth(3)).toBeChecked();
  await stars.nth(3).click();
  expect(await page.evaluate(() => window.Plossy.rating('#t-r').value)).toBe(0);
});

test('combobox: search without diacritics and keyboard selection', async ({ page }) => {
  // Polish page — the example with Polish cities.
  await open(page, '/pl/docs/forms/combobox/');
  const select = page.locator('#demo-combo-city');
  const input = page.locator('.pl-combobox:has(#demo-combo-city) .pl-combobox-input, .pl-combobox-input').first();
  await input.click();
  await input.fill('lodz');
  const options = page.locator('.pl-combobox-option:visible');
  await expect(options).toHaveCount(1);
  await expect(options.first()).toContainText('Łódź');
  await page.keyboard.press('Enter');
  await expect(select).toHaveValue('lodz');
});

test('accordion: a click expands the item', async ({ page }) => {
  await open(page, '/docs/interactive/accordion/');
  const item = page.locator('.docs-preview .pl-accordion').first().locator('.pl-accordion-item').nth(1);
  await expect(item.locator('.pl-accordion-content')).toBeHidden();
  await item.locator('.pl-accordion-title').click();
  await expect(item.locator('.pl-accordion-content')).toBeVisible();
  await expect(item.locator('.pl-accordion-title')).toHaveAttribute('aria-expanded', 'true');
});

test('notification: a call from code shows and closes the notification', async ({ page }) => {
  await open(page, '/docs/overlays/notification/');
  await page.evaluate(() => {
    window.__note = window.Plossy.notification('Zapisano zmiany', { status: 'success', timeout: 0 });
  });
  const note = page.locator('.pl-notification', { hasText: 'Zapisano zmiany' });
  await expect(note).toBeVisible();
  await page.evaluate(() => window.__note.close());
  await expect(note).toHaveCount(0);
});

test('notification: uses the focused native modal and follows the stack on close', async ({ page }) => {
  const errors = await bare(page, `
    <button id="outside">Outside</button>
    <dialog id="a"><button>Inside A</button></dialog>
    <dialog id="b"><button>Inside B</button></dialog>`);
  const a = page.locator('#a');
  const b = page.locator('#b');
  const stack = page.locator('.pl-notification');
  const close = stack.locator('.pl-notification-close');
  const action = stack.getByRole('button', { name: 'Undo' });
  await page.evaluate(() => {
    document.getElementById('b').showModal();
    document.getElementById('a').showModal();
    window.calls = { actions: 0, closed: 0 };
    window.Plossy.notification({
      message: 'Persistent',
      timeout: 0,
      action: { label: 'Undo', onClick: () => { window.calls.actions++; return false; } },
      onClose: () => window.calls.closed++,
    });
  });
  await expect(a.getByRole('button', { name: 'Inside A' })).toBeFocused();
  await expect(a.locator('.pl-notification')).toHaveCount(1);
  await expect(b.locator('.pl-notification')).toHaveCount(0);
  await close.focus();
  await expect(close).toBeFocused();
  await action.click();
  await expect(stack).toContainText('Persistent');
  expect(await page.evaluate(() => window.calls)).toEqual({ actions: 1, closed: 0 });

  await a.evaluate((dialog) => dialog.close());
  await expect(a).toBeHidden();
  await expect(b).toBeVisible();
  await expect(b.locator('.pl-notification')).toHaveCount(1);
  await action.click();
  expect(await page.evaluate(() => window.calls)).toEqual({ actions: 2, closed: 0 });

  await b.evaluate((dialog) => dialog.close());
  await expect(page.locator('body > .pl-notification')).toHaveCount(1);
  await close.focus();
  await expect(close).toBeFocused();
  await close.click();
  await expect(stack).toHaveCount(0);
  expect(await page.evaluate(() => window.calls)).toEqual({ actions: 2, closed: 1 });
  expect(errors).toEqual([]);
});

test('notification: falls back to the sole native modal or body without a focused modal', async ({ page }) => {
  await bare(page, '<dialog id="a"><button>A</button></dialog><dialog id="b"><button>B</button></dialog>');
  await page.evaluate(() => {
    document.getElementById('a').showModal();
    document.activeElement.blur();
    window.Plossy.notification({ message: 'One modal', timeout: 0 });
  });
  await expect(page.locator('dialog :focus')).toHaveCount(0);
  await expect(page.locator('#a > .pl-notification')).toContainText('One modal');
  await page.evaluate(() => {
    document.getElementById('b').showModal();
    document.activeElement.blur();
    window.Plossy.notification({ message: 'No unambiguous modal', timeout: 0, pos: 'bottom-right' });
  });
  await expect(page.locator('dialog :focus')).toHaveCount(0);
  await expect(page.locator('body > .pl-notification-bottom-right')).toContainText('No unambiguous modal');
  await page.evaluate(() => {
    document.getElementById('b').close();
    document.getElementById('a').close();
    window.Plossy.notification.closeAll();
  });
  await expect(page.locator('.pl-notification')).toHaveCount(0);
});

test('notification: a persistent stack survives native modal detachment', async ({ page }) => {
  const errors = await bare(page, '<dialog id="under"><button>Under</button></dialog><div id="view"><dialog id="top"><button>Top</button></dialog></div>');
  await page.evaluate(() => {
    document.getElementById('under').showModal();
    const host = document.getElementById('top');
    host.showModal();
    window.nativeCloseCount = 0;
    host.addEventListener('close', () => window.nativeCloseCount++);
    window.note = window.Plossy.notification({ message: 'Persistent', timeout: 0 });
  });
  const stack = page.locator('.pl-notification');
  const top = page.locator('#top');
  const under = page.locator('#under');
  await expect(top.locator('.pl-notification')).toHaveCount(1);

  expect(await top.evaluate((host) => host.matches(':modal'))).toBe(true);
  await page.locator('#view').evaluate((view) => view.remove());
  await expect(under.locator('.pl-notification')).toHaveCount(1);
  expect(await stack.locator('.pl-notification-message').evaluate((node) => node === window.note.el)).toBe(true);
  expect(await page.evaluate(() => window.nativeCloseCount)).toBe(0);
  await under.evaluate((dialog) => dialog.close());
  await expect(page.locator('body > .pl-notification')).toHaveCount(1);
  await stack.locator('.pl-notification-close').click();
  await expect(stack).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('notification: animated closure preserves focus moved to another control', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await bare(page, '<button id="outside">Outside</button>');
  await page.evaluate(() => {
    window.note = window.Plossy.notification({ message: 'Closing', timeout: 0 });
  });
  const close = page.locator('.pl-notification-close');
  const outside = page.locator('#outside');
  await close.focus();
  await expect(close).toBeFocused();
  const animating = await page.evaluate(() => {
    const { el, close } = window.note;
    window.notificationFinished = close();
    const running = el.getAnimations().some((animation) => animation.playState === 'running');
    document.getElementById('outside').focus();
    return running;
  });
  expect(animating).toBe(true);
  await expect(outside).toBeFocused();
  await page.evaluate(() => window.notificationFinished);
  await expect(page.locator('.pl-notification')).toHaveCount(0);
  await expect(outside).toBeFocused();
});

test('auto-init: a component added after load starts on its own', async ({ page }) => {
  await open(page, '/docs/start/javascript/');
  await mount(page, '<span id="t-i" data-pl-icon="star"></span>');
  await expect(page.locator('#t-i svg')).toHaveCount(1);
});

test('attribute options: text with a semicolon and no known options stays whole as the primary option', async ({ page }) => {
  await open(page, '/docs/overlays/tooltip/');
  const parsed = await page.evaluate(() => {
    const parse = (str) => window.Plossy.util.parseOptions(str, { title: '', pos: 'top', delay: 0 }, 'title');
    return ['Price: $20; on sale', 'Price: $20; on sale;', 'Text; pos: bottom', 'title: A; delay: 300', 'Just text', 'Just text;', '#menu;', '#menu; ', 'Note: text; pos: top'].map(parse);
  });
  expect(parsed).toEqual([
    { title: 'Price: $20; on sale' },
    { title: 'Price: $20; on sale' },
    { title: 'Text', pos: 'bottom' },
    { title: 'A', delay: 300 },
    { title: 'Just text' },
    { title: 'Just text' },
    { title: '#menu' },
    { title: '#menu' },
    { title: 'Note: text', pos: 'top' },
  ]);
});

test('radio: the checked dot is centred', async ({ page }) => {
  await open(page, '/docs/forms/checkbox-radio/');
  await mount(page, '<input class="pl-radio" id="t-radio" type="radio" checked>');
  const style = await page.evaluate(() => {
    const dot = getComputedStyle(document.getElementById('t-radio'), '::after');
    return { top: dot.top, right: dot.right, bottom: dot.bottom, left: dot.left, image: dot.backgroundImage };
  });
  expect([style.top, style.right, style.bottom, style.left]).toEqual(['0px', '0px', '0px', '0px']);
  expect(style.image).toContain('radial-gradient');
});

test('entrance animation releases the element, so hover can animate smoothly', async ({ page }) => {
  await open(page, '/docs/utilities/animation/');
  await mount(page, '<div id="t-a" class="pl-animation-slide-up" style="width:80px;height:40px;transition:transform .3s">x</div>');
  await page.waitForFunction(() => document.getElementById('t-a').getAnimations().length === 0);
  const result = await page.evaluate(() => {
    const el = document.getElementById('t-a');
    el.style.transform = 'translateY(-10px)';
    // Read on the transition's own clock, not after a sleep. Measured: a reading after a fixed 100 ms is
    // "mid-way" only when it lands about 35–230 ms after the change. Probable, not proven, cause of the
    // earlier WebKit failure on CI: delayed timers and frames put that reading outside the window.
    const running = el.getAnimations().filter((animation) => animation.transitionProperty === 'transform');
    const at = (time) => {
      running[0].pause();
      running[0].currentTime = time;
      return new DOMMatrixReadOnly(getComputedStyle(el).transform).m42;
    };
    return { transitions: running.length, early: running.length ? at(50) : null, middle: running.length ? at(150) : null };
  });
  expect(result.transitions, 'the change of transform starts a transition').toBe(1);
  expect(result.early, 'the element is on its way, not at the end at once').toBeLessThan(-0.1);
  expect(result.middle).toBeLessThan(result.early);
  expect(result.middle).toBeGreaterThan(-9.9);
});

test('ken burns: the image stays zoomed after finishing', async ({ page }) => {
  await open(page, '/docs/utilities/animation/');
  await mount(page, '<div id="t-k" class="pl-animation-kenburns" style="width:80px;height:40px;animation-duration:.2s">x</div>');
  await page.waitForTimeout(600);
  const scale = await page.evaluate(() => new DOMMatrixReadOnly(getComputedStyle(document.getElementById('t-k')).transform).a);
  expect(scale).toBeCloseTo(1.2, 2);
});

test('navigating between docs pages does not reload the page and keeps the theme', async ({ page }) => {
  await open(page, '/docs/elements/button/', { theme: 'dark', style: 'flat' });
  await page.evaluate(() => (window.__sameDocument = true));
  await page.locator('.docs-sidebar a[href="/docs/elements/card/"]').click();
  await expect(page).toHaveURL(/\/docs\/elements\/card\/$/);
  await expect(page.locator('h1')).toContainText('Card');
  expect(await page.evaluate(() => window.__sameDocument === true), 'no full reload').toBe(true);
  await expect(page.locator('html')).toHaveAttribute('data-pl-theme', 'dark');
  await expect(page.locator('html')).toHaveAttribute('data-pl-style', 'flat');
});

test('upload: clicking the zone opens the file picker and the chosen file lands in the list', async ({ page }) => {
  await open(page, '/docs/forms/upload/');
  await mount(page, '<div class="pl-upload" id="t-u" data-pl-upload="auto: false"><p class="pl-upload-text">Drop a file</p></div>');
  const chooser = page.waitForEvent('filechooser');
  await page.locator('#t-u .pl-upload-text').click();
  await (await chooser).setFiles({ name: 'invoice.txt', mimeType: 'text/plain', buffer: Buffer.from('test') });
  expect(await page.evaluate(() => window.Plossy.upload('#t-u').files.map((file) => file.name))).toEqual(['invoice.txt']);
});

test('slider and slideshow: small dots have named 24px targets and switch slides', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, '/docs/interactive/slider/');
  await mount(page, `
    <div class="pl-slideshow" data-pl-slideshow style="width: 240px">
      <ul class="pl-slideshow-items"><li>One</li><li>Two</li></ul>
      <ul class="pl-slideshow-nav"></ul>
    </div>
    <ul class="pl-dotnav pl-dotnav-small pl-dotnav-vertical">
      <li><a href="#first">First</a></li>
      <li class="pl-active"><a href="#second">Second</a></li>
    </ul>`);

  const checkTarget = async (control, markerWidth, markerHeight) => {
    await expect.poll(() => control.evaluate((element) => parseFloat(getComputedStyle(element, '::before').width))).toBeCloseTo(markerWidth);
    const target = await control.evaluate((element) => {
      const { width, height, left, right, top, bottom } = element.getBoundingClientRect();
      const marker = getComputedStyle(element, '::before');
      const corners = [[left + 1, top + 1], [right - 1, top + 1], [left + 1, bottom - 1], [right - 1, bottom - 1]];
      return {
        width, height,
        markerWidth: parseFloat(marker.width), markerHeight: parseFloat(marker.height),
        allCornersHit: corners.every(([x, y]) => element.contains(document.elementFromPoint(x, y))),
      };
    });
    expect(target.width).toBeGreaterThanOrEqual(24);
    expect(target.height).toBeGreaterThanOrEqual(24);
    expect(target.markerWidth).toBeCloseTo(markerWidth);
    expect(target.markerHeight).toBeCloseTo(markerHeight, 1);
    expect(target.allCornersHit).toBe(true);
  };
  for (const dots of [
    page.locator('.docs-preview [data-pl-slider]:has(.pl-dotnav)').first().locator('.pl-dotnav a'),
    page.locator('#test-box .pl-slideshow-nav a'),
  ]) {
    await expect(dots.first()).toHaveAttribute('aria-label', /Slide 1/);
    await dots.nth(1).scrollIntoViewIfNeeded();
    await checkTarget(dots.nth(1), 8, 8);
    await dots.nth(1).click({ position: { x: 1, y: 1 } });
    await expect(dots.nth(1)).toHaveAttribute('aria-current', 'true');
    await checkTarget(dots.nth(1), 24, 8);
  }
  const vertical = page.locator('#test-box .pl-dotnav-vertical a');
  await checkTarget(vertical.first(), 6, 6);
  await checkTarget(vertical.nth(1), 6, 17.6);
});

test('datepicker: the field opens the calendar and announces its state', async ({ page }) => {
  await open(page, '/docs/forms/datepicker/');
  const input = page.locator('#demo-date-basic');
  await expect(input).toHaveAttribute('role', 'combobox');
  await expect(input).toHaveAttribute('aria-expanded', 'false');
  await input.click();
  await expect(input).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator(`#${await input.getAttribute('aria-controls')}`)).toBeVisible();
});

test('filter: a control is a pressed-state button and reacts to Space', async ({ page }) => {
  await open(page, '/docs/interactive/filter/');
  const controls = page.locator('.docs-preview [data-pl-filter]').first().locator('[data-pl-filter-control] a');
  await expect(controls.first()).toHaveAttribute('role', 'button');
  await expect(controls.first()).toHaveAttribute('aria-pressed', 'true');
  await controls.nth(1).focus();
  await page.keyboard.press('Space');
  await expect(controls.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(controls.first()).toHaveAttribute('aria-pressed', 'false');
});

test('builder: settings change the preview, and exported CSS gives the same look on another page', async ({ page }) => {
  // No animations — colors are read right after changing settings.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, '/builder/');
  await page.locator('#k-style input[value=flat]').check();
  await page.locator('input[name=accentOn]').check();
  await page.locator('#k-h').fill('150');
  await page.locator('#k-l').fill('0.7');
  await page.locator('input[name=shapeOn]').check();
  await page.locator('#k-r').fill('20');
  await page.locator('#k-theme input[value=light]').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#k-theme input[value=dark]')).toBeChecked();

  const look = (selector) =>
    page.evaluate((sel) => {
      const style = getComputedStyle(document.querySelector(sel));
      return [style.backgroundColor, style.color, style.borderRadius].join(' | ');
    }, selector);
  await page.waitForTimeout(500); // colors settle on their final values
  const inPreview = await look('[data-kreator-preview] .pl-button-primary');
  const html = await page.locator('[data-kreator-html]').textContent();
  const css = await page.locator('[data-kreator-css]').textContent();
  expect(css).toContain('--pl-accent-h: 150');
  expect(html).toContain('data-pl-accent="custom"');
  await expect(page.locator('[data-kreator-contrast] li')).toHaveCount(5);
  const shared = page.url();

  // Paste the export into a plain docs page — the button must look like in the preview.
  await page.goto('/docs/elements/button/');
  await page.evaluate(
    ({ html, css }) => {
      for (const [, name, value] of html.matchAll(/(data-pl-[a-z]+)="([^"]*)"/g)) document.documentElement.setAttribute(name, value);
      document.head.append(Object.assign(document.createElement('style'), { textContent: css }));
    },
    { html, css },
  );
  await expect.poll(() => look('.docs-preview .pl-button-primary')).toBe(inPreview);

  // The link restores the settings.
  await page.goto(shared);
  await expect(page.locator('#k-style input[value="flat"]')).toBeChecked();
  await expect(page.locator('#k-h')).toHaveValue('150');
  await expect(page.locator('html')).toHaveAttribute('data-pl-theme', 'dark');
  await expect(page.locator('html')).toHaveAttribute('data-pl-style', 'flat');
});

test('builder: named, default and custom accents round-trip with validated settings', async ({ page, browser }) => {
  const clean = await browser.newPage({ reducedMotion: 'reduce' });
  try {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, '/builder/', { style: 'toy', theme: 'dark' });
    const accent = page.locator('#k-accent');
    const custom = page.locator('input[name=accentOn]');
    const exportHtml = page.locator('[data-kreator-html]');
    await expect(accent.locator('input[value=default]')).toBeChecked();
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
        writeText: async (text) => { window.builderCopiedLink = text; },
      }});
    });
    await page.locator('[data-kreator-copy="link"]').click();
    expect(await page.evaluate(() => new URL(window.builderCopiedLink).hash)).toBe('#style=toy&theme=dark&accent=default');
    expect(new URL(page.url()).hash).toBe('');
    await accent.locator('input[value=plum]').check();
    await expect(page.locator('html')).toHaveAttribute('data-pl-accent', 'plum');
    await expect(exportHtml).toContainText('data-pl-accent="plum"');
    const named = page.url();
    const namedMarkup = await exportHtml.textContent();
    const namedPrimary = await page.locator('[data-kreator-preview] .pl-button-primary').first()
      .evaluate((element) => getComputedStyle(element).getPropertyValue('--pl-primary').trim());

    await custom.check();
    await expect(page.locator('html')).toHaveAttribute('data-pl-accent', 'custom');
    await page.locator('#k-h').fill('124');
    await expect(page.locator('[data-kreator-css]')).toContainText('--pl-accent-h: 124');
    const customLink = page.url();
    await custom.uncheck();
    await expect(page.locator('html')).toHaveAttribute('data-pl-accent', 'plum');

    await accent.locator('input[value=default]').check();
    await expect(exportHtml).not.toContainText('data-pl-accent');
    const defaultLink = page.url();
    await clean.addInitScript(() => {
      localStorage.setItem('plossy-accent', 'moss');
      localStorage.setItem('plossy-theme', 'light');
      localStorage.setItem('plossy-style', 'glass');
    });
    for (const [link, attr] of [[named, 'plum'], [customLink, 'custom'], [defaultLink, null]]) {
      await clean.goto(link);
      const root = clean.locator('html');
      await expect(root).toHaveAttribute('data-pl-theme', 'dark');
      await expect(root).toHaveAttribute('data-pl-style', 'toy');
      await expect.poll(() => root.getAttribute('data-pl-accent')).toBe(attr);
      if (attr === 'custom') {
        await expect(clean.locator('#k-h')).toHaveValue('124');
        await clean.locator('input[name=accentOn]').uncheck();
        await expect(root).toHaveAttribute('data-pl-accent', 'plum');
      }
    }
    await clean.goto(new URL('/builder/#style=paper&theme=dark&accentOn=1&h=150&l=.65', named).href);
    await expect(clean.locator('html')).toHaveAttribute('data-pl-accent', 'custom');
    await expect(clean.locator('#k-h')).toHaveValue('150');
    await expect(clean.locator('#k-l')).toHaveValue('0.65');

    await clean.goto(new URL('/builder/#style=unknown&theme=invalid&accent=custom&accentPreset=unknown&l=NaN&c=99&h=&fd=unknown', named).href);
    await expect(clean.locator('#k-style input[value="soft"]')).toBeChecked();
    await expect(clean.locator('html')).toHaveAttribute('data-pl-theme', 'light');
    await expect(clean.locator('#k-accent input[value="default"]')).toBeChecked();
    await expect(clean.locator('#k-l')).toHaveValue('0.52');
    await expect(clean.locator('#k-c')).toHaveValue('0.21');
    await expect(clean.locator('#k-h')).toHaveValue('282');
    await expect(clean.locator('#k-fd input[value=""]')).toBeChecked();

    await bare(clean, '<button id="exported" class="pl-button pl-button-primary">Exported</button>');
    const exportedPrimary = await clean.locator('#exported').evaluate((element, html) => {
      for (const [, name, value] of html.matchAll(/(data-pl-[a-z]+)="([^"]*)"/g)) document.documentElement.setAttribute(name, value);
      return getComputedStyle(element).getPropertyValue('--pl-primary').trim();
    }, namedMarkup);
    expect(exportedPrimary).toBe(namedPrimary);
  } finally {
    await clean.close();
  }
});

test('builder: Flat shadows are opt-in and exported with the preview settings', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, '/builder/', { style: 'flat', theme: 'light' });
  const root = page.locator('html');
  const preview = page.locator('[data-kreator-preview]');
  const card = preview.locator('.pl-card').first();
  const shape = page.locator('input[name=shapeOn]');
  const strength = page.locator('#k-s');
  const size = page.locator('#k-sz');
  const exportHtml = page.locator('[data-kreator-html]');
  const attr = 'data-pl-flat-shadows';

  await expect(preview).toHaveCSS('box-shadow', 'none');
  await expect(card).toHaveCSS('box-shadow', 'none');
  await shape.check();
  await expect(strength).toHaveValue('0');
  await expect(exportHtml).not.toContainText(attr);
  await strength.fill('5');
  await size.fill('5');
  await expect(root).toHaveAttribute(attr, '');
  await expect(preview).not.toHaveCSS('box-shadow', 'none');
  await expect(card).not.toHaveCSS('box-shadow', 'none');
  await expect(exportHtml).toContainText(attr);

  await size.fill('0');
  await expect(exportHtml).not.toContainText(attr);
  await expect(preview).toHaveCSS('box-shadow', 'none');
  await expect(card).toHaveCSS('box-shadow', 'none');
  await size.fill('5');
  await page.locator('#k-theme input[value=dark]').click();
  await expect(root).toHaveAttribute('data-pl-theme', 'dark');
  const value = await preview.evaluate((element) => getComputedStyle(element).boxShadow);
  expect(value).not.toBe('none');
  await expect(card).toHaveCSS('box-shadow', value);

  const shared = page.url();
  await page.goto(shared);
  await expect(strength).toHaveValue('5');
  await expect(size).toHaveValue('5');
  await expect(root).toHaveAttribute(attr, '');
  await expect(card).toHaveCSS('box-shadow', value);
  const css = await page.locator('[data-kreator-css]').textContent();
  expect(css).toContain('--pl-shadow-scale: 5;');
  expect(css).toContain('--pl-shadow-size: 5;');

  await shape.uncheck();
  await expect(exportHtml).not.toContainText(attr);
  await expect(card).toHaveCSS('box-shadow', 'none');
  await bare(page, `<style>${css}</style><div class="pl-card" id="exported">Card</div>`);
  await page.evaluate((attr) => {
    const root = document.documentElement;
    root.dataset.plStyle = 'flat';
    root.dataset.plTheme = 'dark';
    root.setAttribute(attr, '');
  }, attr);
  await expect(page.locator('#exported')).toHaveCSS('box-shadow', value);
});

test('nesting: a fragment with its own theme and style does not take on the page look', async ({ page }) => {
  // Page: Tender, dark. Fragments inside must keep their own look.
  await open(page, '/docs/start/javascript/', { style: 'tender', theme: 'dark' });
  await page.evaluate(() => {
    const box = document.createElement('div');
    box.innerHTML = `
      <div id="n-tender-light" data-pl-style="tender" data-pl-theme="light">x</div>
      <div id="n-flat-light" data-pl-style="flat" data-pl-theme="light">x</div>
      <div id="n-flat-dark" data-pl-style="flat" data-pl-theme="dark">x</div>
      <div id="n-soft-light" data-pl-style="soft" data-pl-theme="light">x</div>
      <div id="n-soft" data-pl-style="soft">x</div>
      <div id="n-light" data-pl-theme="light">x</div>`;
    document.body.append(box);
  });
  const token = (id, name) =>
    page.evaluate(([i, n]) => getComputedStyle(document.getElementById(i)).getPropertyValue(n).trim(), [id, name]);
  // Background lightness: > 0.9 = light, < 0.4 = dark.
  // CSS minifiers may serialize OKLCH lightness as either a number or a percentage.
  const lightness = async (id) => {
    const [, value, percent] = (await token(id, '--pl-bg')).match(/oklch\(\s*([\d.]+)(%?)/);
    return Number(value) / (percent ? 100 : 1);
  };

  expect(await lightness('n-tender-light'), 'light Tender in a dark page').toBeGreaterThan(0.9);
  expect(await lightness('n-flat-light'), 'light Flat').toBeGreaterThan(0.9);
  expect(await lightness('n-flat-dark'), 'dark Flat').toBeLessThan(0.4);
  expect(await lightness('n-flat-dark'), 'dark Flat has its own palette (0.13), not Tender').toBeCloseTo(0.13, 2);
  expect(await lightness('n-soft-light'), 'light Soft').toBeGreaterThan(0.9);
  expect(await lightness('n-soft'), 'Soft without a theme inherits dark').toBeLessThan(0.4);
  expect(await lightness('n-light'), 'light theme alone in a dark page').toBeGreaterThan(0.9);
  // The default style on a fragment restores Soft shapes instead of keeping Tender pills.
  expect(await token('n-soft-light', '--pl-radius-md')).toBe('12px');
});

test.describe('phone', () => {
  // Firefox in Playwright doesn't support isMobile — there only touch and a narrow viewport.
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: process.env.PW_BROWSER !== 'firefox' });

  for (const path of ['/', '/docs/elements/button/', '/builder/', '/pl/', '/examples/']) {
    test(`mobile menu on ${path}: sections, style and accent are available`, async ({ page }) => {
      await open(page, path);
      const drawer = page.locator('.docs-sidebar');
      const links = drawer.locator('.docs-mobile-links a');
      await expect(page.locator('.docs-menu-btn')).toBeVisible();
      await expect(links.first()).not.toBeInViewport();

      await page.locator('.docs-menu-btn').click();
      await expect(links).toHaveCount(5);
      await expect(links.first()).toBeInViewport();

      // Style and accent, which aren't in the header on phones.
      await drawer.locator('[data-docs-style="flat"]').click();
      await expect(page.locator('html')).toHaveAttribute('data-pl-style', 'flat');
      await drawer.locator('[data-docs-accent="coral"]').click();
      await expect(page.locator('html')).toHaveAttribute('data-pl-accent', 'coral');

      // Going to another section closes the menu.
      // The Theming section has a different URL per language: /docs/start/theming/ or /pl/docs/start/motywy/.
      await drawer.locator('.docs-mobile-links a[href$="/docs/start/theming/"], .docs-mobile-links a[href$="/docs/start/motywy/"]').click();
      await expect(page).toHaveURL(/\/docs\/start\/(theming|motywy)\/$/);
      await expect(page.locator('body')).not.toHaveClass(/docs-menu-open/);
    });
  }

  test('home page: the headline fits the screen, sections are not cut off', async ({ page }) => {
    await open(page, '/');
    const cut = await page.evaluate(() => {
      const width = document.documentElement.clientWidth;
      return [...document.querySelectorAll('.home-title em, .home-split > *, .home-split p, .home-code, .home-install code')]
        .filter((el) => el.getBoundingClientRect().right > width + 1)
        .map((el) => el.className || el.tagName);
    });
    expect(cut, 'elements overflowing the right edge').toEqual([]);
  });
});

test.describe('UI text language', () => {
  test('English by default, Polish with lang="pl", Plossy.config.locale and Plossy.addLocale', async ({ page }) => {
    await open(page, '/docs/forms/quantity/');
    const label = (html) =>
      page.evaluate(async (markup) => {
        const box = document.createElement('div');
        box.innerHTML = markup;
        document.body.append(box);
        await new Promise((resolve) => setTimeout(resolve, 50));
        const text = box.querySelector('.pl-quantity-minus')?.getAttribute('aria-label');
        box.remove();
        return text;
      }, html);
    const quantity = '<div class="pl-quantity" data-pl-quantity><input type="number" value="1" aria-label="x"></div>';

    expect(await label(quantity), 'English page').toBe('Decrease');
    expect(await label(`<div lang="pl">${quantity}</div>`), 'fragment with lang="pl"').toBe('Mniej');
    expect(await label(`<div lang="pl-PL">${quantity}</div>`), 'lang with a region').toBe('Mniej');
    expect(await label(`<div lang="fr">${quantity}</div>`), 'language without a translation → English').toBe('Decrease');

    await page.evaluate(() => window.Plossy.addLocale('de', { 'quantity.minus': 'Weniger' }));
    expect(await label(`<div lang="de">${quantity}</div>`), 'language added with addLocale').toBe('Weniger');

    await page.evaluate(() => (window.Plossy.config.locale = 'pl'));
    expect(await label(quantity), 'Plossy.config.locale forces the language').toBe('Mniej');
    await page.evaluate(() => (window.Plossy.config.locale = null));

    // Plural forms (Intl.PluralRules) and placeholders.
    const plural = await page.evaluate(() => {
      const { t } = window.Plossy.util;
      const pl = document.createElement('div');
      pl.lang = 'pl';
      return [1, 3, 5, 22].map((n) => t('upload.count', { n }, pl)).concat(t('upload.count', { n: 1 }), t('upload.count', { n: 2 }));
    });
    expect(plural).toEqual([
      'Można dodać najwyżej 1 plik.',
      'Można dodać najwyżej 3 pliki.',
      'Można dodać najwyżej 5 plików.',
      'Można dodać najwyżej 22 pliki.',
      'You can add at most 1 file.',
      'You can add at most 2 files.',
    ]);
  });

  test('English component pages: the library inserts no Polish text', async ({ page }) => {
    const POLISH = /[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]|\b(karuzela|slajd|Zamknij|Wyczyść|Opcje|Galeria|Miniatury|Ocena|Ilość|Pozycja|Znak \d)\b/;
    const generated = () =>
      page.evaluate(() => {
        const found = [];
        // Accessibility attributes and texts components add themselves (not written by the author).
        for (const el of document.querySelectorAll('.docs-content [aria-label], .docs-content [aria-roledescription], .docs-content [aria-valuetext], body > [aria-label]')) {
          for (const name of ['aria-label', 'aria-roledescription', 'aria-valuetext']) {
            const value = el.getAttribute(name);
            if (value) found.push(value);
          }
        }
        return found;
      });
    for (const path of ['/docs/interactive/slider/', '/docs/forms/combobox/', '/docs/forms/datepicker/', '/docs/forms/password-strength/', '/docs/forms/otp-input/', '/docs/forms/rating/', '/docs/forms/quantity/', '/docs/forms/upload/', '/docs/overlays/lightbox/', '/docs/interactive/sortable/', '/docs/elements/countdown/']) {
      await open(page, path);
      const polish = (await generated()).filter((text) => POLISH.test(text));
      expect(polish, `Polish text on ${path}`).toEqual([]);
    }
  });
});

test('tooltip on touch: tap on an element without an action, long press on a button without triggering it', async ({ page }) => {
  await open(page, '/docs/overlays/tooltip/');
  await mount(
    page,
    `<span id="t-hint" tabindex="0" data-pl-tooltip="Explanation">MRR</span>
     <button id="t-btn" type="button" data-pl-tooltip="Delete">X</button>
     <p id="t-out">obok</p>`,
  );
  await page.evaluate(() => {
    window.__clicks = 0;
    document.getElementById('t-btn').addEventListener('click', () => window.__clicks++);
    const fire = (el, type) => el.dispatchEvent(new PointerEvent(type, { pointerType: 'touch', bubbles: true, isPrimary: true }));
    window.__tap = (id, hold = 0) =>
      new Promise((resolve) => {
        const el = document.getElementById(id);
        fire(el, 'pointerdown');
        setTimeout(() => {
          fire(el, 'pointerup');
          el.click();
          resolve();
        }, hold);
      });
  });
  const tip = page.locator('#pl-tooltip');

  await page.evaluate(() => {
    window.__closers = [];
    for (const type of ['scroll', 'resize', 'focusout', 'keydown']) {
      window.addEventListener(type, (event) => window.__closers.push(`${type}:${event.target?.id || event.target?.nodeName || 'window'}`), true);
    }
  });
  await expect(async () => {
    await page.evaluate(() => window.__tap('t-hint'));
    await expect(tip).toHaveClass(/pl-open/, { timeout: 600 });
  }).toPass({ timeout: 10_000 });
  const closers = await page.evaluate(() => window.__closers);
  if (closers.length) test.info().annotations.push({ type: 'tooltip closed by', description: closers.join(', ') });
  await expect(tip).toHaveText('Explanation');
  await page.evaluate(() => window.__tap('t-out'));
  await expect(tip).not.toHaveClass(/pl-open/);

  await page.evaluate(() => window.__tap('t-btn'));
  expect(await page.evaluate(() => window.__clicks)).toBe(1);
  await expect(tip).not.toHaveClass(/pl-open/);

  await page.evaluate(() => window.__tap('t-btn', 650));
  await expect(tip).toHaveClass(/pl-open/);
  await expect(tip).toHaveText('Delete');
  expect(await page.evaluate(() => window.__clicks), 'a long press does not trigger the action').toBe(1);
  await expect(tip).not.toHaveClass(/pl-open/, { timeout: 3000 });
});

test('modal.alert without a title: screen reader label in the page language', async ({ page }) => {
  await open(page, '/docs/overlays/modal/');
  const label = await page.evaluate(() => {
    window.Plossy.modal.alert('Hi');
    return document.querySelector('dialog[role="alertdialog"]')?.getAttribute('aria-label');
  });
  expect(label).toBe('Message');
});

test('combobox: a response for an older query never shows after the user typed further', async ({ page }) => {
  await open(page, '/docs/forms/combobox/');
  await mount(page, '<select class="pl-select" id="t-race" aria-label="Search"></select>');
  const result = await page.evaluate(async () => {
    const aborted = [];
    const requests = new Map();
    const started = new Map(['kot', 'kotek'].map((query) => {
      let notify;
      const ready = new Promise((resolve) => { notify = resolve; });
      return [query, { ready, notify }];
    }));
    const combobox = window.Plossy.combobox('#t-race', {
      delay: 200,
      minLength: 1,
      source: (query, { signal }) =>
        new Promise((resolve) => {
          signal.addEventListener('abort', () => aborted.push(query));
          requests.set(query, resolve);
          started.get(query).notify();
        }),
    });
    const input = combobox.input;
    const type = (text) => {
      input.value = text;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    };
    input.focus();
    combobox.open();
    type('kot');
    await started.get('kot').ready;
    type('kotek');
    // Let the obsolete answer settle in this task, before the next debounce starts.
    requests.get('kot')(['kot — result']);
    await Promise.resolve();
    const labels = () => [...combobox.list.querySelectorAll('[role="option"]')].map((option) => option.textContent);
    const meanwhile = labels();
    const newerStartedEarly = requests.has('kotek');
    await started.get('kotek').ready;
    requests.get('kotek')(['kotek — result']);
    await Promise.resolve();
    return { meanwhile, final: labels(), aborted, newerStartedEarly };
  });
  expect(result.newerStartedEarly).toBe(false);
  expect(result.meanwhile.join('|')).not.toContain('kot — result');
  expect(result.aborted).toContain('kot');
  expect(result.final.join('|')).toContain('kotek — result');
  expect(result.final.join('|')).not.toContain('kot — result');
});

test('combobox: settled requests detach from cancellation across destroy and remount', async ({ page }) => {
  const errors = await bare(page, '<select id="remote" aria-label="Search"></select>');
  const result = await page.evaluate(async () => {
    const aborted = [];
    const respond = new Map();
    const source = (query, { signal }) => {
      signal.addEventListener('abort', () => aborted.push(query));
      if (query === 'failure') return Promise.reject(new Error('Unavailable'));
      if (query.startsWith('pending')) return new Promise((resolve) => respond.set(query, resolve));
      return [query];
    };
    const mount = () => window.Plossy.combobox('#remote', { source });
    const first = mount();
    for (let i = 0; i < 8; i++) await first.fetch(`success ${i}`);
    await first.fetch('failure');
    const stale = first.fetch('pending stale');
    const beforeConfigure = first.fetch('pending configure');
    respond.get('pending stale')(['stale']);
    await stale;

    const oldLifecycle = first.signal;
    first.configure({});
    const reconfigured = first.signal !== oldLifecycle && oldLifecycle.aborted;
    const pending = first.fetch('pending destroy');
    respond.get('pending configure')(['old configuration']);
    await beforeConfigure;
    first.destroy();

    const second = mount();
    const current = second.fetch('pending remount');
    respond.get('pending destroy')(['old instance']);
    await pending;
    respond.get('pending remount')(['current']);
    await current;
    const labels = second.items.map((item) => item.label);
    second.destroy();
    return { aborted, labels, reconfigured, remounted: first !== second };
  });
  expect(result).toEqual({
    aborted: ['pending stale', 'pending configure', 'pending destroy'],
    labels: ['current'],
    reconfigured: true,
    remounted: true,
  });
  expect(errors).toEqual([]);
});

test.describe('video', () => {
  test('provider from the real host, postMessage to that origin only', async ({ page }) => {
    await open(page, '/docs/interactive/video/');
    const result = await page.evaluate(async () => {
      const make = (src) => {
        const frame = document.createElement('iframe');
        frame.src = src;
        frame.setAttribute('data-pl-video', 'autoplay: false');
        document.body.append(frame);
        return frame;
      };
      const real = make('about:blank#https://www.youtube.com/embed/x');
      const fake = make('https://evil.example/?youtube.com');
      const yt = make('https://www.youtube-nocookie.com/embed/abc?enablejsapi=1');
      await new Promise((resolve) => setTimeout(resolve, 50));
      const info = (el) => {
        const v = window.Plossy.getInstance(el, 'video');
        return { provider: v.provider, origin: v.origin ?? null };
      };
      const out = { real: info(real), fake: info(fake), yt: info(yt) };
      [real, fake, yt].forEach((f) => f.remove());
      return out;
    });
    expect(result.fake).toEqual({ provider: null, origin: null });
    expect(result.real).toEqual({ provider: null, origin: null });
    expect(result.yt).toEqual({ provider: 'youtube', origin: 'https://www.youtube-nocookie.com' });
  });

  test('pl:play only when playback really starts; destroy() pauses; reduced motion blocks hover autoplay', async ({ page }) => {
    await open(page, '/docs/interactive/video/');
    const result = await page.evaluate(async () => {
      const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
      const video = document.createElement('video');
      video.setAttribute('data-pl-video', 'autoplay: false; automute: false');
      document.body.append(video);
      await wait(30);
      const instance = window.Plossy.getInstance(video, 'video');
      let plays = 0;
      video.addEventListener('pl:play', () => plays++);
      // Refused playback (no source) must not announce pl:play.
      video.play = () => Promise.reject(new DOMException('not allowed', 'NotAllowedError'));
      instance.play();
      await wait(30);
      const refused = plays;
      video.play = () => Promise.resolve();
      instance.play();
      await wait(30);
      const accepted = plays;
      let paused = false;
      video.pause = () => (paused = true);
      instance.destroy();
      return { refused, accepted, paused };
    });
    expect(result).toEqual({ refused: 0, accepted: 1, paused: true });

    await page.emulateMedia({ reducedMotion: 'reduce' });
    const hover = await page.evaluate(async () => {
      const video = document.createElement('video');
      video.setAttribute('data-pl-video', 'hover');
      let calls = 0;
      video.play = () => (calls++, Promise.resolve());
      document.body.append(video);
      await new Promise((resolve) => setTimeout(resolve, 30));
      video.dispatchEvent(new PointerEvent('pointerenter'));
      return calls;
    });
    expect(hover, 'hover must not autoplay with reduced motion').toBe(0);
  });
});
