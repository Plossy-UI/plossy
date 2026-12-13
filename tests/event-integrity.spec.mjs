import { expect, test } from '@playwright/test';
import { bare, fullEsmScript, fullMinEsmScript } from './helpers.mjs';

const profiles = {
  'Full readable ESM': fullEsmScript,
  'Full minified ESM': fullMinEsmScript,
  full: '<script src="/dist/plossy.min.js"></script>',
  ESM: `<script type="module">
    import { api, start } from '/dist/esm/core.js';
    import '/dist/esm/scrollspy.js';
    import '/dist/esm/toggle.js';
    import '/dist/esm/accordion.js';
    import '/dist/esm/navbar.js';
    import '/dist/esm/form.js';
    import '/dist/esm/combobox.js';
    import '/dist/esm/datepicker.js';
    window.Plossy = api;
    start();
  </script>`,
};

const scrollspy = `<nav id="nav" data-pl-scrollspy-nav="scroll: true; duration: 600"><a href="#one">One</a>
  <a href="#two">Two</a><a href="#three">Three</a></nav>
  <div id="one" style="height: 150vh">One</div><div id="two" style="height: 150vh">Two</div>
  <div id="three" style="height: 150vh">Three</div>`;
const toggle = `<button id="a" data-pl-toggle="target: #panel; animation: true; duration: 3000">A</button>
  <button id="b" data-pl-toggle="target: #panel; animation: true; duration: 3000">B</button>
  <div id="panel" style="overflow-y: scroll !important;" hidden><p>Content</p></div>`;
const form = `<form data-pl-form-validate="success: true; shake: false">
  <input id="date" data-pl-datepicker="format: yyyy-MM-dd; name: day" aria-label="Date">
  <select id="city" name="city" required data-pl-combobox><option value="">Choose</option>
    <option value="a">Alpha</option><option value="b">Beta</option></select>
  <input id="text" name="text" data-pl-combobox="options: Alpha, Beta" aria-label="Text">
  <button type="submit">Submit</button>
  <button type="button" id="outside" style="position: fixed; bottom: 10px; right: 10px">Outside</button></form>`;

for (const [profile, script] of Object.entries(profiles)) {
  test(`ScrollspyNav reentrant and interrupted scrolls retain only the latest ownership in ${profile}`, async ({ page }) => {
    await page.clock.install();
    const errors = await bare(page, scrollspy, { script });
    await page.evaluate(() => {
      history.replaceState({ router: 42 }, '');
      const nav = document.getElementById('nav');
      window.scrollTrace = [];
      nav.addEventListener('pl:active', (event) => {
        scrollTrace.push(event.detail.link.hash);
        if (event.detail.link.hash === '#two') nav.querySelector('[href="#three"]').click();
      });
      nav.querySelector('[href="#two"]').click();
    });
    await page.clock.runFor(700);
    expect(await page.evaluate(() => [scrollTrace, location.hash, history.state, document.activeElement.id,
      document.querySelector('[aria-current]')?.hash])).toEqual([['#two', '#three'], '#three', { router: 42 }, 'three', '#three']);
    await page.evaluate(() => {
      const nav = document.getElementById('nav');
      nav.querySelector('[href="#one"]').click();
      window.dispatchEvent(new WheelEvent('wheel'));
    });
    await page.clock.runFor(700);
    expect(await page.evaluate(() => [location.hash, document.activeElement.id, document.querySelector('[aria-current]')?.hash]))
      .toEqual(['#three', 'three', '#three']);
    await page.evaluate(() => {
      const nav = document.getElementById('nav');
      nav.querySelector('[href="#one"]').click();
      Plossy.getInstance(nav, 'scrollspy-nav').configure({ duration: 900 });
    });
    await page.clock.runFor(1000);
    expect(await page.evaluate(() => [location.hash, document.activeElement.id])).toEqual(['#three', 'three']);
    expect(errors).toEqual([]);
  });

  test(`ScrollspyNav transfers a shared scroller to a newer nav from pl:active in ${profile}`, async ({ page }) => {
    await page.clock.install();
    const mirror = '<nav id="mirror" data-pl-scrollspy-nav="scroll: true; duration: 600"><a href="#three">Three</a></nav>';
    const errors = await bare(page, mirror + scrollspy, { script });
    await page.evaluate(() => {
      const first = document.getElementById('nav');
      first.addEventListener('pl:active', () => document.querySelector('#mirror a').click(), { once: true });
      first.querySelector('[href="#two"]').click();
    });
    await page.clock.runFor(700);
    expect(await page.evaluate(() => [location.hash, document.activeElement.id, document.scrollingElement.style.scrollBehavior]))
      .toEqual(['#three', 'three', '']);
    expect(errors).toEqual([]);
  });

  test(`ScrollspyNav and Toggle settle under reduced motion in ${profile}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const errors = await bare(page, `<style>html { scroll-behavior: smooth !important }</style>${scrollspy}${toggle}`, { script });
    expect(await page.evaluate(async () => {
      const link = document.querySelector('[href="#two"]');
      const panel = document.getElementById('panel');
      link.click();
      const near = document.getElementById('two').getBoundingClientRect().top;
      await Plossy.toggle('#a').toggle();
      return [Math.abs(near) < 2, location.hash, document.activeElement.id, panel.hidden, panel.getAnimations().length];
    })).toEqual([true, '#two', 'two', false, 0]);
    expect(errors).toEqual([]);
  });

  test(`Toggle honors cancellation, opposing shared-trigger intent and same-direction deduplication in ${profile}`, async ({ page }) => {
    const errors = await bare(page, toggle, { script });
    const result = await page.evaluate(async () => {
      const panel = document.getElementById('panel');
      const a = Plossy.toggle('#a');
      const b = Plossy.toggle('#b');
      const events = [];
      for (const name of ['beforeshow', 'beforehide', 'show', 'hide', 'shown', 'hidden']) {
        panel.addEventListener(`pl:${name}`, (event) => events.push(`${name}:${event.detail.toggle.id}`));
      }
      panel.addEventListener('pl:beforehide', (event) => event.preventDefault(), { once: true });
      const open = a.toggle();
      await a.set(panel, true);
      await b.toggle();
      const close = b.toggle();
      const last = a.toggle();
      panel.getAnimations().forEach((animation) => animation.finish());
      await Promise.all([open, close, last]);
      return [events, panel.hidden, [a.el, b.el].map((el) => el.getAttribute('aria-expanded')),
        panel.getAnimations().length, panel.style.getPropertyValue('overflow-y'), panel.style.getPropertyPriority('overflow-y')];
    });
    expect(result).toEqual([['beforeshow:a', 'show:a', 'beforehide:b', 'beforehide:b', 'hide:b', 'beforeshow:a', 'show:a', 'shown:a'],
      false, ['true', 'true'], 0, 'scroll', 'important']);
    expect(errors).toEqual([]);
  });

  test(`Toggle CSS animation cleanup is owned and reentrant configure discards completion in ${profile}`, async ({ page }) => {
    const errors = await bare(page, `<style>
      @keyframes enter { from { opacity: 0 } to { opacity: 1 } }
      .enter, .leave { animation: enter 3s }
    </style><button id="a" data-pl-toggle="target: #panel; animation: enter, leave">Toggle</button>
      <div id="panel" class="authored" hidden>Content</div>`, { script });
    const result = await page.evaluate(async () => {
      const panel = document.getElementById('panel');
      const instance = Plossy.toggle('#a');
      const events = [];
      for (const name of ['show', 'hide', 'shown', 'hidden']) panel.addEventListener(`pl:${name}`, () => events.push(name));
      const first = instance.toggle();
      const second = instance.toggle();
      panel.getAnimations().forEach((animation) => animation.finish());
      await Promise.all([first, second]);
      panel.addEventListener('pl:show', () => instance.configure({ animation: false }), { once: true });
      await instance.toggle();
      return [events, panel.hidden, panel.className, panel.getAnimations().length];
    });
    expect(result).toEqual([['show', 'hide', 'hidden', 'show'], true, 'authored', 0]);
    expect(errors).toEqual([]);
  });

  test(`Independent class Toggles can operate on one element in ${profile}`, async ({ page }) => {
    const errors = await bare(page, `<style>
      #panel { transition: color 3s, background-color 3s; color: black; background: white; }
      #panel.mark { color: red; } #panel.tint { background: blue; }
    </style>
    <button id="a" data-pl-toggle="target: #panel; cls: mark">Mark</button>
    <button id="b" data-pl-toggle="target: #panel; cls: tint">Tint</button>
    <div id="panel">Content</div>`, { script });
    const result = await page.evaluate(async () => {
      const target = document.getElementById('panel');
      const events = [];
      for (const event of ['show', 'shown']) target.addEventListener(`pl:${event}`, ({ detail }) => events.push(`${event}:${detail.toggle.id}`));
      getComputedStyle(target).color;
      const a = Plossy.toggle('#a').toggle();
      const b = Plossy.toggle('#b').toggle();
      for (const animation of target.getAnimations()) animation.finish();
      await Promise.all([a, b]);
      return [events, target.className];
    });
    expect(result).toEqual([['show:a', 'show:b', 'shown:a', 'shown:b'], 'mark tint']);
    expect(errors).toEqual([]);
  });

  for (const [name, markup, selector] of [
    ['accordion', '<div id="host" data-pl-accordion="duration: 3000"><div class="pl-accordion-item"><button class="pl-accordion-title">Title</button><div class="pl-accordion-content">Text</div></div></div>', '.pl-accordion-content'],
    ['nav', '<ul id="host" data-pl-nav="duration: 3000"><li class="pl-parent"><button>Title</button><ul class="pl-nav-sub"><li>Text</li></ul></li></ul>', '.pl-nav-sub'],
  ]) {
    test(`${name} cancels and replaces owned height transitions in ${profile}`, async ({ page }) => {
      const errors = await bare(page, markup, { script });
      const result = await page.evaluate(async ({ name, selector }) => {
        const host = document.getElementById('host');
        const panel = host.querySelector(selector);
        const instance = Plossy.getInstance(host, name);
        const events = [];
        for (const event of ['show', 'hide', 'shown', 'hidden']) host.addEventListener(`pl:${event}`, () => events.push(event));
        const first = instance.show(0);
        const second = instance.hide(0);
        panel.getAnimations().forEach((animation) => animation.finish());
        await Promise.all([first, second]);
        const canceled = instance.show(0);
        panel.getAnimations().forEach((animation) => animation.cancel());
        await canceled;
        return [events, panel.hidden, host.querySelector('button').getAttribute('aria-expanded'), panel.getAnimations().length];
      }, { name, selector });
      expect(result).toEqual([['show', 'hide', 'hidden', 'show'], true, 'false', 0]);
      expect(errors).toEqual([]);
    });
  }

  for (const name of ['accordion', 'nav']) {
    test(`${name} gives a sibling opened from pl:hide the latest intent in ${profile}`, async ({ page }) => {
      const items = ['A', 'B', 'C'].map((title, index) => {
        const open = index ? '' : ' pl-open';
        return name === 'accordion'
          ? `<div class="pl-accordion-item${open}"><button class="pl-accordion-title">${title}</button><div class="pl-accordion-content">Text</div></div>`
          : `<li class="pl-parent${open}"><button>${title}</button><ul class="pl-nav-sub"><li>Text</li></ul></li>`;
      }).join('');
      const tag = name === 'accordion' ? 'div' : 'ul';
      const errors = await bare(page, `<${tag} id="host" data-pl-${name}="duration: 0">${items}</${tag}>`, { script });
      const result = await page.evaluate(async (name) => {
        const host = document.getElementById('host');
        const instance = Plossy.getInstance(host, name);
        const events = [];
        for (const type of ['show', 'shown', 'hide', 'hidden']) {
          host.addEventListener(`pl:${type}`, ({ detail }) => events.push(`${type}:${detail.item.firstElementChild.textContent}`));
        }
        let latest;
        host.addEventListener('pl:hide', () => { latest = instance.show(2); }, { once: true });
        await instance.show(1);
        await latest;
        return [events, Array.from(host.children, (item) => item.classList.contains('pl-open'))];
      }, name);
      expect(result).toEqual([['hide:A', 'show:C', 'shown:C', 'hidden:A'], [false, false, true]]);
      expect(errors).toEqual([]);
    });
  }

  test(`Datepicker and Combobox deliver exact source events, silent updates and resets in ${profile}`, async ({ page }) => {
    const errors = await bare(page, form, { script });
    const result = await page.evaluate(async () => {
      const form = document.querySelector('form');
      const date = Plossy.datepicker('#date');
      const city = Plossy.combobox('#city');
      const trace = [];
      for (const type of ['input', 'change', 'pl:change']) form.addEventListener(type, (event) => {
        if (['date', 'city'].includes(event.target.id)) trace.push([event.target.id, type, new FormData(form).get('day'), new FormData(form).get('city')]);
      });
      date.setDate('2026-03-03');
      date.setDate('2026-03-03');
      date.setDate('2026-03-04', true);
      city.setValue('a');
      city.setValue('a');
      city.setValue('b', true);
      const silentValues = [new FormData(form).get('day'), new FormData(form).get('city')];
      form.reset();
      await new Promise((resolve) => setTimeout(resolve, 0));
      return [trace, silentValues, date.value, city.value, new FormData(form).get('city')];
    });
    expect(result).toEqual([[
      ...['input', 'change', 'pl:change'].map((type) => ['date', type, '2026-03-03', '']),
      ...['input', 'change', 'pl:change'].map((type) => ['city', type, '2026-03-04', 'a']),
    ], ['2026-03-04', 'b'], '', '', '']);
    expect(errors).toEqual([]);
  });

  test(`Native text editing and Datepicker Enter do not duplicate events in ${profile}`, async ({ page }) => {
    const errors = await bare(page, form, { script });
    await page.evaluate(() => {
      window.edits = [];
      for (const type of ['input', 'change', 'pl:change']) document.querySelector('form').addEventListener(type, (event) => {
        if (['date', 'text'].includes(event.target.id)) edits.push([event.target.id, type, type === 'change' ? event.isTrusted : null]);
      });
    });
    const trace = () => page.evaluate(() => edits);
    const date = page.locator('#date');
    const outside = page.locator('#outside');
    await date.fill('2026-03-06');
    await date.press('Enter');
    await outside.click();
    const enter = [['date', 'input', null], ['date', 'change', false], ['date', 'pl:change', null]];
    await expect.poll(trace).toEqual(enter);
    await date.fill('2026-03-07');
    await outside.click();
    const blur = [...enter, ['date', 'input', null], ['date', 'change', true], ['date', 'pl:change', null]];
    await expect.poll(trace).toEqual(blur);
    await page.locator('#text').fill('typed');
    await outside.click();
    await expect.poll(trace).toEqual([...blur, ['text', 'input', null], ['text', 'change', true], ['text', 'pl:change', null]]);
    expect(await page.evaluate(() => new FormData(document.querySelector('form')).get('day'))).toBe('2026-03-07');
    expect(errors).toEqual([]);
  });

  test(`FormValidate converges on Combobox input and change and only the latest mutation continues in ${profile}`, async ({ page }) => {
    const errors = await bare(page, form, { script });
    await page.getByRole('button', { name: 'Submit' }).click();
    await expect(page.locator('[data-pl-form-message]')).toHaveCount(1);
    const result = await page.evaluate(() => {
      const city = Plossy.combobox('#city');
      const date = Plossy.datepicker('#date');
      const form = document.querySelector('form');
      const events = [];
      for (const type of ['input', 'change', 'pl:change']) form.addEventListener(type, (event) => {
        if (event.target === city.el) events.push([type, city.value, new FormData(form).get('city'), city.input.getAttribute('aria-invalid')]);
      });
      city.el.addEventListener('input', () => city.setValue('a'), { once: true });
      city.setValue('a');
      date.el.addEventListener('input', () => date.setDate('2026-03-04'), { once: true });
      const dates = [];
      for (const type of ['input', 'change', 'pl:change']) date.el.addEventListener(type, () => dates.push([type, date.value]));
      date.setDate('2026-03-03');
      return [events, dates, new FormData(form).get('day')];
    });
    expect(result).toEqual([[...['input', 'change', 'pl:change'].map((type) => [type, 'a', 'a', null])],
      [['input', '2026-03-04'], ['change', '2026-03-04'], ['pl:change', '2026-03-04'], ['input', '2026-03-04']], '2026-03-04']);
    await expect(page.locator('[data-pl-form-message]')).toHaveCount(0);
    await expect(page.locator('.pl-combobox').first()).toHaveClass(/pl-form-success/);
    expect(errors).toEqual([]);
  });
}

for (const [profile, script] of Object.entries(profiles)) {
  test(`Deferred native changes belong to the current mount and value in ${profile}`, async ({ page }) => {
    await page.clock.install({ time: new Date('2026-03-01T00:00:00Z') });
    await page.clock.pauseAt(new Date('2026-03-01T00:01:00Z'));
    const controls = ['datepicker', 'combobox'].flatMap((name) =>
      ['destroy', 'configure', 'replace'].map((action) =>
        `<input id="${name}-${action}" data-pl-${name}="${name === 'datepicker' ? 'format: yyyy-MM-dd' : ''}">`),
    ).join('');
    const errors = await bare(page, `<form>${controls}</form>`, { script });
    const mounted = await page.evaluate(() => {
      window.deferredChanges = [];
      const form = document.querySelector('form');
      form.addEventListener('pl:change', ({ target, detail }) => deferredChanges.push([target.id, detail.value]));
      const states = [];
      for (const name of ['datepicker', 'combobox']) {
        for (const action of ['destroy', 'configure', 'replace']) {
          const field = document.getElementById(`${name}-${action}`);
          const instance = Plossy[name](field);
          const old = instance.signal;
          field.value = name === 'datepicker' ? '2026-03-07' : 'old';
          field.dispatchEvent(new Event('change', { bubbles: true }));
          if (action === 'replace') {
            if (name === 'datepicker') instance.setDate('2026-03-08');
            else instance.setValue('new');
          } else {
            instance[action]();
            const next = Plossy[name](field);
            states.push([old.aborted, next.signal !== old]);
          }
        }
      }
      return states;
    });
    const latest = [['datepicker-replace', '2026-03-08'], ['combobox-replace', 'new']];
    expect(mounted).toEqual([[true, true], [true, true], [true, true], [true, true]]);
    expect(await page.evaluate(() => deferredChanges)).toEqual(latest);
    await page.clock.runFor(100);
    expect(await page.evaluate(() => deferredChanges)).toEqual(latest);
    await page.evaluate(() => {
      for (const [id, value] of [['datepicker-configure', '2026-03-09'], ['combobox-destroy', 'after remount']]) {
        const field = document.getElementById(id);
        field.value = value;
        field.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await page.clock.runFor(100);
    expect(await page.evaluate(() => deferredChanges)).toEqual([...latest,
      ['datepicker-configure', '2026-03-09'], ['combobox-destroy', 'after remount']]);
    expect(errors).toEqual([]);
  });
}
