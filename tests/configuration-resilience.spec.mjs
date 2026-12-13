import { expect, test } from '@playwright/test';
import { bare, fullEsmScript, fullMinEsmScript } from './helpers.mjs';

const profiles = {
  'Full readable ESM': fullEsmScript,
  'Full minified ESM': fullMinEsmScript,
  full: '<script src="/dist/plossy.min.js"></script>',
  ESM: `<script type="module">
    import { api, start } from '/dist/esm/core.js';
    import '/dist/esm/accordion.js';
    import '/dist/esm/slideshow.js';
    import '/dist/esm/combobox.js';
    import '/dist/esm/datepicker.js';
    import '/dist/esm/form.js';
    import '/dist/esm/countdown.js';
    import '/dist/esm/popover.js';
    import '/dist/esm/quantity.js';
    import '/dist/esm/upload.js';
    window.Plossy = api;
    start();
  </script>`,
};

const entry = (title, body = '<div class="pl-accordion-content">Text</div>') =>
  `<div class="pl-accordion-item"><button class="pl-accordion-title" type="button">${title}</button>${body}</div>`;
const warned = (page) => {
  const messages = [];
  page.on('console', (message) => { if (message.type() === 'warning') messages.push(message.text()); });
  return messages;
};

for (const [profile, script] of Object.entries(profiles)) {
  test(`Incomplete Accordion panels preserve valid indexes, sibling state and keyboard navigation in ${profile}`, async ({ page }) => {
    const errors = await bare(page,
      `<div id="accordion" data-pl-accordion="active: 1; duration: 0">${entry('Missing', '')}${entry('First')}${entry('Second')}</div>
       <div id="empty" data-pl-accordion>${entry('Only missing', '')}</div>`, { script });
    const trace = await page.evaluate(async () => {
      const host = document.getElementById('accordion');
      const items = [...host.children];
      const accordion = Plossy.accordion(host);
      const events = [];
      for (const type of ['beforeshow', 'show', 'shown', 'hide', 'hidden']) host.addEventListener(`pl:${type}`, () => events.push(type));
      await accordion.show(0);
      await accordion.show(document.querySelector('#empty > div'));
      items[0].firstElementChild.click();
      const before = [events.slice(), ...items.map((item) => item.classList.contains('pl-open'))];
      items[2].firstElementChild.focus();
      items[2].firstElementChild.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'ArrowDown' }));
      await accordion.show(2);
      return [before, document.activeElement.textContent, events, ...items.map((item) => item.classList.contains('pl-open'))];
    });
    expect(trace).toEqual([[[], false, true, false], 'First', ['beforeshow', 'hide', 'show', 'hidden', 'shown'], false, false, true]);
    expect(errors).toEqual([]);
  });

  test(`Slideshow handles missing, empty and shortened lists without stealing another gallery in ${profile}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const errors = await bare(page, `
      <div id="outer" data-pl-slideshow><div id="inner" data-pl-slideshow>
        <ul class="pl-slideshow-items"><li>Inner</li></ul></div></div>
      <div id="empty" data-pl-slideshow="autoplay: true"><ul class="pl-slideshow-items"></ul></div>
      <div id="shortened" data-pl-slideshow="index: 2"><ul class="pl-slideshow-items"><li>One</li><li>Two</li><li>Three</li></ul></div>`, { script });
    const result = await page.evaluate(() => {
      const outer = Plossy.slideshow('#outer');
      outer.show(1);
      const empty = Plossy.slideshow('#empty');
      empty.show(1);
      empty.show('next');
      const shortened = Plossy.slideshow('#shortened');
      const list = shortened.el.querySelector('ul');
      list.lastElementChild.remove();
      shortened.show(0);
      return [Boolean(outer.el.classList.contains('pl-slideshow-ready')), empty.el.querySelectorAll('.pl-active').length,
        Boolean(empty._timer), shortened.index, [...list.children].map((slide) => slide.classList.contains('pl-active'))];
    });
    expect(result).toEqual([false, 0, false, 0, [true, false]]);
    expect(errors).toEqual([]);
  });

  test(`Combobox normalizes lists and rejects malformed options before they replace native items in ${profile}`, async ({ page }) => {
    const messages = warned(page);
    const errors = await bare(page, `
      <select id="select" data-pl-combobox="options: a, b"></select>
      <input id="text" data-pl-combobox="options: a, b">
      <select id="invalid" data-pl-combobox='{"options":[{},["bad"]]}'>
        <option value="native">Native</option>
      </select>`, { script });
    const result = await page.evaluate(() => {
      const select = Plossy.combobox('#select');
      const text = Plossy.combobox('#text');
      const invalid = Plossy.combobox('#invalid');
      const signal = select.signal;
      const proxy = select.input;
      select.open();
      const original = select.items.map(({ value }) => value);
      text.setValue('a', true);
      text.input.value = 'a plus own text';
      text.input.dispatchEvent(new Event('input', { bubbles: true }));
      const freeText = !text.input.hasAttribute('data-value');
      select.setOptions([{ label: 'New' }, { label: { bad: true } }]);
      select.configure({ options: {}, clearable: true });
      const stable = [select.signal === signal, select.input === proxy, select.isOpen, select.options.clearable];
      return [original, select.items.map(({ value }) => value), text.items.map(({ value }) => value), invalid.value, stable, freeText];
    });
    expect(result).toEqual([['a', 'b'], ['a', 'b'], ['a', 'b'], 'native', [true, true, true, false], true]);
    expect(messages).toEqual(expect.arrayContaining([
      expect.stringMatching(/"options".*must contain items/), expect.stringMatching(/setOptions\(\).*ignored/),
      expect.stringMatching(/"options".*changes were ignored/),
    ]));
    expect(errors).toEqual([]);
  });

  test(`Datepicker applies bounds across initial value, API, update and reset without losing validation state in ${profile}`, async ({ page }) => {
    const messages = warned(page);
    const errors = await bare(page, `
       <form id="form" data-pl-form-validate="success: true; shake: false; focus: false">
         <input id="date" name="display" value="2026-03-05" required data-pl-datepicker="format: dd.MM.yyyy; name: iso; min: 2026-03-03; max: 2026-03-15; disabledDates: 2026-03-07">
       </form>
       <input id="invalid" data-pl-datepicker="value: 2026-03-00; min: 2026-03-01">
       <input id="range" data-pl-datepicker="range: true; min: 2026-03-01; max: 2026-03-10; value: 2026-03-02/2026-03-05">
       <input id="literal" data-pl-datepicker="format: dd.MM(yyyy)">
    `, { script });
    const result = await page.evaluate(async () => {
      const form = document.getElementById('form');
      const date = Plossy.datepicker('#date');
      const invalid = Plossy.datepicker('#invalid');
      const range = Plossy.datepicker('#range');
      const literal = Plossy.datepicker('#literal');
      const validation = Plossy.formValidate(form);
      const initial = [date.value, range.value, invalid.value, validation.validate()];
      const trace = [];
      for (const type of ['input', 'change', 'pl:change']) date.el.addEventListener(type, () => trace.push(type));
      date.setDate('2026-03-07');
      date.setDate('+1000000000000');
      range.setDate(['2026-03-04', '2026-03-11']);
      const afterReject = [date.value, range.value, trace.slice()];
      const signal = date.signal;
      date.update({ min: '2026-03-14', max: '2026-03-12' });
      date.configure({ max: 'bad-date', format: 'yyyy-MM-dd' });
      const afterInvalidConfig = [date.options.min, date.options.max, date.options.format, signal === date.signal];
      date.update({ min: '2026-03-09' });
      const updated = [date.getDate(), date.el.value, date.value, ...new FormData(form).values(),
        date.el.getAttribute('aria-invalid'), form.querySelectorAll('[data-pl-form-message]').length, trace.slice()];
      form.reset();
      await new Promise((resolve) => setTimeout(resolve, 10));
      const reset = [date.value, ...new FormData(form).values(), trace.slice()];
      literal.el.value = '10.03(2026)';
      literal.el.dispatchEvent(new Event('change', { bubbles: true }));
      const literalMatch = literal.value;
      literal.el.value = '11x03(2026)';
      literal.el.dispatchEvent(new Event('change', { bubbles: true }));
      const rejectedLiteral = literal.value;
      literal.open();
      literal.setDate('0000-01-01', true);
      const firstYear = [literal.value, literal.prevButton.disabled];
      literal.setDate('9999-12-31', true);
      const lastYear = [literal.value, literal.nextButton.disabled];
      return [initial, afterReject, afterInvalidConfig, updated, reset, literalMatch, rejectedLiteral, firstYear, lastYear];
    });
    expect(result).toEqual([
      ['2026-03-05', '2026-03-02/2026-03-05', '', true],
      ['2026-03-05', '2026-03-02/2026-03-05', []],
      ['2026-03-03', '2026-03-15', 'dd.MM.yyyy', true],
      [null, '', '', '', '', 'true', 1, []], ['', '', '', []], '2026-03-10', '2026-03-10', ['0000-01-01', true], ['9999-12-31', true],
    ]);
    expect(messages).toEqual(expect.arrayContaining([
      expect.stringMatching(/"min".*at or before max.*ignored/),
      expect.stringMatching(/"max".*valid calendar date.*ignored/),
    ]));
    expect(errors).toEqual([]);
  });

  test(`Invalid configure, reset and update preserve options, mounts and active resources in ${profile}`, async ({ page }) => {
    await page.clock.install();
    const messages = warned(page);
    const errors = await bare(page, `
      <div id="clock" data-pl-countdown="autostart: false; seconds: 5"><b class="pl-countdown-seconds"></b></div>
      <button id="pop" data-pl-popover>&lt;b&gt;Trigger&lt;/b&gt;</button>`, { script });
    const result = await page.evaluate(() => {
      const clock = Plossy.countdown('#clock');
      clock.start();
      const { signal, timer, target } = clock;
      const original = clock.options;
      clock.reset({ seconds: 20, pad: {} });
      clock.configure({ seconds: 10, reload: [] });
      const unchanged = [clock.options === original, clock.signal === signal, clock.timer === timer, clock.target === target, clock.running];
      clock.reset({ seconds: '8', pad: 40 });
      const applied = [clock.options.seconds, clock.options.pad, clock.running, clock.signal === signal];
      const pop = Plossy.popover('#pop').configure({ content: '<b>Trusted</b>', html: true, focus: false });
      pop.show();
      const before = pop.pop;
      pop.update({ content: '<i>Other</i>', focus: [] });
      pop.update({ content: '<i>Other</i>', target: '[' });
      const stillOpen = [pop.pop === before, pop.isOpen, pop.pop.querySelector('b')?.textContent, !pop.pop.querySelector('i')];
      return [unchanged, applied, stillOpen];
    });
    expect(result).toEqual([[true, true, true, true, true], [8, 10, true, true], [true, true, 'Trusted', true]]);
    expect(messages.filter((text) => text.includes('changes were ignored'))).toHaveLength(4);
    expect(errors).toEqual([]);
  });

  test(`Quantity handles exponential and boundary values without retaining a repeat timer in ${profile}`, async ({ page }) => {
    await page.clock.install();
    const errors = await bare(page, `
      <form><div id="q" data-pl-quantity><input type="number" step="1e-7" max="0.00000025" value="0" name="count"></div>
      <div id="tiny" data-pl-quantity><input type="number" step="1e-200" value="0"></div>
      <div id="large" data-pl-quantity><input type="number" step="1e308" value="1e308"></div>
      <div id="repeat" data-pl-quantity><input type="number" value="1"></div></form>`, { script });
    const result = await page.evaluate(() => {
      const q = Plossy.quantity('#q');
      const tiny = Plossy.quantity('#tiny');
      const large = Plossy.quantity('#large');
      const repeat = Plossy.quantity('#repeat');
      q.step();
      const first = q.value;
      q.step();
      q.step();
      tiny.step();
      tiny.step();
      tiny.step();
      large.step();
      repeat.el.addEventListener('pl:change', () => repeat.configure({ repeat: true }), { once: true });
      repeat.plus.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerType: 'mouse' }));
      return [first, q.value, new FormData(q.input.form).get('count'), q.plus.disabled, tiny.value, large.value,
        repeat.value, Boolean(repeat.timer)];
    });
    await page.clock.runFor(1000);
    expect(result).toEqual([1e-7, 2.5e-7, '2.5e-7', true, 3e-200, Number.MAX_VALUE, 2, false]);
    expect(await page.evaluate(() => Plossy.quantity('#repeat').value)).toBe(2);
    expect(errors).toEqual([]);
  });

  test(`Upload never schedules a timer above the browser limit in ${profile}`, async ({ page }) => {
    const errors = await bare(page, '<div id="upload" data-pl-upload="url: /upload; timeout: 1e100; auto: false"></div>', { script });
    const result = await page.evaluate(() => {
      const scheduled = [];
      const set = window.setTimeout;
      window.setTimeout = (fn, delay) => {
        if (delay > 10000) {
          scheduled.push(delay);
          return 0;
        }
        return set(fn, delay);
      };
      XMLHttpRequest.prototype.send = () => {};
      const upload = Plossy.upload('#upload');
      upload.add([new File(['test'], 'sample.txt')]);
      upload.upload();
      upload.destroy();
      window.setTimeout = set;
      return scheduled;
    });
    expect(result).toEqual([2147483647]);
    expect(errors).toEqual([]);
  });
}

test('Bootstrap handles invalid selectors without disturbing active layers and caps all Carousel interval paths', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = await bare(page, `
    <div id="active" class="modal" tabindex="-1"><div class="modal-dialog">Existing modal</div></div>
    <button id="missing" data-bs-toggle="modal" data-bs-target="[">Invalid modal trigger</button>
    <button id="expand" data-bs-toggle="collapse" data-bs-target="#collapse">Panel</button>
    <div id="collapse" class="collapse" data-bs-parent="[">Content</div>
    <div id="spy" data-bs-spy="scroll" data-bs-target="["></div>
    <button id="tip" title="Hint">Hint</button>
    <div id="carousel" class="carousel"><div class="carousel-item active" data-bs-interval="1e100">One</div></div>
    <div id="json" class="carousel" data-bs-config='{"interval": 1e100}'><div class="carousel-item active">One</div></div>
  `, { script: '<script src="/dist/plossy.bootstrap.min.js"></script>' });
  const result = await page.evaluate(() => {
    const byId = (id) => document.getElementById(id);
    const intervals = [];
    const native = window.setInterval;
    window.setInterval = (callback, delay) => { intervals.push(delay); return native(callback, delay); };
    const a = bootstrap.Carousel.getOrCreateInstance('#carousel');
    const b = bootstrap.Carousel.getOrCreateInstance('#json');
    a.cycle();
    b.cycle();
    a.dispose();
    b.dispose();
    window.setInterval = native;
    byId('expand').click();
    const tip = new bootstrap.Tooltip('#tip', { container: '[', trigger: 'manual' });
    tip.show();
    const visibleTip = Boolean(document.querySelector('.tooltip.show'));
    tip.dispose();
    const modal = new bootstrap.Modal('#active');
    modal.show();
    byId('missing').click();
    return [intervals, byId('collapse').classList.contains('show'), visibleTip,
      byId('active').classList.contains('show'), bootstrap.Modal.getInstance('[')];
  });
  expect(result).toEqual([[2147483647, 2147483647], true, true, true, null]);
  expect(errors).toEqual([]);
});
