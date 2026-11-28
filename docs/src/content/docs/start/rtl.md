---
title: Języki pisane od prawej (RTL)
description: Arabski, hebrajski, perski — Plossy odwraca układ sam po dodaniu dir="rtl". Jeden arkusz CSS dla obu kierunków, także dla fragmentów strony.
order: 4.6
badge: Nowy
---

## Jak włączyć

Dodaj atrybut `dir="rtl"` — zwykle na `<html>`, razem z językiem strony:

```html
<html lang="ar" dir="rtl">
```

To wszystko. Ten sam `plossy.css` działa w obu kierunkach: marginesy, wcięcia, ramki, wyrównanie, strzałki i animacje odwracają się same, a komponenty JavaScript (slider, galeria, kalendarz, suwak, menu) zamieniają znaczenie klawiszy <kbd>←</kbd> i <kbd>→</kbd> oraz kierunek przeciągania.

## Fragment w innym kierunku

`dir` działa też na dowolnym elemencie — możesz mieszać kierunki na jednej stronie, np. wstawić arabski formularz w polskim sklepie:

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

Przy łączeniu kierunków zawsze podawaj atrybut `dir` na elemencie — odwracanie strzałek i animacji opiera się na nim, a nie na samej właściwości CSS `direction`.

## Klasy z kierunkiem w nazwie

Klasy z „left" i „right" w nazwie są **fizyczne** — lewo to zawsze lewo, także w RTL. Do układu, który ma się odwracać, użyj odpowiedników „start" (początek wiersza) i „end" (koniec):

| Fizyczne | Logiczne (odwracają się w RTL) |
| --- | --- |
| `pl-margin-left`, `pl-margin-small-right`… | `pl-margin-start`, `pl-margin-small-end`… |
| `pl-margin-auto-left` / `-right` | `pl-margin-auto-start` / `-end` |
| `pl-margin-remove-left`, `pl-padding-remove-right` | `pl-margin-remove-start`, `pl-padding-remove-end` |
| `pl-text-left` / `pl-text-right` | `pl-text-start` / `pl-text-end` |
| `pl-float-left` / `pl-float-right` | `pl-float-start` / `pl-float-end` |
| `pl-align-left` / `pl-align-right` | `pl-align-start` / `pl-align-end` |
| `pl-border-left` / `pl-border-right` | `pl-border-start` / `pl-border-end` |

Klasy [zgodności z Bootstrapem](/docs/start/bootstrap/) — `ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, `float-end`, `rounded-start`, `start-0`… — są logiczne, tak jak w Bootstrapie 5.

## Komponenty

- **Offcanvas:** `side: start` i `side: end` wysuwają panel od początku lub końca wiersza; `left` i `right` zostają fizyczne.
- **Drop, tooltip, popover:** wyrównanie `-start` / `-end` (np. `bottom-start`) idzie za kierunkiem tekstu, a podmenu otwiera się w stronę końca wiersza. Strony `left` / `right` są fizyczne.
- **Pola kodu jednorazowego** (OTP) zostają od lewej do prawej — tak wpisuje się cyfry także na stronach arabskich.
- **Powiadomienia** mają położenia nazwane fizycznie (`top-right`…) i ich nie odwracają.

## Własne ikony kierunkowe

Wbudowane strzałki i chevrony odwracają się same. Strzałkę wstawioną przez `data-pl-icon` oznacz klasą `pl-flip-rtl`:

```html
<a href="#">Dalej <span class="pl-flip-rtl" data-pl-icon="arrow-right"></span></a>
```

W swoim CSS możesz użyć zmiennej `--pl-dir` — `1` od lewej do prawej, `-1` od prawej do lewej — np. `translate: calc(var(--pl-dir, 1) * 4px) 0`. W JavaScripcie: `Plossy.util.isRtl(element)`.

## Teksty interfejsu

Wbudowane są teksty angielskie i polskie. Dla arabskiego czy hebrajskiego dodaj tłumaczenia przez [`Plossy.addLocale`](/docs/start/jezyki/#własny-język) — bez nich komponenty pokażą teksty po angielsku.
