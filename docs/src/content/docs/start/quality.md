---
title: Jakość i testy
description: Zakres testów przeglądarkowych i wymagania Content Security Policy przy integracji Plossy.
order: 6
---

## Zakres testów

Playwright wykrywa 1653 testów w konfiguracji lokalnej i 1633 w konfiguracji CI. Testy kontrastu obejmują wszystkie warianty przycisku głównego w stanie zwykłym, po najechaniu, przy naciśnięciu i z fokusem klawiatury, z nazwanymi i własnymi akcentami. Zagnieżdżanie sprawdzamy w pełnym arkuszu, arkuszu warstwowym, rdzeniu z osobnymi presetami i w modularnym CSS dla wszystkich 100 uporządkowanych par stylów w obu motywach.

Testy ograniczenia ruchu sprawdzają obliczone czasy przejść we wszystkich stylach na poziomie dokumentu i w zagnieżdżonych zakresach. Zmieniają preferencję na otwartej stronie w czterech wariantach CSS, w tym w rdzeniu z presetami wczytanymi osobno.

GitHub Actions uruchamia Playwright w Chromium, Firefoxie i WebKit po zmianach w `main` i przy pull requestach. Zadanie dla Chromium sprawdza też deklaracje TypeScript. Testy obejmują publiczne API, eksporty i typy pakietu, zachowanie komponentów i fokus, cykl życia i zwalnianie zasobów, adapter Bootstrap oraz regresje bezpieczeństwa. Wybrane przypadki korzystają z funkcji konkretnego silnika, np. z protokołu DevTools w Chromium do testowania kompozycji IME.

Testy responsywności i axe-core obejmują angielską dokumentację i przykłady, polską sekcję Start i indeks przykładów oraz strony publiczne, takie jak strona główna i kreator. Osobne testy językowe sprawdzają nawigację, tłumaczenia i metadane wersji językowych. Testy dostępności sprawdzają również otwarte komponenty, wybrane widoki na telefonie oraz kluczowe strony w dziesięciu stylach i dwóch motywach. Poważne i krytyczne naruszenia są porównywane z listą znanych naruszeń. Automatyczne testy obejmują wybrane reguły WCAG 2.1 A/AA.

## Uruchamianie lokalne

Zbuduj pakiet przez `npm run dist`. Polecenie `npm test` buduje dokumentację i domyślnie uruchamia Playwright w Google Chrome. Aby sprawdzić jeden zestaw na gotowych plikach, użyj np. `npx playwright test dismiss`. Ustaw `PW_BROWSER=firefox` lub `PW_BROWSER=webkit`, aby użyć odpowiedniej zainstalowanej przeglądarki Playwright.

Testy wizualne porównują zrzuty wybranych stron z lokalnymi wzorcami i są pomijane w CI. Polecenie `npx playwright test visual` porównuje zrzuty, a `npm run test:snapshots` aktualizuje wzorce po zamierzonych zmianach wyglądu. Opcjonalne polecenie `npm run test:performance` uruchamia w Chromium dwa pomiary. Pierwszy mierzy start biblioteki i podmianę listy 100 produktów przy czterokrotnie spowolnionym CPU. Drugi mierzy wstawienie i usunięcie list 100 oraz 1000 kart bez spowolnienia CPU.

Aby odtworzyć drugi pomiar, uruchom `npm run build`, a następnie `PERFORMANCE=1 PW_CHANNEL=none npx playwright test tests/performance.spec.mjs -g "historical benchmark" --workers=1`. Każda karta uruchamia quantity, tooltip i accordion. Po trzech rundach rozgrzewki test raportuje medianę i 90. percentyl z 15 rund dla każdego rozmiaru listy. Wstawienie obejmuje parsowanie HTML, inicjalizację przez obserwator i wymuszenie układu strony. Usunięcie obejmuje automatyczne niszczenie instancji, dwa obroty kolejki timerów i wymuszenie układu strony. Porównuj wyniki na tej samej maszynie, z tym samym silnikiem i bez równoległych testów.

## Content Security Policy

Test przeglądarkowy ładuje dystrybucyjne pliki JS i CSS z tego samego originu z poniższym egzekwowanym nagłówkiem odpowiedzi. Otwiera natywny modal Plossy i tooltip adaptera Bootstrap, sprawdza jego pozycjonowanie i zamyka oba komponenty klawiszem Escape.

```http
Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:
```

Ta polityka obejmuje sprawdzony scenariusz. Jeśli ładujesz pliki z CDN, dopuść jego origin w `script-src` i `style-src`. Style używają obrazów SVG w adresach `data:`, np. do znaczników wyboru i gwiazdek oceny. Dopuść tylko źródła, z których korzysta Twoja integracja przy zapytaniach i wysyłaniu plików (`connect-src`), osadzaniu odtwarzaczy (`frame-src`) oraz ładowaniu obrazów i plików multimedialnych (`img-src` lub `media-src`).

Część komponentów i adapter tworzą elementy DOM przez przypisanie tekstu do `innerHTML`. Przy `require-trusted-types-for 'script'` mogą zgłaszać błędy, jeśli aplikacja nie zapewnia wartości TrustedHTML przez własną politykę. Powyższy test dotyczy pakietu na izolowanej stronie. Witryna dokumentacji i jej interaktywne przykłady mają własne skrypty i style.
