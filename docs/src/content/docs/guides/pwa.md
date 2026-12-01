---
title: Plossy w aplikacjach PWA
description: Budowanie instalowalnych aplikacji webowych działających offline z Plossy — dwa statyczne pliki do zapisania w pamięci podręcznej, komponenty jak z aplikacji (dolne panele, gest przesunięcia, przyklejone paski, powiadomienia) i motyw, który podąża za systemem.
order: 8
badge: Nowy
---

## Dlaczego pasuje

Aplikacja PWA powinna ładować się błyskawicznie, działać offline i sprawiać wrażenie natywnej aplikacji. Plossy pomaga we wszystkich trzech sprawach:

- **Dwa statyczne pliki.** Brak zależności i kroku budowania oznacza, że cała biblioteka UI to dwa pliki, które service worker zapisze w pamięci podręcznej raz.
- **Komponenty jak z aplikacji:** panele [offcanvas](/docs/overlays/offcanvas/) i dolne panele zamykane przesunięciem palca, przyklejane nagłówki [sticky](/docs/interactive/sticky/), które chowają się przy przewijaniu, powiadomienia [notification](/docs/overlays/notification/), wygodny na ekranach dotykowych [slider](/docs/interactive/slider/), okna [modal](/docs/overlays/modal/) oparte na natywnym `<dialog>`.
- **Podąża za systemem:** `data-pl-theme="auto"` przełącza jasny i ciemny motyw razem z systemem operacyjnym, a animacje same się wyłączają przy `prefers-reduced-motion`.
- **Działa z każdą powłoką aplikacji:** widoki renderowane po stronie klienta same uruchamiają i sprzątają swoje komponenty.

## Dolny panel

```html example center
<button class="pl-button pl-button-primary" type="button" data-pl-offcanvas-open="#demo-pwa-sheet">Udostępnij</button>

<dialog class="pl-offcanvas" id="demo-pwa-sheet" data-pl-offcanvas="side: bottom">
  <div class="pl-offcanvas-bar">
    <h3 class="pl-offcanvas-title">Udostępnij tę listę</h3>
    <p class="pl-text-muted">Przesuń w dół albo naciśnij Esc, żeby zamknąć.</p>
    <div class="pl-flex pl-gap-small pl-flex-wrap">
      <button class="pl-button" type="button" data-pl-offcanvas-close>Kopiuj link</button>
      <button class="pl-button" type="button" data-pl-offcanvas-close>E-mail</button>
      <button class="pl-button pl-button-ghost" type="button" data-pl-offcanvas-close>Anuluj</button>
    </div>
  </div>
</dialog>
```

## Plossy w pamięci podręcznej service workera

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

Serwuj Plossy z własnej domeny (skopiuj `dist/` z pakietu npm), a nie z CDN-u — wtedy service worker zapisze go bez reguł dla innych źródeł (cross-origin).

## Lista kontrolna konfiguracji

```html
<html lang="pl" data-pl-theme="auto">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#5b4fd9">
  <link rel="manifest" href="/manifest.webmanifest">
  <link rel="stylesheet" href="/css/plossy.min.css">
  <script src="/js/plossy.min.js" defer></script>
</head>
```

- `lang` ustawia język tekstów komponentów (patrz [Języki](/docs/start/jezyki/)).
- `data-pl-theme="auto"` podąża za motywem systemu.
- O aktualizacjach informuj użytkowników przez `Plossy.notification('Dostępna jest nowa wersja', { status: 'info' })`.

## Uczciwie o ograniczeniach

- **Plossy nie zbuduje za Ciebie PWA** — nie ma service workera, manifestu, routingu ani przechowywania danych offline. Użyj wybranego narzędzia (np. Workbox), a Plossy zostaw interfejs.
- **Rozmiar:** około <!-- size:css -->86 kB<!-- /size --> (pełny CSS) albo <!-- size:core -->67 kB<!-- /size --> (rdzeń) plus <!-- size:js -->83 kB<!-- /size --> JavaScriptu po kompresji gzip — zapisywane w pamięci podręcznej raz, ale przy pierwszej wizycie na wolnym łączu to się liczy.
- **Tylko nowoczesne przeglądarki** — co w praktyce pokrywa się z przeglądarkami obsługującymi instalowalne PWA.
