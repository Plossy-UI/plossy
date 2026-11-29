---
title: Plossy z Vue 3
description: Komponenty Plossy w Vue 3 i Nuxt — atrybuty w szablonach, v-model przez zdarzenia, wywoływanie API przez template refy i o czym pamiętać, gdy Vue i Plossy dzielą DOM.
order: 6
badge: Nowy
---

## Jak to działa

Plossy obserwuje dokument, więc komponenty w szablonach Vue uruchamiają się same — bez wtyczki i bez biblioteki z wrapperami. Gdy Vue usuwa element (`v-if`, zmiana trasy, aktualizacja listy), Plossy automatycznie sprząta jego komponenty.

Przetestowaliśmy to z Vue 3.5: ponowne renderowanie nie dubluje niczego, co dodał Plossy (np. przycisków pola ilości), `v-if` i listy `v-for` z kluczami poprawnie montują i sprzątają komponenty, a komponenty, które opakowują swój element (Combobox), nie zostawiają śladu, gdy Vue je usuwa — bez błędów w konsoli.

## Instalacja

```bash
npm install plossy
```

```js
// main.js
import { createApp } from 'vue';
import 'plossy/dist/plossy.min.css';
import 'plossy'; // uruchamia Plossy i udostępnia window.Plossy
import App from './App.vue';

createApp(App).mount('#app');
```

Ustaw `<html lang="…">` w `index.html` — teksty komponentów dopasują się do niego ([Języki](/docs/start/jezyki/)).

## W szablonach

Używaj klas i atrybutów `data-pl-*` tak jak w zwykłym HTML-u. Zdarzenia Plossy (`pl:change`, `pl:shown`…) to zwykłe zdarzenia DOM, więc `@pl:change` po prostu działa:

```vue
<script setup>
import { ref } from 'vue';
const quantity = ref(2);
</script>

<template>
  <p>W koszyku: {{ quantity }}</p>
  <div class="pl-quantity" data-pl-quantity="min: 1; max: 10" @pl:change="quantity = $event.detail.value">
    <input type="number" :value="quantity" aria-label="Ilość">
  </div>
  <button class="pl-button" type="button" data-pl-tooltip="Zapisano na liście">♡</button>
</template>
```

## Komponent wielokrotnego użytku z v-model

```vue
<!-- PlQuantity.vue -->
<script setup>
const model = defineModel({ type: Number, default: 1 });
defineProps({ min: { type: Number, default: 1 }, max: { type: Number, default: 99 } });
</script>

<template>
  <div class="pl-quantity" :data-pl-quantity="`min: ${min}; max: ${max}`" @pl:change="model = $event.detail.value">
    <input type="number" :value="model" aria-label="Ilość">
  </div>
</template>
```

```vue
<PlQuantity v-model="item.qty" :max="item.stock" />
```

## Wywoływanie API

Użyj template refa i funkcji komponentu — zwraca ona istniejącą instancję:

```vue
<script setup>
import { ref } from 'vue';
const dialog = ref(null);
const open = () => window.Plossy.modal(dialog.value).show();
</script>

<template>
  <button class="pl-button pl-button-primary" type="button" @click="open">Otwórz</button>
  <dialog ref="dialog" class="pl-modal" data-pl-modal>
    <div class="pl-modal-dialog"><div class="pl-modal-body">Pozdrowienia z Vue</div></div>
  </dialog>
</template>
```

W TypeScripcie `import Plossy from 'plossy'` daje funkcje z typami zamiast `window.Plossy`.

## Opcje, które się zmieniają

Gdy opcja zmieni się później, przekaż nową wartość przez `configure()` — komponent uruchomi się od nowa z nowymi ustawieniami:

```js
const slider = ref(null);
watch(playing, (value) => Plossy.slider(slider.value)?.configure({ autoplay: value }));
```

```vue
<div ref="slider" class="pl-slider" data-pl-slider>…</div>
```

Wolisz mieć to w szablonie? Nadaj elementowi `:key`, który zmienia się razem z opcją — Vue utworzy wtedy element od nowa, a Plossy uruchomi go z nowymi opcjami: `<div :key="playing" class="pl-slider" :data-pl-slider="`autoplay: ${playing}`">`.

To, co komponent udostępnia jako metody (pokazanie, ukrycie, wybór slajdu…), po prostu wywołuj metodą.

## Nuxt

Import Plossy na serwerze jest bezpieczny — biblioteka uruchamia się tylko w przeglądarce. Dodaj ją jako wtyczkę klienta:

```js
// plugins/plossy.client.js
import 'plossy';
export default defineNuxtPlugin(() => {});
```

```js
// nuxt.config.js
export default defineNuxtConfig({ css: ['plossy/dist/plossy.min.css'] });
```

## Uczciwie o ograniczeniach

- **Opcje same nie są reaktywne** — przekazuj zmiany przez `configure()` (albo użyj `:key`), jak pokazano wyżej.
- **Nie pozwalaj Vue renderować dzieci w elementach, które Plossy buduje sam** (lista Comboboxa, kalendarz Datepickera, lista plików Uploadu). Przekaż Plossy element i zostaw mu te części.
- **Nie ma jeszcze oficjalnego pakietu komponentów Vue** (`<PlModal>`, `<PlSlider>`…) — wrappery takie jak powyższy to kilka linijek każdy.
