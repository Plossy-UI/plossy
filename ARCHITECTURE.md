# Architektura Plossy i niezmienniki systemowe

Czternaście niezmienników obowiązuje każdy nowy komponent i każdą refaktoryzację, także po wydaniu 1.0. Obejmują udokumentowane sposoby konfiguracji, łączenia i ładowania Plossy. Implementacja ma jedno źródło prawdy dla danego stanu, a każda warstwa posiada tylko zasoby i decyzje z zakresu swojej odpowiedzialności. Obsługa zdarzenia zmienia stan jedynie wtedy, gdy komponent posiada dany kontekst lub wprost uczestniczy we wspólnym mechanizmie.

Weryfikacja obejmuje kompatybilność publicznego API, dziedziczenie tokenów, modułowe wejścia i pakiet bez zależności wykonawczych. Jeśli nowy scenariusz wymaga zmiany istniejącego kontraktu, zarejestruj przykład i ustal zakres zmiany przed edycją wspólnego mechanizmu.

Pokrycie opisuje scenariusze już obecne w repozytorium. Kryterium odbioru określa także oczekiwane domknięcie opisanych luk. Przy zmianie komponentu ustal, których niezmienników dotyka, uruchom ich testy oraz dodaj regresję dla nowej ścieżki. Automatyczna bramka wydania obejmuje testy kontraktowe i integracyjne w Chromium, Firefoxie i WebKit.

## Granice odpowiedzialności

| Obszar | Obecny właściciel | Granica kontraktu |
| --- | --- | --- |
| Montowanie i demontaż | [core.js](src/js/core.js) zarządza rejestrem instancji, obserwatorem DOM, sygnałem okresu montowania i odtwarzaniem zmian w DOM | Komponent przechwytuje konkretny sygnał przed odroczeniem pracy. Przeniesienie w tej samej kolejce zadań zachowuje instancję. Remont tworzy nowe zasoby pod tym samym publicznym uchwytem, jeśli taki jest kontrakt danej ścieżki. |
| Stan warstwy | [Modal](src/js/components/modal.js), [Offcanvas](src/js/components/offcanvas.js), [Lightbox](src/js/components/lightbox.js) i komponenty pozycjonowane posiadają swój stan i własne uchwyty do zamknięcia | Stan instancji, natywny top layer, ARIA, wpis Escape i zasoby pozycjonowania muszą opisywać tę samą fazę operacji. |
| Escape i przewijanie | [dismiss.js](src/js/dismiss.js) oraz [scroll-lock.js](src/js/scroll-lock.js) współdzielą stan dokumentu między Core, ESM i adapterem | Wybrany właściciel może odmówić zamknięcia. Wybranie go zużywa bieżące naciśnięcie. Każde zwolnienie blokady odpowiada wcześniejszemu nabyciu przez tę samą warstwę. |
| Fokus | [focus.js](src/js/focus.js) rozpoznaje dostępne kontrolki. Właściciele warstw zapamiętują i przywracają fokus | Stan początkowy i cel przywrócenia to dwie decyzje. Gdy stary wyzwalacz zniknął albo stał się nieaktywny, cel zastępczy powinien należeć do najwyższej aktywnej warstwy lub do właściwego widoku. |
| Formularze | Natywna kontrolka, np. `select` Comboboxa lub wejście źródłowe OTP, definiuje wartość wysyłaną. [FormValidate](src/js/components/form.js) posiada komunikaty błędów | Stan na wejściu wysyłanym przez formularz jest autorytatywny. Proxy i komunikaty odzwierciedlają go po ustalonych operacjach. Klon drag-and-drop nie jest kontrolką formularza. |
| Pozycjonowanie i wygląd | `place()` liczy geometrię. `autoPlace()` uruchamia aktualizacje. CSS rozwiązuje tokeny zależnie od położenia w drzewie | Komponent definiuje, kiedy kotwica i warstwa są nadal ważne. Przeniesienie warstwy do top layer lub innego hosta musi zachować zamierzony zakres tokenów i dostępność warstwy. |

## Rozpoznane przyczyny i zmiany w Etapie 1

| Odtworzony objaw przed poprawką | Przyczyna | Bieżące zabezpieczenie |
| --- | --- | --- |
| Pole Comboboxa traciło opis po `configure()` aż do ponownej walidacji. | FormValidate zapisywał opis zarówno na natywnym polu, jak i na bieżącym proxy. Nowe proxy nie odczytywało istniejącego stanu. | FormValidate zapisuje stan na `select`. Combobox odtwarza ARIA i klasy przy tworzeniu proxy oraz synchronizuje zmiany źródła. Demontaż FormValidate odtwarza opis autora i synchronizuje widoczne pole. |
| Ponowne otwarcie Comboboxa w `pl:close` pozostawiało klasę animacji wyjścia. | Kontynuacja starego zamknięcia mogła zmienić nowszy stan po callbacku i animacji. | Combobox przechwytuje sygnał życia i numer operacji przed emisją. Sprawdza oba po zdarzeniu i po animacji. Datepicker stosuje taką samą granicę dla zasobów konkretnego otwarcia, używając uchwytu portalu. |
| Anulowany reset czyścił OTP i komunikat FormValidate. | Komponenty miały różne odroczenia i część pomijała `defaultPrevented` albo używała nowego sygnału życia po remouncie. | [onFormReset](src/js/form-reset.js) czeka na wynik natywnego zdarzenia. Właściciel montowania odwołuje jeszcze oczekujące zadania przy demontażu. Z mechanizmu korzystają także Rating, Combobox, Range, Quantity, Strength, Autosize i CharCount. |
| Sto wykonanych nasłuchów `once` pozostawiało wpisy w `_cleanup`. | Przeglądarka usuwała nasłuch, a Core nadal trzymał jego procedurę sprzątania. | Core zwalnia rejestrację przed wywołaniem handlera `once`. Rejestracje przez `Component.on()` zachowują tożsamość celu, zdarzenia, handlera i fazy. |
| Ostatnie zamknięcie Modala usuwało ustawione wcześniej przez aplikację `--pl-scrollbar-w`. | Licznik nie rozróżniał własności klasy i deklaracji. | Wcześniejsza blokada aplikacji zachowuje klasę oraz szerokość przez cały cykl. Przy własnej blokadzie Plossy odtwarza poprzednią deklarację z priorytetem, o ile aplikacja w międzyczasie jej nie zmieniła. |
| Tooltip kotwicy w lokalnym motywie dark korzystał z jasnych tokenów dokumentu. | Geometria była liczona względem kotwicy, a kaskada po dojściu do hosta nie widziała jej kontekstu. | [Warstwa kontekstu](src/js/layer-context.js) przekazuje różnice w dziedziczonych wartościach Tooltipa, Popovera, Datepickera i automatycznych portali adaptera. Własne deklaracje na powierzchni nadal wygrywają z dziedziczeniem. |

Modal i Offcanvas mają zweryfikowaną wspólną kolejność przywracania fokusu opisaną w Etapie 2. `captureFocus()` obsługuje przebudowę fragmentu DOM. Lightbox, Popover i adapter mają własne procedury zamknięcia. Dla tych ścieżek pozostaje sprawdzić, jaki element zachowuje fokus, gdy aplikacja przenosi go podczas zamykania albo otwiera kolejną warstwę.

Adapter Bootstrap ma osobne `placeTip()`, kolejkę opóźnień i obsługę zdarzeń w [bootstrap.js](src/js/bootstrap.js), podczas gdy natywny Tooltip i Popover używają `place()` oraz `autoPlace()`. Wspólne mogą być neutralne reguły geometrii oraz sprzątania. Zdarzenia jQuery, konfiguracja, dostępność API i kolejność zdarzeń są częścią publicznego kontraktu adaptera. Przeniesienie całego zachowania między tymi implementacjami wymagałoby osobnej weryfikacji kompatybilności.

## Niezmienniki i kryteria odbioru

### Bieżąca ocena realizacji

Każdy punkt poniżej określa aktualne pokrycie, pozostałe luki, odpowiedzialność i kryterium odbioru.

| Niezmiennik | Stan |
| --- | --- |
| 1. Escape | Dobre pokrycie |
| 2. Fokus | Kolejność przywracania fokusu zabezpieczona dla Modal i Offcanvas |
| 3. Scroll lock | Odtwarzanie zasobów aplikacji zabezpieczone testem |
| 4. Formularze | Anulowany reset i odtworzenie proxy zabezpieczone testami oraz sekwencjami formularza |
| 5. Zdarzenia | Wymaga uzupełnienia |
| 6. `destroy()` | Wykonane `once` i osłony portali objęte pomiarem zasobów |
| 7. `configure()` | Walidacja Comboboxa zachowana bez ponownego `validate()` |
| 8. `mount()` | Dobre pokrycie |
| 9. Asynchroniczność | Zastępowanie odpowiedzi Comboboxa oraz operacji nakładek objęte testami kontrolowanej kolejności |
| 10. Modularność | Resolver, Builder oraz modułowe wejścia CSS i JS zweryfikowane na zainstalowanym tarballu |
| 11. Anulowalność | Anulowanie resetu i operacji nakładek zabezpieczone testami |
| 12. Reentrancy | Testy obejmują Combobox oraz zagnieżdżone `show()` w Tooltipie i Popoverze |
| 13. Integralność animacji | Testy zastępowania animacji Comboboxa w obu preferencjach ruchu oraz kontrolowanego przerwania animacji Modala |
| 14. Integralność kontekstu stylistycznego | Kontekst automatycznych portali i jego sprzątanie objęte testami |

### 1. Escape

- **Kontrakt** — jedno naciśnięcie dotyczy najwyższej uprawnionej warstwy w aktywnym kontekście. Anulowane zamknięcie, autorepeat i kompozycja IME zachowują reguły tej warstwy.
- **Pokrycie testami** — stosy modalne, Tooltip, Popover, aktywne przeciąganie i adapter Bootstrap. Po przeniesieniu otwartego Popovera Escape zamyka jego powierzchnię, a docelowy dialog pozostaje otwarty. [Dismiss](tests/dismiss.spec.mjs) · [Integracje](tests/component-integration.spec.mjs) · [Przenoszenie portalu](tests/portal-move.spec.mjs)
- **Luki** — usuwanie kotwicy podczas zamykania i różne kolejności importu współdzielących ten sam dokument.
- **Odpowiedzialność** — wspólny [dismiss.js](src/js/dismiss.js) wybiera warstwę. Komponent odpowiada za rejestrację, anulowanie i jej zwolnienie.
- **Kryterium odbioru** — każde naciśnięcie wywołuje co najwyżej jedną uprawnioną akcję. Zamknięcie, anulowanie lub usunięcie warstwy pozostawia poprawnie rozpoznanego kolejnego właściciela we wszystkich wspieranych profilach ładowania.

### 2. Fokus

- **Kontrakt** — fokus wraca do właściwego, istniejącego i dostępnego elementu. Stara warstwa szanuje fokus nowszej operacji.
- **Pokrycie testami** — Modal z Tooltipem i Comboboxem, stos Offcanvas + Modal, odtwarzanie fokusu po wymianie fragmentu, testy klawiatury adaptera i przeniesienie otwartego Popovera do dialogu, który zachowuje własny aktywny element. Dla Modal i Offcanvas testy obejmują niedostępnego wyzwalacza, odpowiednik o zapisanym identyfikatorze, cel zastępczy w aktywnym kontekście i fokus wybrany przez aplikację podczas zamykania. [Integracje](tests/component-integration.spec.mjs) · [Zachowanie](tests/behavior.spec.mjs) · [Adapter](tests/bootstrap-adapter.spec.mjs) · [Przenoszenie portalu](tests/portal-move.spec.mjs) · [Kontrakty Etapu 2](tests/architecture-stage-two.spec.mjs)
- **Luki** — szczegółowe przypadki zastępczego fokusu w innych rodzinach nakładek, w tym w warstwach adaptera, oraz zasady wskazania następnego celu w bardziej złożonych przebiegach aplikacji.
- **Odpowiedzialność** — [focus.js](src/js/focus.js) rozpoznaje dostępność i kolejność tabulacji. Właściciel warstwy przekazuje kontekst otwarcia oraz decyduje o bieżącym celu przywrócenia.
- **Kryterium odbioru** — po każdym zamknięciu zagnieżdżonej warstwy fokus trafia do prawidłowej kontrolki w aktywnej warstwie albo do uzgodnionego, dostępnego zastępstwa. Istniejący fokus nowszej warstwy nie zostaje przejęty.

### 3. Scroll lock

- **Kontrakt** — blokada znika dopiero po zwolnieniu ostatniego żądania Plossy. Aplikacja odzyskuje swój wcześniejszy stan dokumentu.
- **Pokrycie testami** — stos Offcanvas + Modal oraz zamykanie natywnych i adapterowych warstw w obu kolejnościach. [Integracje](tests/component-integration.spec.mjs) · [Adapter](tests/bootstrap-adapter.spec.mjs) · [Regresje Etapu 1](tests/architecture-stage-one.spec.mjs)
- **Luki** — bezpośredni zapis identycznej wartości CSS lub ponowne dodanie tej samej klasy jest dla przeglądarki nierozróżnialne od wartości będącej już w DOM. W Etapie 2 warto dalej sprawdzić powtórne zwolnienia warstw w losowych sekwencjach.
- **Odpowiedzialność** — [scroll-lock.js](src/js/scroll-lock.js) zarządza współdzielonym zasobem. Każda warstwa zwalnia tylko własne żądanie.
- **Kryterium odbioru** — testy potwierdzają utrzymanie blokady dla każdego porządku otwierania i zamykania, idempotentne zwolnienie i odtworzenie zewnętrznej klasy oraz deklaracji CSS wraz z jej priorytetem.

### 4. Formularze

- **Kontrakt** — stan publicznego API, widoczna kontrolka i natywna wartość wysyłana w FormData są zgodne po zatwierdzonej operacji. Pomocniczy DOM może reprezentować wartość, lecz jej nie wysyła.
- **Pokrycie testami** — Rating i reset, OTP, natywny select i Combobox, FormValidate po re-konfiguracji oraz integralność FormData i grup radio podczas Sortable. Regresje wydaniowe sprawdzają zaakceptowany i anulowany reset Datepickera i tekstowego Comboboxa oraz wyłączenie Comboboxa w `fieldset`. Zasiane sekwencje porównują stan formularza i zdarzenia po każdym kroku w IIFE i ESM. [Regresje](tests/stability-followup.spec.mjs) · [Integracje](tests/component-integration.spec.mjs) · [Regresje wydaniowe](tests/release-audit.spec.mjs) · [Regresje Etapu 1](tests/architecture-stage-one.spec.mjs) · [Kontrakty Etapu 2](tests/architecture-stage-two.spec.mjs)
- **Luki** — dynamiczna zmiana właściciela formularza oraz osobne testy kontraktu resetu dla wszystkich kontrolek i kombinacji.
- **Odpowiedzialność** — komponent formularza zajmuje się wartością swojego natywnego pola. FormValidate posiada komunikaty oraz powiązania walidacyjne. Sortable izoluje swoją reprezentację drag-and-drop.
- **Kryterium odbioru** — scenariusze zapisu, czyszczenia, udanego i anulowanego resetu, przebudowy oraz przesłania potwierdzają spójny wynik API, DOM i FormData dla odpowiednich kontrolek, także z otwartą warstwą.

### 5. Zdarzenia

- **Kontrakt** — jedna rzeczywista zmiana dostarcza udokumentowaną sekwencję zdarzeń raz. Handlery widzą zatwierdzoną wartość.
- **Pokrycie testami** — OTP emituje input, change i pl:change w ustalonej kolejności, a ponowne czyszczenie pustej wartości nie powtarza zdarzeń. Tooltip rozróżnia kursor, fokus i otwarcie przez API także wtedy, gdy występują równocześnie. Przeniesienie otwartego Popovera między dostępnymi hostami zachowuje liczbę zdarzeń `pl:show` i `pl:hide`. Testy sekwencji porównują dokładny przebieg zdarzeń formularzy i zamykania warstw. [Stabilność](tests/stability.spec.mjs) · [Regresje](tests/stability-followup.spec.mjs) · [Przenoszenie portalu](tests/portal-move.spec.mjs) · [Kontrakty Etapu 2](tests/architecture-stage-two.spec.mjs)
- **Luki** — jednolity spis zdarzeń natywnych i komponentowych dla każdej mutacji oraz wywołania kolejnej zmiany w handlerze pierwszego zdarzenia.
- **Odpowiedzialność** — komponent zatwierdza zmianę i wybiera moment emisji. Core zapewnia obecne kontrakty konstrukcji i anulowania zdarzeń komponentowych.
- **Kryterium odbioru** — test każdego dokumentowanego sposobu zmiany sprawdza dokładną liczbę, kolejność i dane zdarzeń oraz stan widoczny w callbackach, również przy ponownym przypisaniu tej samej wartości. W połączonych scenariuszach zakończenie działania jednego komponentu nie zmienia niezależnie podtrzymywanego stanu innego.

### 6. destroy()

- **Kontrakt** — demontaż usuwa zasoby swojej instancji, w tym listenery, timery, obserwatory i wygenerowany DOM. Wspólny listener zachowuje rejestrację, dopóki ma właściciela. Jawnie współdzielony węzeł wielokrotnego użytku zostaje bez zasobów poprzedniej instancji i bez trzymania odłączonego hosta.
- **Pokrycie testami** — zniszczenie jawne, automatyczne i powtórne, awarie callbacków, przywracanie deklaracji i zwalnianie zasobów Comboboxa oraz Tooltippa. Próba współdzielonego listenera sprawdza deduplikację wywołań i zwalnianie udziału przez abort, `once`, `off()` i `destroy()`. [Lifecycle](tests/lifecycle.spec.mjs) · [Przywracanie DOM](tests/destroy.spec.mjs) · [Regresje](tests/stability-followup.spec.mjs) · [Regresje wydaniowe](tests/release-audit.spec.mjs) · [Regresje Etapu 1](tests/architecture-stage-one.spec.mjs)
- **Luki** — bilans surowych timerów i observerów w pozostałych rodzinach komponentów oraz odłączanie warstw przy konkurujących operacjach z Etapu 2.
- **Odpowiedzialność** — Core kończy okres montowania i odtwarza zarządzane zmiany. Komponent lub helper zwalnia zasoby utworzone poza Core.
- **Kryterium odbioru** — po powtarzalnej sekwencji montowań i demontaży bilans zasobów wraca do poziomu wyjściowego. Oczekujące prace poprzedniej instancji nie mutują DOM ani nie emitują zdarzeń.

### 7. configure()

- **Kontrakt** — przebudowa zachowuje związki komponentu z otoczeniem, a aktualne powiązania wskazują tylko na bieżącą reprezentację.
- **Pokrycie testami** — odtworzenie Comboboxa przy istniejącym komunikacie, zwolnienie starych zasobów oraz równoważność IIFE i ESM w sekwencji konfiguracji. Test Comboboxa w Modal sprawdza istniejący komunikat i powiązanie ARIA od razu po przebudowie, także gdy jest w drodze wynik starszego zapytania. [Regresje](tests/stability-followup.spec.mjs) · [Lifecycle](tests/lifecycle.spec.mjs) · [Integracje](tests/component-integration.spec.mjs) · [Regresje Etapu 1](tests/architecture-stage-one.spec.mjs) · [Kontrakty Etapu 2](tests/architecture-stage-two.spec.mjs)
- **Luki** — odrębne testy aktualizacji ARIA przez aplikację po montowaniu oraz analogiczne relacje między pozostałymi komponentami.
- **Odpowiedzialność** — Core wymienia okres montowania. Współpracujące komponenty uzgadniają stabilny punkt odniesienia i ponownie wiążą nowy DOM.
- **Kryterium odbioru** — po configure() trwałe relacje nadal rozwiązują się do istniejących węzłów. Callbacki starej konfiguracji nie zmieniają nowego widoku, a test sprawdza stan bez wymuszania dodatkowego validate().

### 8. mount()

- **Kontrakt** — jeden element i jeden typ mają najwyżej jedną aktywną instancję i zestaw zasobów. Przeniesienie zachowuje tożsamość w udokumentowanych przypadkach.
- **Pokrycie testami** — skanowanie, odpinanie i przywracanie DOM, import pojedynczego modułu po czym pełnego ESM, sekwencje wielokrotnego skanowania formularzy i remountu warstw oraz ponowne otwarcie zachowanego Popovera po rzeczywistym odłączeniu z `data-pl-persist`. [Lifecycle](tests/lifecycle.spec.mjs) · [Moduły](tests/modules.spec.mjs) · [Integracje](tests/component-integration.spec.mjs) · [Przenoszenie portalu](tests/portal-move.spec.mjs) · [Kontrakty Etapu 2](tests/architecture-stage-two.spec.mjs)
- **Luki** — kombinacje późnych importów, zmian konfiguracji deklaratywnej i synchronicznych interwencji w init().
- **Odpowiedzialność** — rejestr Core rozstrzyga tożsamość. Komponent rejestruje zasoby wyłącznie w aktualnym montowaniu.
- **Kryterium odbioru** — powtarzanie dozwolonych wejść inicjalizacji nie zwiększa liczby instancji, listenerów, identyfikatorów ani wygenerowanych elementów dla tego samego pola.

### 9. Asynchroniczność

- **Kontrakt** — opóźniona odpowiedź, timer, observer oraz zakończenie starej operacji nie mogą zmienić stanu nowszej operacji.
- **Pokrycie testami** — anulowane zapytania Comboboxa, odpowiedzi po odłączeniu i ponowne otwarcia Modal i Offcanvas. Kontrolowane odpowiedzi sprawdzają stary wynik w oknie debounce, stary błąd po nowym wyniku oraz stary sukces po `configure()`, podczas gdy bieżący wynik jest w drodze. [Lifecycle](tests/lifecycle.spec.mjs) · [Zachowanie](tests/behavior.spec.mjs) · [Stabilność](tests/stability.spec.mjs) · [Regresje Etapu 1](tests/architecture-stage-one.spec.mjs) · [Kontrakty Etapu 2](tests/architecture-stage-two.spec.mjs)
- **Luki** — różne kolejności ukończenia pracy w pozostałych nakładkach i odroczonych callbackach komponentów.
- **Odpowiedzialność** — Core daje sygnał życia aktualnego montowania. Komponent odpowiada za identyfikację konkretnych operacji konkurujących w tym samym montowaniu.
- **Kryterium odbioru** — testy wymuszające odwrotną kolejność odpowiedzi po remouncie i w jednej instancji pokazują wyłącznie skutki aktualnej operacji, w tym wydarzenia, ARIA i stan formularza.

### 10. Modularność

- **Kontrakt** — udokumentowane wejścia, po dołączeniu wymaganych zależności, dają to samo zachowanie, wygląd i zdarzenia co pełny bundle.
- **Pokrycie testami** — pojedynczy import Modal, współdzielony Core i porównanie zasianej sekwencji IIFE z ESM. Testy CSS weryfikują presety, warstwy, zakresy, kolejność i deduplikację importów, kaskadę całej mapy, eksport Buildera oraz wygląd i zachowanie wybranych kompozycji w izolowanej stronie. [Moduły JS](tests/modules.spec.mjs) · [Integracje](tests/component-integration.spec.mjs) · [Zakresy stylu](tests/style-scopes.spec.mjs) · [Moduły CSS](tests/css-modules.spec.mjs)
- **Luki** — przeglądarkowe próby zainstalowanego tarballa obejmują reprezentatywne kompozycje. Artefakt z docelowym numerem wersji wymaga potwierdzenia po nadaniu numeru.
- **Odpowiedzialność** — build i manifest definiują zależności. Core oraz współdzielone helpery zapewniają interoperacyjność wspieranych wejść. Komponent zachowuje kontrakt bez ukrytych zależności od obecności innych modułów.
- **Kryterium odbioru** — test rzeczywiście zainstalowanej paczki porównuje wynik pełny i modułowy dla wymaganych zestawów, w tym CSS, tematy, użycie presetów, fokus oraz brak duplikacji plików i instancji.

### 11. Anulowalność

- **Kontrakt** — anulowana operacja pozostawia wcześniejszy stan i jego zasoby. Zużyte naciśnięcie Escape nie przechodzi do następnej warstwy, gdy wybrana warstwa odmówiła zamknięcia.
- **Pokrycie testami** — anulowane zamknięcia, anulowanie otwarcia adaptera, zniszczenie z handlera zdarzenia anulowalnego i anulowane resety formularzy. Przed odmową i po niej test porównuje top layer, klasy, fokus, scroll lock i rejestrację Escape. Test dynamicznego Modala sprawdza usunięcie wygenerowanych elementów, zwrot użyczonego węzła i rozstrzygnięcie obietnic. [Dismiss](tests/dismiss.spec.mjs) · [Adapter](tests/bootstrap-adapter.spec.mjs) · [Audyt API](tests/audit.spec.mjs) · [Regresje](tests/stability-followup.spec.mjs) · [Regresje wydaniowe](tests/release-audit.spec.mjs) · [Regresje Etapu 1](tests/architecture-stage-one.spec.mjs) · [Kontrakty Etapu 2](tests/architecture-stage-two.spec.mjs)
- **Luki** — pełna macierz skutków ubocznych anulowanych działań w pozostałych formularzach i nakładkach.
- **Odpowiedzialność** — Core propaguje anulowanie zdarzeń komponentowych i koniec montowania. Wywoływany komponent odkłada mutacje do chwili, gdy operacja jest dozwolona. Helper Escape rozlicza bieżące naciśnięcie.
- **Kryterium odbioru** — test anulowania każdej obsługiwanej operacji porównuje wartość, DOM, fokus, liczbę zasobów i zdarzenia przed i po próbie, również po upływie poprzednio zaplanowanych prac.

### 12. Reentrancy

- **Kontrakt** — synchroniczne wywołanie publicznego API w handlerze rozpoczyna poprawną operację, kontynuuje bieżącą lub ją zatrzymuje zgodnie z kontraktem. Po wyjściu wszystkie widoczne skutki należą do aktualnego stanu.
- **Pokrycie testami** — ponowne otwarcie Modal i Offcanvas w `pl:hide`, synchroniczne usunięcie i disposal adaptera oraz zagnieżdżone `show()` i `hide()` w `pl:beforeshow` Tooltippa i Popovera. Testy sprawdzają liczbę zdarzeń i wpisów Escape, ARIA i skutki anulowania. Tooltip dodatkowo sprawdza przekazanie wspólnego dymka, a Popover przywrócenie użyczonej zawartości podczas demontażu. [Stabilność](tests/stability.spec.mjs) · [Dismiss](tests/dismiss.spec.mjs) · [Regresje Etapu 1](tests/architecture-stage-one.spec.mjs) · [Regresje nakładek](tests/stability-followup.spec.mjs)
- **Luki** — pełne pokrycie kombinacji `show()`, `hide()`, `configure()` i `destroy()` w pozostałych callbackach nakładek i formularzy.
- **Odpowiedzialność** — komponent posiada maszynę stanu i weryfikuje tożsamość operacji po zewnętrznym callbacku. Core pomaga rozpoznać przerwane montowanie.
- **Kryterium odbioru** — testy zagnieżdżonych wywołań sprawdzają stan instancji, klasy przejścia, ARIA, fokus, zasoby oraz dokładną liczbę zdarzeń po osiągnięciu stanu końcowego.

### 13. Integralność animacji

- **Kontrakt** — zakończenie, anulowanie lub zastąpienie animacji nie może nadpisać bieżących klas, fokusu, widoczności ani zdarzeń końcowych.
- **Pokrycie testami** — przerwane animacje Alert i Toggle, ponowne otwarcie wskazówki adaptera podczas zanikania oraz ruch ograniczony i normalny podczas wielokrotnych zmian motywu oraz akcentu. Test nakładek jawnie anuluje zastąpioną animację otwarcia i kończy bieżącą animację zamknięcia przez WAAPI. [Lifecycle](tests/lifecycle.spec.mjs) · [Dismiss](tests/dismiss.spec.mjs) · [Integracje](tests/component-integration.spec.mjs) · [Regresje Etapu 1](tests/architecture-stage-one.spec.mjs) · [Kontrakty Etapu 2](tests/architecture-stage-two.spec.mjs)
- **Luki** — jawne wymuszenie kolejności `Animation.finish()` i `Animation.cancel()` w każdej rodzinie komponentów oraz zmiana preferencji ruchu w środku operacji.
- **Odpowiedzialność** — helper animacji określa sposób oczekiwania na zakończenie. Właściciel stanu uzależnia efekty końcowe od nadal aktualnej operacji i obsługuje anulowanie.
- **Kryterium odbioru** — testy kończą lub zastępują animacje w obu kolejnościach i porównują rzeczywisty stan docelowy przy obu preferencjach ruchu. Asercje czekają na stan obserwowalny albo na właściwą animację, z zachowaniem tego samego oczekiwanego wyglądu.

### 14. Integralność kontekstu stylistycznego (Theme Context Integrity)

- **Kontrakt** — komponent zachowuje właściwy kontekst design tokens, presetu, akcentu, motywu, kierunku tekstu i lokalnych nadpisań niezależnie od sposobu hostowania wygenerowanego DOM.
- **Pokrycie testami** — testy motywów, presetów, zagnieżdżonych zakresów stylistycznych i dynamicznej zmiany akcentów. Próba z Tooltippem w dialogu porównuje wynik szybkiego przełączania motywów i akcentów z ustaloną konfiguracją docelową. Osobne testy porównują pozycję i kontekst otwartego Tooltippa oraz Popovera po zmianie hosta. Dla Tooltippa sprawdzają również fokus, Escape, własne tokeny, RTL, oba ustawienia ruchu oraz sprzątanie przy faktycznym odłączeniu. [Zakresy stylu](tests/style-scopes.spec.mjs) · [Kontrast i akcenty](tests/contrast.spec.mjs) · [Integracje](tests/component-integration.spec.mjs) · [Regresje Etapu 1](tests/architecture-stage-one.spec.mjs) · [Przenoszenie portalu](tests/portal-move.spec.mjs)
- **Luki** — każde otwarcie odczytuje bieżące nazwy i wartości tokenów. Otwarty portal aktualizuje kontekst po obsługiwanej zmianie atrybutu na ścieżce źródła lub hosta, preferencji systemowej albo rozmiaru okna. Edycja reguły bezpośrednio przez CSSOM pojawia się w otwartym portalu przy najbliższej takiej aktualizacji. Transfery kotwic pozostałych nakładek wymagają osobnego sprawdzenia.
- **Odpowiedzialność** — system design tokens odpowiada za rozwiązywanie wartości stylistycznych, a właściciel generowanego DOM za zachowanie właściwego kontekstu przy otwarciu, zmianie hosta i zmianach zakresu źródłowego.
- **Kryterium odbioru** — komponent zachowuje zamierzony wygląd po zmianie hosta, motywu, akcentu, kierunku tekstu i lokalnych nadpisań. Test porównuje obliczone właściwości i rzeczywiste położenie między równoważnymi wariantami hostowania. W tym samym przebiegu sprawdza poprawność fokusu, powiązań dostępności i top layer przy każdej zmianie kontekstu.

[Workflow wydania](.github/workflows/release.yml) uruchamia [wspólny workflow testów](.github/workflows/test.yml) jako warunek publikacji. Nowe specy są częścią tej istniejącej bramki we wszystkich trzech silnikach. Zrzuty porównywane do lokalnych plików bazowych pozostają osobnym przebiegiem. Jeżeli pełna zgodność obrazów ma być automatycznym warunkiem wydania, potrzebne będzie zatwierdzone i wersjonowane źródło baz dla CI. Testy właściwości obliczonych działają już bez tych plików.

## Plan etapów 0.11.0

### Etap 1 — domknięcie potwierdzonych błędów

- [x] Anulowany reset formularzy.
- [x] Combobox — trwałe powiązania walidacyjne.
- [x] Combobox — reentrancy i animacje.
- [x] Core — cleanup listenerów `once`.
- [x] Scroll lock — zachowanie własności zasobów aplikacji.
- [x] Portale — zachowanie lokalnego kontekstu stylistycznego automatycznych portali.

[Jedenaście testów Etapu 1](tests/architecture-stage-one.spec.mjs) oraz [trzy testy przenoszenia Popovera](tests/portal-move.spec.mjs) uruchamiają minifikowaną dystrybucję. Bazowy przebieg Chromium odtworzył wszystkie sześć problemów. Poprawiona dystrybucja zaliczyła te scenariusze w Chromium, Firefoxie i WebKit. Kryteria i luki pozostałych niezmienników nadal obowiązują.

**Weryfikacja końcowa Etapu 1.** Macierz CI objęła 816 testów w każdym silniku, łącznie z dziewięcioma testami porównującymi arkusze warstwowe. Chromium zaliczył 813 testów przy trzech pominięciach, a WebKit 810 przy sześciu. W Firefoxie 809 testów przeszło przy pierwszej próbie, sześć pominięto, a test galerii `/examples/` przeszedł po ponowieniu. W pierwszej próbie galeria miała 36 px przepełnienia w widoku tabletu. Przeszło także 20 scenariuszy wizualnych przy identycznych sumach kontrolnych baseline’ów, build dystrybucji i dokumentacji oraz typecheck Bundler i NodeNext.

**Otwarta niestabilność galerii w Firefoxie.** W dwóch przebiegach macierzy galeria miała 36 px przepełnienia w widoku tabletu. Dwanaście niezależnych uruchomień tego samego testu bez ponowień przeszło. W 24 dodatkowych sekwencjach z czterema współbieżnymi kontekstami wszystkie 72 pomiary miały 0 px przepełnienia. Przyczyna pozostaje nieustalona.

**Kontekst portalu.** Przegląd Drop i Comboboxa potwierdził, że pozycjonowanie i natywny top layer nie przenoszą tam listy ani powierzchni do innego hosta. Drop zachowuje kontekst własnego elementu. Combobox pozycjonuje listę względem własnej widocznej kontrolki. Lightbox ma własny ciemny motyw, a globalne Notification wybiera bieżącą warstwę aplikacji bez kotwicy. Dymki adaptera z jawnym `container` pozostają bezpośrednimi dziećmi wskazanego hosta i dziedziczą jego wygląd.

Dla automatycznych portali podstawa pochodzi z istniejącego hosta. Mechanizm porównuje wartości źródła i hosta, pozyskując nazwy z deklaracji inline i z kaskady na ich ścieżkach przodków. Odczytuje także własne nazwy autora. W Firefoxie sam indeks stylu obliczonego kotwicy pomijał niektóre odziedziczone nazwy, które nadal można było odczytać bezpośrednio. Węzeł `display: contents` wnosi różnice jako wartości dziedziczone. Własne reguły CSS powierzchni zachowują pierwszeństwo, a zagnieżdżone okna pozostają w swoim natywnym dialogu. Zamknięcie zwalnia osłonę, nasłuchy, obserwator i oczekującą aktualizację. Popover i Datepicker mogą zachować ukrytą powierzchnię powiązaną przez ARIA. Współdzielony `#pl-tooltip` pozostaje ukryty bezpośrednio w `body` i jest używany przy kolejnym otwarciu.

**Przenoszenie Popovera.** Przeniesienie w ramach tego samego zadania, także przez mikrozadanie, zachowuje instancję, opcje i otwartą powierzchnię. Zmienia host i pozycję w żywym kontekście docelowym, bez ponownego `pl:show` ani `pl:hide`. Hierarchia Escape wynika z docelowego hosta. Fokus wewnątrz przenoszonej powierzchni można przywrócić tylko wtedy, gdy jest dostępny i aplikacja nie skierowała go już do innego elementu. Zamknięty lub nieaktywny dialog kończy otwarcie. Przy rzeczywistym odłączeniu z `data-pl-persist` instancja pozostaje, a powierzchnia, osłona, nasłuchy i wypożyczony DOM zostają zwolnione lub odtworzone. Po ponownym wstawieniu instancja może otworzyć nowy portal przez API. Zwykłe odłączenie nadal kończy montowanie przez Core.

**Pomiar kosztu.** Chromium 159, ten sam minifikowany CSS w obu pomiarach. Czasy otwierania to mediany z dziewięciu prób w naprzemiennej kolejności buildów. Koszt zmian zakresu zmierzono przez `Performance.getMetrics` podczas 22 przełączeń motywu, presetu, akcentu i lokalnego promienia. Wyniki opisują lokalne stanowisko testowe.

| Operacja | Przed | Po |
| --- | ---: | ---: |
| Pierwsze otwarcie Tooltippa | 2,40 ms | 3,60 ms |
| Czas jednego cyklu w serii 80 otwarć i zamknięć, zwykły zakres | 0,11 ms | 0,54 ms |
| Czas jednego cyklu w serii 80 otwarć i zamknięć, zagnieżdżony zakres | 0,33 ms | 1,06 ms |
| 500 cykli po kolei w jednym zadaniu JS, strona z 1000 wyzwalaczy | 53,1 ms | 463,1 ms |
| Czas JS przy 22 zmianach, zamknięte portale | 0,13 ms | 0,26 ms |
| Czas JS przy 22 zmianach, otwarte Tooltip i Popover | 0,62 ms | 93,43 ms |
| Aktualizacje, po których obie powierzchnie pokazały oczekiwany token | 0 z 22 | 22 z 22 |
| Inicjalizacja 1000 wyzwalaczy w ukrytym kontenerze | 8,6 ms | 8,5 ms |

Przy 1000 wyzwalaczach oraz 2050 cyklach Tooltipa, Popovera i Datepickera liczba węzłów i nasłuchów po wymuszonej kolekcji pamięci pozostała stała od pierwszej próbki po rozgrzaniu. Oba buildy miały po 2189 węzłów i 9026 nasłuchów. Po każdej serii odczytano zero otwartych portali i zero osłon. Pamięć JS po ostatniej serii wyniosła 3,53 MB przed zmianą i 4,11 MB po zmianie. Przy parametrach kompresji używanych przez build główny minifikowany JS wzrósł o 2083 B gzip i 1773 B Brotli, a opcjonalny adapter o 1130 B gzip i 1015 B Brotli. Minifikowany CSS był identyczny bajtowo.

**Szybszy odczyt nazw tokenów.** Przy każdym odczycie `getComputedStyle()` most wyszukuje początek części listy zawierającej właściwości niestandardowe. [CSSOM](https://drafts.csswg.org/cssom/#dom-window-getcomputedstyle) umieszcza je po standardowych. Ścieżki przodków i deklaracje inline pozostają źródłami nazw, a bieżące wartości rozwiązuje przeglądarka. Dzięki temu portal wykrywa również zmianę nazwy przy tej samej długości listy. Testy obejmują dodawanie, usuwanie i zastępowanie tokenów autora, zmianę konfiguracji, ponowne otwarcie po edycji CSSOM oraz przeniesienie kotwicy. [Regresje zakresów portali](tests/architecture-stage-one.spec.mjs) · [Przenoszenie portalu](tests/portal-move.spec.mjs)

W powtórzonym protokole Chromium seria 500 cykli skróciła się z 518,8 do 382,1 ms. Mediana siedmiu dodatkowych par w tej samej konfiguracji wyniosła 368,3 ms dla poprzedniego mostu i 265,0 ms dla odczytu z pominięciem standardowych właściwości. W obu wersjach 22 z 22 aktualizacji pokazało oczekiwany token. Wyniki opisują lokalne stanowisko testowe.

Optymalizacja zaliczyła ukierunkowany zestaw integracyjny w Chromium (118 testów), Firefoxie i WebKit (po 117 zaliczonych i jednym pominiętym). Zaliczyła też 20 scenariuszy wizualnych przy identycznych sumach kontrolnych baseline’ów, build dystrybucji i dokumentacji oraz typecheck Bundler i NodeNext.

### Etap 2 — odporność architektury

- [x] Deterministyczne testy sekwencji operacji.
- [x] Testy przywracania fokusu w zagnieżdżonych warstwach.
- [x] Testy anulowania i zastępowania operacji asynchronicznych.

Każda sekwencja ma model referencyjny, seed, zapis operacji i asercje po każdym ustalonym kroku. Dla warstw obserwować fokus, top layer, Escape, ARIA i scroll lock. Dla formularzy porównywać wartość, DOM, FormData i zdarzenia. Wymuszać kolejność ukończenia odpowiedzi i animacji przez warunki obserwowalne. Wynik niepowodzenia ma podawać seed, silnik, profil importu i prefiks odtwarzający problem.

| Zadanie | Pokrycie uzyskane podczas stabilizacji | Uzupełnienie Etapu 2 |
| --- | --- | --- |
| Sekwencje deterministyczne | Zasiana sekwencja Modal i Tooltip w IIFE oraz ESM. Kontrola montowania, Escape, blokady przewijania i warstw. | Każdy profil ma asercje modelu i komunikat z prefiksem operacji. Dwa seedy formularza łączą Combobox, FormValidate i OTP oraz porównują DOM, FormData, ARIA i dokładne zdarzenia. |
| Fokus w zagnieżdżonych warstwach | Zamykanie stosu z dostępnymi wyzwalaczami i transfer Popovera między dialogami. | Testy usuniętego, wyłączonego, ukrytego lub przeniesionego wyzwalacza, wyboru aplikacji, odpowiednika po `id` lub `data-pl-focus-key` oraz braku właściwego zastępstwa po zamknięciu ostatniej warstwy. |
| Anulowanie i zastępowanie | Guardy życia i generacji, testy zapytań Comboboxa, zastępowanie animacji Comboboxa i anulowanie resetu. | Rozstrzyganie odpowiedzi w zadanej kolejności, także przed końcem debounce. Jawne wstrzymanie, anulowanie i zakończenie animacji warstwy z asercjami zdarzeń, fokusu i zasobów. |

Modal i Offcanvas używają tej samej kolejności przywracania fokusu. Prawidłowy fokus ustawiony przez aplikację ma pierwszeństwo. Dalej sprawdzane są dostępność pierwotnego wyzwalacza oraz jego odpowiednik o zapisanym `data-pl-focus-key` lub `id`. Cel zastępczy pochodzi z najwyższej aktywnej warstwy albo z zapisanego kontekstu wyzwalacza. Plossy zapisuje najbliższy dialog, formularz, obszar strukturalny lub grupę, a w razie ich braku bezpośredniego rodzica. Gdy zabraknie tam dostępnej kontrolki, Plossy zachowuje rozstrzygnięcie przeglądarki. [Wzorzec dialogu WAI-ARIA](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)

Pierwsze testy na buildzie po Etapie 1 wykazały pięć błędów fokusu. Natywne zamknięcie nie wybierało zastępstwa przy niedostępnym wyzwalaczu, a ponowne wywołanie `focus()` przez Plossy mogło nadpisać wybór aplikacji. Osobne testy potwierdziły brak wyszukiwania odpowiednika po `id` i `data-pl-focus-key` przed dodaniem tej ścieżki.

**Weryfikacja Etapu 2.** Ukierunkowany zestaw 262 testów przeszedł w Chromium. Firefox i WebKit zaliczyły po 261, pomijając test IME zależny od Chromium DevTools Protocol. Zaliczone zostały także wszystkie 12 nowych przypadków w każdym silniku, po pięć testów axe otwartych warstw, 20 porównań wizualnych przy identycznych sumach kontrolnych baseline’ów, build dystrybucji i dokumentacji oraz typecheck Bundler i NodeNext. Pełny odbiór paczki przewiduje Etap 4.

W pierwszym przebiegu WebKit test Toggle wysłał Spację po potwierdzeniu zmiany viewportu, zanim `MediaQueryList` zaktualizował wynik. Pomiar powtórzył to na buildzie po Etapie 1. Test oczekuje teraz na aktywację Toggle przed wysłaniem klawisza i przeszedł 30 powtórzeń w WebKit.

**Koszt przywracania fokusu.** W lokalnym pomiarze Chromium 159 mediana dziewięciu prób wzrosła z 15,0 do 15,8 ms na 80 cykli Modal nad Offcanvas. Oba buildy korzystały z tego samego CSS i miały wyłączone animacje. Główny minifikowany JS wzrósł o 383 B gzip. Minifikowany CSS pozostał identyczny bajtowo.

### Etap 3 — modularność CSS

- [x] Produkcyjna mapa zależności.
- [x] Eksporty npm i CDN.
- [x] Integracja Buildera.
- [x] Porównanie pełnej i modularnej dystrybucji.

Manifest bierze kolejność z `_components.scss`, `_utilities.scss` i `_presets.scss`. Mapa rozróżnia style wymagane przez komponent i opcjonalne style treści aplikacji. Resolver składa wszystkie wybrane moduły w jednym przebiegu, zwraca ścieżki npm i CDN oraz ładuje presety po utilities. Profil podstawowy zawiera tokeny, bazę HTML, wspólne stany, klasy dostępności, inwersję i ochronę atrybutu `hidden`. Modal pobiera natywne pola wymagane przez `prompt()`, a pełny Form dołącza pozostałe reguły z tego samego źródła SCSS.

Builder używa tej samej mapy i resolvera. Koduje wybór dystrybucji w udostępnianym URL. Starsze odnośniki wybierają pełny rdzeń. Wersja w adresie CDN modularnego eksportu jest przypięta do dokładnej wersji paczki. Kod wynikowy składa się z uporządkowanych odnośników `<link>` i dotychczasowego JavaScriptu. [Katalog budowania](build/css-catalog.mjs) · [Resolver](src/css/resolve.mjs)

**Rozmiary CSS w bajtach.** Polecenie `node build/css-sizes.mjs` mierzy pliki po `npm run dist`. Suma CDN kompresuje każde żądanie osobno. Wynik bundlera pochodzi z jednego wejścia CSS skompilowanego przez esbuild. Oba pomiary uwzględniają nagłówki zachowane w danym wyniku i używają gzip 9 oraz Brotli 11.

Builder porównuje rozmiary arkuszy z własnego eksportu z pojedynczym `plossy.min.css`, korzystając z pomiarów plików z bieżącego buildu. Wskazuje formaty, w których pełny arkusz jest mniejszy. Dla dowolnego wybranego zestawu modularnego podaje polecenie do pomiaru tego samego zestawu po połączeniu w esbuild.

| Zestaw | Wariant | Minified | gzip | Brotli |
| --- | --- | ---: | ---: | ---: |
| Pełny arkusz | Jeden plik | 523 389 | 76 320 | 58 636 |
| Baza i wspólne utilities | CDN, 2 pliki | 55 559 | 7 439 | 6 298 |
| Button, bazowy Soft | CDN, 3 pliki | 72 147 | 9 983 | 8 510 |
| Modal i zależności, bazowy Soft | CDN, 6 plików | 88 691 | 14 310 | 12 203 |
| Modal i zależności, bazowy Soft | Bundler | 88 506 | 12 229 | 9 929 |
| Modal i zależności, wszystkie presety | CDN, 15 plików | 113 532 | 21 790 | 18 604 |
| Modal i zależności, wszystkie presety | Bundler | 113 338 | 16 092 | 12 897 |
| Modal i pełny Form, wszystkie presety | CDN, 16 plików | 140 530 | 28 135 | 23 961 |
| Wszystkie moduły, utilities i presety | CDN, 80 plików | 544 336 | 128 234 | 107 961 |
| Wszystkie moduły, utilities i presety | Bundler | 524 348 | 76 375 | 58 874 |

Dotychczasowe pliki dystrybucyjne zachowują tożsamość bajtową. Dla całego zestawu przed minifikacją Sass emituje identyczny arkusz w obu wariantach. Pełny arkusz pozostaje mniejszym transferem, gdy strona przez CDN ładuje wszystkie komponenty.

**Weryfikacja Etapu 3.** Chromium, Firefox i WebKit zaliczyły osiem nowych przypadków, w tym 100 uporządkowanych par stylów w obu motywach oraz przełączanie presetów i preferencji ruchu. Porównanie Modal obejmuje style obliczone, zrzut piksel w piksel, fokus, Escape i wynik `prompt()`. Osobne testy obejmują FormValidate i Combobox, Tooltip, Notification, Slideshow, utilities oraz odtworzenie i wykonanie eksportu Buildera. Przeszło 20 porównań z dotychczasowymi baseline’ami, build dystrybucji i dokumentacji oraz typecheck Bundler i NodeNext. Integracja Buildera używała lokalnych plików pod adresami CDN. [Kontrakty modularności CSS](tests/css-modules.spec.mjs)

Lokalny tarball zawiera 450 plików. Próba po instalacji rozwiązała 94 ścieżki modularne, sprawdziła dotychczasowe importy, kompilację Sass i typy oraz uruchomiła Modal w trzech silnikach. Pierwszy test w Firefoxie liczył powtórne żądania CSS przy niedeklarowanym kodowaniu dokumentu testowego. Po podaniu UTF-8 każde żądanie odpowiadało jednemu arkuszowi, a asercja liczby pobrań pozostała w teście. Audyt końcowego wydania pozostaje częścią Etapu 4.

### Etap 4 — odbiór wydania

- [x] Pełna macierz trzech silników w zakresie bramki wydania.
- [x] Regresja wizualna.
- [x] Testy instalowalnej paczki.
- [ ] Niezależny audyt końcowy.

Odbiór dotyczy tego samego artefaktu, który ma zostać wydany. Weryfikacja obejmuje zawartość paczki, eksporty, typy, rozmiar, wynik macierzy, zgodność z baseline’ami i najnowsze kryteria odbioru niezmienników.

[Raport lokalnego odbioru](RELEASE-READINESS.md) zapisuje wyniki dla 14 niezmienników, łączny wynik bramki po zatwierdzeniu ośmiu eksportów CSS oraz pomiary na zainstalowanej paczce. Rozszerzony test warstw w Chromium pozostał nieukończony z powodu limitu czasu. Domyślna próba CI i oddzielne porównanie 16 konfiguracji przeszły. Kontrolny tarball zawiera bieżącą wersję z manifestu.
