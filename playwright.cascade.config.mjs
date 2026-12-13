import { defineConfig } from '@playwright/test';
import release from './playwright.release.config.mjs';

process.env.LAYERS_FULL = '1';

export default defineConfig({
  ...release,
  testMatch: '**/layers.spec.mjs',
  workers: 1,
});
