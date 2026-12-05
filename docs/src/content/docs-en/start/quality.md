---
title: Quality & Testing
description: Browser coverage, automated checks, and Content Security Policy requirements for Plossy integrations.
order: 6
---

## What is tested

GitHub Actions runs Playwright in Chromium, Firefox and WebKit on pushes to `main` and pull requests. The Chromium job also checks TypeScript declarations. The tests cover the public API, package exports and types, component behavior and focus, lifecycle and resource cleanup, the Bootstrap adapter, and security regressions. Some checks use browser-specific features, such as Chromium's DevTools Protocol for IME composition.

The responsive and axe-core sweeps cover the English documentation and examples, the Polish Start section and examples index, and public pages such as the home page and builder. Separate language tests check navigation, translations and alternate-language metadata. The accessibility suite also covers opened components, selected phone layouts and key pages across ten styles and two themes. It checks serious and critical findings against the known-violations baseline. Automated checks cover selected WCAG 2.1 A/AA rules.

## Running locally

Build the package with `npm run dist`, then use `npm test` to build the docs and run Playwright with Google Chrome by default. For a focused run on already built artifacts, use `npx playwright test dismiss`. Set `PW_BROWSER=firefox` or `PW_BROWSER=webkit` to use the corresponding installed Playwright browser.

Visual tests compare screenshots of selected pages with local baselines and are excluded from CI. Run `npx playwright test visual` to compare them or `npm run test:snapshots` to update them after deliberate visual changes. The Chromium-only `npm run test:performance` is opt-in. It measures startup and replacement of a 100-product list under CPU throttling.

## Content Security Policy

The browser regression test serves the distributed JavaScript and CSS from the same origin with this enforced response header. It opens a native Plossy modal and a Bootstrap adapter tooltip, checks tooltip positioning, and closes both with Escape.

```http
Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:
```

This policy covers the tested flow. Allow the asset origin in `script-src` and `style-src` if you load the files from a CDN. Bundled styles use `data:` SVG images for assets such as checkmarks and rating stars. Add only the origins your integration uses for requests and uploads (`connect-src`), embedded players (`frame-src`), and images or direct media (`img-src` or `media-src`).

Some components and the adapter build DOM with string assignments to `innerHTML`. They can fail with `require-trusted-types-for 'script'` when no application policy supplies TrustedHTML. The test above covers package assets on an isolated page. The documentation site and its interactive snippets have their own scripts and styles.
