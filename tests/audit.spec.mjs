// Regressions from the pre-1.0 audit, run against dist/plossy.min.js on a bare page.
import { expect, test } from '@playwright/test';
import { BARE_ORIGIN as ORIGIN, bare as open } from './helpers.mjs';

const SLIDER = (controls) =>
  `<div class="pl-slider" id="s" data-pl-slider><div class="pl-slider-container"><ul class="pl-slider-items"><li>1</li><li>2</li><li>3</li></ul></div>${controls}</div>`;

test('slider: icon-only previous / next buttons get a label instead of breaking the component', async ({ page }) => {
  const errors = await open(page, SLIDER('<button id="p" type="button" data-pl-slider-item="previous"></button><button id="n" type="button" data-pl-slider-item="next"></button>'));
  const result = await page.evaluate(() => ({
    running: Boolean(window.Plossy.getInstance(document.getElementById('s'), 'slider')),
    previous: document.getElementById('p').getAttribute('aria-label'),
    next: document.getElementById('n').getAttribute('aria-label'),
  }));
  expect(result).toEqual({ running: true, previous: 'Previous slide', next: 'Next slide' });
  expect(errors).toEqual([]);
});

test('slider: destroy() leaves no shifted or inert slides', async ({ page }) => {
  await open(page, SLIDER(''));
  const result = await page.evaluate(() => {
    const el = document.getElementById('s');
    window.Plossy.getInstance(el, 'slider').destroy();
    const slides = [...el.querySelectorAll('li')];
    return { inert: slides.some((slide) => slide.inert), moved: slides.some((slide) => slide.style.transform), track: el.querySelector('ul').style.transform };
  });
  expect(result).toEqual({ inert: false, moved: false, track: '' });
});

test('register(): one class cannot be registered under two names; a second instance on one element is refused', async ({ page }) => {
  await open(page, '<div id="a"></div>');
  const result = await page.evaluate(() => {
    const { Plossy } = window;
    class Widget extends Plossy.Component {}
    class Loose extends Plossy.Component {}
    const attempt = (fn) => {
      try {
        fn();
        return 'ok';
      } catch (error) {
        return error.message;
      }
    };
    const el = document.getElementById('a');
    return {
      first: attempt(() => Plossy.register('a-widget', Widget)),
      second: attempt(() => Plossy.register('b-widget', Widget)),
      subclass: attempt(() => Plossy.register('b-widget', class extends Widget {})),
      create: attempt(() => new Widget(el)),
      duplicate: attempt(() => new Widget(el)),
      unregistered: attempt(() => new Loose(el)),
      inherited: attempt(() => new (class extends Widget {})(document.createElement('div'))),
      name: Widget.componentName,
    };
  });
  expect(result.first).toBe('ok');
  expect(result.second).toContain('already registered as "a-widget"');
  expect(result.subclass).toBe('ok');
  expect(result.create).toBe('ok');
  expect(result.duplicate).toContain('already running');
  expect(result.unregistered).toContain('register the class first');
  expect(result.inherited).toContain('register the class first');
  expect(result.name).toBe('a-widget');
});

test('schema: only numbers and numeric text pass as numbers; nothing throws while reporting', async ({ page }) => {
  const errors = await open(page, '<div id="acc" data-pl-accordion></div><span id="c" data-pl-counter>1 250</span>');
  const result = await page.evaluate(() => {
    const accordion = window.Plossy.getInstance(document.getElementById('acc'), 'accordion');
    const cyclic = {};
    cyclic.self = cyclic;
    const durations = [[], [5], {}, true, false, '', 10n, Symbol('x'), cyclic, Object.create(null), Infinity, null, undefined].map(
      (value) => accordion.configure({ duration: value }).options.duration,
    );
    const counter = window.Plossy.getInstance(document.getElementById('c'), 'counter');
    counter.configure({ to: Infinity, locale: 'en' });
    const fallback = counter.to;
    counter.start(Infinity);
    return { durations: [...new Set(durations)], text: accordion.configure({ duration: ' 120 ' }).options.duration, fallback, afterStart: counter.to };
  });
  expect(result).toEqual({ durations: [380], text: 120, fallback: 1250, afterStart: 1250 });
  expect(errors).toEqual([]);
});

test('upload: a single-file field replaces its file; the author\'s list is emptied and kept on destroy', async ({ page }) => {
  const errors = await open(page, '<div id="u" class="pl-upload" data-pl-upload="max-files: 1"></div><ul id="mine"></ul>');
  const result = await page.evaluate(() => {
    const el = document.getElementById('u');
    const upload = window.Plossy.getInstance(el, 'upload');
    const failures = [];
    el.addEventListener('pl:error', (event) => failures.push(event.detail.type));
    upload.add([new File(['a'], 'a.txt', { type: 'text/plain' })]);
    upload.add([new File(['b'], 'b.txt', { type: 'text/plain' })]);
    const names = upload.files.map((file) => file.name);
    upload.complete(0);
    upload.configure({ list: '#mine' });
    const mine = document.getElementById('mine');
    const relisted = mine.querySelectorAll('.pl-upload-item-done').length;
    const tooBig = upload.configure({ maxSize: 0.0000001 }).files.length;
    upload.destroy();
    return { names, failures, relisted, tooBig, left: mine.children.length, kept: mine.isConnected, generated: document.querySelectorAll('.pl-upload-list').length };
  });
  expect(result).toEqual({ names: ['b.txt'], failures: [], relisted: 1, tooBig: 0, left: 0, kept: true, generated: 0 });
  expect(errors).toEqual([]);
});

test('range: configure({ dual: false }) leaves dual mode when the class was added by the component', async ({ page }) => {
  await open(page, '<div id="r" class="pl-range" data-pl-range="dual: true"><input type="range" value="20"><input type="range" value="80"></div>');
  const result = await page.evaluate(() => {
    const el = document.getElementById('r');
    const range = window.Plossy.getInstance(el, 'range');
    const before = { dual: range.dual, cls: el.classList.contains('pl-range-dual') };
    range.configure({ dual: false });
    return { before, after: { dual: range.dual, cls: el.classList.contains('pl-range-dual') } };
  });
  expect(result).toEqual({ before: { dual: true, cls: true }, after: { dual: false, cls: false } });
});

for (const lang of ['pl_PL', 'not a language']) {
  test(`an invalid lang attribute ("${lang}") doesn't stop components that format numbers`, async ({ page }) => {
    const errors = await open(page, '<input id="r" type="range" value="40" data-pl-range="tooltip: always">', { lang });
    const result = await page.evaluate(() => ({
      running: Boolean(window.Plossy.getInstance(document.getElementById('r'), 'range')),
      lang: window.Plossy.util.langOf(document.body),
      size: typeof window.Plossy.util.t('close'),
    }));
    expect(result).toEqual({ running: true, lang: lang === 'pl_PL' ? 'pl-PL' : 'en', size: 'string' });
    expect(errors).toEqual([]);
  });
}

test('switcher: a malformed address hash doesn\'t stop tabs with followHash', async ({ page }) => {
  const errors = await open(page, '<ul id="t" class="pl-tab" data-pl-switcher="follow-hash: true"><li><a href="#one">1</a></li><li><a href="#two">2</a></li></ul><div class="pl-switcher"><div>A</div><div>B</div></div>', { hash: '#100%' });
  expect(await page.evaluate(() => Boolean(window.Plossy.getInstance(document.getElementById('t'), 'switcher')))).toBe(true);
  expect(errors).toEqual([]);
});

test('popover: content taken from the title attribute survives configure()', async ({ page }) => {
  await open(page, '<button id="b" title="Hello" data-pl-popover>Open</button>');
  const result = await page.evaluate(() => {
    const el = document.getElementById('b');
    const popover = window.Plossy.getInstance(el, 'popover');
    popover.configure({ pos: 'bottom' });
    const content = popover.options.content;
    popover.destroy();
    return { content, restored: el.getAttribute('title') };
  });
  expect(result).toEqual({ content: 'Hello', restored: 'Hello' });
});

test('scrollspy: destroy() reveals elements that were still waiting to enter the viewport', async ({ page }) => {
  await open(page, '<div style="height: 300vh"></div><div id="far" data-pl-scrollspy>Far</div>');
  const result = await page.evaluate(() => {
    const el = document.getElementById('far');
    const hidden = el.classList.contains('pl-invisible');
    window.Plossy.getInstance(el, 'scrollspy').destroy();
    return { hidden, after: el.classList.contains('pl-invisible') };
  });
  expect(result).toEqual({ hidden: true, after: false });
});

test('combobox: a request still waiting for the debounce never starts after closing or shortening the query', async ({ page }) => {
  await open(page, '<input id="c" class="pl-input">');
  const calls = await page.evaluate(async () => {
    const queries = [];
    const combobox = window.Plossy.combobox('#c', { minLength: 2, delay: 60, source: (query) => (queries.push(query), ['x']) });
    const type = (value) => {
      combobox.input.value = value;
      combobox.input.dispatchEvent(new Event('input', { bubbles: true }));
    };
    type('ab');
    type('a');
    await new Promise((resolve) => setTimeout(resolve, 150));
    type('abc');
    combobox.close();
    await new Promise((resolve) => setTimeout(resolve, 150));
    return queries;
  });
  expect(calls).toEqual([]);
});

test('datepicker: labels from a JSON attribute are inserted as text', async ({ page }) => {
  await open(page, `<div id="d" data-pl-datepicker='{"inline": true, "footer": true, "labels": {"today": "<img src=x id=injected>"}}'></div>`);
  const result = await page.evaluate(() => ({
    injected: Boolean(document.getElementById('injected')),
    text: document.querySelector('.pl-datepicker-action-today').textContent,
  }));
  expect(result).toEqual({ injected: false, text: '<img src=x id=injected>' });
});

test('upload url and combobox source from an attribute: same origin only; any address from JavaScript', async ({ page }) => {
  await open(
    page,
    '<div id="far" data-pl-upload="url: https://other.example/up"></div><div id="near" data-pl-upload="url: /up"></div><div id="js"></div><input id="c" data-pl-combobox="source: https://other.example/q?s=">',
  );
  const result = await page.evaluate(() => {
    const url = (id) => window.Plossy.getInstance(document.getElementById(id), 'upload').options.url;
    return {
      far: url('far'),
      near: url('near'),
      js: window.Plossy.upload('#js', { url: 'https://other.example/up' }).options.url,
      source: window.Plossy.getInstance(document.getElementById('c'), 'combobox').options.source,
    };
  });
  expect(result).toEqual({ far: '', near: '/up', js: 'https://other.example/up', source: null });
});

test('datepicker: ISO dates with trailing text are rejected, date-time values accepted', async ({ page }) => {
  await open(page, '<div id="d" data-pl-datepicker="inline: true"></div>');
  const result = await page.evaluate(() => {
    const picker = window.Plossy.getInstance(document.getElementById('d'), 'datepicker');
    return ['2026-11-30', '2026-11-30T10:00:00Z', '2026-11-30abc', '2026-02-31', '2026-13-01'].map((value) => {
      picker.setDate(value, true);
      return picker.value;
    });
  });
  expect(result).toEqual(Array(5).fill('2026-11-30'));
});

const QUANTITY = '<div class="pl-quantity" id="q" data-pl-quantity><input type="number" value="1" min="1" max="9" aria-label="Quantity"></div><button id="away">away</button>';

async function watchQuantity(page) {
  await page.evaluate(() => {
    window.log = [];
    for (const type of ['input', 'change']) {
      document.body.addEventListener(type, (event) => event.target.matches('#q input') && window.log.push(`${type}:${event.target.value}`));
    }
    document.body.addEventListener('pl:change', (event) => window.log.push(`pl:${event.detail.previous}>${event.detail.value}`));
  });
  return () => page.evaluate(() => window.log.splice(0));
}

test('quantity: a button click sends input and one native change; leaving the field adds nothing', async ({ page }) => {
  await open(page, QUANTITY);
  const log = await watchQuantity(page);
  await page.locator('#q .pl-quantity-plus').click();
  await page.locator('#away').focus();
  expect(await log()).toEqual(['input:2', 'pl:1>2', 'change:2']);
});

test('quantity: holding a button sends many inputs and a single change after release', async ({ page }) => {
  await open(page, QUANTITY.replace('max="9"', 'max="999"'));
  const log = await watchQuantity(page);
  await page.locator('#q .pl-quantity-plus').hover();
  await page.mouse.down();
  await expect.poll(async () => Number(await page.locator('#q input').inputValue())).toBeGreaterThan(3);
  const held = await page.evaluate(() => window.log.filter((entry) => entry.startsWith('change')));
  await page.mouse.up();
  const value = await page.locator('#q input').inputValue();
  const entries = await log();
  expect(held).toEqual([]);
  expect(entries.filter((entry) => entry.startsWith('input')).length).toBe(Number(value) - 1);
  expect(entries.filter((entry) => entry.startsWith('change'))).toEqual([`change:${value}`]);
});

test('quantity: reaching the range end sends the change at once, and only once', async ({ page }) => {
  await open(page, QUANTITY.replace('value="1"', 'value="8"'));
  const log = await watchQuantity(page);
  await page.locator('#q .pl-quantity-plus').click();
  await page.locator('#away').focus();
  expect(await log()).toEqual(['input:9', 'pl:8>9', 'change:9']);
});

test('quantity: arrow keys send input per step and one change when the key is released', async ({ page }) => {
  await open(page, QUANTITY);
  const log = await watchQuantity(page);
  await page.locator('#q input').focus();
  await page.keyboard.down('ArrowUp');
  await page.keyboard.down('ArrowUp');
  await page.keyboard.up('ArrowUp');
  expect(await log()).toEqual(['input:2', 'pl:1>2', 'input:3', 'pl:2>3', 'change:3']);
});

test('quantity: a typed value is corrected before change listeners read it and is announced once', async ({ page }) => {
  await open(page, QUANTITY);
  const log = await watchQuantity(page);
  const input = page.locator('#q input');
  await input.focus();
  await input.selectText();
  await page.keyboard.type('99');
  await page.locator('#away').focus();
  const entries = await log();
  expect(entries.filter((entry) => entry.startsWith('change'))).toEqual(['change:9']);
  expect(entries.at(-2)).toBe('pl:1>9');
  await input.focus();
  await input.selectText();
  await page.keyboard.type('5');
  await page.keyboard.press('ArrowUp');
  await page.locator('#away').focus();
  expect((await log()).filter((entry) => entry.startsWith('change'))).toEqual(['change:6']);
});

test('quantity: a value set by another script is respected; programmatic changes send no native events; readonly blocks the buttons', async ({ page }) => {
  await open(page, QUANTITY);
  const log = await watchQuantity(page);
  await page.evaluate(() => (document.querySelector('#q input').value = '5'));
  await page.locator('#q .pl-quantity-plus').click();
  expect(await log()).toEqual(['input:6', 'pl:5>6', 'change:6']);
  const result = await page.evaluate(() => {
    const quantity = window.Plossy.getInstance(document.getElementById('q'), 'quantity');
    quantity.value = 3;
    quantity.step(1);
    quantity.input.value = '9';
    quantity.refresh();
    const plusOff = quantity.plus.disabled;
    quantity.input.readOnly = true;
    quantity.refresh();
    return { value: quantity.value, plusOff, locked: quantity.minus.disabled, log: window.log.splice(0) };
  });
  expect(result).toEqual({ value: 9, plusOff: true, locked: true, log: [] });
});

test('a cancelable event whose listener destroys the instance stops the action', async ({ page }) => {
  const errors = await open(page, '<button id="b" data-pl-tooltip="Hi">Button</button>');
  const shown = await page.evaluate(async () => {
    const el = document.getElementById('b');
    const tooltip = window.Plossy.getInstance(el, 'tooltip');
    el.addEventListener('pl:beforeshow', () => tooltip.destroy());
    tooltip.show(true);
    await new Promise((resolve) => setTimeout(resolve, 200));
    return Boolean(document.querySelector('#pl-tooltip.pl-open'));
  });
  expect(shown).toBe(false);
  expect(errors).toEqual([]);
});

test('destroy(): password hidden again, OTP field usable, no stale aria ids, generated parts removed', async ({ page }) => {
  const errors = await open(
    page,
    `<div class="pl-form-field"><input id="p" type="password"><button id="pt" type="button" data-pl-password-toggle="#p">Show</button></div>
     <div id="o" data-pl-otp><input id="oi" name="code" tabindex="3"></div>
     <textarea id="c" maxlength="20" data-pl-char-count></textarea>
     <div id="st" data-pl-strength="rules: true"><input id="si" type="password"></div>
     <span id="tip" title="Info" data-pl-tooltip></span>
     <div class="pl-slideshow" id="sl" data-pl-slideshow="autoplay: true; progress: true"><ul class="pl-slideshow-items"><li>1</li><li>2</li></ul></div>`,
  );
  const result = await page.evaluate(() => {
    const get = (id, name) => window.Plossy.getInstance(document.getElementById(id), name);
    const attr = (id, name) => document.getElementById(id).getAttribute(name);
    const live = (id) => (attr(id, 'aria-describedby') || '').split(' ').filter(Boolean).map((ref) => Boolean(document.getElementById(ref)));

    get('pt', 'password-toggle').show();
    const visible = document.getElementById('p').type;
    get('pt', 'password-toggle').destroy();

    get('o', 'otp').destroy();

    get('c', 'char-count').configure({ warn: 0.5 }).configure({ warn: 0.6 });
    get('st', 'strength').configure({ minLength: 10 }).configure({ minLength: 12 });
    const described = { count: live('c'), strength: live('si') };
    get('c', 'char-count').destroy();
    get('st', 'strength').destroy();

    const labelled = attr('tip', 'aria-label');
    get('tip', 'tooltip').destroy();

    const bars = () => document.querySelectorAll('#sl .pl-slideshow-progress').length;
    const withBar = bars();
    get('sl', 'slideshow').configure({ progress: false });

    return {
      visible,
      password: document.getElementById('p').type,
      otp: { tabindex: attr('oi', 'tabindex'), hidden: attr('oi', 'aria-hidden'), boxes: document.querySelectorAll('#o .pl-otp-box').length },
      described,
      after: { count: attr('c', 'aria-describedby'), strength: attr('si', 'aria-describedby') },
      tip: { labelled, label: attr('tip', 'aria-label'), title: attr('tip', 'title') },
      bars: [withBar, bars()],
    };
  });
  expect(result).toEqual({
    visible: 'text',
    password: 'password',
    otp: { tabindex: '3', hidden: null, boxes: 0 },
    described: { count: [true], strength: [true] },
    after: { count: null, strength: null },
    tip: { labelled: 'Info', label: null, title: 'Info' },
    bars: [1, 0],
  });
  expect(errors).toEqual([]);
});

test('upload: a request with no progress fails after the timeout', async ({ page }) => {
  await open(page, '<div id="u" class="pl-upload"></div>');
  await page.route(`${ORIGIN}/hang`, () => {});
  const failure = await page.evaluate(
    () =>
      new Promise((resolve) => {
        const el = document.getElementById('u');
        el.addEventListener('pl:error', (event) => resolve({ type: event.detail.type, message: event.detail.message }));
        window.Plossy.upload(el, { url: '/hang', timeout: 0.3 }).add([new File(['a'], 'a.txt', { type: 'text/plain' })]);
      }),
  );
  expect(failure).toEqual({ type: 'upload', message: 'Couldn’t upload the file — the server stopped responding.' });
});

test('accordion: an item replaced later is set up and keeps the open state', async ({ page }) => {
  const errors = await open(
    page,
    `<div class="pl-accordion" id="acc" data-pl-accordion="duration: 0">
      <div class="pl-accordion-item pl-open" id="one"><button class="pl-accordion-title" type="button">One</button><div class="pl-accordion-content">A</div></div>
      <div class="pl-accordion-item" id="two"><button class="pl-accordion-title" type="button">Two</button><div class="pl-accordion-content">B</div></div>
    </div>`,
  );
  const swap = (id, text) =>
    page.evaluate(
      ([id, text]) => {
        const next = document.createElement('div');
        next.className = 'pl-accordion-item';
        next.id = id;
        next.innerHTML = `<button class="pl-accordion-title" type="button">New</button><div class="pl-accordion-content">${text}</div>`;
        document.getElementById(id).replaceWith(next);
      },
      [id, text],
    );
  await swap('two', 'B2');
  await expect(page.locator('#two .pl-accordion-title')).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#two .pl-accordion-content')).toBeHidden();
  await swap('one', 'A2');
  await expect(page.locator('#one .pl-accordion-title')).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#one .pl-accordion-content')).toBeVisible();
  await page.locator('#two .pl-accordion-title').click();
  await expect(page.locator('#two .pl-accordion-content')).toBeVisible();
  await expect(page.locator('#one .pl-accordion-content')).toBeHidden();
  expect(errors).toEqual([]);
});

test('sticky: a stuck element that gets lower does not shorten the page', async ({ page }) => {
  const errors = await open(
    page,
    `<div id="bar" data-pl-sticky style="height: 64px; background: #ccc"></div><div style="height: 3000px"></div>`,
  );
  // Headless WebKit renders no frames while idle, and ResizeObserver reports only with a frame.
  const resize = (height) =>
    page.evaluate((height) => {
      document.getElementById('bar').style.height = `${height}px`;
      return new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    }, height);
  const pageHeight = () => page.evaluate(() => document.documentElement.scrollHeight);
  await page.evaluate(() => window.scrollTo(0, 400));
  await expect(page.locator('#bar')).toHaveClass(/pl-sticky-fixed/);
  const before = await pageHeight();
  await resize(52);
  await page.waitForTimeout(200);
  expect(await pageHeight()).toBe(before);
  await resize(120);
  await expect.poll(pageHeight).toBe(before + 56);
  await resize(52);
  await expect.poll(pageHeight).toBe(before);
  expect(errors).toEqual([]);
});

test('accordion: the media option turns it off outside the condition and keeps the open items', async ({ page }) => {
  await page.setViewportSize({ width: 500, height: 700 });
  const errors = await open(
    page,
    `<div class="pl-accordion" id="acc" data-pl-accordion="media: (max-width: 959px); duration: 0">
      <div class="pl-accordion-item pl-open"><h3 class="pl-accordion-title">One</h3><div class="pl-accordion-content">A</div></div>
      <div class="pl-accordion-item"><h3 class="pl-accordion-title">Two</h3><div class="pl-accordion-content">B</div></div>
    </div>`,
  );
  const titles = page.locator('#acc .pl-accordion-title');
  const contents = page.locator('#acc .pl-accordion-content');
  await titles.nth(1).click();
  await expect(contents.nth(1)).toBeVisible();
  await expect(contents.nth(0)).toBeHidden();

  await page.setViewportSize({ width: 1200, height: 700 });
  await expect(page.locator('#acc')).toHaveClass(/pl-accordion-off/);
  await expect(contents.nth(0)).toBeVisible();
  await expect(contents.nth(1)).toBeVisible();
  await expect(titles.nth(0)).not.toHaveAttribute('role', 'button');
  await expect(titles.nth(0)).not.toHaveAttribute('aria-expanded', /.*/);
  await titles.nth(1).click();
  await expect(contents.nth(1)).toBeVisible();

  await page.setViewportSize({ width: 500, height: 700 });
  await expect(page.locator('#acc')).not.toHaveClass(/pl-accordion-off/);
  await expect(contents.nth(0)).toBeHidden();
  await expect(contents.nth(1)).toBeVisible();
  await expect(titles.nth(1)).toHaveAttribute('aria-expanded', 'true');
  expect(errors).toEqual([]);
});

test('AJAX: repeatedly replacing tabs and an accordion leaves working components and no old instances', async ({ page }) => {
  const errors = await open(page, '<div id="box"></div>');
  const fragment = (i) => `
    <ul class="pl-tab" id="tabs-${i}" data-pl-switcher><li class="pl-active"><a href="#">One</a></li><li><a href="#">Two</a></li></ul>
    <div class="pl-switcher"><div>A${i}</div><div>B${i}</div></div>
    <div class="pl-accordion" id="acc-${i}" data-pl-accordion="duration: 0">
      <div class="pl-accordion-item pl-open"><button class="pl-accordion-title" type="button">First</button><div class="pl-accordion-content">X${i}</div></div>
      <div class="pl-accordion-item"><button class="pl-accordion-title" type="button">Second</button><div class="pl-accordion-content">Y${i}</div></div>
    </div>`;
  await page.evaluate(() => (window.old = []));
  for (let i = 0; i < 5; i++) {
    await page.evaluate((html) => (document.getElementById('box').innerHTML = html), fragment(i));
    await page.locator(`#tabs-${i} a`).nth(1).click();
    await expect(page.locator('#box .pl-switcher > div').nth(1)).toBeVisible();
    await expect(page.locator('#box .pl-switcher > div').nth(0)).toBeHidden();
    await page.locator(`#acc-${i} .pl-accordion-title`).nth(1).click();
    await expect(page.locator(`#acc-${i} .pl-accordion-content`).nth(1)).toBeVisible();
    await expect(page.locator(`#acc-${i} .pl-accordion-content`).nth(0)).toBeHidden();
    await page.evaluate((i) => {
      window.old.push(
        window.Plossy.getInstance(document.getElementById(`tabs-${i}`), 'switcher'),
        window.Plossy.getInstance(document.getElementById(`acc-${i}`), 'accordion'),
      );
    }, i);
  }
  await page.evaluate(() => (document.getElementById('box').innerHTML = ''));
  await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 60)));
  const result = await page.evaluate(() => ({
    created: window.old.filter(Boolean).length,
    alive: window.old.filter((instance) => instance._cleanup.length).length,
    tabs: document.querySelectorAll('[role="tab"]').length,
  }));
  expect(result).toEqual({ created: 10, alive: 0, tabs: 0 });
  expect(errors).toEqual([]);
});

test('schema: type lists, values next to a type, strict booleans and the text types', async ({ page }) => {
  const errors = await open(page, '<div id="box"></div><div id="attr" data-pl-ruled="flag: yes; gap: ; name: ; count: 7; label: 12"></div>');
  const result = await page.evaluate(() => {
    class Ruled extends window.Plossy.Component {
      static defaults = { flag: false, size: 'auto', media: null, panel: null, where: 'bottom', cls: 'on', pick: '.item', near: 'next', when: null, gap: 4, name: 'n', count: 1, label: '' };
      static schema = {
        flag: { type: 'boolean' },
        size: { type: 'number', min: 0, values: ['auto'] },
        media: { type: ['number', 'string'], values: [false], nullable: true },
        panel: { type: ['target', 'element'], nullable: true },
        where: { type: 'placement' },
        cls: { type: 'class' },
        pick: { type: 'selector' },
        near: { type: 'target' },
        when: { type: 'date', nullable: true },
        gap: { type: 'number', nullable: true },
        name: { type: 'string', nullable: true },
        count: { type: 'number', integer: true },
        label: { type: 'string' },
      };
    }
    window.Plossy.register('ruled', Ruled);
    const warnings = [];
    const warn = console.warn;
    console.warn = (message) => warnings.push(String(message));
    const instance = window.Plossy.ruled('#box');
    const set = (key, values) => values.map((value) => instance.configure({ [key]: value }).options[key]);
    const date = new Date(0);
    const out = {
      flag: set('flag', [true, 'yes', 1, '', 'true', false]),
      size: set('size', [12, '12', 'auto', 'fast', -5]),
      media: set('media', [640, '640', '@m', false, true, []]),
      panel: set('panel', ['next', '> .x', '!.y', '#a', document.body, 5, '[']).map((value) => (value === document.body ? 'body' : value)),
      where: set('where', ['top', 'bottom-start', 'left-center', 'middle', 'top-top']),
      cls: set('cls', ['a', 'a b', '']),
      pick: set('pick', ['#a > b', '[', '> b']),
      near: set('near', ['prev', '> b', '>>']),
      when: set('when', [date, '2020-01-01', 5]).map((value) => (value === date ? 'date' : value)),
    };
    const fromAttribute = window.Plossy.getInstance(document.getElementById('attr'), 'ruled') || window.Plossy.ruled('#attr');
    const { flag, gap, name, count, label } = fromAttribute.options;
    console.warn = warn;
    return { out, attribute: { flag, gap, name, count, label }, warnings: warnings.length, sample: warnings.find((text) => text.includes('"size"')) };
  });
  expect(result.out).toEqual({
    flag: [true, true, true, true, true, false],
    size: [12, 12, 'auto', 'auto', 0],
    media: [640, '640', '@m', false, 'true', 'true'],
    panel: ['next', '> .x', '!.y', '#a', 'body', 'body', 'body'],
    where: ['top', 'bottom-start', 'left-center', 'left-center', 'left-center'],
    cls: ['a', 'a', 'a'],
    pick: ['#a > b', '#a > b', '#a > b'],
    near: ['prev', '> b', '> b'],
    when: ['date', 'date', 'date'],
  });
  // Attribute text: "yes" is not a boolean; an empty value is null for a number and stays text for a text option.
  expect(result.attribute).toEqual({ flag: false, gap: null, name: '', count: 7, label: '12' });
  expect(result.sample).toContain('must be a number, or one of "auto"');
  expect(result.warnings).toBeGreaterThan(15);
  expect(errors).toEqual([]);
});

test('datepicker: Tab cycles inside the open calendar', async ({ page }) => {
  const errors = await open(page, '<button id="before">Before</button><input class="pl-input" id="date" data-pl-datepicker><button id="after">After</button>');
  await page.focus('#date');
  await page.keyboard.press('ArrowDown');
  const inside = () =>
    page.evaluate(() => {
      const picker = document.getElementById(document.getElementById('date').getAttribute('aria-controls'));
      return picker.contains(document.activeElement) ? document.activeElement.className.split(' ')[0] : 'outside';
    });
  const seen = [await inside()];
  for (const key of ['Tab', 'Tab', 'Tab', 'Tab', 'Shift+Tab', 'Shift+Tab']) {
    await page.keyboard.press(key);
    seen.push(await inside());
  }
  expect(seen).not.toContain('outside');
  // From the day under the cursor on to the header buttons, and round to the day again.
  expect(seen.slice(0, 2)).toEqual(['pl-datepicker-day', 'pl-datepicker-title']);
  expect(seen[4]).toBe('pl-datepicker-day');
  expect(errors).toEqual([]);
});

test('util: focusables() is what code can focus; tabbables() matches the real Tab and Shift+Tab order', async ({ page }) => {
  const errors = await open(
    page,
    `<div id="box">
       <button id="a">a</button>
       <button id="neg" tabindex="-1">neg</button>
       <button id="dis" disabled>dis</button>
       <button id="dis0" disabled tabindex="0">dis0</button>
       <fieldset disabled><button id="fs">fs</button></fieldset>
       <div inert><button id="inert">inert</button></div>
       <button id="hid" style="visibility: hidden;">hid</button>
       <button id="none" hidden>none</button>
       <div id="ce" contenteditable="true">ce</div>
       <details><summary id="sum">sum</summary><button id="closed">closed</button></details>
       <input type="radio" name="u" id="u1"><input type="radio" name="u" id="u2"><input type="radio" name="u" id="u3">
       <button id="mid">mid</button>
       <input type="radio" name="c" id="c1"><input type="radio" name="c" id="c2" checked><input type="radio" name="c" id="c3">
       <div id="t0" tabindex="0">t0</div>
       <button id="p2" tabindex="2">p2</button>
       <button id="p1" tabindex="1">p1</button>
       <a id="link" href="#x">link</a>
       <button id="z">z</button>
     </div>
     <button id="after-box">After the focus group</button>`,
  );
  const lists = () =>
    page.evaluate(() => {
      const box = document.getElementById('box');
      const ids = (list) => list.map((node) => node.id).join(' ');
      return { focusables: ids(window.Plossy.util.focusables(box)), tabbables: ids(window.Plossy.util.tabbables(box)) };
    });
  // What the browser really does: press the key until focus leaves the box.
  const walk = async (key) => {
    const seen = [];
    for (let i = 0; i < 30; i++) {
      await page.keyboard.press(key);
      const id = await page.evaluate(() => (document.getElementById('box').contains(document.activeElement) ? document.activeElement.id : ''));
      if (!id || seen.includes(id)) break;
      seen.push(id);
    }
    return seen;
  };
  const before = await lists();
  expect(before.focusables).toBe('a neg ce sum u1 u2 u3 mid c1 c2 c3 t0 p2 p1 link z');
  expect(before.tabbables).toBe('p1 p2 a ce sum u1 mid c2 t0 link z');

  expect((await walk('Tab')).join(' ')).toBe(before.tabbables);
  // Backwards, browsers enter the group without a checked radio at different ends (u1 or u3) — one stop either way.
  await page.focus('#after-box');
  const backward = await walk('Shift+Tab');
  expect(backward.map((id) => id.replace(/^u\d$/, 'u')).join(' ')).toBe(before.tabbables.split(' ').reverse().join(' ').replace('u1', 'u'));

  // The stop of that group is the radio that has focus.
  await page.focus('#u3');
  expect((await lists()).tabbables).toBe('p1 p2 a ce sum u3 mid c2 t0 link z');
  await page.keyboard.press('Tab');
  await expect(page.locator('#mid')).toBeFocused();
  expect(errors).toEqual([]);
});
