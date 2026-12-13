import { expect, test } from '@playwright/test';
import { createManifest, resources } from '../build/interop/manifest.mjs';
import { catalog, origin, probeTokens, showRecipe } from '../build/interop/probe.mjs';
import { createRecipeRenderer, exampleRecipe } from '../build/interop/recipe.mjs';
import { tokenMetadata, validateDtcg } from '../build/interop/tokens.mjs';

test('component contracts survive JSON and reject unsafe props and invalid links', () => {
  const tokens = tokenMetadata();
  const manifest = JSON.parse(JSON.stringify(createManifest(catalog, tokens, [])));
  const label = manifest.scenarios['toggle-modal'].recipeSchema.properties.trigger.properties.props.properties.label;
  const emptyLabel = exampleRecipe();
  for (const value of ['', ' \t\n', '\u00a0', '\ufeff', '\u2000\u202f']) {
    emptyLabel.trigger.props.label = value;
    expect(new RegExp(label.pattern).test(value)).toBe(false);
    expect(() => createRecipeRenderer()(emptyLabel)).toThrow(/trigger.props.label/);
  }
  expect(manifest.schemaVersion).toBe(1);
  expect(manifest.plossyVersion).toBe(catalog.version);
  expect(manifest.dtcgVersion).toBe('2025.10');
  expect(Object.keys(manifest.components)).toEqual(['button', 'modal']);
  const scenario = manifest.scenarios['toggle-modal'];
  expect(scenario.members).toEqual(catalog.scenarios['toggle-modal']);
  expect(scenario.example.resources).toEqual(resources(catalog));
  expect(scenario.example.resources.js.entries.map(({ specifier }) => specifier)).toEqual(['plossy/modal', 'plossy/toggle']);
  expect(manifest.tokens.properties['--pl-primary'].declarations.some(({ css, dependencies }) =>
    css.includes('oklch(calc(') && dependencies.includes('--pl-accent-shift'))).toBe(true);
  expect(manifest.tokens.properties['--pl-on-primary'].declarations.some(({ conditions }) =>
    conditions.some((condition) => condition.startsWith('@supports')))).toBe(true);
  expect(manifest.tokens.properties['--_pl-ink-accent-lightness'].declarations.length).toBeGreaterThan(1);

  const render = createRecipeRenderer();
  expect(render(scenario.example.recipe)).toBe(scenario.example.html);
  expect(() => render(scenario.example.recipe)).toThrow(/Duplicate HTML ID/);
  expect(() => createRecipeRenderer([scenario.example.recipe.target])(scenario.example.recipe)).toThrow(/Duplicate HTML ID/);

  const invalid = (mutate) => {
    const input = exampleRecipe();
    mutate(input);
    return () => createRecipeRenderer()(input);
  };
  expect(invalid((x) => { x.trigger.props.onclick = 'unexpected'; })).toThrow(/Unknown property/);
  expect(invalid((x) => { x.modal.open = true; })).toThrow(/Unknown property/);
  expect(invalid((x) => { x.target = 'different'; })).toThrow(/must reference/);
  expect(invalid((x) => { x.target = 'invalid selector'; })).toThrow(/Invalid recipe.target/);
  expect(invalid((x) => { x.modal.slots.title = ' '; })).toThrow(/Invalid/);
  expect(invalid((x) => { x.trigger.props.variant = 'unsupported'; })).toThrow(/Invalid/);
  expect(invalid((x) => { x.trigger.id = `${x.modal.id}-title`; })).toThrow(/Duplicate/);

  const safe = exampleRecipe();
  safe.modal.slots.body = '<script>alert(1)</script> & "';
  expect(createRecipeRenderer()(safe)).toContain('&lt;script&gt;alert(1)&lt;/script&gt; &amp; &quot;');
});

test('export reconstructs the documented example with Builder assets and full-build parity', async ({ context, page }) => {
  const scenario = JSON.parse(JSON.stringify(createManifest(catalog, {}, []))).scenarios['toggle-modal'];
  const { recipe, html, resources: expected } = scenario.example;
  const full = await context.newPage();
  const modular = await context.newPage();
  const jsPaths = [];
  modular.on('request', (request) => {
    if (request.resourceType() === 'script') jsPaths.push(new URL(request.url()).pathname.slice(1));
  });
  const errors = [];
  for (const candidate of [full, modular]) {
    candidate.on('pageerror', (error) => errors.push(error.message));
    await candidate.emulateMedia({ reducedMotion: 'reduce' });
    await showRecipe(candidate, createRecipeRenderer()(recipe), { full: candidate === full });
  }
  expect(jsPaths.sort()).toEqual([...expected.js.files].sort());

  await page.goto('/docs/interactive/toggle/');
  const documented = await page.locator(`#${recipe.trigger.id}, #${recipe.target}`).evaluateAll((nodes) =>
    nodes.map((node) => [node.tagName, node.id, node.querySelector('.pl-modal-title')?.textContent ?? node.textContent]));
  const generated = await modular.locator(`#${recipe.trigger.id}, #${recipe.target}`).evaluateAll((nodes) =>
    nodes.map((node) => [node.tagName, node.id, node.querySelector('.pl-modal-title')?.textContent ?? node.textContent]));
  expect(documented).toEqual(generated);
  await expect(page.locator('.docs-code-pane').filter({ hasText: recipe.trigger.id })).toContainText(html);

  await page.goto('/builder/#style=soft&theme=light&css=modules&js=esm&scenario=toggle-modal');
  const output = page.locator('[data-kreator-html]');
  await expect(output).toContainText('dist/esm/toggle.js');
  const builder = await output.textContent();
  expect([...builder.matchAll(/href="[^"]+?\/(dist\/[^"]+)"/g)].map(([, path]) => path)).toEqual(expected.css.map(({ path }) => path));
  expect([...builder.matchAll(/src="[^"]+?\/(dist\/[^"]+)"/g)].map(([, path]) => path)).toEqual(expected.js.entries.map(({ path }) => path));

  const screenshots = [];
  for (const candidate of [full, modular]) {
    const trigger = candidate.getByRole('button', { name: recipe.trigger.props.label });
    await expect(trigger).toHaveAttribute('aria-controls', recipe.target);
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await trigger.press('Enter');
    const dialog = candidate.getByRole('dialog', { name: recipe.modal.slots.title });
    await expect(dialog).toBeVisible();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(dialog.getByRole('button', { name: recipe.modal.slots.close.props.label })).toBeFocused();
    await expect(candidate.locator('html')).toHaveClass(/pl-scroll-lock/);
    screenshots.push(await dialog.screenshot({ animations: 'disabled' }));
    await candidate.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(candidate.locator('html')).not.toHaveClass(/pl-scroll-lock/);
    expect(new URL(candidate.url()).origin).toBe(origin);
  }
  expect(screenshots[1].equals(screenshots[0])).toBe(true);
  expect(errors).toEqual([]);
  expect(createRecipeRenderer()(recipe)).toBe(html);
});

test('browser samples yield valid DTCG and retain context in an open, relocated portal', async ({ page }) => {
  const samples = new Map((await probeTokens(page)).map((sample) => [sample.id, sample]));
  const value = (context, token) => samples.get(context).dtcg[token].$value;
  expect(samples.size).toBe(9);
  for (const { dtcg } of samples.values()) validateDtcg(JSON.parse(JSON.stringify(dtcg)));
  expect(value('default', 'accent-l')).toBe(catalog.css.baseAccent[0]);
  expect(value('default', 'primary').components[0]).toBeCloseTo(
    value('default', 'accent-l') + value('default', 'accent-shift'), 4,
  );
  expect(value('ink-light', 'accent-l')).toBe(0.27);
  expect(value('ink-dark', 'accent-l')).toBe(0.84);
  expect(value('custom', 'primary').components[2]).toBeCloseTo(245, 3);
  expect(value('toy', 'primary')).not.toEqual(value('nested', 'primary'));
  expect(value('modal', 'primary')).toEqual(value('nested', 'primary'));
  expect(value('portal-light', 'primary')).toEqual(value('ink-light', 'primary'));
  expect(value('portal-auto-dark', 'primary')).toEqual(value('ink-dark', 'primary'));
  const invalid = structuredClone(samples.get('default').dtcg);
  invalid.primary.$value.components[0] = 2;
  expect(() => validateDtcg(invalid)).toThrow(/Invalid DTCG value/);
});
