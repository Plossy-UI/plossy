// Bootstrap adapter (plossy.bootstrap.js): Bootstrap 4 / 5 markup runs without Bootstrap.
import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

const ASSETS = '<link rel="stylesheet" href="/dist/plossy.bootstrap.min.css"><script src="/dist/plossy.bootstrap.min.js"></script>';
const RECORD = `<script>
  window.events = [];
  for (const kind of ['modal', 'offcanvas', 'dropdown', 'collapse', 'tab'])
    for (const type of ['show', 'shown', 'hide', 'hidden'])
      document.addEventListener(type + '.bs.' + kind, (event) => window.events.push(event.type));
</script>`;

const open = (page, body) => bare(page, ASSETS + RECORD + body);
const events = (page) => page.evaluate(() => window.events);

test('Bootstrap 4 CSS aliases are isolated and physical spacing keeps its side in RTL', async ({ page }) => {
  const errors = await bare(page, `
    <div id="host" style="width: 300px">
      <a href="#" id="skip" class="sr-only sr-only-focusable">Skip</a>
      <div id="margins" class="ml-2 mr-4 text-left">Margins</div>
      <div id="logical" class="ms-2 me-4">Logical</div>
      <div class="row no-gutters"><div class="col" id="column">No gutters</div></div>
      <select class="custom-select custom-select-sm" id="select"><option>Choose</option></select>
      <button class="btn btn-block" id="block">Block</button>
    </div>
  `);
  const margins = page.locator('#margins');
  await expect(margins).toHaveCSS('margin-left', '0px');
  await expect(page.locator('#skip')).not.toHaveCSS('position', 'absolute');
  await page.addStyleTag({ url: '/dist/plossy.bootstrap.min.css' });
  const size = await page.evaluate(() => {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    return { two: rem / 2 + 'px', four: rem * 1.5 + 'px' };
  });
  await expect(page.locator('#skip')).toHaveCSS('position', 'absolute');
  await page.keyboard.press('Tab');
  await expect(page.locator('#skip')).toBeFocused();
  await expect(page.locator('#skip')).not.toHaveCSS('position', 'absolute');
  for (const dir of ['ltr', 'rtl']) {
    await page.evaluate((dir) => { document.documentElement.dir = dir; }, dir);
    await expect(margins).toHaveCSS('margin-left', size.two);
    await expect(margins).toHaveCSS('margin-right', size.four);
    await expect(margins).toHaveCSS('text-align', 'left');
    await expect(page.locator('#logical')).toHaveCSS('margin-left', dir === 'ltr' ? size.two : size.four);
  }
  await expect(page.locator('#column')).toHaveCSS('padding-left', '0px');
  await expect(page.locator('#column')).toHaveCSS('padding-right', '0px');
  await expect(page.locator('#select')).toHaveCSS('appearance', 'none');
  await expect(page.locator('#block')).toHaveCSS('width', '300px');
  expect(errors).toEqual([]);
});

test('Bootstrap primary button aliases use the foreground of their variant on hover', async ({ page }) => {
  await open(page, `<main data-pl-theme="light" data-pl-style="soft" data-pl-accent="custom"
    style="--pl-accent-l:.32; --pl-accent-c:0; --pl-accent-h:0">
    <style>button { transition: none !important; }</style>
    <button class="btn btn-primary">Solid</button>
    <button class="btn btn-outline-primary">Outline</button>
    <button class="btn btn-primary btn-link">Link</button>
  </main>`);
  const foregrounds = {
    Solid: 'var(--pl-on-primary-hover)',
    Outline: 'color-mix(in oklab, var(--pl-primary-text) 85%, var(--pl-text))',
    Link: 'var(--pl-primary-text)',
  };
  for (const [label, expectedColor] of Object.entries(foregrounds)) {
    const button = page.getByRole('button', { name: label });
    await button.hover();
    const colors = await button.evaluate((element, expectedColor) => {
      const sample = document.createElement('span');
      sample.style.color = expectedColor;
      element.append(sample);
      return { actual: getComputedStyle(element).color, expected: getComputedStyle(sample).color };
    }, expectedColor);
    expect(colors.actual).toBe(colors.expected);
  }
});

test('modal: opens from data-bs-toggle, closes with Esc, fires events and returns focus', async ({ page }) => {
  const errors = await open(
    page,
    `<button id="open" data-bs-toggle="modal" data-bs-target="#m">Open</button>
     <div class="modal fade" id="m" tabindex="-1"><div class="modal-dialog"><div class="modal-content">
       <div class="modal-header"><h5 class="modal-title">Title</h5><button id="x" type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div>
       <div class="modal-body">Body</div>
     </div></div></div>`,
  );
  const modal = page.locator('#m');
  await expect(modal).toBeHidden();
  await page.click('#open');
  await expect(modal).toBeVisible();
  await expect(modal).toHaveClass(/show/);
  await expect(modal).toHaveAttribute('aria-modal', 'true');
  await expect(page.locator('.modal-backdrop')).toHaveCount(1);
  await expect.poll(() => events(page)).toEqual(['show.bs.modal', 'shown.bs.modal']);

  await page.keyboard.press('Escape');
  await expect(modal).toBeHidden();
  await expect(page.locator('.modal-backdrop')).toHaveCount(0);
  await expect(page.locator('#open')).toBeFocused();
  await expect.poll(() => events(page)).toEqual(['show.bs.modal', 'shown.bs.modal', 'hide.bs.modal', 'hidden.bs.modal']);

  await page.click('#open');
  await expect(modal).toBeVisible();
  await page.click('#x');
  await expect(modal).toBeHidden();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe('');
  expect(errors).toEqual([]);
});

test('modal: static backdrop stays open, preventDefault() on show cancels, API works', async ({ page }) => {
  const errors = await open(
    page,
    `<div class="modal" id="m" data-bs-backdrop="static"><div class="modal-dialog"><div class="modal-content"><div class="modal-body">Body</div></div></div></div>`,
  );
  const modal = page.locator('#m');
  await page.evaluate(() => bootstrap.Modal.getOrCreateInstance('#m').show());
  await expect(modal).toBeVisible();
  await page.mouse.click(5, 5);
  await expect(modal).toBeVisible();
  expect(await page.evaluate(() => bootstrap.Modal.getInstance(document.querySelector('#m')) !== null)).toBe(true);

  await page.evaluate(() => bootstrap.Modal.getInstance('#m').hide());
  await expect(modal).toBeHidden();
  await page.evaluate(() => {
    document.querySelector('#m').addEventListener('show.bs.modal', (event) => event.preventDefault());
    bootstrap.Modal.getInstance('#m').show();
  });
  await expect(modal).toBeHidden();
  expect(errors).toEqual([]);
});

test('collapse: toggles, keeps the trigger in sync and closes siblings with data-bs-parent', async ({ page }) => {
  const errors = await open(
    page,
    `<div class="accordion" id="acc">
       <div class="accordion-item"><h2 class="accordion-header"><button id="b1" class="accordion-button" type="button" data-bs-toggle="collapse" data-bs-target="#c1" aria-expanded="true">One</button></h2>
         <div id="c1" class="accordion-collapse collapse show" data-bs-parent="#acc"><div class="accordion-body">1</div></div></div>
       <div class="accordion-item"><h2 class="accordion-header"><button id="b2" class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#c2" aria-expanded="false">Two</button></h2>
         <div id="c2" class="accordion-collapse collapse" data-bs-parent="#acc"><div class="accordion-body">2</div></div></div>
     </div>`,
  );
  await expect(page.locator('#c2')).toBeHidden();
  await page.click('#b2');
  await expect(page.locator('#c2')).toHaveClass(/collapse show/);
  await expect(page.locator('#c1')).not.toHaveClass(/show/);
  await expect(page.locator('#c1')).toBeHidden();
  await expect(page.locator('#b2')).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#b2')).not.toHaveClass(/collapsed/);
  await expect(page.locator('#b1')).toHaveClass(/collapsed/);
  await expect.poll(() => events(page).then((list) => list.filter((name) => name.startsWith('shown') || name.startsWith('hidden')).sort())).toEqual(['hidden.bs.collapse', 'shown.bs.collapse']);
  expect(errors).toEqual([]);
});

test('dropdown: opens, moves with arrow keys, closes on an outside click and Esc', async ({ page }) => {
  const errors = await open(
    page,
    `<div class="dropdown"><button id="d" class="btn dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false">Menu</button>
       <ul class="dropdown-menu"><li><a id="i1" class="dropdown-item" href="#">One</a></li><li><a id="i2" class="dropdown-item" href="#">Two</a></li></ul></div>
     <p id="outside">Outside</p>`,
  );
  const menu = page.locator('.dropdown-menu');
  await expect(menu).toBeHidden();
  await page.click('#d');
  await expect(menu).toBeVisible();
  await expect(page.locator('#d')).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('#i1')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('#i2')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(page.locator('#d')).toBeFocused();

  await page.click('#d');
  await expect(menu).toBeVisible();
  await page.click('#outside');
  await expect(menu).toBeHidden();
  expect(await events(page)).toEqual(['show.bs.dropdown', 'shown.bs.dropdown', 'hide.bs.dropdown', 'hidden.bs.dropdown', 'show.bs.dropdown', 'shown.bs.dropdown', 'hide.bs.dropdown', 'hidden.bs.dropdown']);
  expect(errors).toEqual([]);
});

test('tabs: switch panes, set ARIA and report relatedTarget; Bootstrap 4 attributes work too', async ({ page }) => {
  const errors = await open(
    page,
    `<ul class="nav nav-tabs" role="tablist">
       <li class="nav-item"><button id="t1" class="nav-link active" data-bs-toggle="tab" data-bs-target="#p1" type="button" role="tab" aria-selected="true">One</button></li>
       <li class="nav-item"><a id="t2" class="nav-link" data-toggle="tab" href="#p2" role="tab" aria-selected="false">Two</a></li>
     </ul>
     <div class="tab-content"><div class="tab-pane fade show active" id="p1">1</div><div class="tab-pane fade" id="p2">2</div></div>`,
  );
  await page.evaluate(() => {
    document.addEventListener('shown.bs.tab', (event) => (window.related = event.relatedTarget?.id));
  });
  await expect(page.locator('#p2')).toBeHidden();
  await page.click('#t2');
  await expect(page.locator('#p2')).toBeVisible();
  await expect(page.locator('#p1')).toBeHidden();
  await expect(page.locator('#t2')).toHaveClass(/active/);
  await expect(page.locator('#t2')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#t1')).toHaveAttribute('aria-selected', 'false');
  expect(await page.evaluate(() => window.related)).toBe('t1');
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#p1')).toBeVisible();
  expect(errors).toEqual([]);
});

test('offcanvas: opens from a trigger and closes from data-bs-dismiss and the backdrop', async ({ page }) => {
  const errors = await open(
    page,
    `<button id="open" data-bs-toggle="offcanvas" data-bs-target="#o">Open</button>
     <div class="offcanvas offcanvas-start" id="o" tabindex="-1"><div class="offcanvas-header"><h5 class="offcanvas-title">Menu</h5>
       <button id="x" type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button></div><div class="offcanvas-body">Body</div></div>`,
  );
  const panel = page.locator('#o');
  await expect(panel).toBeHidden();
  await page.click('#open');
  await expect(panel).toBeVisible();
  await page.click('#x');
  await expect(panel).toBeHidden();
  await page.click('#open');
  await expect(panel).toBeVisible();
  await page.locator('.offcanvas-backdrop').click({ position: { x: 600, y: 300 } });
  await expect(panel).toBeHidden();
  await expect(page.locator('.offcanvas-backdrop')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('tooltip and popover: work from the attribute alone and through the API', async ({ page }) => {
  const errors = await open(
    page,
    `<p style="margin: 120px;"><button id="tip" title="Hint" data-bs-toggle="tooltip">i</button>
     <button id="pop" data-bs-toggle="popover" data-bs-title="Title" data-bs-content="<b>Body</b>">Open</button>
     <button id="manual">Manual</button></p>`,
  );
  await page.hover('#tip');
  const tip = page.locator('.tooltip');
  await expect(tip).toHaveClass(/show/);
  await expect(tip.locator('.tooltip-inner')).toHaveText('Hint');
  expect(await page.evaluate(() => document.querySelector('#tip').getAttribute('aria-describedby'))).toBe(await tip.getAttribute('id'));
  await page.hover('#manual');
  await expect(tip).toHaveCount(0);

  await page.click('#pop');
  const pop = page.locator('.popover');
  await expect(pop.locator('.popover-header')).toHaveText('Title');
  // Content from a data attribute is text, never HTML.
  await expect(pop.locator('.popover-body')).toHaveText('<b>Body</b>');
  await page.click('#pop');
  await expect(pop).toHaveCount(0);

  await page.evaluate(() => {
    window.seen = [];
    const el = document.querySelector('#manual');
    for (const type of ['show', 'shown', 'hide', 'hidden']) el.addEventListener(`${type}.bs.tooltip`, (event) => window.seen.push(event.type));
    new bootstrap.Tooltip(el, { title: 'By hand', placement: 'bottom' }).show();
  });
  await expect(page.locator('.tooltip')).toHaveAttribute('data-side', 'bottom');
  await expect.poll(() => page.evaluate(() => window.seen)).toContain('shown.bs.tooltip');
  await page.evaluate(() => bootstrap.Tooltip.getInstance('#manual').hide());
  await expect(page.locator('.tooltip')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => window.seen)).toEqual(['show.bs.tooltip', 'shown.bs.tooltip', 'hide.bs.tooltip', 'hidden.bs.tooltip']);
  expect(errors).toEqual([]);
});

test('tooltip delay combines hover and focus and cancels superseded timers', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install();
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1000)));
  const errors = await open(page, `<div style="padding: 48px"><button id="tip" data-bs-toggle="tooltip"
    data-bs-title="Delayed" data-bs-delay='{"show":100,"hide":200}'>Trigger</button><button id="outside">Outside</button></div>`);
  const tip = page.locator('.tooltip');
  const trigger = page.locator('#tip');
  await trigger.dispatchEvent('mouseover');
  await page.clock.runFor(90);
  await trigger.dispatchEvent('mouseleave');
  await page.clock.runFor(20);
  await expect(tip).toHaveCount(0);

  await trigger.focus();
  await trigger.dispatchEvent('mouseenter');
  await page.clock.runFor(99);
  await expect(tip).toHaveCount(0);
  await page.clock.runFor(1);
  await expect(tip).toBeVisible();
  await trigger.dispatchEvent('mouseleave');
  await page.clock.runFor(200);
  await expect(tip).toBeVisible();
  await page.locator('#outside').focus();
  await page.clock.runFor(199);
  await expect(tip).toBeVisible();
  await trigger.focus();
  await page.clock.runFor(1);
  await expect(tip).toBeVisible();
  await page.locator('#outside').focus();
  await page.clock.runFor(200);
  await expect(tip).toHaveCount(0);
  await expect(trigger).not.toHaveAttribute('aria-describedby');
  expect(errors).toEqual([]);
});

test('disabling a tooltip cancels a pending show and preserves a pending hide', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install();
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1000)));
  const errors = await open(page, '<div style="padding: 48px"><button id="tip">Trigger</button></div>');
  const trigger = page.locator('#tip');
  const tip = page.locator('.tooltip');
  await page.evaluate(() => {
    new bootstrap.Tooltip('#tip', { title: 'Delayed', trigger: 'hover', delay: { show: 100, hide: 200 } });
  });
  await trigger.dispatchEvent('mouseenter');
  await page.clock.runFor(90);
  await page.evaluate(() => bootstrap.Tooltip.getInstance('#tip').disable());
  await page.clock.runFor(20);
  await expect(tip).toHaveCount(0);

  await page.evaluate(() => bootstrap.Tooltip.getInstance('#tip').enable());
  await trigger.dispatchEvent('mouseenter');
  await page.clock.runFor(100);
  await expect(tip).toBeVisible();
  await trigger.dispatchEvent('mouseleave');
  await page.clock.runFor(50);
  await page.evaluate(() => {
    const tooltip = bootstrap.Tooltip.getInstance('#tip');
    tooltip.disable();
    tooltip.show();
  });
  await page.clock.runFor(149);
  await expect(tip).toBeVisible();
  await page.clock.runFor(1);
  await expect(tip).toHaveCount(0);
  await expect(trigger).not.toHaveAttribute('aria-describedby');
  await trigger.dispatchEvent('mouseenter');
  await page.clock.runFor(100);
  await expect(tip).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('popover delay handles click, explicit API, disposal and delayed DOM removal', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = await open(page, `<button id="click" data-bs-toggle="popover" data-bs-content="Click"
    data-bs-delay="80">Click</button><button id="manual">Manual</button>`);
  await page.clock.install();
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1000)));
  const click = page.locator('#click');
  const popover = page.locator('.popover');
  await click.dispatchEvent('click');
  await page.clock.runFor(79);
  await expect(popover).toHaveCount(0);
  await click.dispatchEvent('click');
  await page.clock.runFor(1);
  await expect(popover).toHaveCount(0);
  await click.dispatchEvent('click');
  await page.clock.runFor(80);
  await expect(popover).toBeVisible();
  await click.dispatchEvent('click');
  await page.clock.runFor(40);
  await click.dispatchEvent('click');
  await page.clock.runFor(80);
  await expect(popover).toBeVisible();
  await click.dispatchEvent('click');
  await page.clock.runFor(79);
  await expect(popover).toBeVisible();
  await page.clock.runFor(1);
  await expect(popover).toHaveCount(0);

  await page.evaluate(() => bootstrap.Popover.getInstance('#click').show());
  await click.dispatchEvent('click');
  await page.clock.runFor(80);
  await expect(popover).toHaveCount(0);
  await page.evaluate(() => {
    const tip = bootstrap.Popover.getInstance('#click');
    tip.disable();
    document.querySelector('#click').click();
    tip.enable();
  });
  await click.dispatchEvent('click');
  await page.clock.runFor(80);
  await expect(popover).toBeVisible();
  await page.evaluate(() => bootstrap.Popover.getInstance('#click').hide());

  await page.evaluate(() => {
    const manual = bootstrap.Popover.getOrCreateInstance('#manual', { trigger: 'manual', content: 'Manual', delay: 1000 });
    document.querySelector('#manual').click();
    manual.show();
  });
  await expect(popover).toBeVisible();
  await page.evaluate(() => bootstrap.Popover.getInstance('#manual').hide());
  await expect(popover).toHaveCount(0);

  await click.dispatchEvent('click');
  await page.evaluate(() => bootstrap.Popover.getInstance('#click').dispose());
  await page.clock.runFor(100);
  await expect(popover).toHaveCount(0);
  await page.evaluate(() => {
    const button = document.querySelector('#click');
    const pending = bootstrap.Popover.getOrCreateInstance(button);
    button.click();
    button.remove();
    window.getRemoved = () => bootstrap.Popover.getInstance(button);
    window.removedInstance = pending;
  });
  await page.clock.runFor(1);
  expect(await page.evaluate(() => window.getRemoved())).toBeNull();
  await page.evaluate(() => window.removedInstance.show());
  await page.clock.runFor(100);
  await expect(popover).toHaveCount(0);
  expect(errors).toEqual([]);
});

for (const name of ['Tooltip', 'Popover']) {
  test(`${name} revalidates the trigger after show callbacks`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const errors = await open(page, '<main id="host"></main>');
    await page.clock.install();
    await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1000)));
    await page.evaluate((name) => {
      const Class = bootstrap[name];
      const kind = name.toLowerCase();
      const host = document.querySelector('#host');
      const handlers = new WeakMap();
      // Exercise the adapter's jQuery dispatch alongside its native CustomEvent dispatch.
      window.jQuery = (element) => ({ trigger: (event) => handlers.get(element)?.(event) });
      window.jQuery.Event = (type) => {
        let prevented = false;
        return { type, preventDefault: () => { prevented = true; }, isDefaultPrevented: () => prevented };
      };

      const cases = [];
      const setup = (label, config = {}) => {
        const el = document.createElement('button');
        el.textContent = label;
        el.setAttribute('aria-describedby', 'existing');
        host.append(el);
        const instance = new Class(el, { title: 'Title', content: 'Body', trigger: 'manual', ...config });
        const events = [];
        for (const type of ['inserted', 'shown']) el.addEventListener(`${type}.bs.${kind}`, () => events.push(type));
        cases.push({ label, el, instance, events });
        return cases.at(-1);
      };

      for (const source of ['native', 'jQuery']) {
        for (const action of ['cancel', 'remove', 'remove and cancel', 'dispose', 'disable']) {
          const { el, instance } = setup(`${source}: ${action}`);
          const handle = (event) => {
            if (event.type !== `show.bs.${kind}`) return;
            if (action.includes('remove')) el.remove();
            if (action.includes('cancel')) event.preventDefault();
            if (action === 'dispose') instance.dispose();
            if (action === 'disable') instance.disable();
          };
          if (source === 'native') el.addEventListener(`show.bs.${kind}`, handle);
          else handlers.set(el, handle);
          instance.show();
        }
      }

      const early = setup('initial content removes', { title() { this.remove(); return 'Title'; } });
      early.instance.show();
      const changed = setup('show updates content to a callback');
      changed.el.addEventListener(`show.bs.${kind}`, () => {
        const selector = kind === 'tooltip' ? '.tooltip-inner' : '.popover-body';
        changed.instance.setContent({ [selector]: () => { changed.instance.dispose(); return 'Content'; } });
      });
      changed.instance.show();
      const placement = setup('placement removes', { placement() { this.remove(); return 'top'; } });
      placement.instance.show();
      const inserted = setup('inserted disposes');
      inserted.el.addEventListener(`inserted.bs.${kind}`, () => inserted.instance.dispose());
      inserted.instance.show();

      const delayed = setup('delayed show removes', { trigger: 'hover', delay: 50 });
      delayed.el.addEventListener(`show.bs.${kind}`, () => delayed.el.remove(), { once: true });
      delayed.el.dispatchEvent(new Event('mouseenter'));

      const moved = setup('synchronous move');
      moved.el.addEventListener(`show.bs.${kind}`, () => host.append(moved.el), { once: true });
      moved.instance.show();
      moved.instance.hide();
      const reinserted = setup('microtask reinsertion');
      reinserted.el.addEventListener(`show.bs.${kind}`, () => {
        reinserted.el.remove();
        queueMicrotask(() => host.append(reinserted.el));
      }, { once: true });
      reinserted.instance.show();

      window.tipResults = () => cases.map(({ label, el, instance, events }) => ({
        label, events, description: el.getAttribute('aria-describedby'), retained: Class.getInstance(el) === instance,
      }));
      window.reopenTip = () => {
        reinserted.el.addEventListener(`shown.bs.${kind}`, () => {
          reinserted.instance.hide();
          reinserted.instance.show();
        }, { once: true });
        reinserted.instance.show();
        return reinserted.events;
      };
      window.remountDelayedTip = () => {
        host.append(delayed.el);
        const fresh = new Class(delayed.el, { title: 'Remounted', trigger: 'manual' });
        fresh.show();
        return fresh !== delayed.instance && Class.getInstance(delayed.el) === fresh;
      };
    }, name);
    await expect(page.locator('.tooltip, .popover')).toHaveCount(0);
    await page.clock.runFor(60);
    const results = await page.evaluate(() => window.tipResults());
    for (const { label, events, description, retained } of results) {
      const removed = label.includes('remove') || label.includes('dispose') || label === 'show updates content to a callback';
      const eventsBeforeAbort = ['placement removes', 'inserted disposes'].includes(label) ? ['inserted'] : [];
      expect({ events, description, retained }, label).toEqual({
        events: label === 'synchronous move' ? ['inserted', 'shown'] : eventsBeforeAbort,
        description: 'existing', retained: !removed,
      });
    }
    await expect(page.locator('.tooltip, .popover')).toHaveCount(0);
    expect(await page.evaluate(() => window.reopenTip())).toEqual(['inserted', 'shown', 'inserted', 'shown']);
    await expect(page.locator('.tooltip.show, .popover.show')).toHaveCount(1);
    expect(await page.evaluate(() => window.remountDelayedTip())).toBe(true);
    await expect(page.locator('.tooltip.show, .popover.show')).toHaveCount(2);
    expect(errors).toEqual([]);
  });
}

test('data-bs-config validates JSON and yields to individual attributes and JavaScript options', async ({ page }) => {
  const errors = await open(page, `
    ${MODAL('json', `data-bs-config='{"backdrop":false,"keyboard":false}'`)}
    ${MODAL('attributes', `data-bs-config='{"backdrop":false,"keyboard":false}' data-bs-backdrop="true" data-bs-keyboard="true"`)}
    ${MODAL('js', `data-bs-config='{"backdrop":false}' data-bs-backdrop="true"`)}
    ${MODAL('wrong-type', `data-bs-config='{"backdrop":"false","keyboard":[],"__proto__":{"backdrop":false}}'`)}
    ${MODAL('wrong-object', `data-bs-config='[{"backdrop":false}]'`)}
    ${MODAL('malformed', `data-bs-config='{"backdrop":false'`)}
    <div id="collapse" class="collapse" data-bs-config='{"toggle":false,"parent":"["}'>Collapsed</div>
  `);
  const backdrop = page.locator('.modal-backdrop');
  for (const [id, count, config] of [
    ['json', 0], ['attributes', 1], ['js', 0, { backdrop: false }], ['wrong-type', 1], ['wrong-object', 1], ['malformed', 1],
  ]) {
    const modal = page.locator('#' + id);
    await modal.evaluate((el, config) => bootstrap.Modal.getOrCreateInstance(el, config).show(), config);
    await expect(backdrop).toHaveCount(count);
    await expect(modal).toBeVisible();
    if (id === 'json' || id === 'attributes') {
      await page.keyboard.press('Escape');
      if (id === 'json') await expect(modal).toBeVisible();
      else await expect(modal).toBeHidden();
    }
    await modal.evaluate((el) => bootstrap.Modal.getInstance(el).hide());
    await expect(modal).toBeHidden();
    await expect(backdrop).toHaveCount(0);
  }
  await page.evaluate(() => new bootstrap.Collapse('#collapse'));
  await expect(page.locator('#collapse')).toBeHidden();
  await page.evaluate(() => bootstrap.Collapse.getInstance('#collapse').show());
  await expect(page.locator('#collapse')).toBeVisible();
  expect(errors).toEqual([]);
});

test('data-bs-config keeps tip HTML and custom containers restricted to JavaScript', async ({ page }) => {
  const warnings = [];
  page.on('console', (message) => {
    if (message.type() === 'warning') warnings.push(message.text());
  });
  const errors = await open(page, `
    <section id="container"></section>
    <button id="tip" data-bs-toggle="popover" data-bs-title="Individual"
      data-bs-config='{"title":"From JSON","content":"<b>Bold</b><a href=javascript:alert(1)>Link</a>","trigger":"click","html":true,"container":"#container","popperConfig":{"strategy":"fixed"}}'>Tip</button>
  `);
  await page.click('#tip');
  const popover = page.locator('.popover');
  await expect(popover.locator('.popover-header')).toHaveText('Individual');
  await expect(popover.locator('.popover-body')).toHaveText('<b>Bold</b><a href=javascript:alert(1)>Link</a>');
  await expect(popover.locator('a, b')).toHaveCount(0);
  await expect(page.locator('#container .popover')).toHaveCount(0);
  await page.evaluate(() => {
    const instance = bootstrap.Popover.getInstance('#tip');
    instance.dispose();
    new bootstrap.Popover('#tip', { html: true, container: '#container', title: 'Trusted JS' }).show();
  });
  const trusted = page.locator('#container .popover');
  await expect(trusted.locator('.popover-header')).toHaveText('Trusted JS');
  await expect(trusted.locator('b')).toHaveText('Bold');
  await expect(trusted.locator('a')).not.toHaveAttribute('href');
  expect(warnings).toEqual([
    '[Plossy] Bootstrap adapter: popperConfig requires Popper and is unsupported.',
    '[Plossy] Bootstrap adapter: popperConfig requires Popper and is unsupported.',
  ]);
  expect(errors).toEqual([]);
});

test('toast: shows, hides on its own and from data-bs-dismiss', async ({ page }) => {
  const errors = await open(
    page,
    `<div class="toast" id="a" data-bs-delay="300"><div class="toast-body">Saved</div></div>
     <div class="toast" id="b" data-bs-autohide="false"><div class="toast-header"><strong>Cart</strong><button id="x" type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button></div><div class="toast-body">Added</div></div>`,
  );
  await expect(page.locator('#a')).toBeHidden();
  await page.evaluate(() => {
    new bootstrap.Toast(document.querySelector('#a')).show();
    bootstrap.Toast.getOrCreateInstance('#b').show();
  });
  await expect(page.locator('#a')).toBeVisible();
  await expect(page.locator('#b')).toBeVisible();
  await expect(page.locator('#a')).toBeHidden();
  await expect(page.locator('#b')).toBeVisible();
  await page.click('#x');
  await expect(page.locator('#b')).toBeHidden();
  expect(errors).toEqual([]);
});

test('carousel: controls, indicators and events', async ({ page }) => {
  const errors = await open(
    page,
    `<div id="c" class="carousel slide">
       <div class="carousel-indicators"><button type="button" data-bs-target="#c" data-bs-slide-to="0" class="active"></button><button type="button" data-bs-target="#c" data-bs-slide-to="1"></button><button id="third" type="button" data-bs-target="#c" data-bs-slide-to="2"></button></div>
       <div class="carousel-inner"><div class="carousel-item active" id="s0">One</div><div class="carousel-item" id="s1">Two</div><div class="carousel-item" id="s2">Three</div></div>
       <button id="prev" class="carousel-control-prev" type="button" data-bs-target="#c" data-bs-slide="prev"><span class="carousel-control-prev-icon"></span></button>
       <button id="next" class="carousel-control-next" type="button" data-bs-target="#c" data-bs-slide="next"><span class="carousel-control-next-icon"></span></button>
     </div>`,
  );
  await page.evaluate(() => {
    window.slides = [];
    document.querySelector('#c').addEventListener('slid.bs.carousel', (event) => window.slides.push([event.from, event.to, event.direction]));
  });
  await expect(page.locator('#s0')).toBeVisible();
  await page.click('#next');
  await expect(page.locator('#s1')).toHaveClass('carousel-item active');
  await expect(page.locator('#s0')).toBeHidden();
  await page.click('#third');
  await expect(page.locator('#s2')).toHaveClass('carousel-item active');
  await expect(page.locator('#third')).toHaveClass(/active/);
  await page.click('#next');
  await expect(page.locator('#s0')).toHaveClass('carousel-item active');
  await page.evaluate(() => bootstrap.Carousel.getInstance('#c').prev());
  await expect(page.locator('#s2')).toHaveClass('carousel-item active');
  expect(await page.evaluate(() => window.slides)).toEqual([
    [0, 1, 'left'],
    [1, 2, 'left'],
    [2, 0, 'left'],
    [0, 2, 'right'],
  ]);
  expect(errors).toEqual([]);
});

test('scrollspy and the navbar toggler', async ({ page }) => {
  const errors = await open(
    page,
    `<nav class="navbar navbar-expand-xxl" id="nav" style="position: fixed; top: 0;">
       <button id="burger" class="navbar-toggler collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#links" aria-expanded="false"><span class="navbar-toggler-icon"></span></button>
       <div class="collapse navbar-collapse" id="links"><ul class="navbar-nav"><li class="nav-item"><a id="l1" class="nav-link" href="#one">One</a></li><li class="nav-item"><a id="l2" class="nav-link" href="#two">Two</a></li></ul></div>
     </nav>
     <div id="one" style="height: 1500px;">One</div><div id="two" style="height: 1500px;">Two</div>
     <script>document.body.setAttribute('data-bs-spy', 'scroll'); document.body.setAttribute('data-bs-target', '#nav');</script>`,
  );
  await page.setViewportSize({ width: 900, height: 700 });
  await expect(page.locator('#links')).toBeHidden();
  await page.click('#burger');
  await expect(page.locator('#links')).toBeVisible();
  await expect(page.locator('#burger')).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#l1')).toHaveClass(/active/);
  await page.evaluate(() => document.querySelector('#two').scrollIntoView());
  await expect(page.locator('#l2')).toHaveClass(/active/);
  await expect(page.locator('#l1')).not.toHaveClass(/active/);
  expect(errors).toEqual([]);
});

test('the adapter stays off next to real Bootstrap', async ({ page }) => {
  const real = await bare(
    page,
    `<script>window.bootstrap = { real: true };</script>${ASSETS}<button id="open" data-bs-toggle="modal" data-bs-target="#m">Open</button>
     <div class="modal" id="m"><div class="modal-dialog"><div class="modal-content">Body</div></div></div>`,
  );
  await page.click('#open');
  await expect(page.locator('#m')).toBeHidden();
  expect(await page.evaluate(() => window.bootstrap.real)).toBe(true);
  expect(real).toEqual([]);
});

const MODAL = (id, attributes = '') =>
  `<div class="modal fade" id="${id}" tabindex="-1" ${attributes}><div class="modal-dialog"><div class="modal-content"><div class="modal-body"><button id="${id}-in">Inside</button></div></div></div></div>`;

for (const prefix of ['data-', 'data-bs-']) {
  test(`modal: ${prefix}toggle bubbles after custom click handlers`, async ({ page }) => {
    const errors = await open(page, `<button id="open" ${prefix}toggle="modal" ${prefix}target="#m">Open</button>${MODAL('m')}`);
    const modal = page.locator('#m');
    const trigger = page.locator('#open');
    await trigger.evaluate((button) => {
      button.addEventListener('click', (event) => event.stopPropagation(), { once: true });
    });
    await trigger.click();
    await expect(modal).toBeHidden();
    expect(await events(page)).toEqual([]);

    await trigger.evaluate((button) => {
      button.addEventListener('click', (event) => {
        event.preventDefault();
        window.events.push('button click');
      }, { once: true });
    });
    await trigger.click();
    await expect.poll(() => events(page)).toEqual(['button click', 'show.bs.modal', 'shown.bs.modal']);
    await modal.evaluate((element) => {
      element.addEventListener('hide.bs.modal', (event) => event.preventDefault(), { once: true });
      bootstrap.Modal.getInstance(element).hide();
    });
    await expect(modal).toBeVisible();
    await modal.evaluate((element) => bootstrap.Modal.getInstance(element).toggle());
    await expect(modal).toBeHidden();
    await expect(trigger).toBeFocused();
    expect(errors).toEqual([]);
  });
}

const locked = (page) =>
  page.evaluate(() => document.documentElement.classList.contains('pl-scroll-lock') || document.body.classList.contains('modal-open') || document.body.style.overflow === 'hidden');
const wait = (page, ms) => page.evaluate((time) => new Promise((resolve) => setTimeout(resolve, time)), ms);

// Minimal jQuery surface for adapter tests. Real Bootstrap attaches its static interface to $.fn.
const JQUERY = `window.jQuery = Object.assign(
  (element) => Object.assign(Object.create(jQuery.fn), {
    each(callback) { callback.call(element); return this; },
    trigger() {},
  }),
  { fn: {}, Event: () => ({ isDefaultPrevented: () => false }) },
);`;
const PLUGIN = `window.foreignModal = function () {}; window.foreignTooltip = function () {};
Object.assign(jQuery.fn, { modal: foreignModal, tooltip: foreignTooltip });`;
const TRIGGER = '<button id="open" data-bs-toggle="modal" data-bs-target="#m">Open</button>';

test('preserves unrelated jQuery plugins and bridges available names once', async ({ page }) => {
  const errors = await bare(page, `<script>${JQUERY}${PLUGIN}</script>${ASSETS}${TRIGGER}${MODAL('m')}`);
  const state = await page.evaluate(() => {
    const collapse = jQuery.fn.collapse;
    const released = collapse.noConflict() === collapse;
    window.dispatchEvent(new Event('load'));
    const tooltip = jQuery.fn.tooltip === foreignTooltip;
    const modal = jQuery.fn.modal === foreignModal;
    document.querySelector('#open').click();
    return { modal, tooltip, released, restored: !('collapse' in jQuery.fn), opened: !!bootstrap.Modal.getInstance('#m') };
  });
  expect(state).toEqual({ modal: true, tooltip: true, released: true, restored: true, opened: true });
  expect(errors).toEqual([]);
});

test('bridges jQuery loaded after page load and preserves later replacements', async ({ page }) => {
  const errors = await open(page, TRIGGER + MODAL('m'));
  await page.route('http://audit.test/jquery-test.js', (route) =>
    route.fulfill({ contentType: 'text/javascript', body: JQUERY }));
  await page.evaluate(async () => {
    const script = document.createElement('script');
    script.src = '/jquery-test.js';
    const loaded = new Promise((resolve, reject) => {
      script.onload = resolve;
      script.onerror = reject;
    });
    document.head.append(script);
    await loaded;
  });
  expect(await page.evaluate(() => jQuery.fn.modal?.plossy)).toBe(true);
  const retained = await page.evaluate(() => {
    const bridge = jQuery.fn.modal;
    const unrelated = () => {};
    jQuery.fn.modal = unrelated;
    return bridge.noConflict() === bridge && jQuery.fn.modal === unrelated;
  });
  expect(retained).toBe(true);
  await page.click('#open');
  await expect(page.locator('#m')).toBeVisible();
  expect(errors).toEqual([]);
});

for (const [version, method] of [['4.6.2', '_jQueryInterface'], ['5.3.6', 'jQueryInterface']]) {
  const install = `{
    class BootstrapModal {
      static VERSION = '${version}';
      static ${method}() {}
    }
    const fn = BootstrapModal.${method};
    fn.Constructor = BootstrapModal;
    jQuery.fn.modal = fn;
  }`;

  test(`Bootstrap ${version} jQuery interface prevents initial activation without a global`, async ({ page }) => {
    const errors = await bare(page, `<script>${JQUERY}${install}</script>${ASSETS}${TRIGGER}${MODAL('m')}`);
    await page.click('#open');
    await expect(page.locator('#m')).toBeHidden();
    expect(await page.evaluate(() => [typeof window.bootstrap, jQuery.fn.modal.Constructor.VERSION])).toEqual(['undefined', version]);
    expect(errors).toEqual([]);
  });

  test(`Bootstrap ${version} jQuery interface takes over from an active adapter`, async ({ page }) => {
    const errors = await bare(page, `<script>${JQUERY}</script>${ASSETS}${TRIGGER}${MODAL('m')}`);
    await page.click('#open');
    await expect(page.locator('#m')).toBeVisible();
    await page.addScriptTag({ content: install });
    const alreadyOpen = await page.evaluate(() => {
      let alreadyOpen;
      document.addEventListener('click', () => {
        alreadyOpen = !!document.querySelector('.modal.show');
      }, { capture: true, once: true });
      document.querySelector('#open').click();
      return alreadyOpen;
    });
    expect(alreadyOpen).toBe(false);
    await expect(page.locator('#m')).toBeHidden();
    await expect(page.locator('.modal-backdrop')).toHaveCount(0);
    expect(await locked(page)).toBe(false);
    expect(await page.evaluate(() => jQuery.fn.modal.Constructor.VERSION)).toBe(version);
    expect(errors).toEqual([]);
  });
}

test.describe('lifecycle', () => {
  test('an open modal removed from the page leaves no backdrop or scroll lock', async ({ page }) => {
    const errors = await open(page, `<button id="open" data-bs-toggle="modal" data-bs-target="#m">Open</button><div id="host">${MODAL('m')}</div>`);
    await page.click('#open');
    await expect(page.locator('#m')).toBeVisible();
    expect(await locked(page)).toBe(true);
    await page.evaluate(() => (document.querySelector('#host').innerHTML = ''));
    await expect(page.locator('.modal-backdrop')).toHaveCount(0);
    await expect.poll(() => locked(page)).toBe(false);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Escape');
    expect(errors).toEqual([]);
  });

  test('a removed trigger takes its tooltip along', async ({ page }) => {
    const errors = await open(page, `<p id="host" style="margin: 120px;"><button id="tip" title="Hint" data-bs-toggle="tooltip">i</button></p>`);
    await page.hover('#tip');
    await expect(page.locator('.tooltip')).toHaveCount(1);
    await page.evaluate(() => (document.querySelector('#host').innerHTML = ''));
    await expect(page.locator('.tooltip')).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('dispose() closes a modal even when hide is prevented', async ({ page }) => {
    const errors = await open(page, MODAL('m'));
    await page.evaluate(() => {
      const el = document.querySelector('#m');
      el.addEventListener('hide.bs.modal', (event) => event.preventDefault());
      const modal = new bootstrap.Modal(el);
      modal.show();
      modal.dispose();
    });
    await expect(page.locator('#m')).toBeHidden();
    await expect(page.locator('.modal-backdrop')).toHaveCount(0);
    expect(await locked(page)).toBe(false);
    expect(await page.evaluate(() => bootstrap.Modal.getInstance('#m'))).toBeNull();
    expect(errors).toEqual([]);
  });

  test('show / hide / show: one lock, one backdrop, events in pairs', async ({ page }) => {
    const errors = await open(page, MODAL('m'));
    await page.evaluate(() => {
      const modal = new bootstrap.Modal('#m');
      modal.show();
      modal.hide();
      modal.show();
    });
    await expect(page.locator('#m')).toBeVisible();
    await expect(page.locator('.modal-backdrop')).toHaveCount(1);
    await wait(page, 700);
    const seen = await events(page);
    const count = (name) => seen.filter((type) => type === name).length;
    expect(seen.at(-1)).toBe('shown.bs.modal');
    expect(count('show.bs.modal')).toBe(2);
    expect(count('shown.bs.modal')).toBe(count('hidden.bs.modal') + 1);
    await page.evaluate(() => bootstrap.Modal.getInstance('#m').hide());
    await expect(page.locator('#m')).toBeHidden();
    await expect.poll(() => locked(page)).toBe(false);
    expect(errors).toEqual([]);
  });

  test('new on the same element returns the same instance; dispose() removes every listener', async ({ page }) => {
    const errors = await open(
      page,
      `<div id="c" class="carousel" tabindex="0"><div class="carousel-inner"><div class="carousel-item active">One</div><div class="carousel-item">Two</div><div class="carousel-item">Three</div></div></div>
       <div class="toast" id="t" data-bs-delay="150"><div class="toast-body">Saved</div></div>`,
    );
    const result = await page.evaluate(async () => {
      const el = document.querySelector('#c');
      const same = new bootstrap.Carousel(el) === new bootstrap.Carousel(el);
      for (let i = 0; i < 5; i++) new bootstrap.Carousel(el).dispose();
      new bootstrap.Carousel(el);
      let slides = 0;
      el.addEventListener('slide.bs.carousel', () => slides++);
      el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));

      const toast = document.querySelector('#t');
      const seen = [];
      for (const type of ['hide', 'hidden']) toast.addEventListener(`${type}.bs.toast`, () => seen.push(type));
      const instance = new bootstrap.Toast(toast);
      instance.show();
      instance.dispose();
      toast.dispatchEvent(new Event('mouseleave'));
      await new Promise((resolve) => setTimeout(resolve, 600));
      return { same, slides, seen, version: bootstrap.Modal.VERSION };
    });
    expect(result).toEqual({ same: true, slides: 1, seen: [], version: '5.3.3' });
    expect(errors).toEqual([]);
  });

  test('dispose() during a transition lands the collapse in its final state', async ({ page }) => {
    const errors = await open(page, `<div class="collapse" id="k"><p>Content</p></div>`);
    const result = await page.evaluate(async () => {
      const el = document.querySelector('#k');
      let shown = 0;
      el.addEventListener('shown.bs.collapse', () => shown++);
      const collapse = new bootstrap.Collapse(el, { toggle: false });
      collapse.show();
      const before = shown;
      collapse.dispose();
      await new Promise((resolve) => setTimeout(resolve, 600));
      return { classes: el.className, height: el.style.height, late: shown - before };
    });
    expect(result).toEqual({ classes: 'collapse show', height: '', late: 0 });
    expect(errors).toEqual([]);
  });
});

test.describe('audit regressions', () => {
  test('backdrop: false — a click outside the dialog does not close the modal', async ({ page }) => {
    const errors = await open(page, MODAL('m', 'data-bs-backdrop="false"'));
    await page.evaluate(() => new bootstrap.Modal('#m').show());
    await expect(page.locator('#m')).toBeVisible();
    await expect(page.locator('.modal-backdrop')).toHaveCount(0);
    await page.mouse.click(5, 5);
    await wait(page, 400);
    await expect(page.locator('#m')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#m')).toBeHidden();
    expect(errors).toEqual([]);
  });

  test('focus moved outside an open modal comes back into it', async ({ page }) => {
    const errors = await open(page, `<button id="outside">Outside</button>${MODAL('m')}`);
    await page.evaluate(() => new bootstrap.Modal('#m').show());
    await expect(page.locator('#m')).toBeVisible();
    await page.evaluate(() => document.querySelector('#outside').focus());
    expect(await page.evaluate(() => document.querySelector('#m').contains(document.activeElement))).toBe(true);
    expect(errors).toEqual([]);
  });

  test('tooltip with html: true — content from an attribute is sanitized, content from code is kept', async ({ page }) => {
    const errors = await open(
      page,
      `<p style="margin: 120px;"><button id="a" data-bs-title="&lt;b&gt;Bold&lt;/b&gt;&lt;a href=&quot;javascript:window.hacked=1&quot; onclick=&quot;window.hacked=1&quot;&gt;link&lt;/a&gt;&lt;img alt=&quot;x&quot; onerror=&quot;window.hacked=1&quot;&gt;&lt;script&gt;window.hacked=1&lt;/script&gt;&lt;iframe&gt;&lt;/iframe&gt;">A</button>
       <button id="b">B</button></p>`,
    );
    const result = await page.evaluate(() => {
      new bootstrap.Tooltip('#a', { html: true }).show();
      const inner = document.querySelector('.tooltip-inner');
      const link = inner.querySelector('a');
      link?.click();
      const fromAttribute = {
        bold: inner.querySelectorAll('b').length,
        link: link ? [link.hasAttribute('href'), link.hasAttribute('onclick')] : null,
        image: inner.querySelector('img')?.hasAttribute('onerror'),
        unsafe: inner.querySelectorAll('script, iframe').length,
      };
      bootstrap.Tooltip.getInstance('#a').dispose();
      new bootstrap.Tooltip('#b', { html: true, title: '<i id="mine">By hand</i>' }).show();
      return { fromAttribute, fromCode: Boolean(document.querySelector('.tooltip-inner #mine')), hacked: window.hacked ?? null };
    });
    expect(result).toEqual({ fromAttribute: { bold: 1, link: [false, false], image: false, unsafe: 0 }, fromCode: true, hacked: null });
    expect(errors).toEqual([]);
  });

  test('attribute values named like Object members are ignored', async ({ page }) => {
    const errors = await open(
      page,
      `<p style="margin: 120px;"><button id="a" data-bs-toggle="constructor" data-bs-target="#m" title="x">A</button>
       <button id="b" data-bs-toggle="toString" data-bs-dismiss="hasOwnProperty" title="y">B</button></p>${MODAL('m')}`,
    );
    for (const id of ['#a', '#b']) {
      await page.hover(id);
      await page.focus(id);
      await page.click(id);
    }
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('#m')).toBeHidden();
    await expect(page.locator('.tooltip, .popover')).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('window.bootstrap replaced later: the adapter stops reacting and closes what it still holds open', async ({ page }) => {
    const errors = await open(page, `<button id="open" data-bs-toggle="modal" data-bs-target="#m">Open</button>${MODAL('m')}`);
    await page.click('#open');
    await expect(page.locator('#m')).toBeVisible();
    await page.evaluate(() => (window.bootstrap = { real: true }));
    await page.keyboard.press('Tab');
    await expect(page.locator('#m')).toBeHidden();
    await expect(page.locator('.modal-backdrop')).toHaveCount(0);
    expect(await locked(page)).toBe(false);
    await page.click('#open');
    await wait(page, 300);
    await expect(page.locator('#m')).toBeHidden();
    expect(errors).toEqual([]);
  });

  test('a Plossy modal and a Bootstrap modal share one scroll lock; Esc closes only the top one', async ({ page }) => {
    const errors = await open(
      page,
      `${MODAL('m')}<dialog class="pl-modal" id="native" data-pl-modal><div class="pl-modal-dialog"><div class="pl-modal-body"><button id="native-in">Native</button></div></div></dialog>`,
    );
    await page.evaluate(() => {
      new bootstrap.Modal('#m').show();
      window.Plossy.modal('#native').show();
    });
    await expect(page.locator('#native')).toBeVisible();
    await page.evaluate(() => bootstrap.Modal.getInstance('#m').hide());
    await expect(page.locator('#m')).toBeHidden();
    await expect(page.locator('html')).toHaveClass(/pl-scroll-lock/);

    await page.evaluate(() => bootstrap.Modal.getInstance('#m').show());
    await expect(page.locator('#m')).toBeVisible();
    await page.focus('#native-in');
    expect(await page.evaluate(() => document.activeElement.id)).toBe('native-in');
    await page.keyboard.press('Escape');
    await expect(page.locator('#native')).toBeHidden();
    await expect(page.locator('#m')).toBeVisible();
    await page.evaluate(() => bootstrap.Modal.getInstance('#m').hide());
    await expect(page.locator('#m')).toBeHidden();
    await expect.poll(() => locked(page)).toBe(false);
    expect(errors).toEqual([]);
  });
});

test.describe('second audit', () => {
  test('a disposed instance does nothing: late dispose(), show() and dispose() inside show.bs.modal', async ({ page }) => {
    const errors = await open(page, MODAL('m'));
    const result = await page.evaluate(() => {
      const el = document.querySelector('#m');
      const open = () => el.classList.contains('show') || document.querySelectorAll('.modal-backdrop').length > 0;
      const first = new bootstrap.Modal(el);
      first.dispose();
      const second = new bootstrap.Modal(el);
      first.dispose();
      const kept = bootstrap.Modal.getInstance(el) === second;
      second.dispose();
      second.show();
      second.toggle();
      const afterDispose = open();
      const third = new bootstrap.Modal(el);
      el.addEventListener('show.bs.modal', () => third.dispose(), { once: true });
      third.show();
      return { kept, afterDispose, insideEvent: open(), registered: bootstrap.Modal.getInstance(el) };
    });
    expect(result).toEqual({ kept: true, afterDispose: false, insideEvent: false, registered: null });
    expect(await locked(page)).toBe(false);
    expect(errors).toEqual([]);
  });

  test('dropdown: a removed toggle closes its menu; auto-close="inside" survives focus moving out', async ({ page }) => {
    const errors = await open(
      page,
      `<div class="dropdown" id="host"><button id="dd" data-bs-toggle="dropdown">Menu</button><ul class="dropdown-menu" id="menu"><li><a class="dropdown-item" href="#">One</a></li></ul></div>
       <div class="dropdown"><button id="dd2" data-bs-toggle="dropdown" data-bs-auto-close="inside">Menu</button><ul class="dropdown-menu" id="menu2"><li><a class="dropdown-item" href="#">One</a></li></ul></div>
       <button id="outside">Outside</button>`,
    );
    await page.click('#dd');
    await expect(page.locator('#menu')).toHaveClass(/show/);
    await page.evaluate(() => document.querySelector('#dd').remove());
    await expect(page.locator('#menu')).not.toHaveClass(/show/);
    await expect(page.locator('#host')).not.toHaveClass(/show/);

    await page.click('#dd2');
    await expect(page.locator('#menu2')).toHaveClass(/show/);
    await page.focus('#outside');
    await wait(page, 100);
    await expect(page.locator('#menu2')).toHaveClass(/show/);
    expect(errors).toEqual([]);
  });

  test('an open modal moved within the page stays open; a removed toast is disposed', async ({ page }) => {
    const errors = await open(page, `${MODAL('m')}<div id="other"></div><div class="toast" id="t" data-bs-delay="150"><div class="toast-body">Saved</div></div>`);
    const result = await page.evaluate(async () => {
      const el = document.querySelector('#m');
      const modal = new bootstrap.Modal(el);
      modal.show();
      el.remove();
      await Promise.resolve();
      document.querySelector('#other').append(el);

      const toast = document.querySelector('#t');
      let hidden = 0;
      toast.addEventListener('hidden.bs.toast', () => hidden++);
      new bootstrap.Toast(toast).show();
      toast.remove();
      await new Promise((resolve) => setTimeout(resolve, 700));
      return { same: bootstrap.Modal.getInstance(el) === modal, shown: el.classList.contains('show'), hidden, toast: bootstrap.Toast.getInstance(toast) };
    });
    expect(result).toEqual({ same: true, shown: true, hidden: 0, toast: null });
    expect(await locked(page)).toBe(true);
    expect(errors).toEqual([]);
  });

  test('focus trap: a popup that belongs to the modal may take focus, another one may not', async ({ page }) => {
    const errors = await open(
      page,
      `<div class="modal fade" id="m" tabindex="-1"><div class="modal-dialog"><div class="modal-content"><div class="modal-body"><button id="in" aria-controls="own">Inside</button></div></div></div></div>
       <div id="own"><button id="mine">Mine</button></div>
       <div id="foreign" popover><button id="other">Other</button></div>`,
    );
    await page.evaluate(() => new bootstrap.Modal('#m').show());
    await expect(page.locator('#m')).toBeVisible();
    const focused = (id) =>
      page.evaluate((target) => {
        document.querySelector(target).focus();
        return document.activeElement.id;
      }, id);
    expect(await focused('#mine')).toBe('mine');
    await page.evaluate(() => document.querySelector('#foreign').showPopover());
    expect(await focused('#other')).not.toBe('other');
    expect(await page.evaluate(() => document.querySelector('#m').contains(document.activeElement))).toBe(true);
    expect(errors).toEqual([]);
  });

  test('sanitizer: only formatting survives in HTML read from an attribute', async ({ page }) => {
    const errors = await open(page, `<p style="margin: 120px;"><button id="a">A</button></p>`);
    const cases = [
      ['<svg onload="window.hacked=1"><script>window.hacked=1</script></svg>ok', 'ok'],
      ['<a href=" JaVaScRiPt:window.hacked=1">a</a>', '<a>a</a>'],
      ['<a href="java\tscript:window.hacked=1">a</a>', '<a>a</a>'],
      ['<a href="&#106;avascript:window.hacked=1">a</a>', '<a>a</a>'],
      ['<img src="data:image/svg+xml,x" srcset="y" style="x" alt="i">', '<img alt="i">'],
      ['<form action="/x"><input name="a"></form><b style="color:red" class="k">b</b>', '<b class="k">b</b>'],
      ['<math><mi xlink:href="javascript:1">x</mi></math><p>p</p>', '<p>p</p>'],
      ['<iframe srcdoc="<script>parent.hacked=1</script>"></iframe><i>i</i>', '<i>i</i>'],
      ['<a href="https://example.com/?a=1" target="_blank">ok</a>', '<a href="https://example.com/?a=1" target="_blank">ok</a>'],
      ['<a href="/relative#x">r</a>', '<a href="/relative#x">r</a>'],
    ];
    const result = await page.evaluate((titles) => {
      const el = document.querySelector('#a');
      const out = titles.map((title) => {
        el.setAttribute('data-bs-title', title);
        const tip = new bootstrap.Tooltip(el, { html: true });
        tip.show();
        const html = document.querySelector('.tooltip-inner').innerHTML;
        for (const link of document.querySelectorAll('.tooltip-inner a:not([href^="http"]):not([href^="/"])')) link.click();
        tip.dispose();
        return html;
      });
      return { out, hacked: window.hacked ?? null };
    }, cases.map(([title]) => title));
    expect(result.out).toEqual(cases.map(([, expected]) => expected));
    expect(result.hacked).toBeNull();
    expect(errors).toEqual([]);
  });
});

test.describe('next to Plossy', () => {
  const DIALOG = (id) => `<dialog class="pl-modal" id="${id}"><div class="pl-modal-dialog"><div class="pl-modal-body"><button id="${id}-in">Native</button><button id="${id}-more">More</button></div></div></dialog>`;
  const MODULES = `<script type="module">
    import { modal } from '/dist/esm/modal.js';
    window.plModal = modal;
    window.ready = true;
  </script>`;
  const count = (page) => page.evaluate(() => document[Symbol.for('plossy.scrollLock')]?.count ?? 0);
  const scrollable = (page) => page.evaluate(() => !document.documentElement.classList.contains('pl-scroll-lock') && !document.body.classList.contains('modal-open'));

  for (const order of [
    ['bs', 'pl'],
    ['pl', 'bs'],
  ]) {
    test(`one scroll lock with Plossy loaded as ES modules, without window.Plossy — closing ${order.join(' then ')}`, async ({ page }) => {
      const errors = await bare(page, `${ASSETS}${MODAL('m')}${DIALOG('native')}`, { script: MODULES });
      await page.waitForFunction(() => window.ready);
      expect(await page.evaluate(() => typeof window.Plossy)).toBe('undefined');
      await page.evaluate(() => {
        window.windows = { bs: new bootstrap.Modal('#m'), pl: window.plModal('#native') };
        window.windows.bs.show();
        window.windows.pl.show();
      });
      expect(await count(page)).toBe(2);
      await page.evaluate((name) => window.windows[name].hide(), order[0]);
      await expect.poll(() => count(page)).toBe(1);
      // Half-way the page must still be locked, whichever side closed first.
      expect(await page.evaluate(() => document.documentElement.classList.contains('pl-scroll-lock'))).toBe(true);
      expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe('hidden');
      await page.evaluate((name) => window.windows[name].hide(), order[1]);
      await expect.poll(() => count(page)).toBe(0);
      expect(await scrollable(page)).toBe(true);
      expect(errors).toEqual([]);
    });
  }

  test('three copies count one lock: the full bundle, a module and the adapter; dispose() and removal release their share', async ({ page }) => {
    const errors = await bare(
      page,
      `${ASSETS}${MODAL('m')}<div id="host"><div class="offcanvas offcanvas-start" id="oc" tabindex="-1"><button>In</button></div></div>${DIALOG('one')}${DIALOG('two')}`,
      { script: `<script src="/dist/plossy.min.js"></script>${MODULES}` },
    );
    await page.waitForFunction(() => window.ready);
    await page.evaluate(() => {
      window.Plossy.modal('#one').show();
      window.plModal('#two').show();
      new bootstrap.Modal('#m').show();
      new bootstrap.Offcanvas('#oc').show();
    });
    expect(await count(page)).toBe(4);
    await page.evaluate(() => bootstrap.Modal.getInstance('#m').dispose());
    expect(await count(page)).toBe(3);
    await page.evaluate(() => document.querySelector('#host').replaceChildren());
    await expect.poll(() => count(page)).toBe(2);
    await page.evaluate(() => window.Plossy.modal('#one').hide());
    await expect.poll(() => count(page)).toBe(1);
    expect(await scrollable(page)).toBe(false);
    await page.evaluate(() => window.plModal('#two').hide());
    await expect.poll(() => count(page)).toBe(0);
    expect(await scrollable(page)).toBe(true);
    expect(errors).toEqual([]);
  });

  const BODY = `
    <button id="first">First</button>
    <input class="pl-input" id="date" data-pl-datepicker>
    <select class="pl-select" id="city" data-pl-combobox><option value="">Choose</option><option value="a">Alpha</option><option value="b">Beta</option></select>
    <button id="pop" data-pl-popover data-pl-popover-options="target: #tpl">Popover</button>
    <button id="menu">Menu</button><div class="pl-drop" id="drop" data-pl-drop><button id="drop-in">Item</button></div>
    <button id="tip" data-pl-tooltip="Hint">Tip</button>
    <button id="nested">Nested</button>
    <button id="last">Last</button>`;
  const PAGE = `<button id="open" data-bs-toggle="modal" data-bs-target="#m">Open</button>
    <div class="modal fade" id="m" tabindex="-1"><div class="modal-dialog"><div class="modal-content"><div class="modal-body">${BODY}</div></div></div></div>
    <div id="tpl" data-pl-popover-content><button id="pop-in">Inside the popover</button></div>${DIALOG('native')}`;
  const active = (page) => page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName);
  const state = (page, id, name) => page.evaluate(([i, n]) => Boolean(window.Plossy.getInstance(document.getElementById(i), n).isOpen), [id, name]);
  // Where focus is: in the popup that `id` controls, in the modal, or elsewhere.
  const place = (page, id) =>
    page.evaluate((i) => {
      const popup = document.getElementById(document.getElementById(i).getAttribute('aria-controls'));
      const focused = document.activeElement;
      return popup.contains(focused) ? (document.querySelector('.modal, .offcanvas').contains(popup) ? 'popup in the layer' : 'popup') : document.querySelector('.modal, .offcanvas').contains(focused) ? 'layer' : 'outside';
    }, id);

  test('datepicker in a modal: focus and Tab stay in the calendar, Esc closes the calendar first', async ({ page }) => {
    const errors = await open(page, PAGE);
    await page.click('#open');
    await expect(page.locator('#m')).toBeVisible();
    await page.focus('#date');
    await page.keyboard.press('ArrowDown');
    expect(await state(page, 'date', 'datepicker')).toBe(true);
    expect(await place(page, 'date')).toBe('popup');
    for (const key of ['Tab', 'Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab']) {
      await page.keyboard.press(key);
      expect(await place(page, 'date')).toBe('popup');
    }
    await page.keyboard.press('Escape');
    expect(await state(page, 'date', 'datepicker')).toBe(false);
    await expect(page.locator('#m')).toBeVisible();
    await expect(page.locator('#date')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.locator('#m')).toBeHidden();
    await expect(page.locator('#open')).toBeFocused();
    expect(errors).toEqual([]);
  });

  test('popover, combobox and drop in a modal: each keeps focus, and Esc closes one thing at a time', async ({ page }) => {
    const errors = await open(page, PAGE);
    await page.click('#open');
    await expect(page.locator('#m')).toBeVisible();

    await page.click('#pop');
    expect(await state(page, 'pop', 'popover')).toBe(true);
    expect(await place(page, 'pop')).toBe('popup');
    await page.keyboard.press('Tab');
    await expect(page.locator('#pop-in')).toBeFocused();
    // Tab at the end of the popover goes back to its trigger — the popover's own rule, not the modal's trap.
    await page.keyboard.press('Tab');
    await expect(page.locator('#pop')).toBeFocused();
    await page.keyboard.press('Escape');
    expect(await state(page, 'pop', 'popover')).toBe(false);
    await expect(page.locator('#m')).toBeVisible();

    await page.focus('#m .pl-combobox-input');
    await page.keyboard.press('ArrowDown');
    expect(await state(page, 'city', 'combobox')).toBe(true);
    await page.keyboard.press('Escape');
    expect(await state(page, 'city', 'combobox')).toBe(false);
    await expect(page.locator('#m')).toBeVisible();
    await expect(page.locator('#m .pl-combobox-input')).toBeFocused();

    await page.click('#menu');
    await expect(page.locator('#drop')).toBeVisible();
    await page.focus('#drop-in');
    await page.keyboard.press('Escape');
    await expect(page.locator('#drop')).toBeHidden();
    await expect(page.locator('#m')).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(page.locator('#m')).toBeHidden();
    expect(errors).toEqual([]);
  });

  test('the modal keeps its own Tab cycle while a tooltip shows, and a Plossy modal above gives focus back', async ({ page }) => {
    const errors = await open(page, PAGE);
    await page.click('#open');
    await expect(page.locator('#m')).toBeVisible();
    await page.evaluate(() => window.Plossy.tooltip('#tip').show());
    await expect(page.locator('.pl-tooltip')).toBeVisible();
    await page.focus('#last');
    await page.keyboard.press('Tab');
    await expect(page.locator('#first')).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(page.locator('#last')).toBeFocused();

    await page.focus('#nested');
    await page.evaluate(() => window.Plossy.modal('#native').show());
    await expect(page.locator('#native')).toBeVisible();
    await page.focus('#native-in');
    await page.keyboard.press('Tab');
    await expect(page.locator('#native-more')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.locator('#native')).toBeHidden();
    await expect(page.locator('#m')).toBeVisible();
    await expect(page.locator('#nested')).toBeFocused();
    // The tooltip belongs to the modal under the closed one: it is still showing and goes next.
    expect(await page.evaluate(() => window.Plossy.tooltip('#tip').visible)).toBe(true);
    await page.keyboard.press('Escape');
    expect(await page.evaluate(() => window.Plossy.tooltip('#tip').visible)).toBe(false);
    await expect(page.locator('#m')).toHaveClass(/show/);
    await page.keyboard.press('Escape');
    await expect(page.locator('#m')).toBeHidden();
    await expect.poll(() => count(page)).toBe(0);
    expect(errors).toEqual([]);
  });

  test('datepicker in an offcanvas: the calendar belongs to the offcanvas', async ({ page }) => {
    const errors = await open(
      page,
      `<button id="open" data-bs-toggle="offcanvas" data-bs-target="#oc">Open</button>
       <div class="offcanvas offcanvas-start" id="oc" tabindex="-1"><div class="offcanvas-body"><input class="pl-input" id="date" data-pl-datepicker><button id="last">Last</button></div></div>`,
    );
    await page.click('#open');
    await expect(page.locator('#oc')).toBeVisible();
    await page.focus('#date');
    await page.keyboard.press('ArrowDown');
    expect(await place(page, 'date')).toBe('popup');
    await page.keyboard.press('Tab');
    expect(await place(page, 'date')).toBe('popup');
    await page.keyboard.press('Escape');
    expect(await state(page, 'date', 'datepicker')).toBe(false);
    await expect(page.locator('#oc')).toHaveClass(/show/);
    await expect(page.locator('#date')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.locator('#oc')).not.toHaveClass(/show/);
    expect(errors).toEqual([]);
  });

  test('modal: Tab wraps at the last control Tab reaches, not at one with tabindex="-1"', async ({ page }) => {
    const errors = await open(
      page,
      `<div class="modal fade" id="m" tabindex="-1"><div class="modal-dialog"><div class="modal-content"><div class="modal-body">
         <fieldset disabled><button>Disabled</button></fieldset><button id="skip-first" tabindex="-1">Skipped</button><button id="first">First</button><button id="last">Last</button>
         <button id="skip-last" tabindex="-1">Skipped</button><div inert><button>Inert</button></div><button style="visibility: hidden;">Hidden</button>
       </div></div></div></div>`,
    );
    await page.evaluate(() => {
      new bootstrap.Modal('#m').show();
      // Every stop on the way, so a detour through the modal itself would show.
      window.stops = [];
      document.addEventListener('focusin', (event) => window.stops.push(event.target.id));
    });
    await expect(page.locator('#m')).toBeVisible();
    await page.focus('#last');
    await page.keyboard.press('Tab');
    await expect(page.locator('#first')).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(page.locator('#last')).toBeFocused();
    expect(await page.evaluate(() => window.stops)).toEqual(['last', 'first', 'last']);
    // Focus set from code on a control outside the Tab order stays where it was put.
    await page.focus('#skip-last');
    await expect(page.locator('#skip-last')).toBeFocused();
    expect(errors).toEqual([]);
  });

  test('Esc with a Plossy tooltip showing in a modal hides the tooltip; the next Esc closes the modal', async ({ page }) => {
    const errors = await open(page, PAGE);
    await page.click('#open');
    await expect(page.locator('#m')).toBeVisible();
    await page.focus('#tip');
    await page.evaluate(() => window.Plossy.tooltip('#tip').show());
    await expect(page.locator('.pl-tooltip')).toBeVisible();
    await page.keyboard.press('Escape');
    expect(await page.evaluate(() => window.Plossy.tooltip('#tip').visible)).toBe(false);
    await wait(page, 400);
    await expect(page.locator('#m')).toBeVisible();
    await expect(page.locator('#m')).toHaveClass(/show/);
    await page.keyboard.press('Escape');
    await expect(page.locator('#m')).toBeHidden();
    expect(errors).toEqual([]);
  });

  test('adapter tooltip and popover opened inside a Plossy modal are placed in the dialog, above it', async ({ page }) => {
    const errors = await open(
      page,
      `<dialog class="pl-modal" id="native" data-pl-modal><div class="pl-modal-dialog"><div class="pl-modal-body">
         <button id="bt" data-bs-toggle="tooltip" title="Adapter tip">Tip</button>
         <button id="bp" data-bs-toggle="popover" title="Title" data-bs-content="Adapter popover">Popover</button>
       </div></div></dialog>`,
    );
    // Really on top: the element found at the tip's centre is the tip, not the dialog covering it.
    const onTop = (selector) =>
      page.evaluate((s) => {
        const tip = document.querySelector(s);
        const box = tip.getBoundingClientRect();
        // A tooltip lets the pointer through by design; for this check it must take part in hit testing.
        tip.style.pointerEvents = 'auto';
        const hit = tip.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2));
        tip.style.pointerEvents = '';
        return { inDialog: Boolean(tip.closest('#native')), hit };
      }, selector);
    await page.evaluate(() => window.Plossy.modal('#native').show());
    await expect(page.locator('#native')).toBeVisible();
    await page.hover('#bt');
    await expect(page.locator('.tooltip.show')).toBeVisible();
    expect(await onTop('.tooltip')).toEqual({ inDialog: true, hit: true });
    await page.click('#bp');
    await expect(page.locator('.popover.show')).toBeVisible();
    expect(await onTop('.popover')).toEqual({ inDialog: true, hit: true });
    expect(errors).toEqual([]);
  });

  test('dropdown: autoClose given from JavaScript works like data-bs-auto-close', async ({ page }) => {
    const errors = await open(
      page,
      `<button id="out">Out</button><div class="dropdown"><button id="dd">Menu</button><ul class="dropdown-menu" id="menu"><li><a class="dropdown-item" id="item" href="#">One</a></li></ul></div>`,
    );
    const shown = () => page.evaluate(() => document.querySelector('#menu').classList.contains('show'));
    await page.evaluate(() => new bootstrap.Dropdown('#dd', { autoClose: 'outside' }).show());
    await page.click('#item');
    expect(await shown()).toBe(true);
    await page.click('#out');
    expect(await shown()).toBe(false);

    await page.evaluate(() => {
      bootstrap.Dropdown.getInstance('#dd').dispose();
      new bootstrap.Dropdown('#dd', { autoClose: false }).show();
    });
    await page.click('#out');
    expect(await shown()).toBe(true);
    expect(errors).toEqual([]);
  });
});
