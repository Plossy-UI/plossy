// Grafika do udostępniania (og:image, README na npm i GitHubie): docs/public/og.png, 1200 × 630.
// node build/og.mjs — wymaga zbudowanego dist/ (tokeny z plossy.core.css). Jedna przeglądarka, kilka sekund.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const font = (pkg, file) =>
  `url(data:font/woff2;base64,${readFileSync(join(root, 'node_modules/@fontsource-variable', pkg, 'files', file)).toString('base64')}) format('woff2')`;

const css = `
${readFileSync(join(root, 'dist/plossy.core.css'), 'utf8')}
@font-face { font-family: 'Logo'; font-weight: 400 800; src: ${font('baloo-tamma-2', 'baloo-tamma-2-latin-wght-normal.woff2')}; }
@font-face { font-family: 'Display'; font-weight: 200 800; src: ${font('bricolage-grotesque', 'bricolage-grotesque-latin-wght-normal.woff2')}; }
@font-face { font-family: 'Text'; font-weight: 100 900; src: ${font('geist', 'geist-latin-wght-normal.woff2')}; }
@font-face { font-family: 'Mono'; font-weight: 100 900; src: ${font('geist-mono', 'geist-mono-latin-wght-normal.woff2')}; }
html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; }
body {
  position: relative; display: grid; place-content: center; justify-items: center; text-align: center;
  background-color: var(--pl-bg);
  background-image: radial-gradient(circle, color-mix(in oklab, var(--pl-text) 12%, transparent) 1px, transparent 1.3px);
  background-size: 24px 24px;
  font-family: 'Text', sans-serif; color: var(--pl-text);
}
.aura { position: absolute; border-radius: 50%; opacity: 0.55; }
.aura-1 { top: -200px; left: 60px; width: 760px; height: 640px; background: radial-gradient(closest-side, color-mix(in oklab, var(--pl-primary) 55%, transparent), transparent); }
.aura-2 { top: -60px; right: -80px; width: 640px; height: 560px; background: radial-gradient(closest-side, color-mix(in oklab, var(--pl-spark) 70%, transparent), transparent); }
.logo { position: relative; font-family: 'Logo', sans-serif; font-weight: 700; font-size: 54px; letter-spacing: -0.053em; line-height: 1; margin-bottom: 34px; }
.logo span { color: #8b7cf6; }
h1 { position: relative; z-index: 0; margin: 0; font-family: 'Display', sans-serif; font-weight: 700; font-size: 94px; line-height: 1.02; letter-spacing: -0.035em; }
mark { position: relative; color: inherit; background: none; padding: 0 0.1em; }
mark::before { content: ''; position: absolute; z-index: -1; inset: 56% 0 6%; border-radius: 0.12em; background: var(--pl-spark); }
p { position: relative; margin: 26px 0 32px; font-size: 26px; line-height: 1.5; color: var(--pl-text-muted); }
.actions { position: relative; display: flex; gap: 14px; align-items: center; }
.cta { padding: 14px 24px; border-radius: 12px; background: var(--pl-primary); color: var(--pl-on-primary, #fff); font-size: 17px; font-weight: 550; box-shadow: 0 6px 18px -6px color-mix(in oklab, var(--pl-primary) 70%, transparent); }
.url { padding: 12px 20px; border-radius: 999px; background: color-mix(in oklab, var(--pl-text) 8%, transparent); font-family: 'Mono', monospace; font-size: 17px; letter-spacing: 0.06em; color: var(--pl-text-muted); }
`;

const html = `<!doctype html><html lang="en" data-pl-theme="light"><head><meta charset="utf-8"><style>${css}</style></head><body>
<div class="aura aura-1"></div><div class="aura aura-2"></div>
<div class="logo">plossy<span>.</span></div>
<h1>One framework.<br><mark>Many personalities.</mark></h1>
<p>A complete design system for the modern web.<br>96 components · 10 styles · OKLCH tokens · zero dependencies.</p>
<div class="actions"><span class="cta">Get started</span><span class="url">PLOSSYUI.COM</span></div>
</body></html>`;

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL === 'none' ? undefined : 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(root, 'docs/public/og.png') });
} finally {
  await browser.close();
}
console.log('docs/public/og.png gotowe');
