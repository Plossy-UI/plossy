// Plossy tests run against the built docs (docs/dist) — `npm test`.
import { defineConfig } from '@playwright/test';

const PORT = 4391;
// chromium (default) | firefox | webkit — CI runs the other browsers.
const BROWSER = process.env.PW_BROWSER || 'chromium';

export default defineConfig({
  testDir: 'tests',
  // CI (GitHub Actions) skips screenshot comparison — the baselines are local only (tests/snapshots/).
  testIgnore: process.env.CI ? ['**/visual.spec.mjs'] : [],
  outputDir: 'tests/.results',
  snapshotPathTemplate: 'tests/snapshots/{arg}{ext}',
  fullyParallel: true,
  // Only 2 browsers at a time by default — full parallelism can freeze a machine you're working on.
  // Stronger machine or CI: PW_WORKERS=8 npm test.
  workers: Number(process.env.PW_WORKERS) || 2,
  timeout: 45_000,
  // One retry in CI (slower, shared machine); locally failures show at once.
  retries: process.env.CI ? 1 : 0,
  reporter: [[process.env.CI ? 'github' : 'list'], ['html', { outputFolder: 'tests/.report', open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    // System Chrome — no separate browser download. In CI (PW_CHANNEL=none): Chromium from `npx playwright install chromium`.
    browserName: BROWSER,
    channel: BROWSER !== 'chromium' || process.env.PW_CHANNEL === 'none' ? undefined : 'chrome',
    reducedMotion: 'no-preference',
    locale: 'pl-PL',
    timezoneId: 'Europe/Warsaw',
  },
  expect: {
    toHaveScreenshot: { animations: 'disabled', caret: 'hide', maxDiffPixelRatio: 0.01 },
  },
  webServer: {
    // Keep the preview in the foreground so Playwright owns its lifetime.
    command: `npm run preview -- --port ${PORT}`,
    url: `http://localhost:${PORT}/`,
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
