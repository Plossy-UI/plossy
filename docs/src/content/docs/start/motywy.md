---
title: Motywy i tokeny
description: Cały wygląd Plossy opiera się na zmiennych CSS. Ciemny motyw, kolor akcentu i własna marka to kwestia kilku linijek.
order: 2
---

> Wolisz ustawić wygląd suwakami? [Kreator motywu](/kreator/) pokazuje zmiany na żywo, pilnuje kontrastu i wypisuje gotowy CSS.

## Jasny i ciemny motyw

Motyw ustawia atrybut `data-pl-theme` — zwykle na elemencie `<html>`. Wartość `auto` podąża za ustawieniami systemu.

```html
<html data-pl-theme="dark">
```

Atrybut działa też lokalnie: dowolny fragment strony może mieć własny motyw.

```html example
<div class="pl-grid pl-child-width-1-2@s">
  <div>
    <div class="pl-card" data-pl-theme="light">
      <div class="pl-card-body">
        <h3 class="pl-card-title">Jasny</h3>
        <p class="pl-card-text">Ten fragment zawsze używa jasnego motywu.</p>
        <button class="pl-button pl-button-primary" type="button">Akcja</button>
      </div>
    </div>
  </div>
  <div>
    <div class="pl-card" data-pl-theme="dark">
      <div class="pl-card-body">
        <h3 class="pl-card-title">Ciemny</h3>
        <p class="pl-card-text">A ten — zawsze ciemnego.</p>
        <button class="pl-button pl-button-primary" type="button">Akcja</button>
      </div>
    </div>
  </div>
</div>
```

Najbliższy `data-pl-theme` wybiera wariant palety niezależnie od głębokości zagnieżdżenia. Paleta pochodzi z najbliższego `data-pl-style`. Przykładowo styl Toy wpisany w jasną sekcję ciemnej strony korzysta z jasnej palety Toy. Zakres z samym motywem dziedziczy kanały akcentu i przelicza kolory z przesunięciem jasności lokalnego motywu. Zmiany obu atrybutów od razu uwzględnia CSS. Lokalny `auto` podąża za ustawieniem systemowym.

## Akcent

Atrybut `data-pl-accent` wybiera jeden z gotowych akcentów: `iris` (domyślny), `moss`, `coral`, `ocean`, `plum`, `ink`. Podobnie jak motyw, działa globalnie i lokalnie.

```html example center
<button class="pl-button pl-button-primary" data-pl-accent="iris" type="button">Iris</button>
<button class="pl-button pl-button-primary" data-pl-accent="moss" type="button">Moss</button>
<button class="pl-button pl-button-primary" data-pl-accent="coral" type="button">Coral</button>
<button class="pl-button pl-button-primary" data-pl-accent="ocean" type="button">Ocean</button>
<button class="pl-button pl-button-primary" data-pl-accent="plum" type="button">Plum</button>
<button class="pl-button pl-button-primary" data-pl-accent="ink" type="button">Ink</button>
```

### Wybór akcentów w kompilacji

Podaj mapę `$accents` podczas pierwszego użycia wejścia Sass. Klucze są wartościami `data-pl-accent` i mogą zawierać małe litery ASCII, cyfry i łączniki. Wartości to trójki OKLCH w kolejności jasność, chroma, odcień.

```scss
@use 'pkg:plossy' with ($accents: ('lagoon': (0.54, 0.13, 210)));
```

Mapa zastępuje domyślną listę. Użyj `$accents: ()`, by pominąć wszystkie gotowe akcenty. Kolory bazowe, akcenty presetów stylu i `data-pl-accent="custom"` są dostępne w obu konfiguracjach. Aby zmienić tylko część listy, użyj `$built-in` z `pkg:plossy/scss/default-accents` i funkcji `map.remove` lub `map.merge`.

Dla gotowych modułów CSS użyj `resolveCss({ accents: ["ink"] })`. Pominięcie opcji zachowuje dotychczasową bazę z kompletem akcentów. `accents: []` wybiera bazę selektywną bez plików gotowych akcentów. W Builderze ten wybór jest dostępny w eksporcie modularnym.

### Własny akcent

Akcent jest parametryczny — opisują go trzy liczby w przestrzeni OKLCH: jasność, nasycenie i odcień. Wszystkie pochodne (hover, tła „soft", ramki, pierścień fokusu) przeliczają się same, także w ciemnym motywie.

```css
:root {
  --pl-accent-l: 0.58; /* jasność 0–1 */
  --pl-accent-c: 0.18; /* nasycenie */
  --pl-accent-h: 15;   /* odcień 0–360 */
}
```

Reguła `:root` zastępuje domyślny akcent stylu ustawionego na `<html>` w obu motywach. Zagnieżdżony styl z własnym domyślnym akcentem zaczyna od swojej palety. Aby ustawić akcent fragmentu, wybierz nazwę przez `data-pl-accent` albo ustaw na fragmencie `data-pl-accent="custom"` i podaj tam trzy kanały. Atrybut `custom` przelicza tło, tekst i tokeny pochodne w bieżącym stylu i motywie. Pominięte kanały są dziedziczone. Nazwany akcent i CSS autora na tym samym elemencie podlegają zwykłej kaskadzie.

#### Akcent z koloru hex

Masz kolor marki zapisany jako hex? Wpisz go poniżej — przelicznik poda trzy liczby do wklejenia w CSS. Przycisk „Zastosuj na tej stronie" pokazuje od razu, jak akcent wygląda na komponentach.

<div class="docs-hex" data-docs-hex>
  <label class="pl-form-label" for="docs-hex-input">Kolor marki (hex)</label>
  <div class="docs-hex-row">
    <input class="docs-hex-picker" type="color" value="#e0457b" aria-label="Wybierz kolor" data-docs-hex-picker>
    <input class="pl-input" id="docs-hex-input" type="text" value="#e0457b" maxlength="7" spellcheck="false" autocomplete="off" data-docs-hex-text>
    <span class="docs-hex-swatch" aria-hidden="true" data-docs-hex-swatch></span>
  </div>
  <pre class="docs-hex-out" aria-live="polite" aria-label="Tokeny akcentu"><code data-docs-hex-out></code></pre>
  <div class="docs-hex-row">
    <button class="pl-button pl-button-primary pl-button-small" type="button" data-docs-hex-apply>Zastosuj na tej stronie</button>
    <button class="pl-button pl-button-small" type="button" data-docs-hex-reset>Przywróć</button>
  </div>
</div>

Dwie rzeczy, o których warto wiedzieć:

- W jasnym motywie `--pl-primary` ma dokładnie podany kolor. W ciemnym motywie Plossy rozjaśnia akcent o 0.1 (`--pl-accent-shift`), żeby był czytelny na ciemnym tle.
- Plossy dobiera osobny kolor tekstu na bazowym akcencie (`--pl-on-primary`) i na tle wypełnionego przycisku po najechaniu (`--pl-on-primary-hover`). Na ekranach raportujących tylko sRGB przeglądarki obsługujące kolory względne dobierają tekst na podstawie przybliżonego koloru wyświetlanego w sRGB. Tło zachowuje gamut koloru podanego przez autora. Na pozostałych ekranach Plossy korzysta z `contrast-color()`, jeśli jest dostępne, albo z luminancji koloru źródłowego. Starsze silniki używają przybliżenia jasności OKLab z neutralnym punktem przejścia około 0,564.

Mapowanie nasyconych kolorów może się różnić między ekranami i przeglądarkami. Automatyczny dobór pozostaje przybliżeniem, szczególnie dla barwnych akcentów w starszych silnikach. Sprawdź kontrast tekstu w spoczynku i po najechaniu na docelowych ekranach i przeglądarkach. Jeśli kontrast w danym stanie jest za niski, nadpisz odpowiadający mu token tekstu w tym samym zakresie akcentu. Przykład dla jasnego fragmentu Toy z czerwonym akcentem `oklch(0.6 0.3 0)` sprawdzonym w sRGB:

```css
#promo[data-pl-accent="custom"] {
  --pl-accent-l: 0.6;
  --pl-accent-c: 0.3;
  --pl-accent-h: 0;
  --pl-on-primary: black;
  --pl-on-primary-hover: white;
}
```


## Kolory

Każdy ton ma komplet tokenów: `--pl-{ton}` (pełny), `--pl-on-{ton}` (tekst na pełnym tle), `--pl-{ton}-soft` (delikatne tło), `--pl-{ton}-border` i `--pl-{ton}-text` (czytelny, zabarwiony tekst).

```html example
<div class="pl-grid pl-grid-small pl-child-width-1-3 pl-child-width-1-6@m">
  <div><div class="docs-swatch" style="background: var(--pl-primary); color: var(--pl-on-primary)">primary</div></div>
  <div><div class="docs-swatch" style="background: var(--pl-secondary); color: var(--pl-on-secondary)">secondary</div></div>
  <div><div class="docs-swatch" style="background: var(--pl-success); color: var(--pl-on-success)">success</div></div>
  <div><div class="docs-swatch" style="background: var(--pl-warning); color: var(--pl-on-warning)">warning</div></div>
  <div><div class="docs-swatch" style="background: var(--pl-danger); color: var(--pl-on-danger)">danger</div></div>
  <div><div class="docs-swatch" style="background: var(--pl-info); color: var(--pl-on-info)">info</div></div>
  <div><div class="docs-swatch" style="background: var(--pl-primary-soft); color: var(--pl-primary-text)">soft</div></div>
  <div><div class="docs-swatch" style="background: var(--pl-secondary-soft); color: var(--pl-secondary-text)">soft</div></div>
  <div><div class="docs-swatch" style="background: var(--pl-success-soft); color: var(--pl-success-text)">soft</div></div>
  <div><div class="docs-swatch" style="background: var(--pl-warning-soft); color: var(--pl-warning-text)">soft</div></div>
  <div><div class="docs-swatch" style="background: var(--pl-danger-soft); color: var(--pl-danger-text)">soft</div></div>
  <div><div class="docs-swatch" style="background: var(--pl-info-soft); color: var(--pl-info-text)">soft</div></div>
</div>
```

```css example-css
.docs-swatch {
  display: grid;
  place-items: end start;
  height: 4.5rem;
  padding: 0.5rem 0.7rem;
  border-radius: var(--pl-radius-md);
  font-family: var(--pl-font-mono);
  font-size: 0.6875rem;
}
```

### Neutralne

| Token | Zastosowanie |
| --- | --- |
| `--pl-bg` | Tło strony. |
| `--pl-surface` | Tło kart i kontrolek. |
| `--pl-surface-raised` | Tło elementów pływających (menu, popover). |
| `--pl-muted`, `--pl-muted-strong` | Delikatne wypełnienia. |
| `--pl-border`, `--pl-border-strong` | Ramki. |
| `--pl-text`, `--pl-text-muted`, `--pl-text-subtle` | Tekst: główny, drugorzędny, pomocniczy. |
| `--pl-ink`, `--pl-on-ink` | Odwrócona powierzchnia (tooltipy, ciemne sekcje). |
| `--pl-spark`, `--pl-on-spark` | Limonkowa „iskra" — drobne wyróżnienia. |

## Kształt, cień, ruch

| Token | Wartość | Opis |
| --- | --- | --- |
| `--pl-radius-xs … -xl`, `-pill` | 6 / 8 / 12 / 18 / 28 px | Promienie zaokrągleń. |
| `--pl-shadow-xs … -xl` | | Miękkie, warstwowe cienie. |
| `--pl-space-1 … -9` | 0.25 – 6 rem | Skala odstępów. |
| `--pl-control-h`, `-sm`, `-lg` | 2.5 / 2 / 3 rem | Wysokość kontrolek. |
| `--pl-dur-1 … -4` | 140 / 220 / 380 / 560 ms | Domyślne czasy animacji i przejść. Elegant i Tender mają własne wartości. |
| `--pl-ease` | | Płynne wyhamowanie — kolory, cienie. |
| `--pl-ease-spring` | | Sprężyna z lekkim przestrzeleniem — przesunięcia i skala. |

Przy włączonym ograniczeniu ruchu (`prefers-reduced-motion: reduce`) wbudowane tokeny `--pl-dur-1`–`--pl-dur-4` przyjmują wartość 1 ms w każdym stylu, również w zagnieżdżonych zakresach. Zmiana preferencji działa od razu na otwartej stronie. Jeśli ustawiasz własne czasy animacji lub nadpisujesz te tokeny, umieść te reguły w `@media (prefers-reduced-motion: no-preference)`, aby zachować ograniczenie ruchu.

## Typografia

```css
:root {
  --pl-font-sans: 'Inter', system-ui, sans-serif;
  --pl-font-display: 'Fraunces', serif;
  --pl-font-mono: 'JetBrains Mono', monospace;
}
```
