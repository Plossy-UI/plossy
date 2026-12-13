---
title: Plossy w dużych aplikacjach
description: Plossy w dużych, długo żyjących interfejsach — panelach, systemach administracyjnych, aplikacjach SPA i mikrofrontendach — gdzie widoki pojawiają się i znikają przez cały dzień. Cykl życia, pamięć, typy, testy i ograniczenia, które warto uwzględnić w planach.
order: 4
---

## Co się liczy w dużej skali

W dużej aplikacji warstwa interfejsu musi przetrwać tysiące zmian widoku bez wycieków pamięci, być przewidywalna dla wielu programistów i nie narzucać reszty stosu. Odpowiedzi Plossy:

- **Automatyczny cykl życia.** Komponenty startują, gdy pojawia się ich HTML, i są niszczone, gdy znika — razem z nasłuchami na `window`/`document`, obserwatorami, licznikami, pływającymi tooltipami i trwającymi zapytaniami. Przeniesienie elementu (sortowanie, zmiana rodzica) zachowuje instancję. Szczegóły: [JavaScript → Cykl życia](/docs/start/javascript/).
- **Niezależny od frameworka.** Działa ze stronami renderowanymi na serwerze, routerami SPA, web components i mikrofrontendami — ze wszystkim, co produkuje HTML. Plossy nigdy nie przejmuje Twoich danych ani routingu.
- **Jedno API do wszystkiego:** atrybuty `data-pl-*` w HTML-u, `Plossy.{component}(el)` w kodzie, bąbelkujące zdarzenia `pl:*` i [własne komponenty](/docs/start/javascript/) na tej samej bazie.
- **Typy TypeScript** dla opcji i metod każdego komponentu są w pakiecie.
- **Testy w CI.** Playwright wykrywa 705 testów lokalnie i 685 w konfiguracji CI. Zadania CI używają Chromium, Firefoxa i WebKit oraz pomijają przypadki zależne od innej przeglądarki. [Jakość i testy](/docs/start/quality/)

## Widoki trzymane w pamięci

Aplikacje SPA często zapamiętują widoki zamiast budować je od nowa. Oznacz zapamiętywany element atrybutem `data-pl-persist`, a jego komponenty zachowają stan, gdy będzie odłączony — tutaj wybrana ilość i przełącznik zachowują wartości przy przełączaniu zakładek:

```html example
<div class="pl-subnav pl-subnav-pill pl-margin-bottom" id="demo-app-nav">
  <button class="pl-button pl-button-small pl-button-primary" type="button" data-view="orders">Zamówienia</button>
  <button class="pl-button pl-button-small" type="button" data-view="settings">Ustawienia</button>
</div>
<div id="demo-app-outlet"></div>

<template id="demo-app-views">
  <section data-view="orders" data-pl-persist>
    <p>Zamówienie nr 1042 — zmień ilość, przełącz zakładkę i wróć.</p>
    <div class="pl-quantity" data-pl-quantity="min: 1; max: 20"><input type="number" value="3" aria-label="Ilość"></div>
  </section>
  <section data-view="settings" data-pl-persist>
    <p>Widok ustawień — wyrenderowany raz, trzymany w pamięci.</p>
    <label class="pl-form-check"><input class="pl-switch" type="checkbox" role="switch" checked> Powiadomienia e-mail</label>
  </section>
</template>
```

```js example-js
const outlet = document.querySelector('#demo-app-outlet');
const views = Object.fromEntries(
  [...document.querySelector('#demo-app-views').content.children].map((view) => [view.dataset.view, view]),
);
const show = (name) => {
  outlet.replaceChildren(views[name]); // poprzedni widok jest odłączany, a nie niszczony (data-pl-persist)
  document.querySelectorAll('#demo-app-nav [data-view]').forEach((button) => {
    button.classList.toggle('pl-button-primary', button.dataset.view === name);
  });
};
document.querySelectorAll('#demo-app-nav [data-view]').forEach((button) => {
  button.addEventListener('click', () => show(button.dataset.view));
});
show('orders');
```

Bez `data-pl-persist` odłączone widoki są niszczone, a ta sama instancja wraca po ponownym wstawieniu uruchomiona od nowa — to właściwe zachowanie domyślne dla większości routerów. Gdy zapamiętany widok znika na dobre, wywołaj `destroy()` na jego komponentach sam.

## Własne komponenty, bezpiecznie

Własne komponenty dostają ten sam cykl życia. Używaj `this.on()` do nasłuchów, `this.onDestroy()` do sprzątania i `this.signal` do wszystkiego, co asynchroniczne:

```js
class OrderStatus extends Plossy.Component {
  static defaults = { url: '' };

  async init() {
    const { signal } = this;                 // przerywany przy destroy()
    const response = await fetch(this.options.url, { signal });
    if (signal.aborted) return;
    this.el.textContent = (await response.json()).status;
    this.on(window, 'online', () => this.init()); // odpinany automatycznie
  }
}

Plossy.register('order-status', OrderStatus); // <span data-pl-order-status="url: /api/orders/1042">
```

## Z Reactem, Vue lub Svelte

Plossy obserwuje DOM, więc komponenty w JSX-ie czy szablonach uruchamiają się same — używaj tych samych atrybutów `data-pl-*` i nasłuchuj zdarzeń `pl:*` przez refy. Plossy używaj do drobnych elementów interfejsu (tooltipy, modale, slidery, kontrolki formularzy), a stan i renderowanie oddaj frameworkowi. Unikaj sytuacji, w której obie biblioteki zmieniają dzieci tego samego elementu. Przewodniki krok po kroku: [Plossy z Reactem](/docs/guides/react/), [Plossy z Vue 3](/docs/guides/vue/) i [Plossy z Tailwind CSS](/docs/guides/tailwind/).

## Wydajność

W przedpremierowym buildzie oznaczonym roboczo jako Plossy 0.9.2 RC, w Chromium 159 na Intel Core i9-12900H bez spowolnienia CPU, mediana wstawiania **100 kart** wyniosła **16,4 ms**, a usuwania **8,9 ms**. Dla **1000 kart** (3000 komponentów) było to **145,0 ms** i **49,0 ms**. 90. percentyl dla 1000 kart wyniósł odpowiednio **193,1 ms** i **63,3 ms**. Historyczny pomiar 0.4 wykonywano na Ryzen 9 7900. [Metoda pomiaru](/pl/docs/start/quality/#uruchamianie-lokalne).

## Uczciwie o ograniczeniach

- **To nie framework aplikacji** — nie ma zarządzania stanem, wiązania danych, routingu ani renderowania. Plossy to warstwa komponentów.
- **Paczka:** pełny JavaScript to <!-- size:js -->107 kB<!-- /size --> (po kompresji gzip) ze wszystkimi komponentami i ikonami. Z bundlerem możesz [importować pojedyncze komponenty](/docs/start/wprowadzenie/) — np. `plossy/modal` to około <!-- size:module -->17 kB<!-- /size --> razem ze wspólnym rdzeniem.
- **Młody projekt** — wersja 0.x, jeden opiekun. Publiczne API jest udokumentowane, a zmiany opisuje changelog razem ze sposobem na zachowanie dawnego działania, ale planuj aktualizacje wersji minor.
- **Tylko nowoczesne przeglądarki** (aktualne Chrome, Edge, Firefox, Safari).
