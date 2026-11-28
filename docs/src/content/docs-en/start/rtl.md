---
title: Right-to-left languages (RTL)
description: Arabic, Hebrew, Persian — Plossy mirrors the layout on its own once you add dir="rtl". One stylesheet for both directions, even for parts of a page.
---

## Turning it on

Add the `dir="rtl"` attribute — usually on `<html>`, together with the page language:

```html
<html lang="ar" dir="rtl">
```

That's it. The same `plossy.css` works in both directions: margins, padding, borders, alignment, arrows and animations mirror on their own, and the JavaScript components (slider, lightbox, datepicker, range, menus) swap the meaning of <kbd>←</kbd> and <kbd>→</kbd> and the drag direction.

## A part of the page in the other direction

`dir` works on any element, so you can mix directions on one page — e.g. put an Arabic form in an English shop:

```html example
<div class="pl-card" dir="rtl" lang="ar" style="max-width: 28rem">
  <div class="pl-card-body">
    <nav aria-label="مسار التنقل">
      <ul class="pl-breadcrumb pl-breadcrumb-chevron">
        <li><a href="#">الرئيسية</a></li>
        <li><a href="#">المتجر</a></li>
        <li><span aria-current="page">الأحذية</span></li>
      </ul>
    </nav>
    <div class="pl-form-field pl-margin-top">
      <label class="pl-form-label" for="demo-rtl-email">البريد الإلكتروني</label>
      <input class="pl-input" id="demo-rtl-email" type="email">
    </div>
    <label class="pl-flex pl-flex-middle pl-gap-small pl-margin-top">
      <input class="pl-switch" type="checkbox" role="switch" checked> الإشعارات
    </label>
    <div class="pl-flex pl-gap-small pl-margin-top">
      <button class="pl-button pl-button-primary" type="button">متابعة <span class="pl-button-arrow" data-pl-icon="arrow-right"></span></button>
      <button class="pl-button" type="button">إلغاء</button>
    </div>
  </div>
</div>
```

When mixing directions, always set the `dir` attribute on the element — mirrored arrows and animations rely on it, not on the CSS `direction` property alone.

## Classes with a direction in their name

Classes with "left" and "right" in their name are **physical** — left is always left, in RTL too. For layout that should mirror, use the "start" (start of the line) and "end" counterparts:

| Physical | Logical (mirror in RTL) |
| --- | --- |
| `pl-margin-left`, `pl-margin-small-right`… | `pl-margin-start`, `pl-margin-small-end`… |
| `pl-margin-auto-left` / `-right` | `pl-margin-auto-start` / `-end` |
| `pl-margin-remove-left`, `pl-padding-remove-right` | `pl-margin-remove-start`, `pl-padding-remove-end` |
| `pl-text-left` / `pl-text-right` | `pl-text-start` / `pl-text-end` |
| `pl-float-left` / `pl-float-right` | `pl-float-start` / `pl-float-end` |
| `pl-align-left` / `pl-align-right` | `pl-align-start` / `pl-align-end` |
| `pl-border-left` / `pl-border-right` | `pl-border-start` / `pl-border-end` |

The [Bootstrap compatibility](/docs/start/bootstrap/) classes — `ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, `float-end`, `rounded-start`, `start-0`… — are logical, as in Bootstrap 5.

## Components

- **Offcanvas:** `side: start` and `side: end` slide the panel in from the start or end of the line; `left` and `right` stay physical.
- **Drop, tooltip, popover:** `-start` / `-end` alignment (e.g. `bottom-start`) follows the text direction, and submenus open towards the end of the line. The `left` / `right` sides are physical.
- **One-time code fields** (OTP) stay left-to-right — that's how digits are typed on Arabic sites too.
- **Notifications** have physically named positions (`top-right`…) and don't mirror them.

## Your own directional icons

Built-in arrows and chevrons mirror on their own. Mark an arrow added with `data-pl-icon` with the `pl-flip-rtl` class:

```html
<a href="#">Next <span class="pl-flip-rtl" data-pl-icon="arrow-right"></span></a>
```

In your own CSS you can use the `--pl-dir` variable — `1` left-to-right, `-1` right-to-left — e.g. `translate: calc(var(--pl-dir, 1) * 4px) 0`. In JavaScript: `Plossy.util.isRtl(element)`.

## Interface texts

English and Polish texts are built in. For Arabic or Hebrew, add translations with [`Plossy.addLocale`](/docs/start/jezyki/#your-own-language) — without them, components show English texts.
