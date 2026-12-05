---
title: Plossy w PrestaShop
description: Dodanie Plossy do motywu PrestaShop 1.7 / 8 / 9 — przez theme.yml albo moduł — i dlaczego dobrze współpracuje z AJAX-em platformy (koszyk, warianty produktu, wyszukiwanie fasetowe). Z prawdziwymi ograniczeniami łączenia go z motywem Classic.
order: 3
badge: Nowy
---

## Dlaczego działa z PrestaShopem

Front PrestaShopa odświeża AJAX-em duże części strony: podgląd koszyka po „Dodaj do koszyka”, blok produktu po wyborze wariantu i listę produktów po użyciu wyszukiwania fasetowego. Każde odświeżenie podmienia HTML — i właśnie w tym miejscu większość bibliotek UI gubi zainicjalizowane komponenty.

Plossy nie obchodzi, skąd przyszedł HTML. Komponenty w odświeżonym fragmencie uruchamiają się same, a podmienione są sprzątane — **nie potrzeba obsługi `updateCart`, `updatedProduct` ani `updateProductList`** tylko po to, żeby ponownie zainicjalizować slidery, pola ilości czy tooltipy.

> **Zobacz na żywo:** [ecommerce.plossyui.com](https://ecommerce.plossyui.com/) to działający sklep na PrestaShop 9.2 z motywem zbudowanym na Plossy — z koszykiem, wariantami produktu, filtrowaniem i zamówieniem.

Inne mocne strony:

- **Szablony Smarty zostają czytelne** — zachowanie to atrybut (`data-pl-slider`, `data-pl-quantity="min: 1"`), a nie skrypt w każdym szablonie.
- **Brak konfliktu z jQuery** — Plossy nie ma zależności i nie dotyka `$`.
- **Klasy z prefiksem** — `pl-*` nigdy nie zderza się z klasami motywu ani modułów.
- **Język ze sklepu** — Classic wypisuje `<html lang="pl-PL">` (albo inny język); teksty komponentów automatycznie się do niego dopasowują (patrz [Języki](/docs/start/jezyki/)).

## Wariant A: w motywie (`config/theme.yml`)

Skopiuj `plossy.core.min.css` i `plossy.min.js` z pakietu npm (`node_modules/plossy/dist/`) do folderu `assets/` motywu i zarejestruj je:

```yaml
assets:
  css:
    all:
      - id: plossy
        path: assets/css/plossy.core.min.css
        media: all
        priority: 10      # przed własnym CSS motywu, żeby motyw wygrywał na zwykłych elementach
  js:
    all:
      - id: plossy
        path: assets/js/plossy.min.js
        position: bottom
        priority: 200
```

Po zmianie `theme.yml` wyczyść pamięć podręczną (*Zaawansowane → Wydajność → Wyczyść pamięć podręczną*). Pracuj na motywie potomnym (child theme), żeby aktualizacje motywu nadrzędnego nie nadpisały Twoich zmian.

## Wariant B: w module

Przydaje się, gdy nie możesz (albo nie chcesz) ruszać motywu — np. w module, który dodaje widżet oparty na Plossy:

```php
public function hookActionFrontControllerSetMedia()
{
    $this->context->controller->registerStylesheet(
        'plossy',
        'modules/' . $this->name . '/views/css/plossy.core.min.css',
        ['media' => 'all', 'priority' => 10]
    );
    $this->context->controller->registerJavascript(
        'plossy',
        'modules/' . $this->name . '/views/js/plossy.min.js',
        ['position' => 'bottom', 'priority' => 200]
    );
}
```

Zarejestruj hook w `install()` (`$this->registerHook('actionFrontControllerSetMedia')`).

## Użycie w szablonach

Miniatura produktu z modalem szybkiego podglądu i tooltipem — w pliku `.tpl` to zwykły HTML ze zmiennymi Smarty:

```html example
<article class="pl-card" style="max-width: 20rem">
  <figure class="pl-card-media"><img src="/img/photo-3.svg" alt="" width="1200" height="800"></figure>
  <div class="pl-card-body">
    <h3 class="pl-card-title">Lniany pled</h3>
    <p class="pl-card-text pl-text-muted">Naturalny len, 130 × 180 cm.</p>
    <div class="pl-flex pl-flex-middle pl-gap-small">
      <div class="pl-quantity pl-quantity-small" data-pl-quantity="min: 1; max: 10"><input type="number" value="1" aria-label="Ilość"></div>
      <button class="pl-button pl-button-primary pl-button-small" type="button" data-pl-modal-open="#demo-ps-quickview">Szybki podgląd</button>
      <button class="pl-button pl-button-small pl-button-ghost" type="button" data-pl-tooltip="Dodaj do ulubionych">♡</button>
    </div>
  </div>
</article>

<dialog class="pl-modal" id="demo-ps-quickview" data-pl-modal>
  <div class="pl-modal-dialog">
    <div class="pl-modal-header">
      <h2 class="pl-modal-title">Lniany pled</h2>
      <button class="pl-close" type="button" aria-label="Zamknij" data-pl-modal-close></button>
    </div>
    <div class="pl-modal-body"><p>W motywie tytułem byłoby <code>{$product.name}</code>, a tekstem <code>{$product.description_short nofilter}</code>.</p></div>
  </div>
</dialog>
```

## Pola ilości

Uruchom Plossy na własnym polu sklepu, zamiast przepisywać wartość między dwoma polami. Na stronie produktu zachowaj `id`, z którego rdzeń PrestaShopa odczytuje ilość:

```html
<div class="pl-quantity" data-pl-quantity>
  <input type="number" id="quantity_wanted" name="qty" value="1" min="1" aria-label="Ilość">
</div>
```

Pole wysyła natywne zdarzenia `input` i `change` jak zwykłe pole liczbowe, więc skrypt motywu reaguje na przyciski − / + bez dodatkowego kodu: Classic nasłuchuje `change` przez jQuery, Hummingbird — `input`, `change` i `blur`. `change` pojawia się raz na zakończoną interakcję: przytrzymanie przycisku to jedno zapytanie, a nie kilkanaście.

- **Jedna obsługa na pole.** Usuń z szablonu własne przyciski motywu: Bootstrap TouchSpin w Classic, przyciski `js-increment-button` / `js-decrement-button` w Hummingbird. Z obiema obsługami pole dostanie dwa komplety przycisków.
- **Wartości ustawione przez rdzeń są respektowane.** Po „Dodaj do koszyka” rdzeń resetuje pole przez jQuery `.val(1)`, bez zdarzenia. Plossy liczy następny krok od tego, co pole pokazuje; wywołaj `Plossy.quantity(pole).refresh()`, jeśli przyciski mają odświeżyć się od razu.
- **W koszyku** wysyłaj aktualizację na zdarzenie `change` pola. Rdzeń podmienia potem całą listę koszyka nowym HTML, a pola ilości w niej uruchamiają się same.

Żeby reagować na każdy krok (np. suma na żywo), nasłuchuj `pl:change` — zob. [Quantity](/docs/forms/quantity/).

## PrestaShop 9 i Hummingbird

PrestaShop 9.2 ma dwa motywy: Classic (Bootstrap 4 z widżetami jQuery) i Hummingbird (Bootstrap 5.3). To, co ten przewodnik mówi o Classic, dotyczy też Hummingbird:

- **Nie dodawaj `plossy.bootstrap.min.css`.** Hummingbird też używa nazw klas Bootstrapa, więc opcjonalna warstwa zgodności zmieniłaby wygląd jego `.btn`, `.card` i `.form-control`.
- **Własne widżety Hummingbird zostają** — jego modale, dropdowny i offcanvas to Bootstrap 5. Zastępuj je komponentami Plossy szablon po szablonie.
- **Motyw bez Bootstrapa a moduły.** Jeśli usuwasz Bootstrapa z motywu całkowicie, moduły zewnętrzne z kodem `data-bs-toggle="modal"`, `dropdown`, `collapse`, `tab`, `tooltip` czy karuzelą przestaną reagować. Dodaj wtedy `plossy.bootstrap.min.css` i `plossy.bootstrap.min.js` — [adapter Bootstrapa](/docs/start/bootstrap/#adapter-javascript) uruchamia ten kod bez Bootstrapa. Nie ładuj adaptera obok prawdziwego Bootstrapa: wykrywa go i sam się wyłącza.
- **Język działa tak samo** — Hummingbird wypisuje `<html lang="{$language.locale}">`.
- **Pola ilości** mają w Hummingbird własne znaczniki i skrypt (`components/qty-input.tpl`) — zob. [Pola ilości](#pola-ilości) wyżej.

## Moduły zewnętrzne

Moduł zewnętrzny wnosi własny HTML, CSS i JavaScript, więc o tym, czy działa z Plossy, decyduje to, czego ten moduł oczekuje od motywu.

### Jak sprawdzić moduł

Przejdź te kroki na kopii sklepu, w jasnym i ciemnym motywie, na telefonie i na komputerze:

1. **Konsola przeglądarki** — otwórz stronę, na której moduł coś wyświetla. Błąd w rodzaju `$(...).modal is not a function` albo `bootstrap is not defined` oznacza, że moduł woła skrypty Bootstrapa, których w motywie nie ma — dodaj [adapter](/docs/start/bootstrap/#adapter-javascript).
2. **Elementy, które się otwierają** — kliknij wszystko, co moduł rozwija: okna, listy rozwijane, zakładki, podpowiedzi, karuzele. Sprawdź też zamykanie klawiszem Esc i kliknięciem w tło.
3. **Wygląd** — przyciski, pola formularzy i siatka. Jeśli moduł używa klas Bootstrapa (`btn`, `form-control`, `col-md-6`), a motyw ich nie ma, dodaj `plossy.bootstrap.min.css`.
4. **Treść doładowana AJAX-em** — dodaj produkt do koszyka, zmień wariant, przefiltruj listę. Elementy modułu wstawione po odświeżeniu fragmentu strony muszą nadal działać.
5. **Ścieżka zakupu** — dla płatności i dostawy przejdź całe zamówienie do końca, w trybie testowym operatora.
6. **Zdarzenia** — jeśli moduł mierzy coś lub reaguje na zachowanie strony (analityka, zgody na cookies), sprawdź w jego panelu, że dane dochodzą.

### Sprawdzone moduły

Lista jest uzupełniana po każdym sprawdzonym wdrożeniu. Brak modułu na liście znaczy tylko, że nikt go jeszcze nie sprawdził — nie że nie działa.

| Rodzaj | Moduł i wersja | PrestaShop | Plossy | Wynik | Uwagi |
| --- | --- | --- | --- | --- | --- |
| Płatności | — | — | — | jeszcze nie sprawdzono | |
| Dostawa i kurierzy | — | — | — | jeszcze nie sprawdzono | |
| Opinie o produktach | Komentarze produktów (`productcomments`) | 9 | 0.8 | działa | Szablony modułu nadpisane w motywie: gwiazdki to `data-pl-rating`, lista i formularz na klasach `pl-*`. Dodanie opinii, moderacja i średnia ocena działają. [Sklep demo](https://ecommerce.plossyui.com/). |
| Zgody na cookies | — | — | — | jeszcze nie sprawdzono | |
| Analityka (GA4, GTM) | — | — | — | jeszcze nie sprawdzono | |
| Mega-menu | — | — | — | jeszcze nie sprawdzono | |

Sprawdziłaś lub sprawdziłeś moduł? Zgłoś wynik w [zgłoszeniu na GitHubie](https://github.com/plossy-ui/plossy/issues) — z nazwą i wersją modułu, wersją PrestaShopa i Plossy oraz tym, co wymagało poprawki.

## Uczciwie o ograniczeniach

- **Plossy dołożony do Classic zmienia zwykłe elementy.** Rdzeń Plossy zawiera bazowe style dla `body`, nagłówków, linków, list i elementów formularzy. Załadowany do Classic poprawia typografię i odstępy w całym sklepie. Gdy Plossy ładuje się *przed* CSS-em motywu (`priority: 10`), Classic wygrywa wszędzie tam, gdzie ma własne style, ale licz się z przejrzeniem stron. Żeby Classic wygrywał wszędzie, niezależnie od selektorów, wczytaj zamiast tego `plossy.layered.min.css` (Plossy w warstwach kaskady CSS; działa też przy włączonej *inteligentnej pamięci podręcznej CSS*) — zob. [Dodanie do istniejącego sklepu](/docs/guides/ecommerce/#dodanie-do-istniejącego-sklepu). Najczystszy wynik daje motyw od początku budowany na Plossy.
- **Nie dodawaj `plossy.bootstrap.min.css` do Classic** — Classic ma Bootstrapa 4, a opcjonalna warstwa przestylowałaby jego `.btn`, `.card` i `.form-control`. Użyj `plossy.core.min.css`, `plossy.min.css`, jeśli chcesz mieć wszystkie dziesięć stylów, albo `plossy.layered.min.css`, jeśli Classic ma zawsze wygrywać.
- **Widżety JavaScript z Classic zostają** — zdjęcia produktu, modale i dropdowny to Bootstrap 4 + jQuery. Zamieniaj je na komponenty Plossy szablon po szablonie albo zostaw w spokoju.
- **Panel administracyjny (back office) nie jest celem** — Plossy służy do frontu sklepu.
