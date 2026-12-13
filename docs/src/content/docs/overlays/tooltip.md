---
title: Tooltip
description: Krótka podpowiedź w „atramentowym" dymku — pojawia się po najechaniu lub sfokusowaniu elementu, sprężyście i bez zbędnej zwłoki.
badge: JS
---

## Podstawowe użycie

Dodaj atrybut `data-pl-tooltip` z treścią podpowiedzi. Tooltip pojawia się po najechaniu kursorem lub po ustawieniu fokusu klawiaturą.

```html example center
<button class="pl-button" type="button" data-pl-tooltip="Zapisz zmiany w dokumencie">Najedź na mnie</button>
<button class="pl-button pl-button-icon" type="button" data-pl-tooltip="Kopiuj link"><span data-pl-icon="link"></span></button>
<button class="pl-button pl-button-icon" type="button" data-pl-tooltip="Dodaj do ulubionych"><span data-pl-icon="star"></span></button>
<button class="pl-button pl-button-icon" type="button" data-pl-tooltip="Usuń"><span data-pl-icon="trash-2"></span></button>
```

Przesuń kursor po sąsiednich przyciskach: gdy jeden tooltip jest już widoczny, kolejne pojawiają się natychmiast, bez opóźnienia.

## Na ekranach dotykowych

Na telefonie i tablecie nie ma najechania, więc tooltip pokazuje się inaczej:

- **Przycisk, link, pole formularza** — po przytrzymaniu palca przez pół sekundy. Zwykłe stuknięcie wykonuje akcję jak dotąd, bez dymka; po przytrzymaniu akcja się nie wykonuje, a dymek znika sam po chwili.
- **Element bez akcji** (skrót w tekście, ikona pomocy) — po stuknięciu. Znika po ponownym stuknięciu, stuknięciu obok albo przewinięciu.

Przytrzymanie na dotyku jest mało znane, więc tooltip nie powinien być jedynym miejscem ważnej informacji — przyciski z samą ikoną i tak dostają jego treść jako nazwę dla czytników ekranu.

## Atrybut title

Pusty `data-pl-tooltip` korzysta z treści atrybutu `title`. Natywny dymek przeglądarki zostaje wyłączony, a elementy bez własnego tekstu (np. przyciski z samą ikoną) dostają z tej treści `aria-label`.

```html example center
<button class="pl-button" type="button" title="Treść pobrana z atrybutu title" data-pl-tooltip>Przycisk z title</button>
<a href="#" title="Otwiera się w nowej karcie" data-pl-tooltip data-pl-tooltip-options="pos: bottom">Dokumentacja API</a>
```

## Pozycja

Opcja `pos` ustawia stronę (`top`, `bottom`, `left`, `right`) i opcjonalne wyrównanie (`-start`, `-end`). Gdy brakuje miejsca, tooltip przeskakuje na przeciwną stronę, a strzałka zawsze wskazuje środek elementu.

```html example center
<button class="pl-button" type="button" data-pl-tooltip="Na górze" data-pl-tooltip-options="pos: top">top</button>
<button class="pl-button" type="button" data-pl-tooltip="Po prawej" data-pl-tooltip-options="pos: right">right</button>
<button class="pl-button" type="button" data-pl-tooltip="Na dole" data-pl-tooltip-options="pos: bottom">bottom</button>
<button class="pl-button" type="button" data-pl-tooltip="Po lewej" data-pl-tooltip-options="pos: left">left</button>
<button class="pl-button" type="button" data-pl-tooltip="Wyrównany do początku przycisku" data-pl-tooltip-options="pos: top-start">top-start</button>
<button class="pl-button" type="button" data-pl-tooltip="Wyrównany do końca przycisku" data-pl-tooltip-options="pos: bottom-end">bottom-end</button>
```

## Opóźnienie i odstęp

`delay` określa czas (ms) do pokazania, `offset` — odległość dymka od elementu.

```html example center
<button class="pl-button" type="button" data-pl-tooltip="Od razu" data-pl-tooltip-options="delay: 0">Bez opóźnienia</button>
<button class="pl-button" type="button" data-pl-tooltip="Po pół sekundy" data-pl-tooltip-options="delay: 500">Opóźnienie 500 ms</button>
<button class="pl-button" type="button" data-pl-tooltip="Trzymam dystans" data-pl-tooltip-options="offset: 20">Odstęp 20 px</button>
```

## Warianty

Opcja `cls` dodaje klasy do dymka. `.pl-tooltip-light` daje jasną powierzchnię z ramką, klasy tonów — kolor znaczeniowy.

```html example center
<button class="pl-button" type="button" data-pl-tooltip="Domyślny, atramentowy">Domyślny</button>
<button class="pl-button" type="button" data-pl-tooltip="Jasna powierzchnia z ramką" data-pl-tooltip-options="cls: pl-tooltip-light">Jasny</button>
<button class="pl-button pl-button-primary" type="button" data-pl-tooltip="Nowość w tej wersji" data-pl-tooltip-options="cls: pl-tooltip-primary">Primary</button>
<button class="pl-button pl-button-success" type="button" data-pl-tooltip="Zapisano pomyślnie" data-pl-tooltip-options="cls: pl-tooltip-success">Success</button>
<button class="pl-button pl-button-warning" type="button" data-pl-tooltip="Wymaga uwagi" data-pl-tooltip-options="cls: pl-tooltip-warning">Warning</button>
<button class="pl-button pl-button-danger" type="button" data-pl-tooltip="Tej operacji nie można cofnąć" data-pl-tooltip-options="cls: pl-tooltip-danger">Danger</button>
<button class="pl-button pl-button-info" type="button" data-pl-tooltip="Dodatkowa informacja" data-pl-tooltip-options="cls: pl-tooltip-info">Info</button>
```

### Rozmiary

```html example center
<button class="pl-button pl-button-small" type="button" data-pl-tooltip="Mały" data-pl-tooltip-options="cls: pl-tooltip-small">Mały</button>
<button class="pl-button" type="button" data-pl-tooltip="Standardowy rozmiar">Domyślny</button>
<button class="pl-button pl-button-large" type="button" data-pl-tooltip="Większy dymek pomieści dłuższe wyjaśnienie — tekst jest wyrównany do lewej i zawija się po 22 rem." data-pl-tooltip-options="cls: pl-tooltip-large">Duży</button>
```

## Dłuższa treść i HTML

Długi tekst zawija się automatycznie (maks. `17.5rem`). Ustaw `html: true` w JavaScripcie, aby renderować zaufany `title` przekazany w opcjach albo przez `setTitle()`. Natywny `title` i treść z `data-pl-tooltip` są zawsze wyświetlane jako tekst.

```html example center
<button class="pl-button" type="button" data-pl-tooltip="Hasło powinno mieć co najmniej 12 znaków, w tym cyfrę i znak specjalny.">Dłuższy tekst</button>
<button class="pl-button" id="demo-tooltip-shortcut" type="button">Ze skrótem</button>
<button class="pl-button" id="demo-tooltip-format" type="button">Z formatowaniem</button>
```

```js example-js
Plossy.tooltip('#demo-tooltip-shortcut', { title: 'Zapisz <kbd>Ctrl S</kbd>', html: true });
Plossy.tooltip('#demo-tooltip-format', {
  title: '<strong>Plan Pro</strong><br>Bez limitu projektów',
  html: true,
  cls: 'pl-tooltip-light pl-tooltip-left',
});
```

`data-pl-tooltip` zachowuje średniki, cudzysłowy i tekst przypominający opcje. Przy wstawianiu do znacznika stosuj kodowanie wartości atrybutu HTML. Opcje nadawane przez aplikację wpisz osobno w `data-pl-tooltip-options`.

## W tekście i na ikonach

Tooltip działa na dowolnym elemencie. Elementy nieinteraktywne powinny mieć `tabindex="0"`, aby były osiągalne z klawiatury; klasa `.pl-tooltip-hint` dodaje kropkowane podkreślenie.

```html example
<p>Rozliczenie następuje w cyklu <span class="pl-tooltip-hint" tabindex="0" data-pl-tooltip="Monthly Recurring Revenue — miesięczny przychód powtarzalny">MRR</span>, a faktury wystawiamy z terminem <span class="pl-tooltip-hint" tabindex="0" data-pl-tooltip="Płatność w ciągu 14 dni od daty wystawienia" data-pl-tooltip-options="pos: bottom">NET 14</span>.</p>
<p class="pl-flex pl-flex-middle" style="gap: .375rem">
  Klucz API <span tabindex="0" style="display: inline-flex; color: var(--pl-text-subtle)" data-pl-tooltip="Klucz znajdziesz w Ustawieniach, w zakładce Integracje" data-pl-tooltip-options="pos: right"><span data-pl-icon="circle-help"></span></span>
</p>
```

## Sterowanie z JavaScript

`Plossy.tooltip(element, opcje)` tworzy lub zwraca instancję. Metoda `setTitle()` podmienia treść — także wtedy, gdy tooltip jest widoczny.

```html example center
<button class="pl-button" id="demo-tooltip-copy" type="button" data-pl-tooltip="Kopiuj adres"><span data-pl-icon="copy"></span> kontakt@example.com</button>
<button class="pl-button pl-button-ghost" id="demo-tooltip-api" type="button">Pokaż na 2 sekundy</button>
```

```js example-js
const button = document.querySelector('#demo-tooltip-copy');
const tooltip = Plossy.tooltip(button);

button.addEventListener('click', () => {
  tooltip.setTitle('Skopiowano!');
  tooltip.show();
  setTimeout(() => {
    tooltip.hide();
    tooltip.setTitle('Kopiuj adres');
  }, 1500);
});

document.querySelector('#demo-tooltip-api').addEventListener('click', () => {
  tooltip.show();
  setTimeout(() => tooltip.hide(), 2000);
});
```

Podpowiedź pozostaje widoczna po przeniesieniu kursora z wyzwalacza na dymek oraz gdy fokus klawiatury pozostaje na wyzwalaczu. Kliknięcia docierają do kontrolek pod dymkiem. <kbd>Esc</kbd> zamyka dymek bez przenoszenia fokusu. Podpowiedź zamyka się też po ukryciu lub wyłączeniu wyzwalacza oraz gdy zostanie całkowicie przewinięty poza widoczny obszar. [WCAG 1.4.13](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html)

Po przeniesieniu wyzwalacza do aktywnego dialogu otwarty dymek zachowuje stan, przejmuje motyw, kierunek tekstu i lokalne tokeny CSS nowego zakresu oraz dostosowuje położenie do kotwicy. Przeniesienie wyzwalacza do nieaktywnego dialogu lub jego odłączenie zamyka dymek.

## API

### Opcje

Sama treść: `data-pl-tooltip="Tekst"`. Z opcjami: `data-pl-tooltip="Tekst" data-pl-tooltip-options="pos: bottom; delay: 300"`.

| Opcja | Typ | Domyślnie | Opis |
| --- | --- | --- | --- |
| `title` | string | `''` | Treść podpowiedzi (domyślnie z atrybutu `title`). |
| `pos` | string | `top` | Strona i wyrównanie: `top\|bottom\|left\|right` + `-start\|-end`. |
| `offset` | number | `10` | Odstęp od elementu w px. |
| `delay` | number | `120` | Opóźnienie pokazania w ms (pomijane, gdy inny tooltip był przed chwilą widoczny). |
| `cls` | string | `''` | Dodatkowe klasy dymka. |
| `html` | boolean | `false` | Wstawia treść jako HTML. Tylko z JavaScriptu — w atrybucie jest pomijana. |

### Metody

| Metoda | Opis |
| --- | --- |
| `show()` | Pokazuje tooltip niezależnie od kursora i fokusu klawiatury. Metoda `hide()` zamyka go z kodu. |
| `hide()` | Ukrywa tooltip. |
| `setTitle(text)` | Zmienia treść. |

### Zdarzenia

| Zdarzenie | Opis |
| --- | --- |
| `pl:beforeshow` | Przed pokazaniem. Można anulować przez `preventDefault()`. |
| `pl:show` | Tooltip został pokazany. |
| `pl:hide` | Rozpoczęcie ukrywania. |
| `pl:hidden` | Tooltip został ukryty. |

### Klasy

| Klasa | Opis |
| --- | --- |
| `.pl-tooltip` | Dymek (jeden współdzielony element, tworzony przez JS). |
| `.pl-tooltip-light` | Jasna powierzchnia z ramką. |
| `.pl-tooltip-primary` … `.pl-tooltip-info` | Tony. |
| `.pl-tooltip-small`, `.pl-tooltip-large` | Rozmiary. |
| `.pl-tooltip-left` | Tekst wyrównany do lewej. |
| `.pl-tooltip-hint` | Kropkowane podkreślenie dla terminów w tekście. |

Zmienne: `--pl-tooltip-bg`, `--pl-tooltip-color`, `--pl-tooltip-max`, `--pl-tooltip-arrow`.
