import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

for (const profile of ['IIFE', 'ESM']) {
  test.describe(`FormValidate ${profile}`, () => {
    const open = async (page, html, combo = false) => {
      const script = `<script type="module">
        import { formValidate } from '/dist/esm/form.js';
        ${combo ? "import { combobox } from '/dist/esm/combobox.js';" : ''}
        window.Plossy = { formValidate${combo ? ', combobox' : ''} };
      </script>`;
      return bare(page, html, profile === 'ESM' ? { script } : {});
    };

    for (const entry of ['validate', 'requestSubmit']) {
      for (const action of ['control', 'destroy', 'configure', 'configure and validate']) {
        test(`focus during ${entry} — ${action}`, async ({ page }) => {
          const errors = await open(page, `<form>
            <input id="first" required data-pl-message-required="First required">
            <input id="second" required data-pl-message-required="Second required" value="ok">
          </form>`);
          const result = await page.evaluate(({ entry, action }) => {
            const form = document.querySelector('form');
            const [first, second] = form.elements;
            const v = Plossy.formValidate(form, { shake: false });
            const initial = v.signal;
            const events = [];
            const state = () => {
              const messages = [...form.querySelectorAll('[data-pl-form-message]')];
              return {
                messages: messages.map((node) => node.textContent),
                invalid: [...form.querySelectorAll('[aria-invalid="true"]')].map((field) => field.id),
                danger: [...form.querySelectorAll('.pl-form-danger')].map((field) => field.id),
                descriptions: [first, second].map((field) => {
                  const id = field.getAttribute('aria-describedby');
                  return id === null ? null : messages.find((node) => node.id === id)?.textContent ?? 'unresolved';
                }),
              };
            };
            let submit, focused, next;
            const validateNext = () => {
              first.value = 'ok';
              second.value = '';
              next = v.validate();
            };
            first.addEventListener('focus', () => {
              focused = state();
              if (action === 'destroy') v.destroy();
              if (action.startsWith('configure')) v.configure({ focus: false });
              if (action === 'configure and validate') validateNext();
            }, { once: true });
            form.addEventListener('pl:invalid', (e) => {
              events.push({ fields: e.detail.fields.map((field) => field.id), ...state() });
            });
            form.addEventListener('pl:valid', () => events.push('valid'));
            form.addEventListener('submit', (e) => { submit = e; }, true);
            form.addEventListener('submit', (e) => { events.push('app-submit'); e.preventDefault(); });

            const outcome = entry === 'validate' ? v.validate() : form.requestSubmit();
            const returned = state();
            if (action === 'configure') validateNext();
            return { focused, outcome, prevented: submit?.defaultPrevented, returned, next, events, final: state(),
              aborted: initial.aborted, active: !v.signal.aborted, replaced: initial !== v.signal };
          }, { entry, action });

          const first = { messages: ['First required'], invalid: ['first'], danger: ['first'], descriptions: ['First required', null] };
          const second = { messages: ['Second required'], invalid: ['second'], danger: ['second'], descriptions: [null, 'Second required'] };
          const empty = { messages: [], invalid: [], danger: [], descriptions: [null, null] };
          const control = action === 'control';
          const configured = action.startsWith('configure');
          const final = control ? first : configured ? second : empty;
          expect(result).toEqual({
            focused: first, outcome: entry === 'validate' ? false : undefined,
            prevented: entry === 'requestSubmit' ? true : undefined,
            aborted: !control, active: action !== 'destroy', replaced: configured,
            returned: action === 'configure' ? empty : final, next: configured ? false : undefined, final,
            events: control ? [{ fields: ['first'], ...first }] : configured ? [{ fields: ['second'], ...second }] : [],
          });
          expect(errors).toEqual([]);
        });
      }
    }

    for (const reverse of [false, true]) {
      test(`radio submit checks each member, custom error ${reverse ? 'first' : 'last'}`, async ({ page }) => {
        const choices = ['one', 'two', 'three'].map((id) =>
          `<input type="radio" name="plan" id="${id}" value="${id}" aria-describedby="hint" ${id === 'three' ? 'checked' : ''}>`);
        const errors = await open(page, `<form><span id="hint">Plans</span>${(reverse ? choices.reverse() : choices).join('')}</form>`);
        const result = await page.evaluate(() => {
          const form = document.querySelector('form');
          const radios = [...form.elements];
          const target = document.querySelector('#three');
          const validator = Plossy.formValidate(form, { shake: false });
          const events = [];
          form.addEventListener('pl:invalid', (e) => events.push(['invalid', ...e.detail.fields.map((field) => field.id)]));
          form.addEventListener('pl:valid', (e) => events.push(['valid', e.detail.originalEvent.type]));
          form.addEventListener('submit', (e) => {
            e.preventDefault();
            events.push(['submit', ...new FormData(form).getAll('plan')]);
          });
          target.setCustomValidity('Choose another plan');
          const native = form.checkValidity();
          form.requestSubmit();
          const nodes = [...form.querySelectorAll('[data-pl-form-message]')];
          const messages = nodes.map((node) => node.textContent);
          const linked = radios.every((field) => field.getAttribute('aria-describedby') === `hint ${nodes[0]?.id}` &&
            field.getAttribute('aria-invalid') === 'true');
          const focused = document.activeElement === target;
          const single = validator.validateField(document.querySelector('#one'));
          target.setCustomValidity('');
          form.requestSubmit();
          const clean = !form.querySelector('[data-pl-form-message], [aria-invalid], .pl-form-danger') &&
            radios.every((field) => field.getAttribute('aria-describedby') === 'hint');
          return { native, events, messages, linked, focused, single, clean };
        });
        expect(result).toEqual({ native: false, messages: ['Choose another plan'], focused: true, linked: true, single: false,
          events: [['invalid', 'three'], ['valid', 'submit'], ['submit', 'three']], clean: true });
        expect(errors).toEqual([]);
      });
    }

    test('standalone and full validation follow radio membership, names and disabled state', async ({ page }) => {
      const errors = await open(page, `<form id="a"><input type="radio" name="p" id="first"><input type="radio" name="p" id="second">
        <input type="radio" id="x"><input type="radio" id="y"></form><form id="b"></form>`);
      const states = await page.evaluate(() => {
        const a = Plossy.formValidate('#a', { focus: false, shake: false });
        const b = Plossy.formValidate('#b', { focus: false, shake: false });
        const [first, second, x, y] = document.querySelectorAll('input');
        const read = (valid) => [valid, [...document.querySelectorAll('input[aria-invalid="true"]')].map((el) => el.id),
          [...document.querySelectorAll('[data-pl-form-message]')].map((el) => el.textContent).sort()];
        second.setCustomValidity('second');
        const steps = [read(a.validateField(first))];
        second.name = 'q';
        steps.push(read(a.validate()));
        first.name = 'q';
        steps.push(read(a.validateField(first)));
        second.disabled = true;
        steps.push(read(a.validate()));
        second.disabled = false;
        second.setAttribute('form', 'b');
        steps.push(read(a.validate()), read(b.validate()));
        second.setCustomValidity('');
        steps.push(read(b.validateField(second)));
        x.setCustomValidity('x');
        y.setCustomValidity('y');
        steps.push(read(a.validate()));
        x.setCustomValidity('');
        steps.push(read(a.validateField(x)));
        return steps;
      });
      const both = [false, ['first', 'second'], ['second']];
      const only = [false, ['second'], ['second']];
      const valid = [true, [], []];
      expect(states).toEqual([both, only, both, valid, valid, only, valid, [false, ['x', 'y'], ['x', 'y']], [true, ['y'], ['y']]]);
      expect(errors).toEqual([]);
    });

    test('one validation traverses the radio controls a linear number of times', async ({ page }) => {
      const errors = await open(page, '<form></form>');
      const counts = await page.evaluate(() => {
        const form = document.querySelector('form');
        const v = Plossy.formValidate(form, { shake: false, focus: false });
        let visits = 0;
        const isField = v.isField.bind(v);
        v.isField = (field) => { visits++; return isField(field); };
        return [50, 100, 200, 400].map((n) => {
          form.innerHTML = Array.from({ length: n }, (_, i) => `<input type="radio" name="g${i >> 1}">`).join('');
          visits = 0;
          return { n, valid: v.validate(), visits };
        });
      });
      for (const { n, valid, visits } of counts) {
        expect(valid).toBe(true);
        expect(visits).toBeLessThanOrEqual(3 * n);
      }
      expect(errors).toEqual([]);
    });

    test('100 fragment replacements release error nodes, references and claims without reset', async ({ page }) => {
      const errors = await open(page, '<form><section></section></form>');
      const result = await page.evaluate(async () => {
        const section = document.querySelector('section');
        const v = Plossy.formValidate('form', { focus: false, shake: false });
        const samples = [];
        for (let n = 1; n <= 100; n++) {
          section.innerHTML = '<input required>';
          if (v.validate()) throw Error('Expected invalid field');
          section.replaceChildren();
          if ([1, 10, 100].includes(n)) {
            await Promise.resolve();
            await new Promise((resolve) => setTimeout(resolve));
            samples.push([v.messages.size, v._marks?.size ?? 0, [...v._undo.keys()].filter((el) => !el.isConnected).length]);
          }
        }
        return samples;
      });
      expect(result).toEqual([[0, 0, 0], [0, 0, 0], [0, 0, 0]]);
      expect(errors).toEqual([]);
    });

    test('move in a microtask preserves the message, permanent removal clears it', async ({ page }) => {
      const errors = await open(page, '<form><input required aria-describedby="hint"><section></section></form>');
      const result = await page.evaluate(async () => {
        const v = Plossy.formValidate('form', { focus: false, shake: false });
        const field = document.querySelector('input');
        const settle = async () => { await Promise.resolve(); await new Promise((resolve) => setTimeout(resolve)); };
        v.validate();
        const message = document.querySelector('[data-pl-form-message]');
        field.remove();
        await Promise.resolve();
        document.querySelector('section').append(field);
        await settle();
        const preserved = message.isConnected && field.getAttribute('aria-describedby') === `hint ${message.id}`;
        field.remove();
        await settle();
        return [preserved, message.isConnected, v.messages.size, field.getAttribute('aria-describedby'), field.className];
      });
      expect(result).toEqual([true, false, 0, 'hint', '']);
      expect(errors).toEqual([]);
    });

    test('a change of form owner releases only the old validator, including external controls', async ({ page }) => {
      const errors = await open(page, '<form id="a"><input id="x" required aria-describedby="hint"></form><form id="b"></form>');
      const result = await page.evaluate(async () => {
        const field = document.querySelector('#x');
        const a = Plossy.formValidate('#a', { focus: false, shake: false });
        const b = Plossy.formValidate('#b', { focus: false, shake: false });
        const settle = async () => { await Promise.resolve(); await new Promise((resolve) => setTimeout(resolve)); };
        a.validate();
        const old = document.querySelector('[data-pl-form-message]');
        field.setAttribute('form', 'b');
        b.validate();
        const next = [...document.querySelectorAll('[data-pl-form-message]')].find((node) => node !== old);
        await settle();
        const before = [a.messages.size, old.isConnected, next.isConnected, field.getAttribute('aria-describedby') === `hint ${next.id}`,
          field.getAttribute('aria-invalid'), field.classList.contains('pl-form-danger')];
        a.destroy();
        document.querySelector('#b').id = 'renamed';
        await settle();
        return [before, b.messages.size, next.isConnected, field.getAttribute('aria-describedby'), field.className];
      });
      expect(result).toEqual([[0, false, true, true, 'true', true], 0, false, 'hint', '']);
      expect(errors).toEqual([]);
    });

    for (const operation of ['reset', 'destroy']) {
      test(`${operation} releases disabled Combobox and restores author markings`, async ({ page }) => {
        const errors = await open(page, `<form><select required aria-invalid="false" aria-describedby="hint">
          <option value="">Pick</option></select><input required class="pl-form-success">
          <input class="pl-form-danger" data-pl-novalidate></form>`, true);
        const state = await page.evaluate(async (operation) => {
          const form = document.querySelector('form');
          const [plain, untouched] = form.querySelectorAll('input');
          const c = Plossy.combobox('select');
          const v = Plossy.formValidate(form, { shake: false, focus: false });
          v.validate();
          c.configure({ clearable: true });
          c.el.disabled = true;
          plain.readOnly = true;
          if (operation === 'reset') {
            form.reset();
            await new Promise((resolve) => setTimeout(resolve));
          } else v.destroy();
          const read = (el) => [el.getAttribute('aria-invalid'), el.getAttribute('aria-describedby')];
          return [read(c.el), read(c.input), c.wrapper.classList.contains('pl-form-danger'), plain.className,
            plain.getAttribute('aria-invalid'), untouched.className, v.messages.size, form.querySelectorAll('[data-pl-form-message]').length];
        }, operation);
        expect(state).toEqual([['false', 'hint'], ['false', 'hint'], false, 'pl-form-success', null, 'pl-form-danger', 0, 0]);
        expect(errors).toEqual([]);
      });
    }

    test('removing the only invalid radio clears its siblings without another validation', async ({ page }) => {
      const errors = await open(page, '<form><input type="radio" name="p"><input type="radio" name="p" aria-describedby="hint"></form>');
      const state = await page.evaluate(async () => {
        const [bad, other] = document.querySelectorAll('input');
        const v = Plossy.formValidate('form', { focus: false, shake: false });
        bad.setCustomValidity('Unavailable');
        const valid = v.validate();
        bad.remove();
        await Promise.resolve();
        await new Promise((resolve) => setTimeout(resolve));
        return [valid, v.messages.size, bad.className, other.className, other.getAttribute('aria-describedby'),
          other.getAttribute('aria-invalid'), !!document.querySelector('[data-pl-form-message]')];
      });
      expect(state).toEqual([false, 0, '', '', 'hint', null, false]);
      expect(errors).toEqual([]);
    });

    test('disabled CSS animation leaves no shake class or pending listener', async ({ page }) => {
      const errors = await open(page, '<form><input required></form>');
      await page.addStyleTag({ content: '.pl-form-shake { animation: none !important }' });
      const state = await page.evaluate(() => {
        const field = document.querySelector('input');
        const v = Plossy.formValidate('form', { focus: false });
        let listeners = 0;
        const add = field.addEventListener;
        field.addEventListener = function (type, ...args) {
          if (type.startsWith('animation')) listeners++;
          return add.call(this, type, ...args);
        };
        v.validate();
        return [listeners, field.classList.contains('pl-form-shake'), field.classList.contains('pl-form-danger')];
      });
      expect(state).toEqual([0, false, true]);
      expect(errors).toEqual([]);
    });

    test('reduced motion creates no shake class, layout restart or animation callbacks', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const errors = await open(page, '<form><input required></form>');
      const state = await page.evaluate(() => {
        const field = document.querySelector('input');
        const v = Plossy.formValidate('form', { focus: false });
        let reads = 0, listeners = 0;
        Object.defineProperty(field, 'offsetWidth', { get() { reads++; return 0; } });
        const add = field.addEventListener;
        field.addEventListener = function (type, ...args) {
          if (type.startsWith('animation')) listeners++;
          return add.call(this, type, ...args);
        };
        for (let i = 0; i < 20; i++) v.validate();
        const shaking = field.classList.contains('pl-form-shake');
        v.destroy();
        return [reads, listeners, shaking, field.className];
      });
      expect(state).toEqual([0, 0, false, '']);
      expect(errors).toEqual([]);
    });

    test('only the current shake owns its class and listeners across replacement, cancellation, configure and destroy', async ({ page }) => {
      const errors = await open(page, '<form><input required></form>');
      await page.addStyleTag({ content: '.pl-form-shake { animation-duration: 60s !important }' });
      const state = await page.evaluate(async () => {
        const field = document.querySelector('input');
        const v = Plossy.formValidate('form', { focus: false });
        const shaking = () => field.classList.contains('pl-form-shake');
        // Track the actual callback identities on each Animation, including the
        // listener for the event that never fired. Keep native delivery intact.
        const listeners = new WeakMap();
        const types = ['finish', 'cancel'];
        for (const [method, operation] of [['addEventListener', 'add'], ['removeEventListener', 'delete']]) {
          const native = Animation.prototype[method];
          Animation.prototype[method] = function (type, callback, options) {
            native.call(this, type, callback, options);
            if (!types.includes(type)) return;
            if (!listeners.has(this)) listeners.set(this, { finish: new Set(), cancel: new Set() });
            listeners.get(this)[type][operation](callback);
          };
        }
        const counts = (animation) => types.map((type) => listeners.get(animation)?.[type].size ?? 0);
        const lateEvents = (stale, current) => types.map((type) => {
          stale.dispatchEvent(new Event(type));
          return shaking() && (!current || field.getAnimations().includes(current));
        });
        const animate = () => {
          v.validate();
          const animation = field.getAnimations().find((a) => a.animationName === 'pl-form-shake');
          animation.pause();
          if (counts(animation).some((n) => n !== 1)) throw Error('Expected one finish and one cancel listener');
          return animation;
        };
        const frame = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const old = animate();
        old.cancel();
        const next = animate();
        const replaced = { remaining: counts(old), intact: lateEvents(old, next) };
        await frame();
        const active = shaking();
        next.cancel();
        await frame();
        const cancelled = { shaking: shaking(), remaining: counts(next) };
        const completed = animate();
        completed.finish();
        await frame();
        const finished = { shaking: shaking(), remaining: counts(completed) };
        const previousMount = animate();
        v.configure({ shake: true });
        const configured = { shaking: shaking(), remaining: counts(previousMount) };
        await frame();
        const last = animate();
        const remounted = lateEvents(previousMount, last);
        v.destroy();
        const destroyed = { shaking: shaking(), remaining: counts(last) };
        field.classList.add('pl-form-shake');
        const application = lateEvents(last);
        field.dispatchEvent(new Event('animationend'));
        return { replaced, active, cancelled, finished, configured, remounted, destroyed, application, preserved: shaking() };
      });
      const released = { shaking: false, remaining: [0, 0] };
      expect(state).toEqual({
        replaced: { remaining: [0, 0], intact: [true, true] }, active: true,
        cancelled: released, finished: released, configured: released, remounted: [true, true],
        destroyed: released, application: [true, true], preserved: true,
      });
      expect(errors).toEqual([]);
    });
  });
}
