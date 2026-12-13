import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

test.use({ reducedMotion: 'reduce' });

test('Tooltip and Popover render attribute content as text even with HTML enabled from JS', async ({ page }) => {
  await bare(page, '<main><button id="native">Native</button><button id="tip">Tip</button><button id="pop">Pop</button></main>');
  const states = await page.evaluate(async () => {
    const markup = '<em>Untrusted</em>';
    const trusted = '<strong>Trusted</strong>';
    const native = document.getElementById('native');
    native.title = markup;
    const nativeTip = Plossy.tooltip(native, { html: true });
    const readTip = () => {
      const node = document.getElementById('pl-tooltip');
      return [node.textContent, node.querySelector('em') !== null, node.querySelector('strong') !== null];
    };
    nativeTip.show();
    const nativeTitle = readTip();
    nativeTip.destroy();
    const trigger = document.getElementById('tip');
    trigger.setAttribute('data-pl-tooltip', markup);
    const tip = Plossy.tooltip(trigger, { html: true });
    tip.show();
    const attributeTitle = readTip();
    tip.setTitle(trusted);
    const scriptTitle = readTip();
    tip.destroy();
    const anchor = document.getElementById('pop');
    anchor.setAttribute('data-pl-popover', markup);
    anchor.setAttribute('data-pl-popover-options', JSON.stringify({ title: markup }));
    const pop = Plossy.popover(anchor, { html: true, content: trusted, focus: false });
    pop.show();
    const read = () => ['title', 'body'].map((part) => {
      const node = pop.pop.querySelector('.pl-popover-' + part);
      return [node.textContent, Boolean(node.querySelector('em, strong'))];
    });
    const mixed = read();
    pop.update({ title: trusted });
    const updated = read();
    pop.configure({ title: '' });
    anchor.title = markup;
    pop.configure();
    pop.show();
    const fallback = read();
    return { nativeTitle, attributeTitle, scriptTitle, mixed, updated, fallback };
  });
  const untrusted = ['<em>Untrusted</em>', false];
  expect(states).toEqual({
    nativeTitle: [...untrusted, false], attributeTitle: [...untrusted, false], scriptTitle: ['Trusted', false, true],
    mixed: [untrusted, ['Trusted', true]], updated: [['Trusted', true], ['Trusted', true]],
    fallback: [untrusted, ['Trusted', true]],
  });
});

test('Lightbox iframe sandbox can be changed through JS only', async ({ page }) => {
  await bare(page, '<a id="open" href="/frame" data-type="iframe">Frame</a>');
  const states = await page.evaluate(async () => {
    const anchor = document.getElementById('open');
    anchor.setAttribute('data-pl-lightbox', 'sandbox: false');
    const lightbox = Plossy.lightbox(anchor);
    const sandbox = () => document.querySelector('.pl-lightbox iframe').getAttribute('sandbox');
    await lightbox.show();
    const declarative = sandbox();
    await lightbox.hide();
    lightbox.configure({ sandbox: false });
    await lightbox.show();
    return [declarative, sandbox()];
  });
  const presentation = await page.evaluate(() => document.createElement('iframe').sandbox.supports('allow-presentation'));
  expect(states).toEqual([presentation ? 'allow-scripts allow-presentation' : 'allow-scripts', null]);
});

test('declarative address options require real HTTP origin and HTTP URLs', async ({ page }) => {
  await bare(page, `<iframe sandbox="allow-scripts" srcdoc="&lt;script src='/dist/plossy.min.js'&gt;&lt;/script&gt;"></iframe>`);
  const frame = page.frames()[1];
  expect(await frame.evaluate(() => window.origin)).toBe('null');
  const read = () => {
    function source(address) {
      const input = document.createElement('input');
      document.body.append(input);
      input.setAttribute('data-pl-combobox', JSON.stringify({ source: address }));
      return Plossy.combobox(input).options.source;
    }
    const blob = URL.createObjectURL(new Blob(['probe']));
    const result = [source('/local'), source(blob), source('data:text/plain,probe')];
    URL.revokeObjectURL(blob);
    return result;
  };
  expect(await frame.evaluate(read)).toEqual([null, null, null]);
  expect(await page.evaluate(read)).toEqual(['/local', null, null]);
});

test('programmatic nested Alerts handle only their own close controls', async ({ page }) => {
  await bare(page, `<div id="outer"><button class="pl-alert-close" id="close-outer">Close outer</button>
    <div id="inner"><button class="pl-alert-close" id="close-inner">Close inner</button></div></div>`);
  await page.evaluate(() => {
    Plossy.alert('#outer');
    Plossy.alert('#inner');
  });
  await page.locator('#close-inner').click();
  await expect(page.locator('#inner')).toHaveCount(0);
  await expect(page.locator('#outer')).toBeVisible();
});

test('programmatic nested Nav instances handle only their own submenu triggers', async ({ page }) => {
  await bare(page, `<ul class="pl-nav" id="nav"><li class="pl-parent"><button id="parent">Parent</button>
    <ul class="pl-nav-sub"><li><ul class="pl-nav" id="nested-nav"><li class="pl-parent">
    <button id="nested">Nested</button><ul class="pl-nav-sub"><li>Child</li></ul></li></ul></li></ul></li></ul>`);
  await page.evaluate(() => {
    Plossy.nav('#nav');
    Plossy.nav('#nested-nav');
  });
  await expect(page.locator('#parent')).toHaveAttribute('aria-expanded', 'false');
  await page.locator('#parent').click();
  await expect(page.locator('#parent')).toHaveAttribute('aria-expanded', 'true');
  await page.locator('#nested').press('Enter');
  await expect(page.locator('#nested')).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#parent')).toHaveAttribute('aria-expanded', 'true');
});

test('Datepicker reset synchronizes API, field, ISO value and FormData only after an accepted reset', async ({ page }) => {
  await bare(page, `<form id="form"><input id="date" name="display" value="2024-01-03" data-pl-datepicker="format: yyyy-MM-dd; name: iso">
    <input id="range" data-pl-datepicker="range: true; name: period; value: 2024-02-01/2024-02-08"></form>`);
  const result = await page.evaluate(async () => {
    const form = document.getElementById('form');
    const date = Plossy.datepicker('#date');
    const range = Plossy.datepicker('#range');
    let changes = 0;
    form.addEventListener('pl:change', () => changes++);
    const state = () => [date.value, date.el.value, date.el.dataset.value, new FormData(form).get('iso'),
      range.value, new FormData(form).get('period'), changes];
    const initial = state();
    date.setDate('2025-03-11');
    range.setDate(['2025-04-04', '2025-04-08']);
    const changed = state();
    form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 0));
    const cancelled = state();
    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 0));
    return { initial, changed, cancelled, reset: state() };
  });
  const initial = ['2024-01-03', '2024-01-03', '2024-01-03', '2024-01-03', '2024-02-01/2024-02-08', '2024-02-01/2024-02-08', 0];
  const changed = ['2025-03-11', '2025-03-11', '2025-03-11', '2025-03-11', '2025-04-04/2025-04-08', '2025-04-04/2025-04-08', 2];
  expect(result).toEqual({ initial, changed, cancelled: changed, reset: [...initial.slice(0, -1), 2] });
});

test('Combobox respects dynamic disabled and the native first-legend exception', async ({ page }) => {
  await bare(page, `<form id="form"><fieldset id="fields"><legend><select id="exempt" data-pl-combobox><option>A</option></select></legend>
    <select id="select" name="value" data-pl-combobox><option value="a">A</option><option value="b">B</option></select></fieldset></form>`);
  const state = () => page.evaluate(() => {
    const combo = Plossy.combobox('#select');
    return [combo.isOpen, combo.input.matches(':disabled'), combo.wrapper.classList.contains('pl-disabled'), combo.value];
  });
  await page.evaluate(() => Plossy.combobox('#select').open());
  await expect.poll(state).toEqual([true, false, false, 'a']);
  await page.evaluate(() => {
    const combo = Plossy.combobox('#select');
    document.getElementById('fields').disabled = true;
    combo.choose(1);
    Plossy.combobox('#exempt').open();
  });
  await expect.poll(state).toEqual([false, true, true, 'a']);
  expect(await page.evaluate(() => Plossy.combobox('#exempt').isOpen)).toBe(true);
  await page.evaluate(() => {
    document.getElementById('fields').disabled = false;
    const combo = Plossy.combobox('#select');
    combo.el.disabled = true;
    combo.open();
  });
  await expect.poll(state).toEqual([false, true, true, 'a']);
  await page.evaluate(() => { Plossy.combobox('#select').el.disabled = false; });
  await expect.poll(state).toEqual([false, false, false, 'a']);
  await page.evaluate(() => Plossy.combobox('#select').open());
  await expect.poll(state).toEqual([true, false, false, 'a']);
});

test('text Combobox resets its clear button and value state only on accepted reset', async ({ page }) => {
  await bare(page, '<form id="form"><input id="combo" name="value" data-pl-combobox="clearable: true"></form>');
  const input = page.locator('#combo');
  const clear = page.locator('.pl-combobox-clear');
  await input.fill('typed');
  await expect(clear).toBeVisible();
  const result = await page.evaluate(async () => {
    const widget = Plossy.combobox('#combo');
    const form = document.getElementById('form');
    const state = () => [widget.value, new FormData(form).get('value'), widget.wrapper.classList.contains('pl-combobox-has-value'), widget.clearButton.hidden];
    form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 0));
    const cancelled = state();
    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 0));
    return [cancelled, state()];
  });
  expect(result).toEqual([['typed', 'typed', true, false], ['', '', false, true]]);
});

for (const [component, markup, method] of [
  ['Scroll', '<a href="#target" data-pl-scroll="duration: 0">Target</a><div id="target">Here</div>', 'pushState'],
  ['ScrollspyNav', '<ul data-pl-scrollspy-nav="scroll: true; duration: 0"><li><a href="#target">Target</a></li></ul><div id="target">Here</div>', 'replaceState'],
  ['Switcher', '<ul data-pl-switcher="connect: #panels; follow-hash: true"><li><a href="#first">First</a></li><li><a href="#target">Target</a></li></ul><div id="panels"><div id="first">First</div><div id="target">Here</div></div>', 'replaceState'],
]) {
  test(`${component} retains the application history state on hash navigation`, async ({ page }) => {
    await bare(page, markup);
    const state = { key: 'entry', router: { index: 4, path: '/' } };
    await page.evaluate(({ data, method }) => {
      history.replaceState(data, '');
      const original = history[method];
      window.historyChanges = 0;
      history[method] = function (...args) {
        window.historyChanges++;
        return original.apply(this, args);
      };
    }, { data: state, method });
    await page.locator('a[href="#target"]').click();
    await expect.poll(() => page.evaluate(() => [location.hash, history.state, historyChanges])).toEqual(['#target', state, 1]);
  });
}

test('Component.on keeps shared listeners live until the last owner releases them', async ({ page }) => {
  await bare(page, '<button id="first">First</button><button id="second">Second</button>');
  const counts = await page.evaluate(() => {
    const a = Plossy.tooltip('#first');
    const b = Plossy.tooltip('#second');
    const target = new EventTarget();
    const controller = new AbortController();
    const calls = [];
    function handler(event) { calls.push([this === target, event.type]); }
    const fire = () => target.dispatchEvent(new Event('probe'));
    const off = a.on(target, 'probe', handler, { signal: controller.signal });
    b.on(target, 'probe', handler);
    fire();
    controller.abort();
    fire();
    off();
    a.destroy();
    fire();
    b.destroy();
    fire();
    const c = Plossy.tooltip('#first');
    const d = Plossy.tooltip('#second');
    const objectHandler = { handleEvent(event) { calls.push([this === objectHandler, event.type]); } };
    c.on(target, 'probe', objectHandler, { once: true });
    d.on(target, 'probe', objectHandler);
    fire();
    c.destroy();
    fire();
    d.destroy();
    fire();
    return calls;
  });
  expect(counts).toEqual(Array(5).fill([true, 'probe']));
});

test('cancelled dynamic Modal opens remove their DOM and resolve alert, confirm and prompt', async ({ page }) => {
  await bare(page, '<button id="opener">Open</button><section id="home"><p id="borrowed">Borrowed</p><p id="next">Next</p></section>');
  await page.evaluate(() => {
    document.getElementById('opener').focus();
    document.addEventListener('pl:beforeshow', (event) => {
      if (event.target.matches('dialog')) event.preventDefault();
    });
    const modal = Plossy.modal.dialog(document.getElementById('borrowed'));
    window.auditModal = modal;
    Promise.all([Plossy.modal.alert('Alert'), Plossy.modal.confirm('Confirm'), Plossy.modal.prompt('Prompt')])
      .then(([alert, confirm, prompt]) => { window.auditResults = [alert === undefined, confirm, prompt]; });
  });
  await expect.poll(() => page.evaluate(() => [document.querySelectorAll('dialog').length, window.auditResults,
    Boolean(Plossy.getInstance(auditModal.el, 'modal')), document.activeElement?.id,
    [...document.getElementById('home').children].map((node) => node.id)])).toEqual([0, [true, false, null], false, 'opener', ['borrowed', 'next']]);
});

test('unmeasurable Slider keeps finite state without spring frames and recovers after reveal', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await bare(page, `<div id="host" hidden><div id="slider" data-pl-slider>
    <div class="pl-slider-container" style="width: 240px"><ul class="pl-slider-items">
    <li style="width: 240px">A</li><li style="width: 240px">B</li><li style="width: 240px">C</li></ul></div></div></div>`);
  const before = await page.evaluate(() => {
    const slider = Plossy.slider('#slider');
    slider.show('next');
    return [slider.pos, slider.target, slider.anim === null, slider.list.style.transform.includes('NaN')];
  });
  expect(before).toEqual([0, 0, true, false]);
  await page.locator('#host').evaluate((node) => { node.hidden = false; });
  await expect.poll(() => page.evaluate(() => Plossy.slider('#slider').viewW)).toBeGreaterThan(0);
  await page.evaluate(() => Plossy.slider('#slider').show('next'));
  await expect.poll(() => page.evaluate(() => {
    const slider = Plossy.slider('#slider');
    return [slider.index, Number.isFinite(slider.pos), slider.anim === null];
  })).toEqual([1, true, true]);
});
