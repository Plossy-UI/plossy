// Regressions from the pre-1.0 audit, run against dist/plossy.min.js on a bare page.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ORIGIN = 'http://audit.test';

async function open(page, body, { lang = 'en', hash = '' } = {}) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  await page.route(`${ORIGIN}/**`, (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/') {
      return route.fulfill({
        contentType: 'text/html',
        body: `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><link rel="stylesheet" href="/dist/plossy.min.css"></head><body>${body}<script src="/dist/plossy.min.js"></script></body></html>`,
      });
    }
    try {
      return route.fulfill({ body: readFileSync(join(root, path)), contentType: path.endsWith('.css') ? 'text/css' : 'text/javascript' });
    } catch {
      return route.fulfill({ status: 404, body: '' });
    }
  });
  await page.goto(`${ORIGIN}/${hash}`);
  return errors;
}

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
  expect(result).toEqual(['2026-11-30', '2026-11-30', '', '', '']);
});
