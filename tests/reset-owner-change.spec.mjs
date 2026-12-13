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
    const script = `<script type="module">import { ${name} } from '/dist/esm/${name}.js';
      window.Plossy = { ${name} };</script>`;
    const options = profile === 'ESM' ? { script } : {};
    for (const mode of ['detached', 'leave', 'join', 'move-detach', 'insert-detach', 'leave-stop', 'join-stop']) {
      for (const cancel of [false, true]) {
        test(`reset during ownership change ${profile} ${kind} ${mode} ${cancel ? 'cancel' : 'accept'}`, async ({ page }) => {
          const transfer = mode.endsWith('-detach');
          const errors = await bare(page, `<form id="a" data-pl-persist></form><form id="b" data-pl-persist></form><section>${control}</section>`,
            options);
          const states = await page.evaluate(async ({ kind, name, mode, cancel, transfer }) => {
            const [a, b] = document.forms;
            const section = document.querySelector('section');
            if (mode !== 'insert-detach') a.append(section);
            const source = section.querySelector('[name=field]');
            const api = Plossy[name](kind === 'otp' ? section.querySelector('#otp') : source);
            const signal = api.signal;
            api.setValue({ otp: '9876', select: 'b', text: 'Beta' }[kind]);
            const read = () => ({
              active: api.signal === signal && !signal.aborted,
              connected: source.isConnected, owner: source.form?.id,
              api: api.value, source: source.value,
              visible: kind === 'otp' ? [...section.querySelectorAll('.pl-otp-box')].map(box => box.value).join('')
                : section.querySelector('.pl-combobox-input').value,
              forms: [a, b].map(form => new FormData(form).getAll('field')),
              ...(kind === 'text' ? { item: source.dataset.value } : {}),
            });
            const settle = () => new Promise(resolve => setTimeout(resolve, 0));
            const mounted = read();
            if (transfer) {
              b.append(section);
              await settle();
              await settle();
            }
            const form = transfer || mode.startsWith('join') ? b : a;
            const moved = read();
            if (transfer || mode === 'detached') {
              form.remove();
              await settle();
              await settle();
            }
            const before = read();
            form.addEventListener('reset', event => {
              if (mode.endsWith('-stop')) event.stopPropagation();
              if (!transfer && mode !== 'detached') source.setAttribute('form', 'b');
              if (cancel) event.preventDefault();
            }, { once: true });
            form.reset();
            const native = read();
            await settle();
            await settle();
            return { mounted, moved, before, native, final: read() };
          }, { kind, name, mode, cancel, transfer });
          await test.info().attach('states', { body: JSON.stringify(states), contentType: 'application/json' });
          const snapshot = (owner, reset, connected = true) => {
            const value = reset ? { otp: '', select: 'a', text: 'Alpha' }[kind] : { otp: '9876', select: 'b', text: 'Beta' }[kind];
            return {
              active: true, connected, owner,
              api: value, source: value, visible: kind === 'select' ? (reset ? 'Alpha' : 'Beta') : value,
              forms: owner === 'a' ? [[value], []] : owner === 'b' ? [[], [value]] : [[], []],
              ...(kind === 'text' ? { item: reset ? 'a' : 'Beta' } : {}),
            };
          };
          const connected = !transfer && mode !== 'detached';
          expect(states.mounted).toEqual(snapshot(mode === 'insert-detach' ? undefined : 'a', false));
          expect(states.moved).toEqual(snapshot(transfer ? 'b' : 'a', false));
          expect(states.before).toEqual(snapshot(transfer ? 'b' : 'a', false, connected));
          expect(states.final).toEqual(snapshot(mode === 'detached' ? 'a' : 'b', !cancel && !mode.startsWith('leave'), connected));
          expect(errors).toEqual([]);
        });
      }
    }

    for (const capture of [false, true]) {
      test(`reset listener ownership ${profile} ${kind} ${capture ? 'capture' : 'bubble'}`, async ({ page }) => {
        const errors = await bare(page, `<form id="a"><section>${control}</section></form><form id="b"></form>`, options);
        const result = await page.evaluate(async ({ kind, name, capture }) => {
          const [a, b] = document.forms;
          const section = document.querySelector('section');
          const source = section.querySelector('[name=field]');
          const settle = () => new Promise(resolve => setTimeout(resolve, 0));
          // Keep the shared document watcher alive while the tested control is rebuilt.
          const other = document.createElement('div');
          document.body.append(other);
          Plossy[name](kind === 'otp' ? other : other.appendChild(document.createElement('input')));
          const counts = [a, b].map(form => {
            const active = new Set();
            form.addEventListener = function (type, listener, options) {
              if (type === 'reset' && !options?.once) {
                active.add(listener);
                options?.signal?.addEventListener('abort', () => active.delete(listener), { once: true });
              }
              return EventTarget.prototype.addEventListener.call(this, type, listener, options);
            };
            form.removeEventListener = function (type, listener, options) {
              if (type === 'reset') active.delete(listener);
              return EventTarget.prototype.removeEventListener.call(this, type, listener, options);
            };
            return () => active.size;
          });
          const api = Plossy[name](kind === 'otp' ? section.firstElementChild : source);
          const registrations = [];
          const record = () => registrations.push(counts.map(count => count()));
          record();
          b.append(section);
          await settle();
          record();
          source.setAttribute('form', 'a');
          await settle();
          record();
          source.removeAttribute('form');
          await settle();
          record();
          const method = kind === 'otp' ? 'clear' : 'refresh';
          const sync = api[method].bind(api);
          let calls = 0;
          api[method] = (...args) => { calls++; return sync(...args); };
          b.reset();
          await settle();
          const accepted = calls;
          const previous = api.signal;
          const read = () => ({
            current: previous.aborted && api.signal !== previous && !api.signal.aborted,
            api: api.value, source: source.value,
            visible: kind === 'otp' ? [...section.querySelectorAll('.pl-otp-box')].map(box => box.value).join('')
              : section.querySelector('.pl-combobox-input').value,
            forms: [a, b].map(form => new FormData(form).getAll('field')),
            ...(kind === 'text' ? { item: source.dataset.value } : {}),
          });
          b.addEventListener('reset', () => {
            api.configure(kind === 'otp' ? { masked: true } : { clearable: true });
            calls = 0;
          }, { once: true, capture });
          b.reset();
          const native = read();
          // Mark the new mount after the browser has finished its native reset.
          api.setValue({ otp: '9876', select: 'b', text: 'Beta' }[kind]);
          const written = read();
          await settle();
          record();
          const stale = calls;
          const settled = read();
          b.reset();
          api.destroy();
          calls = 0;
          await settle();
          record();
          return { registrations, accepted, stale, destroyed: calls, native, written, settled };
        }, { kind, name, capture });
        await test.info().attach('mount', { body: JSON.stringify(result), contentType: 'application/json' });
        const snapshot = (value, label, item) => ({
          current: true, api: value, source: value, visible: kind === 'select' ? label : value,
          forms: [[], [value]], ...(kind === 'text' ? { item } : {}),
        });
        const edited = snapshot({ otp: '9876', select: 'b', text: 'Beta' }[kind], 'Beta', 'Beta');
        expect(result).toEqual({
          native: snapshot({ otp: '', select: 'a', text: 'Alpha' }[kind], '', 'a'),
          written: edited, settled: edited,
          registrations: [[1, 0], [0, 1], [1, 0], [0, 1], [0, 1], [0, 0]],
          accepted: 1, stale: 0, destroyed: 0,
        });
        expect(errors).toEqual([]);
      });
    }
  }
}
