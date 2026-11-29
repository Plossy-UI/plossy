---
title: Plossy with React
description: Using Plossy components in React and Next.js — attributes in JSX, listening to Plossy events with a small hook, calling the API with refs, and how to keep React and Plossy from stepping on each other.
---

## How it works

Plossy watches the document, so components inside JSX start on their own — no wrapper library needed. When React unmounts an element, Plossy cleans up its components automatically.

We tested it with React 18.3: re-renders don't duplicate anything Plossy added (e.g. the quantity buttons), conditional rendering and keyed lists mount and clean up correctly, and components that wrap their element (Combobox) leave no trace when React removes them — with no console errors.

## Setup

```bash
npm install plossy
```

```jsx
// main.jsx
import 'plossy/dist/plossy.min.css';
import 'plossy'; // starts Plossy and exposes window.Plossy
import { createRoot } from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('root')).render(<App />);
```

Set `<html lang="…">` in `index.html` — component texts follow it ([Localization](/docs/start/jezyki/)).

## In JSX

Use `className` and `data-pl-*` attributes as in HTML:

```jsx
<button className="pl-button" type="button" data-pl-tooltip="Saved to your list">♡</button>
<div className="pl-accordion" data-pl-accordion="multiple: true">…</div>
```

## Listening to Plossy events

React's `onSomething` props don't cover custom events like `pl:change`, so attach them with a ref. A tiny hook keeps it tidy:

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
      <input type="number" defaultValue={value} aria-label="Quantity" />
    </div>
  );
}
```

Note `defaultValue`: let Plossy change the input and report changes through `pl:change`, instead of making it a React-controlled input.

## Calling the API

```jsx
import Plossy from 'plossy';
import { useRef } from 'react';

export function QuickView() {
  const dialog = useRef(null);
  return (
    <>
      <button className="pl-button pl-button-primary" type="button" onClick={() => Plossy.modal(dialog.current).show()}>
        Quick view
      </button>
      <dialog ref={dialog} className="pl-modal" data-pl-modal>
        <div className="pl-modal-dialog"><div className="pl-modal-body">Hello from React</div></div>
      </dialog>
    </>
  );
}
```

## Options that change

When an option depends on state, pass the new value with `configure()` — the component restarts with the new settings:

```jsx
const slider = useRef(null);
useEffect(() => {
  Plossy.slider(slider.current)?.configure({ autoplay: playing });
}, [playing]);

return <div ref={slider} className="pl-slider" data-pl-slider>…</div>;
```

Prefer to keep it all in JSX? Put the value in the element's `key` too — React then creates the element anew and Plossy starts it with the new options: `<div key={String(playing)} className="pl-slider" data-pl-slider={`autoplay: ${playing}`}>`.

For things a component exposes as methods (show, hide, select a slide…), call the method instead.

## Next.js

Importing Plossy on the server is safe — it only starts in the browser. Load it from a client component in the root layout:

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
    <html lang="en">
      <body>
        {children}
        <PlossyLoader />
      </body>
    </html>
  );
}
```

## Honest limits

- **Options aren't reactive by themselves** — pass changes with `configure()` (or use `key`), as shown above.
- **Use uncontrolled inputs** (`defaultValue`) inside Plossy form components and read values from `pl:change`.
- **Don't render React children inside elements Plossy builds itself** (the Combobox list, Datepicker calendar, Upload file list). Give Plossy the element and let it own those parts.
- **No official React component package** (`<Modal>`, `<Slider>`…) yet — wrappers like the ones above are a few lines each.
