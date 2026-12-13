---
title: JavaScript
description: Komponenty uruchamiają się same na podstawie atrybutów data-pl-*. Gdy potrzebujesz więcej — jest proste API, zdarzenia i możliwość pisania własnych komponentów.
order: 4
---

## Automatyczna inicjalizacja

Wystarczy atrybut. Plossy obserwuje dokument, więc elementy dodane później (np. z AJAX-a) również zostaną zainicjalizowane.

```html
<div class="pl-accordion" data-pl-accordion>…</div>
```

## Opcje

Opcje podajesz w wartości atrybutu jako pary `klucz: wartość` rozdzielone średnikami. Nazwy wieloczłonowe zapisuj z myślnikami. Typy (liczby, `true` / `false`) są rozpoznawane automatycznie; można też użyć JSON-a.

Tooltip, Popover i Notification używają osobnych atrybutów tekstu i opcji. Przekazuj treść odpowiednio w `data-pl-tooltip`, `data-pl-popover` albo `data-pl-notification`, a ustawienia nadawane przez aplikację w odpowiadającym atrybucie z końcówką `-options`. [Instrukcja migracji](/pl/docs/guides/migration/#tooltip-popover-notification)

```html
<div data-pl-accordion="multiple: true; duration: 200">…</div>
<div data-pl-accordion='{"multiple": true, "duration": 200}'>…</div>
```

Wiele komponentów ma opcję główną — wtedy wystarczy sama wartość:

```html
<button data-pl-toggle="#panel">Pokaż</button>
<span data-pl-icon="heart"></span>
<button data-pl-tooltip="Zapisz zmiany">…</button>
```

Z atrybutu odczytywane są tylko opcje danego komponentu — nieznane klucze są pomijane. Sprawdzane są też liczby i wybory: wartość spoza zakresu (np. `length: 999` w polu OTP) zostaje przycięta, a błędna wraca do domyślnej — z podpowiedzią w konsoli. Opcje wstawiające HTML (`html` w tooltipie i popoverze) działają tylko z JavaScriptu, bo atrybuty bywają pisane przez użytkowników.

### Podpowiedzi w edytorze

Plossy ma podpowiedzi atrybutów: wpisz `data-pl-`, a edytor pokaże listę komponentów z ich opcjami i linkiem do dokumentacji.

- **JetBrains** (WebStorm, PhpStorm…) — działa samo po `npm install plossy`.
- **VS Code** — dodaj do `.vscode/settings.json`:

```json
{ "html.customData": ["./node_modules/plossy/dist/plossy.html-data.json"] }
```

## API

Globalny obiekt `Plossy` udostępnia funkcję dla każdego komponentu. Zwraca ona istniejącą instancję albo tworzy nową.

```js
const modal = Plossy.modal('#regulamin');
modal.show();

// Tworzenie z opcjami na elemencie bez atrybutu
Plossy.accordion(document.querySelector('.faq'), { multiple: true });
```

**Chcesz zmienić opcje komponentu, który już działa?** Użyj `configure()`. Komponent zostaje ten sam, tylko uruchamia się od nowa z nowymi ustawieniami:

```js
Plossy.slider('#hero').configure({ autoplay: false });
```

Dobrze wiedzieć: `configure()` naprawdę uruchamia komponent od nowa — otwarty modal się zamknie, a komponent zacznie od stanu początkowego. Element i instancja zostają te same, tak samo jak zdarzenia dopięte przez ciebie.

Ponowne wywołanie `Plossy.slider('#hero', { … })` tego nie zrobi — komponent już działa, więc dostaniesz go bez zmian (i podpowiedź w konsoli przeglądarki).

Nie wiesz, którą wersję masz? Sprawdzi to `Plossy.version` — warto ją podać, zgłaszając błąd.

## Cykl życia

Gdy element komponentu zostanie usunięty z dokumentu (podmiana treści z AJAX-a, przejście w aplikacji SPA, `remove()`), Plossy sam wywoła `destroy()` — dla wszystkich instancji w usuniętym fragmencie, także tych utworzonych z kodu. Odpinane są nasłuchy, zatrzymywane obserwatory i liczniki, usuwane elementy pływające (np. dymki).

- **Przeniesienie nie niszczy.** Element przeniesiony w inne miejsce (`append`, sortowanie, filtrowanie) zachowuje instancję. Dotyczy to także elementu odłączonego i wstawionego z powrotem w tym samym zadaniu — również po `await` na obietnicy, która jest już rozwiązana. Jeśli między odłączeniem a powrotem czekasz na sieć, timer, klatkę animacji lub zdarzenie, instancja zostanie zniszczona i przywrócona (patrz niżej) — chyba że użyjesz `data-pl-persist`.
- **Powrót do dokumentu.** Element odłączony na dłużej (np. na czas zapytania AJAX) i wstawiony ponownie odzyskuje tę samą instancję z pierwotnymi opcjami — referencja trzymana w kodzie dalej działa. Instancja uruchamia się jednak od nowa: to, co jest w Twoim HTML-u (wartości pól, zaznaczenia), zostaje, ale stan samego komponentu wraca do początkowego — karuzela do pierwszego slajdu, lista wybranych plików uploadu znika.
- **Jawne `destroy()`** jest ostateczne: element po ponownym wstawieniu nie odzyska instancji z kodu (komponent z atrybutu `data-pl-…` uruchomi się od nowa). Kolejne wywołania `destroy()` nic nie robią.
- **Co zostaje po `destroy()`.** Znika zachowanie, nasłuchiwanie i elementy utworzone przez komponent. Wbudowane komponenty trzymają się jednej reguły: `destroy()` cofa wszystko, co komponent dodał — także klasy, atrybuty (`role`, `aria-*`, `tabindex`, nadane `id`) i style inline na Twoich elementach — a zostawia to, co zrobił użytkownik: otwartą sekcję, aktywną zakładkę, kolejność po sortowaniu, wynik filtrowania, wartość pola. Atrybut, który był w HTML przed startem komponentu, wraca do swojej wartości. Własne komponenty dostają to samo zachowanie przez `this.attr()`, `this.addClass()`, `this.toggleClass()`, `this.toggleToken()` i `this.style()`.

```js
const slider = Plossy.slider('#polecane');
const widok = document.querySelector('#widok');
widok.remove();              // po chwili: slider.destroy() — automatycznie
kontener.append(widok);      // ten sam obiekt `slider` działa dalej
```

Gdy widok ma przeżyć odłączenie razem ze stanem (np. zakładki SPA trzymane w pamięci, fragment koszyka odkładany na czas zapytania), oznacz atrybutem `data-pl-persist` sam odkładany element albo kontener, z którego wyjmujesz dzieci. Takich instancji Plossy nie niszczy — jeśli fragment nie wróci, wywołaj `destroy()` sam. Dawne zachowanie całej strony — bez automatycznego niszczenia — przywraca `Plossy.config.autoDestroy = false`.

```html
<section data-pl-persist>…</section>   <!-- odłączana sekcja zachowuje instancje -->
<main data-pl-persist>…</main>         <!-- dzieci wyjmowane z <main> też -->
```

Atrybut można też ustawić tylko na czas operacji:

```js
koszyk.setAttribute('data-pl-persist', '');
koszyk.remove();
const html = await fetch('/koszyk').then((r) => r.text()); // dowolnie długo
kontener.append(koszyk);
koszyk.removeAttribute('data-pl-persist');
```

### Fokus i komunikat po podmianie fragmentu

Zapisz fokus bezpośrednio przed podmianą zawartości. Użyj stabilnego `data-pl-focus-key`, identyfikatora `id` albo unikalnej w obrębie fragmentu pary nazwy i wartości pola. Po wstawieniu nowej zawartości zainicjalizuj komponenty i wywołaj zwróconą funkcję. Jeśli podmieniasz też sam kontener, przekaż nowy kontener do `przywrocFokus(nowyKontener)`.

```js
const przywrocFokus = Plossy.captureFocus(filtry);
filtry.replaceChildren(noweKontrolki);
Plossy.scan(filtry);
przywrocFokus();
Plossy.announce(`Liczba znalezionych produktów: ${liczba}.`);
```

Przykład zakłada, że aplikacja otrzymała już nowe kontrolki i liczbę wyników. Fokus wraca, gdy istnieje jeden pasujący element, który może go przyjąć, a w chwili wywołania funkcji żaden inny element nie ma fokusu. Jeżeli fokus był gdzie indziej, ale zdążył wrócić na `body`, przywrócenie nadal jest możliwe. Funkcja zwraca `false`, jeśli przywrócenie się nie uda. Jeśli fokus został utracony, aplikacja może wtedy wskazać cel zastępczy.

`Plossy.announce(komunikat)` aktualizuje stały region statusu poza podmienianą zawartością i zachowuje fokus. Region na stronie, a także region w danym natywnym oknie modalnym, są współdzielone przez niezależne paczki Plossy. Komunikat trafia do natywnego modala z fokusem albo do jedynego otwartego natywnego modala, nawet gdy żadna kontrolka nie ma fokusu. Przy kilku otwartych modalach i braku fokusu w którymkolwiek wywołanie pomija komunikat. Przekaż zwykły tekst w języku strony.

### Uruchamianie, zatrzymywanie i sprzątanie

Plossy uruchamia się sam, więc na większości stron nie trzeba tu nic robić. W mikrofrontendzie, osadzonym widżecie albo w teście możesz tym sterować:

| Wywołanie | Co robi |
| --- | --- |
| `Plossy.start()` | Przegląda dokument i zaczyna obserwować dodawane i usuwane elementy. Wykonuje się automatycznie po wczytaniu skryptu. |
| `Plossy.stop()` | Przestaje obserwować. Działające komponenty działają dalej; niszczone są tylko instancje elementów, które przed wywołaniem zdążyły już zniknąć z dokumentu. `start()` przegląda dokument i obserwuje od nowa. |
| `Plossy.scan(root)` | Jednorazowo uruchamia komponenty wewnątrz `root` — przydatne, gdy Plossy jest zatrzymany. |
| `Plossy.destroy(root)` | Niszczy wszystkie instancje wewnątrz `root` (razem z samym elementem; bez argumentu — w całym dokumencie). Ostateczne, tak jak `destroy()` na każdej instancji. |

Zatrzymanie i niszczenie są celowo osobne: samo `stop()` zostawia stronę taką, jaka jest, a samo `destroy(root)` sprząta fragment, podczas gdy Plossy dalej obserwuje resztę. Żeby całkowicie odmontować osadzoną aplikację, wywołaj oba:

```js
Plossy.stop();
Plossy.destroy(appRoot);
```

### Atrybuty zmieniane później

Domyślnie Plossy reaguje na dodawanie i usuwanie elementów, a nie na zmianę atrybutów `data-pl-*` na elemencie, który już jest na stronie. Opcje działającego komponentu zmienisz przez `configure()`; komponent na istniejącym elemencie uruchomisz przez `Plossy.tooltip(el)` albo `Plossy.scan(el)`.

Jeśli wolisz, żeby wszystkim sterowały atrybuty, włącz to:

```js
Plossy.config.observeAttributes = true;

el.setAttribute('data-pl-tooltip', 'Cześć');           // uruchamia dymek
el.setAttribute('data-pl-tooltip', 'Cześć ponownie');  // uruchamia go od nowa z nowymi opcjami
el.removeAttribute('data-pl-tooltip');                 // niszczy go
```

Domyślnie jest to wyłączone, bo każda zmiana uruchamia komponent od nowa (tak jak `configure()`), a framework, który często przepisuje atrybuty, restartowałby komponenty częściej, niż się spodziewasz. Usunięcie atrybutu nie niszczy instancji utworzonej z kodu.

## Zdarzenia

Komponenty wysyłają zdarzenia z prefiksem `pl:`. Bąbelkują, więc można nasłuchiwać wyżej w drzewie; `event.detail.component` wskazuje instancję. Zdarzenia `before…` można anulować; zniszczenie lub przekonfigurowanie komponentu w takim nasłuchiwaniu też anuluje akcję.

```js
document.querySelector('#regulamin').addEventListener('pl:beforehide', (event) => {
  if (!formularzZapisany) event.preventDefault();
});

document.addEventListener('pl:shown', (event) => {
  console.log('Pokazano', event.target, event.detail.component);
});
```

| Zdarzenie | Kiedy |
| --- | --- |
| `pl:beforeshow` / `pl:beforehide` | Przed pokazaniem / ukryciem (można anulować). |
| `pl:show` / `pl:hide` | Start animacji. |
| `pl:shown` / `pl:hidden` | Koniec animacji. |

## Własny komponent

Komponent to klasa dziedzicząca po `Plossy.Component`. Po rejestracji działa jak wbudowane: z atrybutem `data-pl-…`, opcjami i funkcją w `Plossy`.

```html example center
<button class="pl-button" type="button" data-pl-clicker="step: 5">Kliknięto 0 razy</button>
```

```js example-js
class Clicker extends Plossy.Component {
  static defaults = { step: 1 };

  init() {
    this.count = 0;
    this.on(this.el, 'click', () => {
      this.count += this.options.step;
      this.el.textContent = `Kliknięto ${this.count} razy`;
      this.emit('change', { count: this.count });
    });
  }
}

Plossy.register('clicker', Clicker);
```

Nazwy to małe litery i myślniki (`moj-widget` → `Plossy.mojWidget()`). Nazwa już zajęta — przez inny komponent albo przez samo API, np. `version` czy `util` — kończy się błędem, więc nic nie zostanie przypadkiem nadpisane.

| Element | Opis |
| --- | --- |
| `static defaults` | Domyślne opcje; tylko te klucze są odczytywane z atrybutu. |
| `static primary` | Nazwa opcji przyjmującej „gołą" wartość atrybutu. |
| `static schema` | Opcjonalne reguły — zobacz [Reguły opcji](#reguły-opcji) niżej. Zła wartość wraca do domyślnej, a liczba spoza zakresu jest przycinana — z ostrzeżeniem w konsoli. |
| `static scriptOnly` | Opcje przyjmowane tylko z JavaScriptu, nigdy z atrybutu (np. wstawiające HTML). |
| `init()` | Punkt wejścia; tu ustawiaj stan instancji. |
| `this.el`, `this.options` | Element i scalone opcje. |
| `this.on(cel, typ, fn)` | Nasłuch sprzątany automatycznie w `destroy()`. |
| `this.attr(el, nazwa, wartość)`, `this.addClass(el, …klasy)`, `this.toggleClass(el, klasa, stan)`, `this.toggleToken(el, atrybut, wartość, stan)`, `this.style(el, właściwość, wartość)` | Zmieniają element tak, żeby `destroy()` go przywróciło: atrybut i styl inline wracają do wartości sprzed komponentu (razem z `!important`), dodane klasy znikają, a przełączane wracają do wcześniejszego stanu. `toggleToken()` dodaje albo usuwa jedną wartość atrybutu z listą rozdzielaną spacjami, np. `aria-describedby`, i nie rusza pozostałych — używaj go zamiast `attr()` dla atrybutów, do których dopisuje się kilka komponentów. Używaj ich zamiast `setAttribute` / `classList.add` / `el.style` do wszystkiego, co zapisujesz na elementach, których nie utworzył komponent. Dwa komponenty mogą zmieniać ten sam atrybut, klasę lub styl: gdy jeden zostanie zniszczony, zostaje wartość drugiego, a oryginalna wraca po ostatnim. Wartość zapisana w międzyczasie przez inny kod (aplikację, framework) należy do niego: `destroy()` jej nie rusza, a gdy po niej pisze kolejny komponent, to ona wraca po jego zniszczeniu. Style, które dzielą jedną deklarację (`margin` i `margin-top`, `overflow` i `overflow-y`), są obsługiwane razem: wygrywa późniejszy zapis, a zniszczenie jednego komponentu zostawia wartość drugiego — w dowolnej kolejności. Po `destroy()` te metody nic nie robią. Elementy usunięte z dokumentu na stałe komponent przestaje pamiętać; przeniesione w tym samym zadaniu zachowują zmiany. Jeden atrybut — jedna metoda: nie zapisuj `class`, `style` ani listy wartości przez `attr()`, gdy inny kod używa na nich `addClass()`, `style()` albo `toggleToken()`. |
| `this.onDestroy(fn)` | Własne sprzątanie: timery, obserwatory, elementy dodane do `body`. |
| `this.signal` | `AbortSignal` przerywany w `destroy()` — dla `fetch()` i sprawdzania po `await`. |
| `this.emit(typ, detail, cancelable)` | Wysyła `pl:{typ}`; zwraca `false`, gdy anulowano. |

### Reguły opcji

`static schema` sprawdza opcje bez względu na to, skąd pochodzą — z atrybutu, JSON-a czy JavaScriptu:

```js
static schema = {
  size: { type: 'number', min: 1, max: 10, integer: true },
  mode: { values: ['a', 'b'] },
  loop: { type: 'boolean' },
  label: { type: 'string' },
  items: { type: 'array', nullable: true },
  duration: { type: 'number', min: 0, values: ['auto'] },
  panel: { type: ['target', 'element'], nullable: true },
  target: { type: 'string', validate: (value) => value.startsWith('#') || 'must be an id selector' },
};
```

| Reguła | Przyjmuje |
| --- | --- |
| `type: 'number'` | Liczbę albo tekst z liczbą; `min` i `max` ją przycinają, `integer` zaokrągla. |
| `type: 'boolean'` | Tylko `true` albo `false` — nie `1`, `"yes"` ani pustą wartość. |
| `type: 'array'`, `'object'`, `'function'`, `'element'`, `'date'` | Dokładnie taką wartość (`element` to element DOM, `date` — obiekt `Date`). |
| `type: 'string'` | Tekst. Zapisy takie jak `0012`, `true` i `false` zachowują pisownię. |
| `type: 'selector'` | Tekst, który przyjmuje `querySelector()`. |
| `type: 'target'` | Selektor w postaci, w jakiej komponenty przyjmują cele: także `next`, `prev`, `parent`, `> .dziecko` i `!.przodek`. |
| `type: 'placement'` | `top`, `bottom`, `left` albo `right`, samo lub z `-start`, `-end`, `-center`. |
| `type: 'class'` | Jedną nazwę klasy, bez spacji. |
| `type: […]` | Wartość dowolnego z wymienionych typów. Jeśli opcja przyjmuje liczbę i tekst, zapis liczbowy bez cudzysłowów w składni deklaratywnej staje się liczbą. Użyj cudzysłowów, aby przekazać tekst. JSON i JavaScript zachowują jawnie przekazany typ. |
| `values: […]` | Jedną z wymienionych wartości — samodzielnie albo dodatkowo obok `type` (`duration` wyżej przyjmuje liczbę albo `'auto'`). |
| `nullable: true` | Przyjmuje `null` bez cudzysłowów jako wartość sterującą. Aby przekazać słowo w opcji tekstowej, zapisz `'null'`. Pusta wartość liczy się jako `null`, gdy opcja nie przyjmuje tekstu. |
| `validate(value, options)` | Własne sprawdzenie, wykonywane po typie i także dla wartości domyślnej: zwróć `true`, żeby przyjąć, albo `false` lub tekst błędu, żeby odrzucić. Dostaje wszystkie opcje, więc reguła może zależeć od innej opcji. |

Wszystkie wbudowane komponenty opisują swoje opcje w ten sposób, więc literówka w wartości pojawia się w konsoli, zamiast po cichu zmieniać zachowanie.

## TypeScript

Paczka zawiera deklaracje typów (`dist/plossy.d.ts`) — edytor podpowiada opcje i metody każdego komponentu, a kompilator wyłapuje literówki. Nie trzeba niczego doinstalowywać. [Adapter Bootstrapa](/docs/start/bootstrap/#adapter-javascript) ma własne deklaracje.

```ts
import Plossy, { type PlossyEvent } from 'plossy';

const quantity = Plossy.quantity('#ilosc', { min: 1, max: 10 });
quantity?.step(1);

document.addEventListener('pl:change', (event) => {
  console.log(event.detail.value, event.detail.component);
});

// Gdy chcesz dokładnie opisać zawartość zdarzenia:
function onChange(event: PlossyEvent<{ value: number; previous: number }>) {
  console.log(event.detail.value - event.detail.previous);
}
```

Funkcje `Plossy.nazwa()` zwracają `null`, gdy element nie istnieje — stąd `?.` w przykładzie. Typy opcji są dostępne pod nazwami `{Komponent}Options` (np. `ModalOptions`, `SliderOptions`).

`Plossy.getInstance(el, 'modal')` wie, że zwraca `Modal`; dla własnego komponentu podaj klasę: `getInstance<MojWidget>(el, 'moj-widget')`.

Importujesz tylko `plossy/core`? Jego obiekt `api` ma typ `PlossyCoreApi` — bez funkcji komponentów, bo nie ma ich, dopóki nie zaimportujesz komponentu (`import { modal } from 'plossy/modal'`).

Masz [własny komponent](#własny-komponent)? Przedstaw go TypeScriptowi raz, a `Plossy.mojWidget()` dostanie takie same podpowiedzi jak wbudowane:

```ts
import { type Factory } from 'plossy';

declare module 'plossy' {
  interface PlossyCustomComponents {
    mojWidget: Factory<MojWidget, { rozmiar: number }>;
  }
}
```

## Narzędzia

`Plossy.util` zawiera funkcje używane przez komponenty — przydatne także we własnym kodzie. Te z tabeli poniżej są publiczne: w ramach jednej wersji głównej działają tak samo. Inne funkcje, które tam znajdziesz, są wewnętrzne i mogą się zmienić w każdym wydaniu.

| Funkcja | Opis |
| --- | --- |
| `toggleHeight(el, show)` | Płynne rozwijanie / zwijanie elementu. |
| `place(floating, reference, opcje)` | Pozycjonuje element pływający względem innego (z odbiciem i dosunięciem do krawędzi). |
| `autoPlace(…)` | Jak wyżej, z aktualizacją przy przewijaniu; zwraca funkcję zatrzymującą. |
| `showLayer(el)` / `hideLayer(el)` | Pokazuje element w warstwie wierzchniej (Popover API). |
| `lockScroll()` / `unlockScroll()` | Blokada przewijania strony. Wywołania są liczone — strona przewija się znowu po tylu `unlockScroll()`, ile było `lockScroll()` — a licznik jest wspólny dla wszystkiego na stronie: pełnej paczki, pojedynczych modułów i adaptera Bootstrapa. |
| `animateClass(el, klasa)` | Dodaje klasę, czeka na koniec animacji i ją zdejmuje. |
| `focusables(el)` | Elementy wewnątrz `el`, które mogą dostać fokus — z klawiatury albo z kodu: linki, przyciski, pola, `summary`, elementy edytowalne i wszystko z `tabindex` (także `tabindex="-1"`). Pomijane są: wyłączone kontrolki (także w wyłączonym `fieldset`), `inert`, ukryte i niewidoczne oraz zawartość zamkniętego `details`. |
| `tabbables(el)` | Elementy, na których zatrzymuje się klawisz Tab, w kolejności Tab: najpierw dodatnie wartości `tabindex`, potem kolejność dokumentu; bez `tabindex="-1"`. Grupa przycisków radio to jeden przystanek — zaznaczony, a gdy żaden nie jest zaznaczony: ten, który ma fokus, w ostateczności pierwszy. Do kolejności Tab używaj tej funkcji, a `focusables()` do wszystkiego, co może dostać fokus z kodu. |
| `debounce(fn, ms)`, `rafThrottle(fn)` | Ograniczanie częstotliwości wywołań. |
| `animationsDone(el)` | Obietnica spełniana, gdy skończą się trwające animacje i przejścia CSS elementu. |
| `t(key, vars, el)`, `langOf(el)` | Tekst interfejsu w języku elementu i znacznik tego języka (zob. [Języki](/docs/start/jezyki/)). |
| `prefersReducedMotion()`, `isRtl(el)` | Ustawienie ograniczonego ruchu; czy element jest w tekście od prawej do lewej. |

### Metadane dystrybucji

`plossy/manifest.json` udostępnia identyfikatory komponentów, scenariusze użycia, przepisy CSS i graf wydanych modułów ESM. Zależności arkuszy oblicza `plossy/css/resolve`. Pominięcie opcji `accents` zachowuje dotychczasową bazę, pusta tablica wybiera bazę bez modułów gotowych akcentów, a lista dołącza wskazane moduły. W Sass mapa `$accents` zastępuje gotowe akcenty przy pierwszym `@use 'pkg:plossy'`.

Builder pozwala wybrać pełny JS, modularny ESM lub sam CSS. Eksport npm korzysta z publicznych ścieżek takich jak `plossy/modal` i dołącza `plossy/locale/pl` w polskim eksporcie ESM. Adresy CDN wskazują dokładną wersję. Stabilnym interfejsem są publiczne ścieżki importu. Nazwy współdzielonych plików wynikają z konkretnego buildu.

### Dobór dystrybucji

**Pełny CDN** dostarcza cały JS w jednym żądaniu. Sprawdza się, gdy używasz wielu komponentów lub zależy Ci na krótkiej ścieżce zimnego ładowania. **Modularny CDN** dostarcza minifikowane moduły z mapami źródłowymi i wspólnym Core. Porównaj skompresowany rozmiar i liczbę żądań w Builderze, zwłaszcza gdy moduły pobierają kolejne chunki. **Selektywny bundle npm** pozwala bundlerowi połączyć wybrane wejścia, co w badanych zestawach zmniejszyło transfer i liczbę żądań względem osobnych plików CDN. Zmierz gotowość na zimnym i rozgrzanym cache w warunkach sieci aplikacji.

`plossy.esm.min.js` to pełny natywny moduł ES z powiązaną mapą źródłową. Załaduj go jako `type="module` lub zaimportuj `plossy/dist/plossy.esm.min.js` z npm. Automatycznie rejestruje wszystkie komponenty i ma te same eksporty oraz typy co czytelny `plossy.esm.js`. Do importu pojedynczych komponentów służą wejścia `plossy/<komponent>` ze wspólnym Core.

## Odrzucone opcje aktualizacji

`configure()` sprawdza poprawki według schematu przed demontażem. Jeżeli typ lub wartość nie pasują do schematu, ostrzeżenie w konsoli wskazuje opcję, a dotychczasowe opcje, stan i zasoby pozostają aktywne. Ograniczenia liczbowe korygują wartości zgodnie z opisem opcji. Datepicker i Popover stosują ten sam mechanizm w `update()`, a Countdown w `reset(options)`. Przy pierwszym montażu błędne opcje wracają do wartości domyślnych zgodnie ze schematem.
