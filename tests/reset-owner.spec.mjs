import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

for (const profile of ['IIFE', 'ESM']) {
  for (const kind of ['otp', 'select', 'text']) {
    const name = kind === 'otp' ? 'otp' : 'combobox';
    const control = {
      otp: '<div id="otp"><input type="hidden" name="field"></div>',
      select: '<select name="field"><option value="a">Alpha</option><option value="b">Beta</option></select>',
      text: '<input name="field" value="Alpha" data-value="a" list="items"><datalist id="items"><option value="Beta"></option></datalist>',
    }[kind];
    for (const mode of ['move', 'attribute', 'insert', 'associate', 'pending', 'lifecycle']) {
      test(`reset owner ${profile} ${kind} ${mode}`, async ({ page }) => {
        const script = `<script type="module">import { ${name} } from '/dist/esm/${name}.js';
          window.Plossy = { ${name} };</script>`;
        const errors = await bare(page, `<form id="a"></form><form id="b"></form><section>${control}</section>`,
          profile === 'ESM' ? { script } : {});
        const states = await page.evaluate(async ({ kind, mode, name }) => {
          const [a, b] = document.forms;
          const section = document.querySelector('section');
          const source = section.querySelector('[name=field]');
          if (!['insert', 'associate'].includes(mode)) a.append(section);
          const target = kind === 'otp' ? section.firstElementChild : source;
          const create = () => Plossy[name](target);
          let api = create();
          const write = () => api.setValue({ otp: '9876', select: 'b', text: 'Beta' }[kind]);
          const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
          const results = {};
          const check = (key) => {
            const visible = kind === 'otp' ? [...section.querySelectorAll('.pl-otp-box')].map((box) => box.value).join('')
              : section.querySelector('.pl-combobox-input').value;
            results[key] = [api.value, visible, source.value, ...[a, b].map((form) => new FormData(form).getAll('field'))];
            if (kind === 'text') results[key].push(source.dataset.value);
          };
          write();
          if (mode === 'pending') a.reset();
          if (['attribute', 'associate'].includes(mode)) source.setAttribute('form', 'b');
          else b.append(section);
          if (mode === 'pending') {
            write();
            if (kind === 'select') api.input.value = 'query';
            await settle();
            check('pending');
          }
          if (mode === 'lifecycle') {
            b.reset();
            api.configure(kind === 'otp' ? { masked: true } : { clearable: true });
            write();
            await settle();
            check('configured');
            b.reset();
            api.destroy();
            source.value = kind === 'otp' ? '9876' : kind === 'select' ? 'b' : 'Beta';
            await settle();
            results.destroyed = [source.value, section.querySelectorAll('.pl-combobox,.pl-otp-box').length];
            if (kind === 'text') source.dataset.value = 'a';
            api = create();
            write();
          }
          if (kind === 'select') api.input.value = 'query';
          a.reset();
          await settle();
          check('old');
          write();
          b.addEventListener('reset', (event) => event.preventDefault(), { once: true });
          b.reset();
          await settle();
          check('cancelled');
          b.reset();
          await settle();
          check('current');
          return results;
        }, { kind, mode, name });
        const value = { otp: '9876', select: 'b', text: 'Beta' }[kind];
        const initial = { otp: '', select: 'a', text: 'Alpha' }[kind];
        const snapshot = (v, visible) => [v, visible, v, [], [v], ...(kind === 'text' ? [v === initial ? 'a' : 'Beta'] : [])];
        const edited = snapshot(value, kind === 'select' ? 'Beta' : value);
        const untouched = snapshot(value, kind === 'select' ? 'query' : value);
        expect(states).toEqual({
          ...(mode === 'pending' ? { pending: untouched } : {}),
          ...(mode === 'lifecycle' ? { configured: edited, destroyed: [value, 0] } : {}),
          old: untouched, cancelled: edited, current: snapshot(initial, kind === 'select' ? 'Alpha' : initial),
        });
        expect(errors).toEqual([]);
      });
    }
  }
}
