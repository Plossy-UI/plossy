---
title: Aktualizacja z 0.8.x do 0.9.x
description: Zmiany w plikach dystrybucyjnych i zachowaniu komponentów przy aktualizacji do 0.9.x.
order: 1.5
---

Ten przewodnik opisuje zmiany przygotowane dla 0.9.x. Pełną listę zmian i stan wydania znajdziesz w [changelogu](https://github.com/plossy-ui/plossy/blob/main/CHANGELOG.md).

- **Arkusze stylów.** `plossy.min.css` zawiera style Plossy. Jeśli strona używa klas siatki, narzędziowych lub komponentów Bootstrapa, załaduj po nim `plossy.bootstrap.min.css`. W Sass po `@use 'pkg:plossy/scss/plossy';` dodaj `@use 'pkg:plossy/scss/plossy.bootstrap' as bootstrap;`. Odwołania do `plossy.pure.min.css` nadal działają i można je zamienić na `plossy.min.css`. Opcjonalny adapter JavaScript dla znaczników Bootstrapa jest osobnym plikiem. [Zgodność z Bootstrapem](/docs/start/bootstrap/)
- **Escape i fokus.** Jedno naciśnięcie zamyka jeden komponent w aktywnej warstwie. Sprawdź zagnieżdżone okna i handlery aplikacji, które anulują Escape. Aby przechwycić naciśnięcie przed wspólną obsługą, anuluj `keydown` wcześniej na ścieżce zdarzenia, np. na `document`. [Obsługa klawiatury w modalu](/docs/overlays/modal/#modal-statyczny)
- **Cykl życia.** Sprawdź kod sprzątający, który zakładał, że po `destroy()` Plossy zostawia własne klasy, atrybuty ARIA lub style w elementach. Komponenty cofają teraz własne zmiany w DOM i zachowują stan użytkownika, np. wartości pól i kolejność sortowania. Nazwy `start`, `stop` i `destroy` są zastrzeżone. [JavaScript i cykl życia](/docs/start/javascript/)
- **Opcje i importy.** Sprawdź w konsoli, które opcje odrzuca nowa walidacja. W opcjach logicznych używaj jawnego `true` lub `false`. Jeśli korzystasz z funkcji komponentów przez typowane `api` w `plossy/core`, importuj je z modułów komponentów, np. `plossy/modal`, albo użyj pełnego punktu wejścia `plossy`. [JavaScript i ESM](/docs/start/javascript/)
