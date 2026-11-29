// Testy Plossy uruchamiane na zbudowanej dokumentacji (docs/dist) — `npm test`.
import { defineConfig } from '@playwright/test';

const PORT = 4391;
// chromium (domyślnie) | firefox | webkit — inne przeglądarki uruchamia CI.
const BROWSER = process.env.PW_BROWSER || 'chromium';

export default defineConfig({
  testDir: 'tests',
  // W CI (GitHub Actions) pomijamy porównanie zrzutów ekranu — wzorce są tylko lokalne (tests/zrzuty/).
  testIgnore: process.env.CI ? ['**/wyglad.spec.mjs'] : [],
  outputDir: 'tests/.wyniki',
  snapshotPathTemplate: 'tests/zrzuty/{arg}{ext}',
  fullyParallel: true,
  // Domyślnie tylko 2 przeglądarki naraz — pełna równoległość potrafi zawiesić komputer,
  // na którym równocześnie się pracuje. Mocniejsza maszyna lub CI: PW_WORKERS=8 npm test.
  workers: Number(process.env.PW_WORKERS) || 2,
  timeout: 45_000,
  // W CI jedna powtórka — wolniejsza, współdzielona maszyna; lokalnie błąd ma być widać od razu.
  retries: process.env.CI ? 1 : 0,
  reporter: [[process.env.CI ? 'github' : 'list'], ['html', { outputFolder: 'tests/.raport', open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    // Systemowy Chrome — bez pobierania osobnej przeglądarki. W CI (PW_CHANNEL=none): Chromium z `npx playwright install chromium`.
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
    command: `npx astro preview --root docs --port ${PORT}`,
    url: `http://localhost:${PORT}/`,
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
