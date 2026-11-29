---
title: Plossy z Reactem
description: Komponenty Plossy w React i Next.js — atrybuty w JSX, nasłuchiwanie zdarzeń Plossy małym hookiem, wywoływanie API przez refy i sposób, żeby React i Plossy nie wchodziły sobie w drogę.
order: 5
badge: Nowy
---

## Jak to działa

Plossy obserwuje dokument, więc komponenty w JSX uruchamiają się same — bez biblioteki z wrapperami. Gdy React odmontowuje element, Plossy automatycznie sprząta jego komponenty.

Przetestowaliśmy to z Reactem 18.3: ponowne renderowanie nie dubluje niczego, co dodał Plossy (np. przycisków pola ilości), renderowanie warunkowe i listy z kluczami poprawnie montują i sprzątają komponenty, a komponenty, które opakowują swój element (Combobox), nie zostawiają śladu, gdy React je usuwa — bez błędów w konsoli.

## Instalacja

```bash
npm install plossy
```

```jsx
// main.jsx
import 'plossy/dist/plossy.min.css';
import 'plossy'; // uruchamia Plossy i udostępnia window.Plossy
import { createRoot } from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('root')).render(<App />);
```

Ustaw `<html lang="…">` w `index.html` — teksty komponentów dopasują się do niego ([Języki](/docs/start/jezyki/)).

## W JSX

Używaj `className` i atrybutów `data-pl-*` tak jak w HTML-u:

```jsx
<button className="pl-button" type="button" data-pl-tooltip="Zapisano na liście">♡</button>
<div className="pl-accordion" data-pl-accordion="multiple: true">…</div>
```

## Nasłuchiwanie zdarzeń Plossy

Propsy w stylu `onClick` w React nie obsługują własnych zdarzeń, takich jak `pl:change`, więc podepnij je przez ref. Mały hook utrzyma porządek:

```jsx
import { useEffect, useRef } from 'react';

export function usePlossyEvent(type, handler) {
  const ref = useRef(null);
  const saved = useRef(handler);
  saved.current = handler;
  useEffect(() => {
    const el = ref.current;
    const listener = (event) => saved.current(event);
    el.addEventListener(type, listener);
    return () => el.removeEventListener(type, listener);
  }, [type]);
  return ref;
}
```

```jsx
export function Quantity({ value, onChange, min = 1, max = 99 }) {
  const ref = usePlossyEvent('pl:change', (event) => onChange(event.detail.value));
  return (
    <div ref={ref} className="pl-quantity" data-pl-quantity={`min: ${min}; max: ${max}`}>
      <input type="number" defaultValue={value} aria-label="Ilość" />
    </div>
  );
}
```

Zwróć uwagę na `defaultValue`: pozwól Plossy zmieniać pole i zgłaszać zmiany przez `pl:change`, zamiast robić z niego pole kontrolowane przez React.

## Wywoływanie API

```jsx
import Plossy from 'plossy';
import { useRef } from 'react';

export function QuickView() {
  const dialog = useRef(null);
  return (
    <>
      <button className="pl-button pl-button-primary" type="button" onClick={() => Plossy.modal(dialog.current).show()}>
        Szybki podgląd
      </button>
      <dialog ref={dialog} className="pl-modal" data-pl-modal>
        <div className="pl-modal-dialog"><div className="pl-modal-body">Pozdrowienia z Reacta</div></div>
      </dialog>
    </>
  );
}
```

## Opcje, które się zmieniają

Gdy opcja zależy od stanu, przekaż nową wartość przez `configure()` — komponent uruchomi się od nowa z nowymi ustawieniami:

```jsx
const slider = useRef(null);
useEffect(() => {
  Plossy.slider(slider.current)?.configure({ autoplay: playing });
}, [playing]);

return <div ref={slider} className="pl-slider" data-pl-slider>…</div>;
```

Wolisz mieć wszystko w JSX? Umieść tę wartość także w `key` elementu — React utworzy wtedy element od nowa, a Plossy uruchomi go z nowymi opcjami: `<div key={String(playing)} className="pl-slider" data-pl-slider={`autoplay: ${playing}`}>`.

To, co komponent udostępnia jako metody (pokazanie, ukrycie, wybór slajdu…), po prostu wywołuj metodą.

## Next.js

Import Plossy na serwerze jest bezpieczny — biblioteka uruchamia się tylko w przeglądarce. Załaduj ją z komponentu klienckiego w głównym layoucie:

```jsx
// app/plossy.jsx
'use client';
import 'plossy';
export default function PlossyLoader() {
  return null;
}
```

```jsx
// app/layout.jsx
import 'plossy/dist/plossy.min.css';
import PlossyLoader from './plossy';

export default function RootLayout({ children }) {
  return (
    <html lang="pl">
      <body>
        {children}
        <PlossyLoader />
      </body>
    </html>
  );
}
```

## Uczciwie o ograniczeniach

- **Opcje same nie są reaktywne** — przekazuj zmiany przez `configure()` (albo użyj `key`), jak pokazano wyżej.
- **Używaj pól niekontrolowanych** (`defaultValue`) w komponentach formularzy Plossy i odczytuj wartości z `pl:change`.
- **Nie renderuj dzieci Reacta w elementach, które Plossy buduje sam** (lista Comboboxa, kalendarz Datepickera, lista plików Uploadu). Przekaż Plossy element i zostaw mu te części.
- **Nie ma jeszcze oficjalnego pakietu komponentów React** (`<Modal>`, `<Slider>`…) — wrappery takie jak powyższe to kilka linijek każdy.
