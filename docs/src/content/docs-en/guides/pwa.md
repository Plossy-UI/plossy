---
title: Plossy for progressive web apps
description: Building installable, offline-ready web apps with Plossy — two static files to cache, app-like components (bottom sheets, swipe, sticky bars, notifications) and a theme that follows the system.
---

## Why it fits

A progressive web app should load instantly, work offline and feel like an app. Plossy helps on all three:

- **Two static files.** No runtime dependencies and no build step means the whole UI library is two files your service worker can precache once.
- **App-like components:** [offcanvas](/docs/overlays/offcanvas/) panels and bottom sheets that close with a swipe, [sticky](/docs/interactive/sticky/) headers that hide on scroll, [notification](/docs/overlays/notification/) toasts, a touch-friendly [slider](/docs/interactive/slider/), [modal](/docs/overlays/modal/) dialogs built on native `<dialog>`.
- **Follows the system:** `data-pl-theme="auto"` switches light and dark with the operating system, and animations turn themselves off with `prefers-reduced-motion`.
- **Works with any app shell:** views rendered on the client start and clean up their components automatically.

## A bottom sheet

```html example center
<button class="pl-button pl-button-primary" type="button" data-pl-offcanvas-open="#demo-pwa-sheet">Share</button>

<dialog class="pl-offcanvas" id="demo-pwa-sheet" data-pl-offcanvas="side: bottom">
  <div class="pl-offcanvas-bar">
    <h3 class="pl-offcanvas-title">Share this list</h3>
    <p class="pl-text-muted">Swipe down or press Esc to close.</p>
    <div class="pl-flex pl-gap-small pl-flex-wrap">
      <button class="pl-button" type="button" data-pl-offcanvas-close>Copy link</button>
      <button class="pl-button" type="button" data-pl-offcanvas-close>Email</button>
      <button class="pl-button pl-button-ghost" type="button" data-pl-offcanvas-close>Cancel</button>
    </div>
  </div>
</dialog>
```

## Caching Plossy in a service worker

```js
// sw.js
const CACHE = 'app-v1';
const ASSETS = ['/', '/index.html', '/css/plossy.min.css', '/js/plossy.min.js', '/js/app.js'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)));
});

self.addEventListener('fetch', (event) => {
  event.respondWith(caches.match(event.request).then((hit) => hit || fetch(event.request)));
});
```

Serve Plossy from your own origin (copy `dist/` from the npm package) rather than a CDN, so the service worker can cache it without cross-origin rules.

## Setup checklist

```html
<html lang="en" data-pl-theme="auto">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#5b4fd9">
  <link rel="manifest" href="/manifest.webmanifest">
  <link rel="stylesheet" href="/css/plossy.min.css">
  <script src="/js/plossy.min.js" defer></script>
</head>
```

- `lang` sets the language of component texts (see [Localization](/docs/start/jezyki/)).
- `data-pl-theme="auto"` follows the system theme.
- Notify users about updates with `Plossy.notification('New version available', { status: 'info' })`.

## Honest limits

- **Plossy doesn't create the PWA for you** — no service worker, manifest, routing or offline storage. Use your tool of choice (e.g. Workbox) and keep Plossy for the interface.
- **Size:** about <!-- size:css -->76 kB<!-- /size --> (full CSS) or <!-- size:core -->72 kB<!-- /size --> (core) plus <!-- size:js -->107 kB<!-- /size --> of JavaScript, gzipped — cached once, but it counts for the very first visit on slow networks.
- **Modern browsers only** — which in practice matches the browsers that support installable PWAs.
