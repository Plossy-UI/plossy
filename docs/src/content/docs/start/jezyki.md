---
title: Języki
description: Teksty, które Plossy wstawia sam — etykiety przycisków, komunikaty walidacji, opisy dla czytników ekranu — dopasowują się do języka strony. Wbudowane są angielski i polski, kolejny język dodasz jedną funkcją.
order: 4.5
badge: Nowy
---

## Jak to działa

Komponenty same wstawiają trochę tekstu: „Brak wyników” w comboboxie, przyciski „Dziś” i „Wyczyść” w kalendarzu, komunikaty walidacji formularza, etykiety dla czytników ekranu („Następny slajd”, „Siła hasła”). Plossy wybiera ich język tak:

1. **Opcja komponentu** albo atrybut `data-pl-message-*` — zawsze wygrywa (np. `data-pl-combobox="empty-text: Nic nie znaleziono"`).
2. **`Plossy.config.locale`** — język ustawiony dla całej strony z kodu.
3. **Atrybut `lang`** najbliższego przodka elementu, zwykle `<html lang="pl">`. Liczy się też region: `pl-PL` → polski.
4. **Angielski**, gdy dla języka nie ma tłumaczenia.

Wystarczy więc poprawny `lang` na stronie:

```html
<html lang="pl">   <!-- polskie komunikaty -->
<html lang="en">   <!-- angielskie (także bez lang i dla języków bez tłumaczenia) -->
```

Działa to także fragmentami — np. sekcja w innym języku na tej samej stronie:

```html example
<div class="pl-flex pl-gap pl-flex-wrap">
  <div lang="pl"><div class="pl-quantity" data-pl-quantity><input type="number" value="2" aria-label="Ilość (polski)"></div></div>
  <div lang="en"><div class="pl-quantity" data-pl-quantity><input type="number" value="2" aria-label="Quantity (English)"></div></div>
</div>
```

Przyciski − i + mają etykiety „Mniej” / „Więcej” w polskim fragmencie i „Decrease” / „Increase” w angielskim (sprawdź czytnikiem ekranu albo w narzędziach przeglądarki).

### Import pojedynczych komponentów

Pełna paczka (`plossy.min.js` albo `import 'plossy'`) zawiera angielski i polski. Jeśli importujesz tylko wybrane komponenty (`import 'plossy/modal'`), wbudowany jest angielski — polski dodasz jedną linijką:

```js
import 'plossy/modal';
import 'plossy/locale/pl';
```

## Język z kodu

```js
// Cała strona po polsku, niezależnie od atrybutu lang
Plossy.config.locale = 'pl';

// Powrót do wykrywania z atrybutu lang
Plossy.config.locale = null;
```

Ustaw go przed uruchomieniem komponentów (np. zaraz po załadowaniu skryptu). Komponenty, które już działają, przejmą nowy język przy ponownym uruchomieniu; komunikaty tworzone na bieżąco (walidacja, upload, ogłoszenia sortowania) — od razu.

## Własny język

`Plossy.addLocale(kod, teksty)` dodaje język albo podmienia wybrane teksty istniejącego. Brakujące klucze zostają po angielsku, więc możesz zacząć od kilku najważniejszych.

```js
Plossy.addLocale('de', {
  'combobox.empty': 'Keine Ergebnisse',
  'datepicker.today': 'Heute',
  'datepicker.clear': 'Löschen',
  'validation.required': 'Dieses Feld ist erforderlich.',
  'upload.count': { one: 'Höchstens {n} Datei.', other: 'Höchstens {n} Dateien.' },
});

// Zmiana jednego tekstu w polskim
Plossy.addLocale('pl', { 'combobox.empty': 'Nic nie znaleziono' });
```

- `{nazwa}` w tekście to miejsce na wartość (np. `{n}`, `{count}`, `{name}`).
- Tekst zależny od liczby podajesz jako obiekt form: `one`, `few`, `many`, `other` — Plossy wybiera formę przez `Intl.PluralRules` dla danego języka (po polsku: 1 plik, 3 pliki, 5 plików).
- Pełną listę kluczy zobaczysz w `Plossy.locales.en` (w konsoli przeglądarki) albo w pliku `src/js/locale/en.js` w repozytorium.

## Liczby i daty

Formatowanie liczb (licznik, suwak, rozmiar plików), nazwy miesięcy w kalendarzu i sortowanie tekstu w filtrze również idą za językiem strony — przez `Intl` przeglądarki. Każdy z tych komponentów ma opcję `locale`, gdy potrzebujesz innego formatu niż język strony. Pierwszy dzień tygodnia w kalendarzu to domyślnie poniedziałek (opcja `week-start`).

## We własnych komponentach

`Plossy.util.t(klucz, wartości, element)` zwraca tekst w języku elementu — tak samo jak w komponentach wbudowanych:

```js
const label = Plossy.util.t('close', {}, this.el); // „Zamknij" albo „Close"
```

## API

| Element | Opis |
| --- | --- |
| `Plossy.config.locale` | Język tekstów dla całej strony (`'pl'`, `'en'`…); `null` — według atrybutu `lang`. |
| `Plossy.addLocale(kod, teksty)` | Dodaje język lub nadpisuje wybrane teksty. |
| `Plossy.locales` | Wbudowane teksty: `{ en: {…}, pl: {…} }`. |
| `Plossy.util.t(klucz, wartości?, element?)` | Tekst w języku elementu, z wstawionymi wartościami. |
| `Plossy.util.langOf(element)` | Znacznik języka elementu (np. `pl-PL`) — według tych samych zasad. |
