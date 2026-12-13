// Component lifecycle: automatic destroy() on removal from the DOM, moving,
// remounting, protection against double destroy() and releasing resources.
import { expect, test } from '@playwright/test';
import { DESKTOP, open, watchErrors } from './helpers.mjs';

test.use({ viewport: DESKTOP });

/** Waits until Plossy processes removals (observer + end of the current task). */
const settle = (page) => page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 40)));

/**
 * Registers a `probe` component: counts init/destroy and listens to `probe-ping`
 * on window (checks that the global listener was removed).
 */
async function probe(page) {
  await open(page, '/docs/start/javascript/');
  await page.evaluate(() => {
    const log = (window.__log = { init: 0, destroy: 0, override: 0, ping: 0 });
    class Probe extends window.Plossy.Component {
      static defaults = { label: 'atrybut' };
      init() {
        log.init++;
        this.on(window, 'probe-ping', () => log.ping++);
        this.onDestroy(() => log.destroy++);
      }
      destroy() {
        log.override++;
        super.destroy();
      }
    }
    window.Plossy.register('probe', Probe);
    const box = document.createElement('div');
    box.id = 'box';
    document.body.append(box);
    window.ping = () => window.dispatchEvent(new Event('probe-ping'));
  });
}

const log = (page) => page.evaluate(() => ({ ...window.__log }));

test.describe('lifecycle', () => {
  test('removing an element calls destroy() and removes global listeners', async ({ page }) => {
    await probe(page);
    await page.evaluate(() => {
      document.getElementById('box').innerHTML = '<div id="a" data-pl-probe></div>';
    });
    await expect.poll(() => log(page)).toMatchObject({ init: 1 });
    await page.evaluate(() => {
      window.__a = document.getElementById('a');
      window.ping();
      window.__a.remove();
    });
    await settle(page);
    await page.evaluate(() => window.ping());
    expect(await log(page)).toMatchObject({ init: 1, destroy: 1, ping: 1 });
    expect(await page.evaluate(() => window.Plossy.getInstance(window.__a, 'probe'))).toBeNull();
  });

  test('removing an ancestor destroys instances in the whole subtree, including ones created from code', async ({ page }) => {
    await probe(page);
    await page.evaluate(() => {
      document.getElementById('box').innerHTML =
        '<section id="s"><div data-pl-probe><div data-pl-probe></div></div><p><span id="kod"></span></p></section>';
    });
    await expect.poll(() => log(page)).toMatchObject({ init: 2 });
    await page.evaluate(() => {
      window.Plossy.probe('#kod', { label: 'kod' });
      document.getElementById('box').innerHTML = '';
    });
    await settle(page);
    await page.evaluate(() => window.ping());
    expect(await log(page)).toMatchObject({ init: 3, destroy: 3, ping: 0 });
  });

  test('moving an element within the DOM does not destroy the instance', async ({ page }) => {
    await probe(page);
    const result = await page.evaluate(async () => {
      const box = document.getElementById('box');
      box.innerHTML = '<ul id="lista"><li id="x" data-pl-probe>1</li><li>2</li></ul><div id="cel"></div>';
      await new Promise((resolve) => setTimeout(resolve));
      const el = document.getElementById('x');
      const before = window.Plossy.getInstance(el, 'probe');
      // 1) plain move, 2) reordering (sorting), 3) detaching across an await
      document.getElementById('cel').append(el);
      document.getElementById('lista').prepend(el);
      el.remove();
      await Promise.resolve();
      await new Promise((resolve) => queueMicrotask(resolve));
      document.getElementById('cel').append(el);
      await new Promise((resolve) => setTimeout(resolve, 40));
      return { same: window.Plossy.getInstance(el, 'probe') === before };
    });
    expect(result.same).toBe(true);
    expect(await log(page)).toMatchObject({ init: 1, destroy: 0 });
  });

  test('longer detach and return: the same instance with its original options', async ({ page }) => {
    await probe(page);
    await page.evaluate(() => {
      document.getElementById('box').innerHTML = '<div id="decl" data-pl-probe="label: from-attribute"></div><div id="prog"></div>';
      window.__view = document.getElementById('box');
    });
    await expect.poll(() => log(page)).toMatchObject({ init: 1 });
    await page.evaluate(() => {
      window.__decl = window.Plossy.getInstance(document.getElementById('decl'), 'probe');
      window.__prog = window.Plossy.probe('#prog', { label: 'from-code' });
      window.__view.remove(); // SPA view kept in memory
    });
    await settle(page);
    expect(await log(page)).toMatchObject({ init: 2, destroy: 2 });
    expect(await page.evaluate(() => window.Plossy.getInstance(window.__prog.el, 'probe'))).toBeNull();

    const after = await page.evaluate(async () => {
      document.body.append(window.__view);
      await new Promise((resolve) => setTimeout(resolve, 40));
      window.ping();
      const decl = window.Plossy.getInstance(document.getElementById('decl'), 'probe');
      const prog = window.Plossy.getInstance(document.getElementById('prog'), 'probe');
      return {
        declSame: decl === window.__decl,
        progSame: prog === window.__prog,
        declLabel: decl?.options.label,
        progLabel: prog?.options.label,
      };
    });
    expect(after).toEqual({ declSame: true, progSame: true, declLabel: 'from-attribute', progLabel: 'from-code' });
    // After remounting every listener is attached exactly once.
    expect(await log(page)).toMatchObject({ init: 4, destroy: 2, ping: 2 });
  });

  test('Plossy.name() on a detached element returns the same, revived instance', async ({ page }) => {
    await probe(page);
    const same = await page.evaluate(async () => {
      const el = document.createElement('div');
      document.getElementById('box').append(el);
      const first = window.Plossy.probe(el, { label: 'from-code' });
      el.remove();
      await new Promise((resolve) => setTimeout(resolve, 40));
      const again = window.Plossy.probe(el);
      return again === first && again.options.label === 'from-code';
    });
    expect(same).toBe(true);
  });

  test('destroy() runs once — explicitly, repeatedly and together with the automatic one', async ({ page }) => {
    await probe(page);
    await page.evaluate(() => {
      document.getElementById('box').innerHTML = '<div id="d" data-pl-probe></div><div id="p"></div>';
    });
    await expect.poll(() => log(page)).toMatchObject({ init: 1 });
    const result = await page.evaluate(async () => {
      const d = document.getElementById('d');
      const p = document.getElementById('p');
      const decl = window.Plossy.getInstance(d, 'probe');
      const prog = window.Plossy.probe(p);
      decl.destroy();
      decl.destroy();
      prog.destroy();
      d.remove(); // like alert.close() / Plossy.dialog(): destroy(), then remove()
      p.remove();
      await new Promise((resolve) => setTimeout(resolve, 40));
      // After an explicit destroy() a code-created element gets no instance back; an attribute one starts again.
      document.getElementById('box').append(d, p);
      await new Promise((resolve) => setTimeout(resolve, 40));
      const fresh = window.Plossy.getInstance(d, 'probe');
      return {
        progBack: window.Plossy.getInstance(p, 'probe'),
        declNew: !!fresh && fresh !== decl,
      };
    });
    expect(result).toEqual({ progBack: null, declNew: true });
    // init: decl + prog + new attribute instance; destroy and the overridden destroy() — once per instance.
    expect(await log(page)).toMatchObject({ init: 3, destroy: 2, override: 2 });
  });

  test('boundary: awaiting a resolved promise keeps the instance, waiting for a timer/network only with data-pl-persist', async ({ page }) => {
    await probe(page);
    await page.evaluate(() => {
      document.getElementById('box').innerHTML = '<div id="v"><div data-pl-probe></div></div>';
    });
    await expect.poll(() => log(page)).toMatchObject({ init: 1 });
    const result = await page.evaluate(async () => {
      const v = document.getElementById('v');
      const box = document.getElementById('box');
      const instance = () => window.Plossy.getInstance(v.firstElementChild, 'probe');
      const first = instance();
      const later = () => new Promise((resolve) => setTimeout(resolve, 20)); // like a network response
      // 1) Waiting longer than the current task: destroy(), then reviving the same instance.
      v.remove();
      await later();
      box.append(v);
      await later();
      const revived = instance() === first;
      // 2) The same with the attribute set during the operation: no destroy().
      v.setAttribute('data-pl-persist', '');
      v.remove();
      await later();
      box.append(v);
      v.removeAttribute('data-pl-persist');
      await later();
      return { revived, kept: instance() === first };
    });
    expect(result).toEqual({ revived: true, kept: true });
    // init: start + revival after (1); in (2) no destroy() and no second init().
    expect(await log(page)).toMatchObject({ init: 2, destroy: 1 });
  });

  test('does not initialize an element added and removed right away', async ({ page }) => {
    await probe(page);
    await page.evaluate(() => {
      const el = document.createElement('div');
      el.setAttribute('data-pl-probe', '');
      document.getElementById('box').append(el);
      el.remove();
    });
    await settle(page);
    expect(await log(page)).toMatchObject({ init: 0, destroy: 0 });
  });

  test('backward compatibility: data-pl-persist and Plossy.config.autoDestroy = false', async ({ page }) => {
    await probe(page);
    await page.evaluate(() => {
      document.getElementById('box').innerHTML =
        '<section id="kept" data-pl-persist><div data-pl-probe></div></section>' +
        '<main id="views" data-pl-persist><div id="view"><div data-pl-probe></div></div></main>' +
        '<div id="zwykly"><div data-pl-probe></div></div>';
    });
    await expect.poll(() => log(page)).toMatchObject({ init: 3 });
    await page.evaluate(() => {
      document.getElementById('kept').remove(); // the element with the attribute itself, set aside
      document.getElementById('view').remove(); // a child taken out of a container that stays in the DOM
      window.Plossy.config.autoDestroy = false;
      document.getElementById('zwykly').remove();
    });
    await settle(page);
    await page.evaluate(() => window.ping());
    expect(await log(page)).toMatchObject({ init: 3, destroy: 0, ping: 3 });
  });
});

test.describe('lifecycle — real components', () => {
  /** Number of listeners on window and document (CDP — Chromium only; elsewhere null, check skipped). */
  async function listeners(page) {
    if (page.context().browser()?.browserType().name() !== 'chromium') return null;
    const client = await page.context().newCDPSession(page);
    let total = 0;
    for (const expression of ['window', 'document']) {
      const { result } = await client.send('Runtime.evaluate', { expression });
      const { listeners } = await client.send('DOMDebugger.getEventListeners', { objectId: result.objectId });
      total += listeners.length;
    }
    await client.detach();
    return total;
  }

  test('AJAX: repeatedly replacing a product list leaves no listeners or floating elements', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page, '/docs/start/javascript/');
    const card = (i) => `
      <article class="pl-card">
        <button class="pl-button" type="button" data-pl-tooltip="Add to wishlist">♥</button>
        <button class="pl-button" type="button" id="pop-${i}" data-pl-popover="Free shipping over $50" data-pl-popover-options="mode: click">Shipping</button>
        <div class="pl-quantity" data-pl-quantity="min: 1; max: 9"><input class="pl-input" type="number" value="1" aria-label="Quantity"></div>
        <div data-pl-sticky="offset: 20"><span>Price</span></div>
      </article>`;
    const render = async (i) => {
      await page.evaluate(
        ([html, i]) => {
          let list = document.getElementById('products');
          if (!list) {
            list = document.createElement('div');
            list.id = 'products';
            document.querySelector('.docs-content').prepend(list);
          }
          list.innerHTML = html;
          return i;
        },
        [card(i).repeat(3), i],
      );
      await settle(page);
      // A shown tooltip and an open popover create elements outside the list (in body).
      // Hover first: the open popover could cover the tooltip button.
      await page.locator('#products [data-pl-tooltip]').first().hover();
      await expect(page.locator('.pl-tooltip.pl-open')).toHaveCount(1);
      await page.locator(`#pop-${i}`).first().click();
      await expect(page.locator('.pl-popover:popover-open')).toHaveCount(1);
    };

    await render(0);
    const baseline = await listeners(page);
    await expect(page.locator('.pl-popover, .pl-tooltip')).toHaveCount(2);
    for (let i = 1; i <= 5; i++) await render(i);
    expect(await listeners(page), 'listeners on window/document must not grow').toBe(baseline);
    await expect(page.locator('.pl-popover, .pl-tooltip')).toHaveCount(2);
    // Quantity plus/minus buttons exist only in the current list.
    expect(await page.locator('#products .pl-quantity button').count()).toBe(6);

    await page.evaluate(() => document.getElementById('products').remove());
    await settle(page);
    expect(await page.locator('.pl-popover:popover-open').count()).toBe(0);
    expect(errors).toEqual([]);
  });

  test('quantity: a value typed into the author\'s input survives detaching during a request', async ({ page }) => {
    await open(page, '/docs/forms/quantity/');
    const result = await page.evaluate(async () => {
      const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
      const cart = document.createElement('div');
      cart.innerHTML = '<div class="pl-quantity" data-pl-quantity="min: 1; max: 9"><input class="pl-input" type="number" value="1" aria-label="Quantity"></div>';
      document.querySelector('.docs-content').prepend(cart);
      await wait(40);
      const box = cart.firstElementChild;
      const before = window.Plossy.getInstance(box, 'quantity');
      box.querySelector('input').value = '4';
      cart.remove(); // e.g. a cart refreshed with AJAX
      await wait(200);
      const destroyed = window.Plossy.getInstance(box, 'quantity') === null;
      document.querySelector('.docs-content').prepend(cart);
      await wait(40);
      return {
        destroyed,
        same: window.Plossy.getInstance(box, 'quantity') === before,
        value: box.querySelector('input').value,
        buttons: box.querySelectorAll('button').length,
      };
    });
    expect(result).toEqual({ destroyed: true, same: true, value: '4', buttons: 2 });
  });

  test('combobox: a pending request is aborted and a late response never reaches the revived instance', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page, '/docs/forms/combobox/');
    const result = await page.evaluate(async () => {
      const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
      const calls = [];
      const events = [];
      const holder = document.createElement('div');
      holder.innerHTML = '<input class="pl-input" id="t-cb" aria-label="Szukaj produktu">';
      document.querySelector('.docs-content').prepend(holder);
      const input = holder.querySelector('input');
      const combo = window.Plossy.combobox(input, {
        delay: 0,
        // A server that ignores the abort: it answers after 300 ms anyway.
        source: (query, { signal }) => {
          const call = { query, signal };
          calls.push(call);
          return new Promise((resolve) => setTimeout(() => resolve([`${query} — result`]), 300));
        },
      });
      ['pl:error', 'pl:change'].forEach((type) => holder.addEventListener(type, () => events.push(type)));
      const type = (text) => {
        input.value = text;
        input.dispatchEvent(new Event('input', { bubbles: true }));
      };
      input.focus();
      type('old');
      await wait(30); // the "old" query in progress
      holder.remove(); // np. podmiana fragmentu AJAX-em
      await wait(40);
      const abortedOnRemove = calls[0]?.signal.aborted;
      document.querySelector('.docs-content').prepend(holder);
      await wait(40);
      const same = window.Plossy.getInstance(input, 'combobox') === combo;
      input.focus();
      type('new');
      const shown = () => [...holder.querySelectorAll('.pl-combobox-option')].map((o) => o.textContent.trim());
      await wait(240); // the late "old" response has arrived, "new" hasn't yet
      const meanwhile = shown();
      await wait(460);
      const options = shown();
      return { abortedOnRemove, same, meanwhile, options, queries: calls.map((c) => c.query), lastAborted: calls.at(-1).signal.aborted, events };
    });
    expect(result.abortedOnRemove, 'destroy() przerywa zapytanie').toBe(true);
    expect(result.same).toBe(true);
    expect(result.queries).toEqual(['old', 'new']);
    expect(result.lastAborted).toBe(false);
    expect(result.options.join(' | ')).toContain('new — result');
    expect(result.meanwhile, 'late response from the instance\'s previous life').toEqual([]);
    expect(result.options.join(' | ')).not.toContain('old');
    expect(result.events).toEqual([]);
    expect(errors).toEqual([]);
  });

  test('modal: open and removed releases the scroll lock; a detached one returns on show()', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page, '/docs/overlays/modal/');
    await page.evaluate(() => {
      const holder = document.createElement('div');
      holder.id = 'holder';
      holder.innerHTML =
        '<dialog class="pl-modal" id="t-m" data-pl-modal><div class="pl-modal-dialog"><div class="pl-modal-body">Koszyk</div></div></dialog>';
      document.body.append(holder);
    });
    await settle(page);
    // 1) Removing an open dialog (e.g. an AJAX fragment swap) releases the scroll lock.
    await page.evaluate(() => window.Plossy.modal('#t-m').show());
    await expect(page.locator('html')).toHaveClass(/pl-scroll-lock/);
    await page.evaluate(() => {
      window.__m = window.Plossy.getInstance(document.getElementById('t-m'), 'modal');
      document.getElementById('holder').remove();
    });
    await settle(page);
    await expect(page.locator('html')).not.toHaveClass(/pl-scroll-lock/);
    expect(await page.evaluate(() => window.__m.isOpen)).toBe(false);

    // 2) A reference kept in code: show() on a detached dialog revives the same instance.
    await page.evaluate(() => window.__m.show());
    const modal = page.locator('#t-m');
    await expect(modal).toBeVisible();
    expect(await page.evaluate(() => window.Plossy.getInstance(document.getElementById('t-m'), 'modal') === window.__m)).toBe(true);
    await page.keyboard.press('Escape');
    await expect(modal).toBeHidden();
    await expect(page.locator('html')).not.toHaveClass(/pl-scroll-lock/);
    expect(errors).toEqual([]);
  });

  test('SPA: navigating destroys the previous page\'s instances without errors', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page, '/docs/interactive/slider/');
    await page.evaluate(() => {
      window.__old = [...document.querySelectorAll('[data-pl-slider], [data-pl-sticky], [data-pl-scrollspy]')].flatMap((el) =>
        ['slider', 'sticky', 'scrollspy'].map((name) => window.Plossy.getInstance(el, name)).filter(Boolean),
      );
    });
    expect(await page.evaluate(() => window.__old.length)).toBeGreaterThan(0);
    for (const path of ['/docs/forms/combobox/', '/docs/overlays/popover/', '/docs/interactive/sortable/']) {
      await page.locator(`.docs-sidebar a[href="${path}"]`).click();
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await settle(page);
    }
    const leftovers = await page.evaluate(() =>
      window.__old.filter((instance) => instance._cleanup.length || window.Plossy.getInstance(instance.el, instance.constructor.componentName)).length,
    );
    expect(leftovers, 'instances of the previous page should be destroyed').toBe(0);
    expect(errors).toEqual([]);
  });
});

test('ClientRouter: link navigation and browser history keep the current appearance and clean up views', async ({ page }) => {
  const errors = watchErrors(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const slider = '/docs/interactive/slider/';
  const combobox = '/docs/forms/combobox/';
  await open(page, slider);
  await page.evaluate(() => {
    window.routerLoads = [];
    window.previousWidgets = [];
    document.addEventListener('astro:page-load', () => window.routerLoads.push(location.pathname));
  });
  const html = page.locator('html');
  const theme = page.locator('[data-docs-theme]');
  const style = page.locator('.docs-style-btn');
  const chooseStyle = async (preset, label) => {
    await style.click();
    await page.locator(`.docs-style-drop [data-docs-style="${preset}"]`).click();
    await expect(style).toContainText(label);
    await expect(html).toHaveAttribute('data-pl-style', preset);
  };
  const retainWidget = async (name) => {
    await expect.poll(() => page.evaluate((component) => {
      const node = document.querySelector(`.docs-preview [data-pl-${component}]`);
      const instance = node && window.Plossy.getInstance(node, component);
      if (!instance) return false;
      window.previousWidgets.push({ instance, name: component, node });
      return true;
    }, name)).toBe(true);
  };
  const expectRoute = async (path, loads, preset) => {
    await expect.poll(() => page.evaluate(() => window.routerLoads)).toEqual(loads);
    await expect(page).toHaveURL(new RegExp(`${path}(?:\\?.*)?$`));
    await expect(html).toHaveAttribute('data-pl-style', preset);
    await expect(html).toHaveAttribute('data-pl-theme', 'dark');
    await expect(theme).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => page.evaluate(() => window.previousWidgets.every(({ node, instance, name }) =>
      !node.isConnected && !instance._cleanup.length && !window.Plossy.getInstance(node, name),
    ))).toBe(true);
  };

  await theme.click();
  await expect(theme).toHaveAttribute('aria-pressed', 'true');
  await chooseStyle('paper', 'Paper');
  await retainWidget('slider');
  await page.locator(`.docs-sidebar a[href="${combobox}"]`).click();
  await expectRoute(combobox, [combobox], 'paper');
  await chooseStyle('flat', 'Flat');
  await retainWidget('combobox');

  await page.goBack();
  await expectRoute(slider, [combobox, slider], 'flat');
  await retainWidget('slider');
  await page.goForward();
  await expectRoute(combobox, [combobox, slider, combobox], 'flat');
  await expect(page.locator('.docs-preview [data-pl-combobox]').first()).toBeAttached();
  expect(errors).toEqual([]);
});


/** Component pages with JS: detaching and re-inserting content neither duplicates DOM nor throws. */
const JS_PAGES = [
  'elements/alert', 'elements/countdown', 'elements/icon', 'elements/totop',
  'forms/combobox', 'forms/datepicker', 'forms/form', 'forms/otp-input', 'forms/password-strength', 'forms/quantity',
  'forms/range', 'forms/rating', 'forms/upload', 'forms/validation',
  'interactive/accordion', 'interactive/counter', 'interactive/filter', 'interactive/height-match', 'interactive/parallax',
  'interactive/scroll', 'interactive/scrollspy', 'interactive/slider', 'interactive/slideshow', 'interactive/sortable',
  'interactive/spotlight', 'interactive/sticky', 'interactive/switcher', 'interactive/toggle', 'interactive/video',
  'navigation/nav', 'navigation/navbar',
  'overlays/drop', 'overlays/lightbox', 'overlays/modal', 'overlays/notification', 'overlays/offcanvas', 'overlays/popover', 'overlays/tooltip',
];

test.describe('remounting on component pages', () => {
  test.use({ reducedMotion: 'reduce' });
  for (const path of JS_PAGES) {
    test(`/docs/${path}/: content detached and re-inserted looks the same`, async ({ page }) => {
      const errors = watchErrors(page);
      await open(page, `/docs/${path}/`);
      const result = await page.evaluate(async () => {
        const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
        const content = document.querySelector('.docs-content');
        // The countdown changes digits over time — skip its inside.
        const shape = () =>
          [...content.querySelectorAll('*')]
            .filter((el) => !el.parentElement.closest('[data-pl-countdown]'))
            .map((el) => el.tagName + (el.getAttribute('aria-describedby')?.split(' ').length ?? ''))
            .join(' ');
        await wait(300);
        const before = shape();
        const parent = content.parentNode;
        const next = content.nextSibling;
        content.remove();
        await wait(60);
        parent.insertBefore(content, next);
        await wait(300);
        return { before, after: shape() };
      });
      expect(result.after.split(' ').length, 'element count after remounting').toBe(result.before.split(' ').length);
      expect(result.after).toBe(result.before);
      expect(errors).toEqual([]);
    });
  }
});

// Regressions from an independent 0.5.0 code review — each case was reproduced in Chromium before the fix.
test.describe('lifecycle — code review regressions', () => {
  /** Registers a `faulty` component: a window listener, then an optional exception in init() / destroy(). */
  async function faulty(page) {
    await open(page, '/docs/start/javascript/');
    await page.evaluate(() => {
      const state = (window.__faulty = { ping: 0, failInit: false, failAsync: false, failDestroy: false, instance: null });
      class Faulty extends window.Plossy.Component {
        init() {
          state.instance = this;
          this.on(window, 'faulty-ping', () => state.ping++);
          if (state.failInit) throw new Error('init failed');
          if (state.failAsync) return Promise.reject(new Error('async init failed'));
        }
        destroy() {
          if (state.failDestroy) throw new Error('destroy failed'); // before super.destroy()
          super.destroy();
        }
      }
      window.Plossy.register('faulty', Faulty);
      window.fping = () => window.dispatchEvent(new Event('faulty-ping'));
    });
  }
  const pings = (page) => page.evaluate(() => (window.fping(), window.__faulty.ping));

  test('core: an exception in init() rolls back the instance — no registry entry and no active listeners', async ({ page }) => {
    await faulty(page);
    const result = await page.evaluate(async () => {
      window.__faulty.failInit = true;
      const el = document.createElement('div');
      el.setAttribute('data-pl-faulty', '');
      document.body.append(el); // auto-init → the exception is reported in the console
      await new Promise((resolve) => setTimeout(resolve, 50));
      let thrown = false;
      try {
        window.Plossy.faulty(document.createElement('div')); // from code → the exception reaches the caller
      } catch {
        thrown = true;
      }
      return { registered: window.Plossy.getInstance(el, 'faulty'), aborted: window.__faulty.instance.signal.aborted, thrown };
    });
    expect(result).toEqual({ registered: null, aborted: true, thrown: true });
    expect(await pings(page), 'listeners attached before the exception are removed').toBe(0);
  });

  test('core: an exception in init() during remount (wake) is rolled back too', async ({ page }) => {
    await faulty(page);
    await page.evaluate(async () => {
      const el = (window.__el = document.createElement('div'));
      el.setAttribute('data-pl-faulty', '');
      document.body.append(el);
      await new Promise((resolve) => setTimeout(resolve, 50));
      el.remove(); // automatic destroy(), the instance waits for the return
      await new Promise((resolve) => setTimeout(resolve, 50));
      window.__faulty.failInit = true;
      document.body.append(el); // wake() → init() rzuca
      await new Promise((resolve) => setTimeout(resolve, 50));
    });
    expect(await page.evaluate(() => window.Plossy.getInstance(window.__el, 'faulty'))).toBeNull();
    expect(await pings(page)).toBe(0);
  });

  test('core: a rejected promise from an async init() rolls back the instance', async ({ page }) => {
    await faulty(page);
    await page.evaluate(async () => {
      window.__faulty.failAsync = true;
      const el = (window.__el = document.createElement('div'));
      el.setAttribute('data-pl-faulty', '');
      document.body.append(el);
      await new Promise((resolve) => setTimeout(resolve, 80));
    });
    expect(await page.evaluate(() => window.Plossy.getInstance(window.__el, 'faulty'))).toBeNull();
    expect(await pings(page)).toBe(0);
  });

  test('core: an exception in an overridden destroy() before super.destroy() does not block base cleanup', async ({ page }) => {
    await faulty(page);
    const result = await page.evaluate(async () => {
      const el = document.createElement('div');
      document.body.append(el);
      const instance = window.Plossy.faulty(el);
      window.__faulty.failDestroy = true;
      let thrown = false;
      try {
        instance.destroy();
      } catch {
        thrown = true;
      }
      return { thrown, registered: window.Plossy.getInstance(el, 'faulty'), aborted: instance.signal.aborted };
    });
    expect(result).toEqual({ thrown: true, registered: null, aborted: true });
    expect(await pings(page), 'window listener removed').toBe(0);
  });

  test('alert: closing interrupted by detaching does not remove the revived alert', async ({ page }) => {
    await open(page, '/docs/elements/alert/');
    const result = await page.evaluate(async () => {
      const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
      const box = document.createElement('div');
      box.innerHTML = '<div class="pl-alert" data-pl-alert="duration: 400"><div class="pl-alert-body">Test</div></div>';
      document.body.append(box);
      await wait(50);
      const el = box.firstElementChild;
      const instance = window.Plossy.alert(el);
      instance.close(); // animacja zamykania trwa 400 ms
      await wait(60);
      el.remove(); // automatic destroy() during the animation
      await wait(60);
      box.append(el); // return — the same instance, clean
      await wait(600); // the old animation and its continuation are long finished
      return {
        connected: el.isConnected,
        hidden: el.hidden,
        leaving: el.classList.contains('pl-alert-leave'),
        same: window.Plossy.getInstance(el, 'alert') === instance,
      };
    });
    expect(result).toEqual({ connected: true, hidden: false, leaving: false, same: true });
  });

  test('modal: show() and hide() on an explicitly destroyed instance do nothing; a dormant instance still returns', async ({ page }) => {
    await open(page, '/docs/overlays/modal/');
    const result = await page.evaluate(async () => {
      const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
      const make = () => {
        const dialog = document.createElement('dialog');
        dialog.className = 'pl-modal';
        dialog.innerHTML = '<div class="pl-modal-dialog"><div class="pl-modal-body">Test</div></div>';
        document.body.append(dialog);
        return dialog;
      };
      // Explicitly destroyed.
      const dead = make();
      const instance = window.Plossy.modal(dead);
      instance.destroy();
      await instance.show();
      await instance.hide();
      await wait(400);
      const explicit = { open: dead.open, closing: dead.classList.contains('pl-closing'), state: instance.state };
      dead.remove();
      // Explicitly destroyed and detached — show() doesn't put it back into the document.
      const detached = make();
      const gone = window.Plossy.modal(detached);
      detached.remove();
      gone.destroy();
      await gone.show();
      const detachedResult = { connected: detached.isConnected, open: detached.open };
      // Dormant automatically (detached) — show() revives the same instance.
      const sleeping = make();
      const revived = window.Plossy.modal(sleeping);
      sleeping.remove();
      await wait(60);
      await revived.show();
      const auto = { open: sleeping.open, same: window.Plossy.getInstance(sleeping, 'modal') === revived };
      await revived.hide();
      return { explicit, detachedResult, auto, closedAfter: !sleeping.open };
    });
    expect(result.detachedResult).toEqual({ connected: false, open: false });
    expect(result.explicit).toEqual({ open: false, closing: false, state: 'closed' });
    expect(result.auto).toEqual({ open: true, same: true });
    expect(result.closedAfter).toBe(true);
  });

  test('toggle: hiding interrupted by detaching does not hide a target shown after return', async ({ page }) => {
    await open(page, '/docs/interactive/toggle/');
    const result = await page.evaluate(async () => {
      const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
      const box = document.createElement('div');
      box.innerHTML =
        '<button type="button" id="t-btn" data-pl-toggle="target: #t-target; animation: pl-animation-fade">x</button>' +
        '<div id="t-target" style="animation-duration: 400ms">cel</div>';
      document.body.append(box);
      await wait(50);
      const button = document.getElementById('t-btn');
      const target = document.getElementById('t-target');
      button.click(); // start ukrywania (animacja)
      await wait(60);
      button.remove(); // destroy() of the toggle midway
      await wait(60);
      box.prepend(button); // return
      await wait(30);
      target.hidden = false; // target shown again
      await wait(600);
      return { hidden: target.hidden };
    });
    expect(result.hidden).toBe(false);
  });
});

test('configure(): new options on the same instance, old resources released', async ({ page }) => {
  await probe(page);
  const result = await page.evaluate(() => {
    const box = document.getElementById('box');
    const first = window.Plossy.probe(box, { label: 'pierwsza', size: 1 });
    const same = first.configure({ label: 'druga' });
    window.ping();
    return {
      same: same === first,
      stillRegistered: window.Plossy.getInstance(box, 'probe') === first,
      label: first.options.label,
      size: first.options.size,
      signalFresh: !first.signal.aborted,
    };
  });
  // Same instance, options merged (size kept), one restart.
  expect(result).toEqual({ same: true, stillRegistered: true, label: 'druga', size: 1, signalFresh: true });
  // init ×2 (start + configure), destroy ×1 (before restart), only one window listener (ping = 1).
  expect(await log(page)).toMatchObject({ init: 2, destroy: 1, ping: 1 });
});

test('calling again with options on a running component: console warning, instance unchanged', async ({ page }) => {
  await probe(page);
  const warnings = [];
  page.on('console', (message) => message.type() === 'warning' && warnings.push(message.text()));
  const result = await page.evaluate(() => {
    const box = document.getElementById('box');
    const first = window.Plossy.probe(box, { label: 'pierwsza' });
    const again = window.Plossy.probe(box, { label: 'zignorowana' });
    window.Plossy.probe(box); // no options — no warning
    return { same: again === first, label: first.options.label, version: window.Plossy.version };
  });
  expect(result.same).toBe(true);
  expect(result.label).toBe('pierwsza');
  expect(result.version).toMatch(/^\d+\.\d+\.\d+/);
  expect(warnings).toHaveLength(1);
  expect(warnings[0]).toContain('configure(options)');
});

test.describe('lifecycle — restoring the DOM and state', () => {
  test('counter: detach and return reads the same number and restores the original content on destroy', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page, '/docs/interactive/counter/');
    const result = await page.evaluate(async () => {
      const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
      const box = document.createElement('div');
      box.innerHTML = '<span id="t-counter" data-pl-counter="duration: 50">1,250</span>';
      document.body.prepend(box);
      await wait(300);
      const el = document.getElementById('t-counter');
      const instance = window.Plossy.getInstance(el, 'counter');
      const first = instance.to;
      el.remove();
      await wait(60); // destroyed after the task, original content back
      const detachedText = el.textContent;
      box.append(el);
      await wait(300);
      const again = window.Plossy.getInstance(el, 'counter');
      const second = again.to;
      const label = el.lastElementChild?.textContent;
      again.destroy();
      return { first, second, detachedText, label, same: again === instance, afterDestroy: el.innerHTML };
    });
    expect(result).toEqual({ first: 1250, second: 1250, detachedText: '1,250', label: '1,250', same: true, afterDestroy: '1,250' });
    expect(errors).toEqual([]);
  });

  test('counter: invalid decimals, duration and delay neither throw nor hang', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page, '/docs/interactive/counter/');
    const result = await page.evaluate(async () => {
      const box = document.createElement('div');
      box.innerHTML = '<span id="t-bad" data-pl-counter="to: 42; decimals: abc; duration: -500; delay: -1; autostart: false">0</span>';
      document.body.prepend(box);
      await new Promise((resolve) => setTimeout(resolve, 50));
      const instance = window.Plossy.getInstance(document.getElementById('t-bad'), 'counter');
      let completed = false;
      instance.el.addEventListener('pl:complete', () => (completed = true));
      instance.start();
      await new Promise((resolve) => setTimeout(resolve, 100));
      return { completed, text: instance.el.firstElementChild.textContent };
    });
    expect(result).toEqual({ completed: true, text: '42' });
    // The three wrong values are reported, and nothing else.
    expect(errors.map((text) => text.replace(/ JSHandle@node$/, ''))).toEqual([
      'console: [Plossy] counter: "duration" must be between 0 and 600000 — got -500, using 0.',
      'console: [Plossy] counter: "delay" must be between 0 and 600000 — got -1, using 0.',
      'console: [Plossy] counter: "decimals" must be a number — got "abc", using 0.',
    ]);
  });
});

test.describe('lifecycle — range', () => {
  test('range: destroy() removes the wrapper it created; remount rebuilds it; ticks are capped', async ({ page }) => {
    const errors = watchErrors(page);
    await open(page, '/docs/forms/range/');
    const result = await page.evaluate(async () => {
      const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
      const box = document.createElement('div');
      box.innerHTML = '<input class="pl-range" id="t-range" type="range" min="0" max="10" value="4" aria-label="Volume" data-pl-range="tooltip: true; ticks: 99999">';
      document.body.prepend(box);
      await wait(60);
      const input = document.getElementById('t-range');
      const wrapped = input.parentElement.classList.contains('pl-range-wrap');
      const ticks = box.querySelectorAll('.pl-range-ticks span').length;
      // Detach and return: the same instance, a fresh wrapper, no duplicates.
      box.remove();
      await wait(60);
      const detachedHtml = box.innerHTML;
      document.body.prepend(box);
      await wait(60);
      const wrappers = box.querySelectorAll('.pl-range-wrap').length;
      const bubbles = box.querySelectorAll('.pl-range-bubble').length;
      window.Plossy.getInstance(input, 'range').destroy();
      return { wrapped, ticks, detachedUnwrapped: !detachedHtml.includes('pl-range-wrap'), wrappers, bubbles, afterDestroy: box.querySelectorAll('.pl-range-wrap, .pl-range-bubble, .pl-range-ticks').length, inputBack: input.parentElement === box };
    });
    expect(result).toEqual({ wrapped: true, ticks: 101, detachedUnwrapped: true, wrappers: 1, bubbles: 1, afterDestroy: 0, inputBack: true });
    // The capped value is reported each time the component starts, and nothing else is.
    expect(errors.length).toBeGreaterThan(0);
    expect([...new Set(errors.map((text) => text.replace(/ JSHandle@node$/, '')))]).toEqual(['console: [Plossy] range: "ticks" must be between 0 and 101 — got 99999, using 101.']);
  });
});

test.describe('register() and factories', () => {
  test('register() rejects name clashes and invalid input; same class twice is fine', async ({ page }) => {
    await open(page, '/docs/start/javascript/');
    const result = await page.evaluate(() => {
      const { Plossy } = window;
      class Widget extends Plossy.Component {}
      class Other extends Plossy.Component {}
      const attempt = (fn) => {
        try {
          fn();
          return 'ok';
        } catch (error) {
          return error.message;
        }
      };
      return {
        first: attempt(() => Plossy.register('t-widget', Widget)),
        again: attempt(() => Plossy.register('t-widget', Widget)),
        other: attempt(() => Plossy.register('t-widget', Other)),
        builtIn: attempt(() => Plossy.register('modal', Other)),
        reserved: attempt(() => Plossy.register('version', Other)),
        util: attempt(() => Plossy.register('util', Other)),
        invalid: attempt(() => Plossy.register('My Widget', Other)),
        notClass: attempt(() => Plossy.register('t-plain', class {})),
        versionIntact: typeof Plossy.version === 'string',
        factory: typeof Plossy.tWidget,
      };
    });
    expect(result.first).toBe('ok');
    expect(result.again).toBe('ok');
    expect(result.other).toContain('already registered');
    expect(result.builtIn).toContain('already registered');
    expect(result.reserved).toContain('would replace Plossy.version');
    expect(result.util).toContain('would replace Plossy.util');
    expect(result.invalid).toContain('invalid name');
    expect(result.notClass).toContain('must be a class extending');
    expect(result.versionIntact).toBe(true);
    expect(result.factory).toBe('function');
  });

  test('a factory with new options on a dormant instance warns that they were ignored', async ({ page }) => {
    await open(page, '/docs/overlays/modal/');
    const warnings = [];
    page.on('console', (message) => message.type() === 'warning' && warnings.push(message.text()));
    const same = await page.evaluate(async () => {
      const dialog = document.createElement('dialog');
      dialog.className = 'pl-modal';
      document.body.append(dialog);
      const first = window.Plossy.modal(dialog, { stack: false });
      dialog.remove();
      await new Promise((resolve) => setTimeout(resolve, 40)); // destroyed, dormant
      const again = window.Plossy.modal(dialog, { stack: true });
      return again === first && again.options.stack === false;
    });
    expect(same).toBe(true);
    expect(warnings.some((w) => w.includes('revived with its previous options'))).toBe(true);
  });
});

test('toggleHeight() keeps the element\'s own overflow, also when interrupted', async ({ page }) => {
  await open(page, '/docs/start/javascript/');
  const result = await page.evaluate(async () => {
    const { toggleHeight } = window.Plossy.util;
    const el = document.createElement('div');
    el.style.overflow = 'auto';
    el.innerHTML = '<p style="height:200px">content</p>';
    document.body.append(el);
    const during = (toggleHeight(el, false, { duration: 200 }), el.style.overflow);
    await new Promise((resolve) => setTimeout(resolve, 50));
    await toggleHeight(el, true, { duration: 100 }); // interrupts the first animation
    const afterInterrupted = el.style.overflow;
    await toggleHeight(el, false, { duration: 0 });
    const afterInstant = el.style.overflow;
    el.remove();
    return { during, afterInterrupted, afterInstant };
  });
  expect(result).toEqual({ during: 'hidden', afterInterrupted: 'auto', afterInstant: 'auto' });
});
