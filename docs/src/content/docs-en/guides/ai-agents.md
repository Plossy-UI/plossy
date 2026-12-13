---
title: Using Plossy with AI coding agents
description: How to get correct Plossy code from AI assistants like Claude, ChatGPT, Copilot or Cursor — machine-readable docs, a ready-made instructions file and prompts that work.
---

## Why Plossy is easy for agents

AI coding agents write better code when the API is predictable and the documentation is easy to read for a machine. Plossy is built that way:

- **One naming scheme:** classes `pl-*`, behavior `data-pl-*`, tokens `--pl-*`, events `pl:*`, API `Plossy.{component}()`.
- **Declarative:** most features are a class or an attribute — little JavaScript for the agent to get wrong.
- **Options in one syntax:** `data-pl-slider="autoplay: true; center: true"`, the same for every component.
- **Types:** `dist/plossy.d.ts` describes every option and method, so editors and agents can check the code.

## Docs made for machines

| Resource | What it is |
| --- | --- |
| [`/llms.txt`](https://plossyui.com/llms.txt) | Key facts and an index of all pages ([llmstxt.org](https://llmstxt.org) format). |
| [`/llms-full.txt`](https://plossyui.com/llms-full.txt) | The complete English documentation in one Markdown file. |
| `….md` | Every docs page as Markdown — replace the trailing `/` with `.md`, e.g. [`/docs/overlays/modal.md`](https://plossyui.com/docs/overlays/modal.md). |
| `dist/plossy.d.ts` | TypeScript declarations in the npm package. |

Point the agent to these instead of letting it guess — models trained before Plossy existed won't know it.

## An instructions file for your project

Most agents read a project file with instructions (`AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md` or `.cursor/rules`). Paste this:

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

## Prompts that work

- *"Using Plossy (read https://plossyui.com/docs/overlays/offcanvas.md), add a cart panel that slides in from the right with the cart items and a checkout button."*
- *"Convert this Bootstrap 5 template to Plossy following https://plossyui.com/docs/guides/migration.md. Keep the grid classes, replace the modal and dropdowns."*
- *"Create a Plossy style for our brand: accent #0f766e, 4px radius, serif headings. Use the tokens from https://plossyui.com/docs/start/theming.md."*

## Check what the agent wrote

```html example
<form class="pl-form-validate" data-pl-form-validate style="max-width: 26rem">
  <div class="pl-form-field">
    <label class="pl-form-label pl-form-required" for="demo-ai-email">Email</label>
    <input class="pl-input" id="demo-ai-email" type="email" required autocomplete="email">
  </div>
  <div class="pl-form-actions">
    <button class="pl-button pl-button-primary" type="submit">Subscribe</button>
  </div>
</form>
```

This is the kind of output you want: plain HTML, `pl-*` classes, one `data-pl-*` attribute, no hand-written JavaScript. Red flags: calls like `new Plossy.Modal(...)`, `$(...).modal()`, options that don't appear in the docs' API tables, or Bootstrap's `data-bs-*` attributes.

## Honest limits

- **Agents still make mistakes.** They may mix in Bootstrap or Tailwind habits; the instructions file and the `.md` links reduce this but don't eliminate it — review the code and run your tests.
- **Fresh knowledge comes from the docs, not the model.** Until models are trained on Plossy, the agent's quality depends on reading `llms.txt` and the Markdown pages.
