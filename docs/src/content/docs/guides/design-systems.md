---
title: Własny design system na Plossy
description: Plossy jako fundament Twojego design systemu — tokeny zamiast nadpisywania, własny styl (preset), motywy dla sekcji i sposób, by dostarczyć całość do każdego produktu w firmie.
order: 9
badge: Nowy
---

## Dlaczego budować na Plossy

Design system potrzebuje spójnego fundamentu, który każdy produkt przyjmie bez przepisywania. Plossy daje taki fundament — i to już przetestowany:

- **Tokeny na każdym poziomie.** Kolory, zaokrąglenia, obramowania, cienie, odstępy, typografia i ruch to zmienne CSS (`--pl-*`). Twoja marka to zestaw wartości, a nie fork.
- **Style (presety).** Styl to jeden blok CSS, który zmienia charakter każdego komponentu — [dziesięć wbudowanych stylów](/docs/start/style/) pokazuje, jak daleko można zajść. Twój design system może być jedenastym.
- **Motywy w wybranym zakresie.** `data-pl-theme` i `data-pl-style` działają na dowolnym elemencie, więc ciemna sekcja promocyjna czy widżet w barwach partnera mieszczą się na tej samej stronie bez konfliktów.
- **Dostępność od początku.** Kontrast par kolorów tekstu i interfejsu jest testowany w każdym stylu i motywie (co najmniej 4.5:1), a komponenty są sprawdzane narzędziem axe-core.
- **Bez kroku budowania.** Zespoły korzystają z systemu jak ze zwykłego CSS-a i HTML-a — w szablonach serwerowych, CMS-ach i aplikacjach SPA.

## Twoja marka jako styl

Zdefiniuj styl raz i włączaj go jednym atrybutem:

```html example center
<div class="pl-card" data-pl-style="acme" style="max-width: 24rem">
  <div class="pl-card-body">
    <p class="pl-card-meta">Acme Design System</p>
    <h3 class="pl-card-title">Raport kwartalny</h3>
    <p class="pl-card-text">Te same komponenty, Twoja marka: kolor, kształt, głębia i krój pisma.</p>
    <button class="pl-button pl-button-primary" type="button">Otwórz raport</button>
    <button class="pl-button" type="button">Udostępnij</button>
  </div>
</div>
```

```css example-css
[data-pl-style='acme'] {
  --pl-accent-h: 165;
  --pl-accent-c: 0.13;
  --pl-accent-l: 0.5;
  --pl-radius-sm: 3px;
  --pl-radius-md: 4px;
  --pl-radius-lg: 6px;
  --pl-border-width: 1px;
  --pl-font-display: Georgia, 'Times New Roman', serif;
}
```

Ten blok wygeneruje dla Ciebie [kreator motywu](/kreator/) — wybierz styl, dostrój akcent, kształt i fonty, a potem skopiuj CSS. Wszystkie dostępne ustawienia znajdziesz w [Motywach i tokenach](/docs/start/motywy/) oraz w [Stylach](/docs/start/style/).

## Dostarczenie do produktów

1. **Jeden plik na design system** — np. `acme.css` z blokiem stylu (i fontami), opublikowany w wewnętrznym pakiecie albo na CDN-ie.
2. **Produkty ładują Plossy i Twój plik:**

   ```html
   <html lang="pl" data-pl-style="acme" data-pl-theme="auto">
   <link rel="stylesheet" href="plossy.core.min.css">
   <link rel="stylesheet" href="acme.css">
   <script src="plossy.min.js" defer></script>
   ```

3. **Wersjonuj go** razem z Plossy: po aktualizacji Plossy uruchom ponownie testy wizualne (repozytorium Plossy zawiera konfigurację Playwright, którą możesz pożyczyć — testy kontrastu, dostępności i zrzutów ekranu).
4. **Dokumentuj system**, linkując do stron komponentów Plossy i dopisując tylko to, co specyficzne dla Ciebie: zasady marki, co wolno, a czego nie, zatwierdzone wzorce.

## Własne komponenty

Własne komponenty rejestrują się na tej samej bazie i za darmo dostają cykl życia, odczytywanie opcji i zdarzenia — patrz [JavaScript → Własny komponent](/docs/start/javascript/). Ich teksty trzymaj w pliku językowym z `Plossy.addLocale()`, żeby dało się je tłumaczyć tak jak wbudowane ([Języki](/docs/start/jezyki/)).

## Uczciwie o ograniczeniach

- **Nie ma jeszcze biblioteki dla Figmy.** Projektanci pracują na podstawie dokumentacji i kreatora motywu; oficjalnego zestawu projektowego nie ma.
- **Tokeny, nie Sass.** Dostosowanie odbywa się przez zmienne CSS; nie ma API Sass do budowania częściowych paczek.
- **Struktura HTML komponentów należy do Plossy.** Wszystko przestylujesz tokenami i własnym CSS-em, ale zmiany w strukturze (inny HTML komponentu) oznaczają napisanie własnego komponentu.
- **Młody projekt** — wersja 0.x. Przypnij wersję, którą wdrażasz, i przed aktualizacją przejrzyj [changelog](https://github.com/plossy-ui/plossy/blob/main/CHANGELOG.md).
