---
title: Plossy i agenci AI
description: Jak dostać poprawny kod Plossy od asystentów AI, takich jak Claude, ChatGPT, Copilot czy Cursor — dokumentacja czytelna dla maszyn, gotowy plik z instrukcjami i polecenia, które działają.
order: 10
---

## Dlaczego Plossy jest łatwy dla agentów

Agenci AI piszą lepszy kod, gdy API jest przewidywalne, a dokumentacja łatwa do przeczytania dla maszyny. Plossy jest tak zbudowany:

- **Jeden schemat nazw:** klasy `pl-*`, zachowanie `data-pl-*`, tokeny `--pl-*`, zdarzenia `pl:*`, API `Plossy.{component}()`.
- **Deklaratywnie:** większość funkcji to klasa albo atrybut — mało JavaScriptu, w którym agent mógłby się pomylić.
- **Opcje w jednej składni:** `data-pl-slider="autoplay: true; center: true"`, tak samo w każdym komponencie.
- **Typy:** `dist/plossy.d.ts` opisuje każdą opcję i metodę, więc edytory i agenci mogą sprawdzić kod.

## Dokumentacja dla maszyn

| Zasób | Co to jest |
| --- | --- |
| [`/llms.txt`](https://plossyui.com/llms.txt) | Najważniejsze informacje i spis wszystkich stron (format [llmstxt.org](https://llmstxt.org)). |
| [`/llms-full.txt`](https://plossyui.com/llms-full.txt) | Pełna dokumentacja w języku angielskim w jednym pliku Markdown. |
| `….md` | Każda strona dokumentacji jako Markdown — zamień końcowy `/` na `.md`, np. [`/docs/overlays/modal.md`](https://plossyui.com/docs/overlays/modal.md). |
| `dist/plossy.d.ts` | Deklaracje TypeScript w pakiecie npm. |

Wskaż agentowi te zasoby, zamiast pozwalać mu zgadywać — modele wytrenowane, zanim powstał Plossy, go nie znają.

## Plik z instrukcjami dla projektu

Większość agentów czyta plik projektu z instrukcjami (`AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md` albo `.cursor/rules`). Wklej do niego poniższy fragment. Zostawiliśmy go po angielsku, podobnie jak przykładowe polecenia niżej — agenci najlepiej radzą sobie z instrukcjami po angielsku, a dokumentacja dla maszyn też jest angielska. Polecenia możesz oczywiście pisać po polsku.

```md
## UI: Plossy

This project uses Plossy (https://plossyui.com) for UI components — not Bootstrap or Tailwind.

- Before writing UI code, read https://plossyui.com/llms.txt; for a component, read its page as Markdown,
  e.g. https://plossyui.com/docs/forms/combobox.md.
- Classes use the `pl-` prefix (`pl-button pl-button-primary`), behavior uses `data-pl-*` attributes
  (`data-pl-modal`, `data-pl-tooltip="Text"`), options use `key: value; key: value`.
  For Tooltip, Popover and Notification, use the separate `-options` attribute for author-controlled settings.
- Components start automatically, also in HTML inserted later, and release their resources when
  their element is removed. Don't call init methods by hand or add cleanup code for that case.
  Exceptions: views kept in memory with `data-pl-persist` keep their components — call `destroy()`
  when such a view is gone for good; to change options of a running component use `.configure(options)`.
- Style with tokens (`--pl-accent-h`, `--pl-radius-md`…) and existing classes; avoid custom CSS when a class exists.
- Set `<html lang="…">` — component texts follow it.
- Don't invent options: check the API table on the component's page.
```

## Polecenia, które działają

- *"Using Plossy (read https://plossyui.com/docs/overlays/offcanvas.md), add a cart panel that slides in from the right with the cart items and a checkout button."*
- *"Convert this Bootstrap 5 template to Plossy following https://plossyui.com/docs/guides/migration.md. Keep the grid classes, replace the modal and dropdowns."*
- *"Create a Plossy style for our brand: accent #0f766e, 4px radius, serif headings. Use the tokens from https://plossyui.com/docs/start/theming.md."*

## Sprawdź, co napisał agent

```html example
<form class="pl-form-validate" data-pl-form-validate style="max-width: 26rem">
  <div class="pl-form-field">
    <label class="pl-form-label pl-form-required" for="demo-ai-email">E-mail</label>
    <input class="pl-input" id="demo-ai-email" type="email" required autocomplete="email">
  </div>
  <div class="pl-form-actions">
    <button class="pl-button pl-button-primary" type="submit">Zapisz się</button>
  </div>
</form>
```

Właśnie taki wynik chcesz dostać: zwykły HTML, klasy `pl-*`, jeden atrybut `data-pl-*`, zero ręcznie pisanego JavaScriptu. Sygnały ostrzegawcze: wywołania w rodzaju `new Plossy.Modal(...)`, `$(...).modal()`, opcje, których nie ma w tabelach API w dokumentacji, albo atrybuty `data-bs-*` z Bootstrapa.

## Uczciwie o ograniczeniach

- **Agenci wciąż się mylą.** Potrafią wtrącić nawyki z Bootstrapa czy Tailwinda; plik z instrukcjami i linki do plików `.md` ograniczają to, ale nie eliminują — przeglądaj kod i uruchamiaj testy.
- **Aktualna wiedza pochodzi z dokumentacji, nie z modelu.** Dopóki modele nie będą trenowane na Plossy, jakość pracy agenta zależy od tego, czy przeczyta `llms.txt` i strony w Markdownie.
