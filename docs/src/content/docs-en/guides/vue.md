---
title: Plossy with Vue 3
description: Using Plossy components in Vue 3 and Nuxt — attributes in templates, v-model through events, calling the API with template refs, and what to keep in mind when Vue and Plossy share the DOM.
---

## How it works

Plossy watches the document, so components inside Vue templates start on their own — no plugin, no wrapper library. When Vue removes an element (`v-if`, route change, list update), Plossy cleans up its components automatically.

We tested it with Vue 3.5: re-renders don't duplicate anything Plossy added (e.g. the quantity buttons), `v-if` and keyed `v-for` lists mount and clean up correctly, and components that wrap their element (Combobox) leave no trace when Vue removes them — with no console errors.

## Setup

```bash
npm install plossy
```

```js
// main.js
import { createApp } from 'vue';
import 'plossy/dist/plossy.min.css';
import 'plossy'; // starts Plossy and exposes window.Plossy
import App from './App.vue';

createApp(App).mount('#app');
```

Set `<html lang="…">` in `index.html` — component texts follow it ([Localization](/docs/start/jezyki/)).

## In templates

Use classes and `data-pl-*` attributes as in plain HTML. Plossy events (`pl:change`, `pl:shown`…) are regular DOM events, so `@pl:change` just works:

```vue
<script setup>
import { ref } from 'vue';
const quantity = ref(2);
</script>

<template>
  <p>In cart: {{ quantity }}</p>
  <div class="pl-quantity" data-pl-quantity="min: 1; max: 10" @pl:change="quantity = $event.detail.value">
    <input type="number" :value="quantity" aria-label="Quantity">
  </div>
  <button class="pl-button" type="button" data-pl-tooltip="Saved to your list">♡</button>
</template>
```

## A reusable component with v-model

```vue
<!-- PlQuantity.vue -->
<script setup>
const model = defineModel({ type: Number, default: 1 });
defineProps({ min: { type: Number, default: 1 }, max: { type: Number, default: 99 } });
</script>

<template>
  <div class="pl-quantity" :data-pl-quantity="`min: ${min}; max: ${max}`" @pl:change="model = $event.detail.value">
    <input type="number" :value="model" aria-label="Quantity">
  </div>
</template>
```

```vue
<PlQuantity v-model="item.qty" :max="item.stock" />
```

## Calling the API

Use a template ref and the component function — it returns the existing instance:

```vue
<script setup>
import { ref } from 'vue';
const dialog = ref(null);
const open = () => window.Plossy.modal(dialog.value).show();
</script>

<template>
  <button class="pl-button pl-button-primary" type="button" @click="open">Open</button>
  <dialog ref="dialog" class="pl-modal" data-pl-modal>
    <div class="pl-modal-dialog"><div class="pl-modal-body">Hello from Vue</div></div>
  </dialog>
</template>
```

With TypeScript, `import Plossy from 'plossy'` gives you typed functions instead of `window.Plossy`.

## Options that change

When an option changes later, pass the new value with `configure()` — the component restarts with the new settings:

```js
const slider = ref(null);
watch(playing, (value) => Plossy.slider(slider.value)?.configure({ autoplay: value }));
```

```vue
<div ref="slider" class="pl-slider" data-pl-slider>…</div>
```

Prefer to keep it in the template? Give the element a `:key` that changes with the option — Vue then creates the element anew and Plossy starts it with the new options: `<div :key="playing" class="pl-slider" :data-pl-slider="`autoplay: ${playing}`">`.

For things a component exposes as methods (show, hide, select a slide…), call the method instead.

## Nuxt

Importing Plossy on the server is safe — it only starts in the browser. Add it as a client plugin:

```js
// plugins/plossy.client.js
import 'plossy';
export default defineNuxtPlugin(() => {});
```

```js
// nuxt.config.js
export default defineNuxtConfig({ css: ['plossy/dist/plossy.min.css'] });
```

## Honest limits

- **Options aren't reactive by themselves** — pass changes with `configure()` (or use `:key`), as shown above.
- **Don't let Vue render children inside elements Plossy builds itself** (the Combobox list, Datepicker calendar, Upload file list). Give Plossy the element and let it own those parts.
- **No official Vue component package** (`<PlModal>`, `<PlSlider>`…) yet — wrappers like the one above are a few lines each.
