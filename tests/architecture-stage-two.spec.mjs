import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

const FORMS = `<form id="form" data-pl-form-validate="focus: false; shake: false">
  <p id="city-hint">Choose a city</p><label for="city">City</label>
  <select id="city" name="city" required data-pl-combobox aria-describedby="city-hint">
    <option value="">Choose</option><option value="krk">Kraków</option><option value="waw">Warsaw</option>
  </select>
  <div id="otp" data-pl-otp="length: 4; name: code"></div>
</form>`;
const FORM_ESM = `<script type="module">
  import { api } from '/dist/esm/core.js';
  import '/dist/esm/combobox.js';
  import '/dist/esm/form.js';
  import '/dist/esm/otp.js';
  window.Plossy = api;
</script>`;

function formOperations(seed) {
  const names = ['select', 'code', 'validate', 'configure', 'reset', 'cancel reset', 'mount'];
  let random = seed;
  return Array.from({ length: 42 }, () => {
    random = (Math.imul(random, 1664525) + 1013904223) >>> 0;
    return names[random % names.length];
  });
}

function advanceForm(model, operation) {
  const events = [];
  if (operation === 'select') {
    model.city = model.city === '' ? 'krk' : model.city === 'krk' ? 'waw' : '';
    model.invalid = model.city === '';
    events.push(['input', 'city', model.city], ['change', 'city', model.city], ['pl:change', 'city', model.city]);
  }
  if (operation === 'validate' && model.city === '') {
    model.invalid = true;
    events.push(['pl:invalid', 'form', 'city']);
  }
  if (operation === 'code' || (operation === 'reset' && model.code !== '')) {
    model.code = operation === 'reset' ? '' : model.code === '0123' ? '4567' : '0123';
    events.push(['input', 'code', model.code], ['change', 'code', model.code], ['pl:change', 'otp', model.code]);
    if (model.code) events.push(['pl:complete', 'otp', model.code]);
  }
  if (operation === 'reset') {
    model.city = '';
    model.invalid = false;
  }
  if (operation === 'configure') model.clearable = !model.clearable;
  return events;
}

for (const profile of ['IIFE', 'ESM']) {
  test(`seeded form operations preserve the native, rendered and submitted state in ${profile}`, async ({ page, browserName }) => {
    const errors = await bare(page, FORMS, profile === 'ESM' ? { script: FORM_ESM } : {});
    await page.waitForFunction(() => window.Plossy?.getInstance(document.getElementById('form'), 'form-validate'));
    for (const seed of [8723, 55837]) {
      await page.evaluate(() => {
        const form = document.getElementById('form');
        const select = document.getElementById('city');
        const combo = Plossy.combobox(select);
        const otp = Plossy.otp('#otp');
        const validate = Plossy.formValidate(form);
        form.reset();
        combo.configure({ clearable: false });
        window.stageForm?.stop();
        const tracking = new AbortController();
        const events = [];
        for (const type of ['input', 'change', 'pl:change', 'pl:complete', 'pl:invalid']) {
          form.addEventListener(type, (event) => {
            const field = event.target.id || event.target.name;
            const value = event.type === 'pl:invalid' ? event.detail.fields.map(({ id }) => id).join() : event.detail?.value ?? event.target.value;
            events.push([event.type, field, value]);
          }, { signal: tracking.signal });
        }
        window.stageForm = { form, select, combo, otp, validate, events, stop: () => tracking.abort() };
      });
      // Form widgets synchronize after the native reset decision, in the next task.
      await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 0)));
      const model = { city: '', code: '', invalid: false, clearable: false };
      const prefix = [];
      const operations = formOperations(seed);
      expect(new Set(operations).size).toBe(7);
      for (const operation of operations) {
        prefix.push(operation);
        const events = advanceForm(model, operation);
        const state = await page.evaluate(async ({ operation, city, code, clearable }) => {
          const { form, select, combo, otp, validate, events } = window.stageForm;
          events.length = 0;
          const previousInput = combo.input;
          if (operation === 'select') combo.setValue(city);
          if (operation === 'code') otp.setValue(code);
          if (operation === 'validate') validate.validate();
          if (operation === 'configure') combo.configure({ clearable });
          if (operation === 'mount') {
            Plossy.scan(form);
            Plossy.scan(form);
          }
          if (operation === 'cancel reset') {
            form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
          }
          if (operation === 'reset' || operation === 'cancel reset') {
            form.reset();
            await new Promise((resolve) => setTimeout(resolve, 0));
          }
          const messages = [...form.querySelectorAll('[data-pl-form-message]')];
          const description = combo.input.getAttribute('aria-describedby');
          return {
            native: select.value,
            value: combo.value,
            label: combo.input.value,
            boxes: otp.boxes.map((box) => box.value).join(''),
            code: otp.value,
            formData: [...new FormData(form)],
            invalid: combo.input.getAttribute('aria-invalid') === 'true',
            messages: messages.length,
            descriptionMatches: description === ['city-hint', ...messages.map(({ id }) => id)].join(' '),
            clearable: Boolean(combo.wrapper.querySelector('.pl-combobox-clear')),
            proxyCount: form.querySelectorAll('[role="combobox"]').length,
            sameInstance: Plossy.getInstance(select, 'combobox') === combo,
            replaced: previousInput !== combo.input && !previousInput.isConnected,
            events,
          };
        }, { operation, ...model });
        const context = `seed ${seed}, ${browserName}/${profile}, step ${prefix.length}\n${prefix.join(' → ')}`;
        expect(state, context).toEqual({
          native: model.city, value: model.city, label: { '': '', krk: 'Kraków', waw: 'Warsaw' }[model.city],
          boxes: model.code, code: model.code, formData: [['city', model.city], ['code', model.code]],
          invalid: model.invalid, messages: Number(model.invalid), descriptionMatches: true, clearable: model.clearable,
          proxyCount: 1, sameInstance: true, replaced: operation === 'configure', events,
        });
      }
    }
    expect(errors).toEqual([]);
  });
}

const LAYERS = `<button id="outside" type="button">Open panel</button>
  <dialog id="panel" class="pl-offcanvas" data-pl-offcanvas>
    <div class="pl-offcanvas-bar">
      <button id="fallback" type="button" autofocus>Panel action</button>
      <button id="opener" type="button">Open dialog</button>
      <button id="preferred" type="button">Application focus</button>
    </div>
  </dialog>
  <dialog id="nested" class="pl-modal" data-pl-modal="stack: true">
    <div class="pl-modal-dialog"><button id="inside" type="button" autofocus>Dialog action</button></div>
  </dialog>
  <dialog id="inactive"><div id="destination"></div></dialog>`;

for (const unavailable of ['removed', 'disabled', 'hidden', 'moved']) {
  test(`closing a nested dialog returns focus to its active panel when its opener is ${unavailable}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const errors = await bare(page, LAYERS);
    await page.evaluate(async (unavailable) => {
      const byId = (id) => document.getElementById(id);
      byId('outside').focus();
      await Plossy.offcanvas('#panel').show();
      const opener = byId('opener');
      opener.focus();
      await Plossy.modal('#nested').show(opener);
      if (unavailable === 'removed') opener.remove();
      if (unavailable === 'disabled') opener.disabled = true;
      if (unavailable === 'hidden') opener.hidden = true;
      if (unavailable === 'moved') byId('destination').append(opener);
    }, unavailable);
    await expect(page.locator('#inside')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.locator('#nested')).toBeHidden();
    await expect(page.locator('#fallback')).toBeFocused();
    await expect(page.locator('#panel:modal')).toBeVisible();
    await expect(page.locator('html')).toHaveClass(/pl-scroll-lock/);
    await page.keyboard.press('Escape');
    await expect(page.locator('#panel')).toBeHidden();
    await expect(page.locator('#outside')).toBeFocused();
    await expect(page.locator('html')).not.toHaveClass(/pl-scroll-lock/);
    expect(errors).toEqual([]);
  });
}

test('returning focus from a nested dialog preserves the choice made by an application focus handler', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = await bare(page, LAYERS);
  await page.evaluate(async () => {
    const opener = document.getElementById('opener');
    await Plossy.offcanvas('#panel').show();
    opener.focus();
    await Plossy.modal('#nested').show(opener);
    opener.addEventListener('focus', () => document.getElementById('preferred').focus(), { once: true });
  });
  await expect(page.locator('#inside')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('#nested')).toBeHidden();
  await expect(page.locator('#preferred')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('#panel')).toBeHidden();
  expect(errors).toEqual([]);
});

test('nested dialogs honor the explicit opener and keep focus when a lower layer closes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = await bare(page, LAYERS);
  await page.evaluate(async () => {
    const panel = Plossy.offcanvas('#panel');
    const nested = Plossy.modal('#nested');
    const opener = document.getElementById('opener');
    await panel.show();
    document.getElementById('fallback').focus();
    await nested.show(opener);
    await nested.hide();
  });
  await expect(page.locator('#opener')).toBeFocused();
  await page.evaluate(async () => {
    await Plossy.modal('#nested').show();
    await Plossy.offcanvas('#panel').hide();
  });
  await expect(page.locator('#inside')).toBeFocused();
  await expect(page.locator('#nested:modal')).toBeVisible();
  await expect(page.locator('html')).toHaveClass(/pl-scroll-lock/);
  await page.keyboard.press('Escape');
  await expect(page.locator('#nested')).toBeHidden();
  await expect(page.locator('html')).not.toHaveClass(/pl-scroll-lock/);
  expect(errors).toEqual([]);
});

for (const [kind, identity] of [['modal', 'focus key'], ['offcanvas', 'id']]) {
  test(`${kind} restores focus to a replacement by ${identity}, then stays within the opener’s workflow`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const panelClass = kind === 'modal' ? 'pl-modal-dialog' : 'pl-offcanvas-bar';
    const errors = await bare(page, `<nav><button id="unrelated">Unrelated navigation</button></nav>
      <main id="workflow">
        <button disabled>Disabled control</button>
        <button id="next">Next workflow action</button>
        <button id="opener" ${identity === 'focus key' ? 'data-pl-focus-key="workflow-open"' : ''}>Open</button>
      </main>
      <dialog id="layer" class="pl-${kind}" data-pl-${kind}>
        <div class="${panelClass}"><button autofocus>Close the ${kind}</button></div>
      </dialog>`);
    const replacementId = identity === 'focus key' ? 'replacement' : 'opener';
    await page.locator('#opener').focus();
    await page.evaluate(async ({ kind, identity, replacementId }) => {
      const opener = document.getElementById('opener');
      await Plossy[kind]('#layer').show(opener);
      const replacement = document.createElement('button');
      replacement.id = replacementId;
      replacement.textContent = 'Replacement';
      if (identity === 'focus key') replacement.dataset.plFocusKey = 'workflow-open';
      opener.replaceWith(replacement);
    }, { kind, identity, replacementId });
    await page.keyboard.press('Escape');
    await expect(page.locator('#' + replacementId)).toBeFocused();

    await page.evaluate(async ({ kind, replacementId }) => {
      await Plossy[kind]('#layer').show();
      document.getElementById(replacementId).remove();
    }, { kind, replacementId });
    await page.keyboard.press('Escape');
    await expect(page.locator('#next')).toBeFocused();

    await page.evaluate(async (kind) => {
      await Plossy[kind]('#layer').show();
      document.getElementById('next').remove();
    }, kind);
    await page.keyboard.press('Escape');
    await expect(page.locator('#layer')).toBeHidden();
    await expect(page.locator('#unrelated')).not.toBeFocused();
    await expect(page.locator('html')).not.toHaveClass(/pl-scroll-lock/);
    expect(errors).toEqual([]);
  });
}

test('cancelled and superseded overlay operations preserve the current animation, events and resources', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = await bare(page, LAYERS);
  const state = await page.evaluate(async () => {
    const panel = Plossy.offcanvas('#panel');
    const nested = Plossy.modal('#nested');
    const outside = document.getElementById('outside');
    const opener = document.getElementById('opener');
    const events = [];
    for (const type of ['beforeshow', 'show', 'shown', 'beforehide', 'hide', 'hidden']) {
      nested.el.addEventListener('pl:' + type, () => events.push(type));
    }
    const snapshot = () => ({
      focus: document.activeElement.id,
      nativeOpen: nested.el.matches(':modal'),
      classes: [nested.el.classList.contains('pl-open'), nested.el.classList.contains('pl-closing')],
      locked: document.documentElement.classList.contains('pl-scroll-lock'),
      dismissals: document[Symbol.for('plossy.dismiss')].entries.map(({ el }) => el.id),
    });
    const animation = () => {
      const effect = nested.el.querySelector('.pl-modal-dialog').animate([{ opacity: 0.9 }, { opacity: 1 }], 100);
      effect.pause();
      return effect;
    };
    outside.focus();
    await panel.show(outside);
    opener.focus();
    nested.el.addEventListener('pl:beforeshow', (event) => event.preventDefault(), { once: true });
    await nested.show(opener);
    const rejectedOpen = snapshot();

    let oldAnimation;
    nested.el.addEventListener('pl:show', () => { oldAnimation = animation(); }, { once: true });
    const staleOpening = nested.show(opener);
    nested.el.addEventListener('pl:beforehide', (event) => event.preventDefault(), { once: true });
    await nested.hide();
    const rejectedClose = snapshot();
    let closingAnimation;
    nested.el.addEventListener('pl:hide', () => { closingAnimation = animation(); }, { once: true });
    const closing = nested.hide();
    const openingAgain = nested.show(opener);
    await Promise.resolve(); // Let the close operation subscribe to the paused animations.
    oldAnimation.cancel();
    await staleOpening;
    const superseded = snapshot();
    closingAnimation.finish();
    await closing;
    await openingAgain;
    const reopened = snapshot();
    await nested.hide();
    await panel.hide();
    return { rejectedOpen, rejectedClose, superseded, reopened, events, final: snapshot() };
  });
  const open = { focus: 'inside', nativeOpen: true, classes: [true, false], locked: true, dismissals: ['panel', 'nested'] };
  expect(state).toEqual({
    rejectedOpen: { focus: 'opener', nativeOpen: false, classes: [false, false], locked: true, dismissals: ['panel'] },
    rejectedClose: open,
    superseded: { ...open, classes: [true, true], dismissals: ['panel'] },
    reopened: open,
    events: ['beforeshow', 'beforeshow', 'show', 'beforehide', 'beforehide', 'hide', 'hidden',
      'beforeshow', 'show', 'shown', 'beforehide', 'hide', 'hidden'],
    final: { focus: 'outside', nativeOpen: false, classes: [false, false], locked: false, dismissals: [] },
  });
  expect(errors).toEqual([]);
});

test('superseded Combobox responses cannot update the visible list, validation or events after configure', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = await bare(page, `<dialog class="pl-modal" id="modal" data-pl-modal><div class="pl-modal-dialog">
    <form id="form" data-pl-form-validate="focus: false; shake: false">
      <label for="remote">Remote city</label><select id="remote" name="city" required><option value="">Choose</option></select>
    </form>
  </div></dialog>`);
  await page.evaluate(async () => {
    const form = document.getElementById('form');
    const source = document.getElementById('remote');
    const requests = new Map();
    const events = [];
    for (const type of ['input', 'change', 'pl:change', 'pl:error']) {
      form.addEventListener(type, (event) => {
        if (event.target === source) events.push([type, event.detail?.value ?? source.value]);
      });
    }
    await Plossy.modal('#modal').show();
    const combo = Plossy.combobox(source, {
      delay: 0,
      minLength: 1,
      source: (query, { signal }) => new Promise((resolve, reject) => requests.set(query, { signal, resolve, reject })),
    });
    Plossy.formValidate(form).validate();
    window.remote = { combo, requests, events, source, form };
  });
  const input = page.getByRole('combobox', { name: 'Remote city' });
  const request = async (value) => {
    await input.fill(value);
    await page.waitForFunction((query) => remote.requests.has(query), value);
  };
  await request('obsolete');
  await request('current');
  await page.evaluate(() => remote.requests.get('current').resolve([{ value: 'current', label: 'Current result' }]));
  await expect(page.getByRole('option', { name: 'Current result' })).toBeVisible();
  expect(await page.evaluate(async () => {
    const old = remote.requests.get('obsolete');
    old.reject(new Error('Replaced request'));
    await Promise.resolve();
    return [old.signal.aborted, remote.events];
  })).toEqual([true, []]);
  await expect(page.getByRole('option', { name: 'Current result' })).toBeVisible();

  await request('before configure');
  await page.evaluate(() => remote.combo.configure({ clearable: true }));
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  await expect(input).toHaveAttribute('aria-describedby', await page.locator('[data-pl-form-message]').getAttribute('id'));
  await request('new configuration');
  expect(await page.evaluate(async () => {
    const old = remote.requests.get('before configure');
    old.resolve([{ value: 'stale', label: 'Stale configuration' }]);
    await Promise.resolve();
    return [old.signal.aborted, remote.combo.input.getAttribute('aria-busy'), remote.events];
  })).toEqual([true, 'true', []]);
  await expect(page.getByRole('option', { name: 'Stale configuration' })).toHaveCount(0);
  await page.evaluate(() => remote.requests.get('new configuration').resolve([{ value: 'fresh', label: 'Fresh result' }]));
  await expect(page.getByRole('option', { name: 'Fresh result' })).toBeVisible();
  await input.press('Enter');
  await expect(input).toHaveValue('Fresh result');
  await expect(input).toBeFocused();
  await expect(input).not.toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#modal:modal')).toBeVisible();
  expect(await page.evaluate(() => [new FormData(remote.form).get('city'), remote.combo.value, remote.events])).toEqual([
    'fresh', 'fresh', [['input', 'fresh'], ['change', 'fresh'], ['pl:change', 'fresh']],
  ]);
  expect(errors).toEqual([]);
});
