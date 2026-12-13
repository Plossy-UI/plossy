---
title: Plossy w e-commerce
description: Dlaczego Plossy pasuje do sklepów internetowych — listy produktów podmieniane AJAX-em, koszyki, które same się odświeżają, filtry, galerie i zamówienia — i jak dodać go do istniejącego sklepu bez przebudowy frontu.
order: 2
---

## Dlaczego pasuje

Sklepy internetowe rzadko doczekują się przepisania od zera. Front to zwykle mieszanka szablonów serwerowych, skryptów samej platformy (często jQuery), modułów zewnętrznych i fragmentów odświeżanych AJAX-em. Plossy powstał właśnie z myślą o tym:

- **Deklaratywnie.** Zachowanie siedzi w atrybutach HTML (`data-pl-quantity`, `data-pl-slider`, `data-pl-filter`), więc szablony serwerowe i bloki CMS-a mogą z niego korzystać bez pisania JavaScriptu.
- **Bez zależności i bez budowania.** Dwa pliki ładowane obok tego, czego platforma już używa. Nic do bundlowania, nic, co gryzie się z jQuery.
- **Stworzony dla zmieniającego się DOM-u.** Komponenty w HTML-u wstawionym później — przeładowanej liście produktów, odświeżonym minikoszyku, modalu szybkiego podglądu — uruchamiają się same. Usunięte są sprzątane automatycznie (nasłuchy, liczniki, tooltipy, trwające zapytania), więc strona, która podmienia treść setki razy, nie ma wycieków pamięci.
- **Marka w tokenach.** Kolor marki, zaokrąglenia i cienie to kilka zmiennych CSS; jeden z dziesięciu [stylów](/docs/start/style/) nada całemu sklepowi inny charakter.
- **Komponenty gotowe na sklep:** [quantity](/docs/forms/quantity/), wyszukiwarka w [comboboksie](/docs/forms/combobox/) z podpowiedziami z serwera, [filter](/docs/interactive/filter/) z sortowaniem, [slider](/docs/interactive/slider/) i [slideshow](/docs/interactive/slideshow/), galerie w [lightboksie](/docs/overlays/lightbox/), koszyki i panele filtrów w [offcanvas](/docs/overlays/offcanvas/), [stepper](/docs/navigation/stepper/) do składania zamówienia, [walidacja](/docs/forms/validation/) i [rating](/docs/forms/rating/).

Kompletne strony zbudowane wyłącznie z Plossy znajdziesz w przykładach: [strona główna sklepu](/examples/sklep/), [kategoria](/examples/kategoria/), [produkt](/examples/produkt/) oraz [koszyk i zamówienie](/examples/koszyk/).

## Koszyk odświeżany AJAX-em

Platforma zwraca nowy HTML koszyka, a Ty podmieniasz stary fragment — to wszystko. Pola ilości, tooltipy i accordion w nowym HTML-u uruchamiają się automatycznie, a stare instancje są niszczone.

```html example
<div class="pl-card" style="max-width: 30rem">
  <div class="pl-card-body" id="demo-shop-cart">
    <p class="pl-text-muted pl-margin-remove">Twój koszyk jest pusty.</p>
  </div>
  <div class="pl-card-footer">
    <button class="pl-button pl-button-primary" type="button" id="demo-shop-add">Dodaj produkt (symulowany AJAX)</button>
  </div>
</div>
```

```js example-js
let items = 0;
document.querySelector('#demo-shop-add').addEventListener('click', async () => {
  items++;
  // Wyobraź sobie, że ten HTML przychodzi z serwera: fetch('/cart/fragment').then((r) => r.text())
  await new Promise((resolve) => setTimeout(resolve, 300));
  document.querySelector('#demo-shop-cart').innerHTML = Array.from({ length: items }, (_, i) => `
    <div class="pl-flex pl-flex-middle pl-flex-between pl-gap-small pl-margin-small-bottom">
      <span>Lniana poduszka #${i + 1}</span>
      <div class="pl-quantity pl-quantity-small" data-pl-quantity="min: 1; max: 9">
        <input type="number" value="1" aria-label="Ilość: poduszka ${i + 1}">
      </div>
      <button class="pl-button pl-button-small pl-button-ghost" type="button" data-pl-tooltip="Usuń z koszyka">✕</button>
    </div>`).join('');
  Plossy.notification('Dodano do koszyka', { status: 'success' });
});
```

Żadnych wywołań `init()` po podmianie i żadnego `destroy()` przed nią — oba załatwia [cykl życia](/docs/start/javascript/).

## Dodanie do istniejącego sklepu

1. **Załaduj pliki** w layoucie sklepu — z CDN-u albo własnego serwera:

   ```html
   <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.12/dist/plossy.core.min.css">
   <script src="https://cdn.jsdelivr.net/npm/plossy@0.12/dist/plossy.min.js" defer></script>
   ```

   Własne klasy Plossy zaczynają się od `pl-`, więc nigdy nie zderzą się z motywem, który korzysta z Bootstrapa. `plossy.core.min.css` ma domyślny styl, `plossy.min.css` wszystkie dziesięć. Do takiego motywu nie dodawaj opcjonalnego `plossy.bootstrap.min.css`.

   **Plossy nadpisuje style twojego motywu?** Użyj zamiast tego `plossy.layered.min.css`. Wygląda dokładnie tak samo jak `plossy.min.css`, z jedną różnicą: gdy motyw i Plossy „spierają się” o wygląd jakiegoś elementu, **zawsze wygrywa motyw**. Bez `!important` i bez szukania mocniejszych selektorów.

   ```html
   <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.12/dist/plossy.layered.min.css">
   ```

   Dobrze wiedzieć:

   - **Motyw wygrywa wszędzie** — także ze swoimi ogólnymi stylami linków, przycisków czy nagłówków. Jeśli po przełączeniu coś w komponencie Plossy wygląda inaczej, to zwykle przebija styl motywu; przejrzyj te miejsca raz.
   - **Klasy pomocnicze łatwo nadpisać.** Klasy takie jak `.pl-margin-remove` czy `.pl-text-center` działają jak zwykle, a motyw zmieni je zwykłą regułą.
   - **To zwykły `<link>`**, więc działa też wtedy, gdy platforma łączy pliki CSS w jeden (jak inteligentna pamięć podręczna PrestaShop).

   Dla ciekawych: plik korzysta z warstw kaskady CSS (`@layer plossy.core, plossy.utilities`). Chcesz, żeby w jednym konkretnym miejscu wygrał Plossy? Daj tę regułę do własnej warstwy zadeklarowanej po Plossy: `@layer plossy, nadpisania;`.

2. **Zacznij od jednego obszaru** — np. galerii na stronie produktu albo minikoszyka — i tylko tam używaj klas `pl-*`. Reszta sklepu działa jak dotąd.

3. **Ustaw markę** raz:

   ```css
   :root {
     --pl-accent-h: 25;   /* ciepły pomarańcz */
     --pl-accent-c: 0.17;
     --pl-accent-l: 0.62;
   }
   ```

   Chcesz innego wyglądu tylko w jednym miejscu — ciemnego mini koszyka, bloku promocji w innym stylu? Zamiast pisać CSS nadpisujący, daj `data-pl-theme`, `data-pl-style` albo `data-pl-accent` na jego kontener: `<aside data-pl-theme="dark" data-pl-style="glass">`. Wszystko w środku się dostosuje, a reszta sklepu zostanie bez zmian. Przy `plossy.core.min.css` styl inny niż domyślny wymaga też swojego pliku, np. `presets/glass.min.css`.

4. **Ustaw język** — `<html lang="…">` decyduje o języku tekstów komponentów („Dodaj”, „Brak wyników”, komunikaty walidacji). Patrz [Języki](/docs/start/jezyki/).

5. **Podepnij się pod zdarzenia** tam, gdzie platforma musi wiedzieć o zmianach: `pl:change` z quantity, `pl:valid` z walidacji, `pl:shown` z modali.

O PrestaShopie piszemy osobno w przewodniku [Plossy w PrestaShop](/docs/guides/prestashop/). Działający sklep na PrestaShop 9.2 z motywem zbudowanym na Plossy: [ecommerce.plossyui.com](https://ecommerce.plossyui.com/).

## Przycisk dopasowany do miejsca w karcie

W karcie produktu przycisk „Do koszyka” może pokazywać samą ikonę, gdy po rozmieszczeniu pozostałych kontrolek zostaje mało miejsca. W tym opcjonalnym przykładzie `@container` sprawdza szerokość miejsca przydzielonego przyciskowi.

```html
<div class="product-actions">
  <div class="product-cart-slot">
    <button class="pl-button pl-button-primary" type="submit" aria-label="Do koszyka">
      <span data-pl-icon="shopping-cart" aria-hidden="true"></span>
      <span class="product-cart-label">Do koszyka</span>
    </button>
  </div>
</div>
```

```css
.product-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: .5em;
}

.product-cart-slot {
  flex: 1 1 0;
  min-inline-size: 44px;
  container: product-cart / inline-size;
}

.product-cart-slot > button {
  min-inline-size: 44px;
  min-block-size: 44px;
}

.product-cart-label {
  white-space: nowrap;
}

@container product-cart (width < 10em) {
  .product-cart-slot > button {
    inline-size: 44px;
    padding-inline: 0;
  }

  .product-cart-label {
    display: none;
  }
}
```

Wstaw istniejące pole ilości i inne kontrolki obok `.product-cart-slot`. Zachowaj istniejące atrybuty i obsługę przycisku koszyka. Dopasuj próg `10em` do fontu, odstępów i najdłuższej etykiety, której używasz. `aria-label` zachowuje nazwę przycisku po ukryciu napisu. Gdy zabraknie miejsca na przycisk o szerokości 44 px, wiersz może się zawinąć.

## Wydajność

W przedpremierowym buildzie oznaczonym roboczo jako Plossy 0.9.2 RC, w Chromium 159 na Intel Core i9-12900H bez spowolnienia CPU, mediana wstawiania **100 kart** wyniosła **16,4 ms**, a usuwania **8,9 ms**. Dla **1000 kart** (3000 komponentów) było to **145,0 ms** i **49,0 ms**. 90. percentyl dla 1000 kart wyniósł odpowiednio **193,1 ms** i **63,3 ms**. Historyczny pomiar 0.4 wykonywano na Ryzen 9 7900. [Metoda pomiaru](/pl/docs/start/quality/#uruchamianie-lokalne).

## Uczciwie o ograniczeniach

- **To nie platforma sklepowa.** Plossy jest warstwą interfejsu: nie wyświetla produktów, nie zarządza koszykiem i nie rozmawia z Twoim API — to robi platforma, a Plossy sprawia, że wynik jest interaktywny.
- **Tylko nowoczesne przeglądarki** (aktualne Chrome, Edge, Firefox, Safari). Jeśli statystyki pokazują istotny udział bardzo starych przeglądarek, najpierw przetestuj.
- **Rozmiary:** pełny CSS to <!-- size:css -->76 kB<!-- /size --> po kompresji gzip, rdzeń <!-- size:core -->72 kB<!-- /size -->, a JavaScript <!-- size:js -->107 kB<!-- /size --> (wszystkie komponenty i ikony). To więcej niż minimalny zestaw, ale w zamian nie potrzebujesz osobnych bibliotek do sliderów, galerii, kalendarzy i selectów, których dołączanie może znacząco zwiększyć łączny rozmiar CSS i JavaScript aplikacji.
