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

- **Ładuj `plossy.core.min.css` albo `plossy.pure.min.css`, nie `plossy.min.css`.** Hummingbird też używa nazw klas Bootstrapa, więc warstwa zgodności zmieniłaby wygląd jego `.btn`, `.card` i `.form-control`.
- **Własne widżety Hummingbird zostają** — jego modale, dropdowny i offcanvas to Bootstrap 5. Zastępuj je komponentami Plossy szablon po szablonie.
- **Język działa tak samo** — Hummingbird wypisuje `<html lang="{$language.locale}">`.
- **Pola ilości** mają w Hummingbird własne znaczniki i skrypt (`components/qty-input.tpl`) — zob. [Pola ilości](#pola-ilości) wyżej.

## Uczciwie o ograniczeniach

- **Plossy dołożony do Classic zmienia zwykłe elementy.** Rdzeń Plossy zawiera bazowe style dla `body`, nagłówków, linków, list i elementów formularzy. Załadowany do Classic poprawia typografię i odstępy w całym sklepie. Gdy Plossy ładuje się *przed* CSS-em motywu (`priority: 10`), Classic wygrywa wszędzie tam, gdzie ma własne style, ale licz się z przejrzeniem stron. Żeby Classic wygrywał wszędzie, niezależnie od selektorów, wczytaj zamiast tego `plossy.layered.min.css` (Plossy w warstwach kaskady CSS; działa też przy włączonej *inteligentnej pamięci podręcznej CSS*) — zob. [Dodanie do istniejącego sklepu](/docs/guides/ecommerce/#dodanie-do-istniejącego-sklepu). Najczystszy wynik daje motyw od początku budowany na Plossy.
- **Nie ładuj `plossy.min.css` (z warstwą zgodności z Bootstrapem) do Classic** — Classic ma Bootstrapa 4, a warstwa przestylowałaby jego `.btn`, `.card` i `.form-control`. Użyj `plossy.core.min.css`, `plossy.pure.min.css`, jeśli chcesz mieć wszystkie dziesięć stylów, albo `plossy.layered.min.css`, jeśli Classic ma zawsze wygrywać.
- **Widżety JavaScript z Classic zostają** — zdjęcia produktu, modale i dropdowny to Bootstrap 4 + jQuery. Zamieniaj je na komponenty Plossy szablon po szablonie albo zostaw w spokoju.
- **Panel administracyjny (back office) nie jest celem** — Plossy służy do frontu sklepu.
