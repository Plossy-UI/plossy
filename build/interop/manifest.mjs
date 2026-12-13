import { resolveFromManifest } from '../../src/css/resolve.mjs';
import { resolveJs, selectComponents } from '../../src/js-distribution/resolve.mjs';
import { contracts, createRecipeRenderer, exampleRecipe, recipeSchema, relations, scenarioId } from './recipe.mjs';

export const dtcgSchema = 'https://www.designtokens.org/schemas/2025.10/format.json';

export function resources(catalog, cssOptions = {}) {
  const scenarios = [scenarioId];
  const components = selectComponents(catalog, [], scenarios).flatMap(({ css }) => css ? [css] : []);
  return {
    css: resolveFromManifest(catalog.css, { ...cssOptions, components }),
    js: resolveJs(catalog, { mode: 'esm', scenarios }),
  };
}

export function createManifest(catalog, tokens, samples) {
  const recipe = exampleRecipe();
  return {
    schemaVersion: 1,
    plossyVersion: catalog.version,
    dtcgVersion: '2025.10',
    components: contracts,
    scenarios: {
      [scenarioId]: {
        members: catalog.scenarios[scenarioId],
        relations,
        recipeSchema,
        example: { recipe, html: createRecipeRenderer()(recipe), resources: resources(catalog) },
      },
    },
    tokens,
    samples,
  };
}
