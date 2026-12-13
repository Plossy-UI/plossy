import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import { loadStudio } from '../build/studio/document.mjs';

const root = new URL('../', import.meta.url);
const fixture = readFileSync(new URL('build/studio/form-combobox.example.json', root), 'utf8');
const studio = loadStudio();
const form = (document) => document.nodes[0].slots.body[0];

test('form controls keep their labels on copy and move, and batches reject invalid ancestry atomically', () => {
  const original = studio.parse(fixture);
  const copy = { type: 'copy', id: 'colors', destination: { parent: 'other-form', slot: 'body', index: 1 } };
  const move = { type: 'move', id: 'project-name', destination: { parent: 'other-form', slot: 'body', index: 0 } };
  const edited = studio.editBatch(original, [copy, move]);
  const reopened = studio.parse(studio.serialize(edited));
  expect(reopened).toEqual(edited);
  const [moved, , copied] = reopened.nodes[0].slots.body[1].slots.body;
  expect(moved.id).toBe('project-name');
  expect(copied.id).not.toBe('colors');
  expect(copied.props).toEqual(form(original).slots.body[3].props);
  const html = studio.render(reopened).html;
  expect(html).toContain(`for="${copied.id}">Colors</label><select id="${copied.id}"`);
  expect(html).toContain('for="project-name">Project name</label><input id="project-name"');
  expect(() => studio.editBatch(original, [copy, {
    type: 'move', id: 'other-form', destination: { parent: 'signup', slot: 'body', index: 0 },
  }])).toThrow(/nested forms/);
  expect(() => studio.edit(original, {
    type: 'move', id: 'colors', destination: { parent: null, slot: 'root', index: 0 },
  })).toThrow(/belong to a form/);
  expect(original).toEqual(JSON.parse(fixture));
});

test('form validator rejects executable, sensitive and malformed design properties', () => {
  const check = (mutate, error) => {
    const document = studio.parse(fixture);
    mutate(form(document));
    expect(() => studio.serialize(document)).toThrow(error);
  };
  for (const action of ['javascript:evil()', '//example.org/x', '/\\example.org', '/a/../b', '/a?value=x', 'https://example.org']) {
    check((form) => { form.props.action = action; }, /site-root path/);
  }
  check((form) => { form.props.method = 'put'; }, /expected get or post/);
  check((form) => { form.slots.body[0].props.name = 'elements'; }, /reserved/);
  check((form) => { form.slots.body[0].props.label = ' '; }, /accessible label/);
  check((form) => { form.slots.body[0].props.type = 'password'; }, /invalid design default/);
  check((form) => { form.slots.body[3].props.source = '/data'; }, /unknown property/);
  check((form) => { form.slots.body[3].props.initialSelection = ['missing']; }, /enabled option values/);
  check((form) => { form.slots.body[3].props.options[1].value = 'blue'; }, /unique option value/);
  check((form) => { form.slots.body[3].props.runtimeValue = ['red']; }, /unknown property/);
  const native = studio.parse(fixture);
  form(native).props.validate = false;
  form(native).slots.body = form(native).slots.body.filter(({ kind }) => kind === 'field');
  expect(studio.render(native).js.files).toEqual([]);
});

test('Studio rejects a password field in a GET form', () => {
  const document = studio.parse(fixture);
  form(document).props.method = 'get';
  const field = form(document).slots.body[0];
  field.props.type = 'password';
  delete field.props.initialValue;
  expect(() => studio.serialize(document)).toThrow(/password controls require a POST form/);
});

test('Studio rejects an initial email value', () => {
  const document = studio.parse(fixture);
  const field = form(document).slots.body[0];
  field.props.type = 'email';
  field.props.initialValue = 'author@example.test';
  expect(() => studio.serialize(document)).toThrow(/invalid design default/);
});

test('native, preview and CLI form data agree; Combobox and FormValidate keep their contracts', async ({ context }) => {
  const document = studio.parse(fixture);
  const saved = studio.serialize(document);
  const preview = studio.render(studio.parse(saved));
  expect(preview.js.entries.map(({ specifier }) => specifier)).toEqual(['plossy/combobox', 'plossy/form']);
  const directory = mkdtempSync(join(tmpdir(), 'plossy-studio-form-'));
  try {
    const input = join(directory, 'project.json');
    const output = join(directory, 'site');
    writeFileSync(input, saved);
    execFileSync(process.execPath, [fileURLToPath(new URL('build/studio/export.mjs', root)), input, output]);
    expect(readFileSync(join(output, 'index.html'), 'utf8')).toBe(preview.html);
    const paths = new Set([...preview.css.map(({ path }) => path), ...preview.js.files]);
    const pages = [];
    for (const mode of ['native', 'preview', 'export']) {
      const page = await context.newPage();
      pages.push(page);
      await page.route('http://plossy-studio-form.test/**', (route) => {
        const path = new URL(route.request().url()).pathname.slice(1);
        if (!path) {
          const body = mode === 'export' ? readFileSync(join(output, 'index.html')) : preview.html;
          return route.fulfill({ contentType: 'text/html; charset=utf-8', body });
        }
        const generated = preview.generated.find((asset) => asset.path === path);
        if (generated) return route.fulfill({ contentType: 'text/css', body: mode === 'export' ? readFileSync(join(output, path)) : generated.content });
        if (!paths.has(path)) return route.abort();
        const js = path.endsWith('.js');
        if (mode === 'native' && js) return route.fulfill({ contentType: 'text/javascript', body: '' });
        return route.fulfill({
          contentType: js ? 'text/javascript' : 'text/css',
          body: readFileSync(mode === 'export' ? join(output, path) : new URL(path, root)),
        });
      });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('http://plossy-studio-form.test/');
    }
    const data = (page) => page.locator('#signup').evaluate((form) => [...new FormData(form)]);
    const expected = [['tag', 'Demo project'], ['tag', 'demo'], ['tag', 'blue'], ['tag', 'green'], ['shipping', '']];
    expect(await data(pages[0])).toEqual(expected);
    const screenshots = [];
    for (const page of pages.slice(1)) {
      const signup = page.locator('#signup');
      const colors = signup.getByRole('combobox', { name: 'Colors' });
      const shipping = signup.getByRole('combobox', { name: 'Shipping' });
      await expect(colors).toBeVisible();
      await expect(shipping).toBeVisible();
      await expect(shipping).toHaveAttribute('aria-required', 'true');
      expect(await data(page)).toEqual(expected);
      screenshots.push(await signup.screenshot({ animations: 'disabled' }));
      await signup.evaluate((form) => {
        form.addEventListener('input', (event) => {
          if (event.target.classList.contains('pl-combobox-input')) form.dataset.inputs = String(Number(form.dataset.inputs || 0) + 1);
        });
        form.addEventListener('change', (event) => {
          if (event.target.id === 'colors') form.dataset.changes = String(Number(form.dataset.changes || 0) + 1);
        });
      });
      await colors.fill('red');
      await expect(page.getByRole('option', { name: 'Red' })).toBeVisible();
      await page.getByRole('option', { name: 'Red' }).click();
      await expect(signup).toHaveAttribute('data-inputs', '1');
      await expect(signup).toHaveAttribute('data-changes', '1');
      expect(await data(page)).toEqual([...expected.slice(0, -1), ['tag', 'red'], ['shipping', '']]);
      await signup.evaluate((form) => {
        Object.assign(form.dataset, { plTheme: 'dark', plAccent: 'custom' });
        form.style.setProperty('--pl-accent-h', '245');
      });
      await expect.poll(() => signup.evaluate((form) => {
        const css = getComputedStyle(form);
        return [css.colorScheme, css.getPropertyValue('--pl-accent-h').trim()];
      })).toEqual(['dark', '245']);
      expect(await data(page)).toEqual([...expected.slice(0, -1), ['tag', 'red'], ['shipping', '']]);

      await signup.getByRole('button', { name: 'Submit' }).click();
      await expect(shipping).toHaveAttribute('aria-invalid', 'true');
      await expect(shipping).toBeFocused();
      const feedbackId = await shipping.getAttribute('aria-describedby');
      expect(feedbackId).toBeTruthy();
      await expect(page.locator(`[id="${feedbackId}"]`)).toBeVisible();
      await shipping.fill('standard');
      await page.getByRole('option', { name: 'Standard' }).click();
      await expect(shipping).not.toHaveAttribute('aria-invalid', 'true');
      expect((await data(page)).at(-1)).toEqual(['shipping', 'standard']);

      await signup.getByRole('button', { name: 'Reset' }).click();
      await expect.poll(() => data(page)).toEqual(expected);
      await expect(signup.locator('.pl-combobox-chip')).toHaveCount(2);
      await expect(shipping).toHaveValue('');
      await expect(shipping).not.toHaveAttribute('aria-invalid', 'true');
    }
    expect(screenshots[0].equals(screenshots[1])).toBe(true);
    expect(studio.serialize(document)).toBe(saved);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test('a Polish Studio export loads the locale ahead of its component entries', () => {
  const document = studio.parse(fixture);
  for (const lang of ['pl', 'pl-PL']) {
    document.lang = lang;
    const exported = studio.render(document);
    expect(exported.js.entries.map(({ specifier }) => specifier)).toEqual([
      'plossy/locale/pl', 'plossy/combobox', 'plossy/form',
    ]);
    expect(exported.html.indexOf('/locale/pl.js')).toBeLessThan(exported.html.indexOf('/combobox.js'));
  }
  expect(studio.render({ ...document, lang: 'en' }).js.entries.map(({ specifier }) => specifier)).toEqual([
    'plossy/combobox', 'plossy/form',
  ]);
});
