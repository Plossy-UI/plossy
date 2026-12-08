# Odbiór wydaniowy Plossy 0.11.0

## Finalny artefakt z 8 grudnia 2026 r.

- `plossy-0.11.0.tgz` zawiera 450 plików i waży 2 015 550 B. SHA-256 `ffac832ba41b4d3e84a77be0a3698ea6817bb5acefa78a3ef15cc51b1b012cd7` zweryfikowano po skopiowaniu paczki i pliku sumy do katalogu głównego repozytorium.
- Porównanie z zaakceptowanym RC1 wykazało 202 pliki identyczne bajtowo i 248 plików z oczekiwanymi różnicami wydaniowymi. Obejmują numer wersji, wynikowe nazwy 42 chunków ESM i odwołania do nich, adresy CDN oraz wygenerowaną tabelę rozmiarów README. Zmiana tekstu wersji zmniejszyła wynik Brotli modułu Modal z 14 507 do 14 489 B. Zaokrąglona wartość w tabeli zmieniła się z 15 do 14 kB.
- Świeża instalacja paczki w trybie offline potwierdziła 39 wejść ESM, 94 wpisy modularnego CSS, kompilację Sass i typy TypeScript w trybach Bundler i NodeNext. Przeszło 15 kombinacji silnika i wariantu dystrybucji CSS, każda w 20 konfiguracjach stylu i motywu. Na zainstalowanej paczce Chromium, Firefox i WebKit zaliczyły po 24 testy audytu, portali i Glass Notification.
- Build dokumentacji PL i EN zawiera 269 dokumentów HTML i 60 plików `_astro`. Zweryfikowano wersję w nagłówkach i Builderze oraz obecność wszystkich zasobów `_astro` wskazanych przez HTML. Zestaw testów dokumentacji, Buildera, API i typów zaliczył 19 przypadków. Test strony zastępczej pominięto, ponieważ wszystkie strony mają tłumaczenia. Sumy 140 dotychczasowych plików bazowych pozostały identyczne.

## Niezależny audyt statyczny i reprodukcje RC1 z 8 grudnia 2026 r.

### Potwierdzone problemy objęte poprawką

| Zgłoszenie | Wynik w aktualnym kodzie |
| --- | --- |
| S1 | Tooltip i Popover zachowują źródło każdego pola. Deklaratywne wartości i natywny `title` pozostają tekstem, gdy JavaScript włącza HTML. Opcje oraz `setTitle()` i `update()` nadal obsługują zaufane ciągi HTML. |
| S2 | Zmiana sandboxu galerii Lightbox jest opcją JavaScript. Domyślne profile osadzania nadal działają. |
| S3 | Deklaratywne adresy Upload i Combobox wymagają HTTP(S) i zgodności z originem dokumentu. Dokument o originie `null` nie dopuszcza żadnego deklaratywnego adresu. Test obejmuje również adres `blob:` utworzony przez dokument o zwykłym originie. |
| B1 | Programistyczne Alert i Nav obsługują własne kontrolki i respektują granice zagnieżdżonych instancji. |
| B2, B3 | Zaakceptowany reset synchronizuje Datepicker i oba warianty Comboboxa. Anulowany reset pozostawia wartości. Combobox respektuje dynamiczne wyłączenie, w tym regułę pierwszego `legend` w `fieldset`. |
| B4 | Scroll przekazuje bieżący stan do `pushState`, ScrollspyNav i Switcher do `replaceState`. Test obejmuje obiekt stanu aplikacji i pojedyncze wywołanie dotychczasowej metody historii. Próba nie imitowała wewnętrznych indeksów ani kluczy konkretnego routera SPA. |
| B6 | Wspólny handler jest wykonywany raz na zdarzenie dla danego celu, typu i fazy. Każda instancja osobno zwalnia swój udział przez `off()`, `AbortSignal`, `once` lub `destroy()`. Właściwość `passive` odpowiada pierwszej rejestracji, zgodnie z deduplikacją natywnego EventTarget. |
| B8 | Anulowany dynamiczny Modal sprząta swój DOM i zwraca przekazany węzeł do jego poprzedniego rodzica. Alert, Confirm i Prompt zwracają odpowiednio `undefined`, `false` i `null`. |
| B9 | Niewymierzalny Slider zachowuje skończony stan i nie uruchamia sprężyny. Po odzyskaniu wymiarów ponownie mierzy pozycje i pozwala zmieniać slajdy. |

Czternaście testów wykazało problem na zachowanej minifikowanej dystrybucji sprzed poprawek. Dotychczasowe testy reentrancy, przenoszenia dymków pomiędzy dialogami i zwalniania portali pozostają częścią weryfikacji. [Regresje audytu](tests/release-audit.spec.mjs) · [Regresje nakładek](tests/stability-followup.spec.mjs) · [Portale](tests/portal-move.spec.mjs)

Build RC1 miał wersję `0.10.0` w manifeście. Lokalny tarball zawierał 450 plików, ważył 2 015 655 B i miał SHA-256 `889ebd2972c4f1cc553a87921da3b5fd5fdd11270cfb4928649ae631da686da9`. Instalacja kontrolna potwierdziła 39 wejść ESM, 94 wpisy modularnego CSS oraz deklaracje TypeScript w trybach Bundler i NodeNext. Wszystkie 14 nowych regresji przeszło na tej paczce w Chromium, Firefox i WebKit. Zestaw 43 regresji audytu, portali i cyklu życia przeszedł na buildzie w każdym z trzech silników. Inwentarz Playwright obejmuje 877 testów lokalnych i 857 w standardowym CI.

### Standardowa macierz odbioru

| Silnik | Pierwszy pełny przebieg | Wynik po weryfikacji Glass Notification |
| --- | --- | --- |
| Chromium | 852 zaliczone, 3 pominięte, 2 niepowodzenia | 854 zaliczone, 3 pominięte po powtórzeniu dwóch przypadków na tym samym buildzie |
| Firefox | 851 zaliczonych, 6 pominiętych | 851 zaliczonych, 6 pominiętych |
| WebKit | 851 zaliczonych, 6 pominiętych | 851 zaliczonych, 6 pominiętych |

Pominięcia obejmują testy zależne od silnika, opt-in pomiary wydajności i scenariusz zastępczy dla brakujących tłumaczeń. Niezależnie wykonano opisany niżej pomiar wydajności. Pakiet przeszedł także wszystkie 14 nowych regresji w Chromium przy osobnych importach ESM.

Zaliczyło się 20 porównań z istniejącymi baseline’ami. Sumy 140 plików bazowych oraz 117 arkuszy CSS zostały zachowane. Dwa testy pikselowe Glass Notification w pierwszym pełnym przebiegu Chromium pokazały wzorzec odpowiadający próbce z widocznym cieniem. Na obu buildach zatrzymanie przejścia `box-shadow` odtworzyło ten sam wzorzec niezgodnych pikseli i dokończenie go przywróciło oczekiwane wartości. Test oczekuje teraz na obliczony `box-shadow: none` przed porównaniem tych samych współrzędnych. Po tej zmianie wszystkie cztery testy Glass przeszły po pięć razy w każdym silniku, z identycznym kodem dystrybucji. Pierwsze wyniki i obrazy zostały zachowane poza tarballem.

Pięć naprzemiennych serii Chromium sprzed poprawek i po nich używało tych samych danych i arkusza CSS. Mediany montażu i demontażu 100 kart wyniosły w obu buildach 14,4 i 8,9 ms. Dla 1000 kart oba czasy zmieniły się z 154,8 i 50,1 ms na 158,9 i 53,4 ms. Podmiana 100 produktów przy spowolnieniu procesora ×4 wypadła odpowiednio 135,4 i 130,5 ms, a czas startu JS wyniósł 5,7 i 6,9 ms przy znacznie większym rozrzucie między próbami. Pierwsza wersja własności listenerów miała różnicę 8,4 ms przy demontażu 1000 kart. Po uproszczeniu rejestru różnica median wyniosła 3,3 ms w powtórzonej próbie. To wynik lokalnego zestawu i konfiguracji, bez uogólnienia na inne urządzenia. Minifikowany pełny JS wzrósł o 2930 B, po gzip 9 o 805 B, po Brotli 11 o 689 B.

### Pozostałe uwagi raportu Claude’a

| Zgłoszenie | Kwalifikacja na podstawie aktualnego kodu i zakres dalszej pracy |
| --- | --- |
| S2 i S3, dodatkowe uwagi | Osadzanie adresów HTTP(S) pozostaje obsługiwaną funkcją Lightbox. Deklaratywny Upload nadal może wysłać żądanie z danymi do własnej domeny. Autoryzacja i ochrona CSRF należą do serwera. |
| S4 | Znane zachowanie. Obraz opcji Comboboxa może odwoływać się do zewnętrznego zasobu. Ograniczenia źródeł obrazów aplikacja może ustalić przez CSP. |
| S5 | Niespójność renderowania zaufanych tłumaczeń do przyszłego sprawdzenia. Próba Chromium potwierdziła, że `addLocale('__proto__', …)` rejestruje klucz `--proto--` i zachowuje prototyp. |
| S6 | Znana luka walidacji. JSON `data-bs-config` sprawdza selektor `parent`. Błędna wartość w bezpośrednim `data-bs-parent` spowodowała `SyntaxError` w Chromium. |
| B5 | Próba Chromium potwierdziła, że tryb `hover` Popovera przechwytuje kliknięcie linku. Zmiana wymaga osobnego uzgodnienia sterowania dla myszy, klawiatury i dotyku. |
| B7 | Krótkie przeniesienie w DOM i trwałe odłączenie tworzą różne ścieżki cyklu życia. Dłuższy keep-alive oraz automatyczne sprzątanie ręcznie przeskanowanych poddrzew Shadow DOM wymagają osobnych reprodukcji. |
| B10 | Ponowne uruchamianie kolejki Upload po `configure()` wymaga ustalenia, czy aplikacja oczekuje wznowienia, czy jawnego ponowienia. |
| B11 | Asynchroniczny koniec zanikania Tooltippa może zostać zastąpiony przez przejęcie wspólnego dymka. Gwarancja `pl:hidden` dla zastąpionej operacji oraz współistnienie wielu niezależnych pełnych kopii bundla wymagają osobnych kontraktów i testów. |
| B12 | Datepicker odtwarza zastane `data-value` przy demontażu. Zastane `hidden` w Accordion, Nav i Filter, atrybuty Video oraz klasy FormValidate wymagają osobnych testów własności stanu. |
| B13 | Własne schematy rozszerzeń wymagają osobnej weryfikacji wartości logicznych bez typu i obsługi nieznanego typu reguły. |
| B14 | Kliknięcia w DOM zmieniany podczas obsługi zdarzenia oraz klikanie paska przewijania w RTL wymagają niezależnych reprodukcji w przeglądarkach. |
| B15 | Filter używa `append()` przy sortowaniu. Zachowanie stanu ramek i animacji można zbadać oddzielnie, także dla przeglądarek bez `moveBefore()`. |
| B16 | Język nakładek generowanych poza kontekstem wyzwalacza wymaga osobnego kontraktu źródła `lang`, także dla funkcji uruchamianych programistycznie. |
| P1–P3 | Hipotezy dotyczą kosztu delegacji i skanowania. Wymagają profilowania na rzeczywistych dokumentach i mają oddzielny zakres od korekty własności listenerów. |
| A1 | Notification dodaje treść oraz rolę na nowym węźle. Wynik ogłaszania wymaga próby z czytnikami ekranu. |
| A2 | Etykieta i stan PasswordToggle, fokus po usunięciu Alertu oraz walidacja pól zewnętrznych przez `form=` wymagają odrębnych scenariuszy dostępności. |
| Proces | Wzmianka o czerwonym `.last-run.json` dotyczy historycznego przebiegu o nieustalonej wersji artefaktu. Raport poniżej podaje osobno wyniki ze znanym stanem źródeł i plikami dystrybucji. Klucza IndexNow używa się publicznie w mechanizmie weryfikacji protokołu. |

## Weryfikacja uzupełniająca z 8 grudnia 2026 r.

- **Niezmienniki 5, 6, 11 i 12.** W publicznym 0.10.0 i w poprzednim kandydacie zagnieżdżone `show()` w `pl:beforeshow` Tooltippa i Popovera emitowało po dwa `pl:show` i pozostawiało po jednym wpisie Escape po `destroy()`. Po poprawce każde otwarcie emituje jedno `pl:show`, a demontaż usuwa rejestrację. Testy obejmują anulowanie, przerwanie przez `hide()` oraz przywrócenie zawartości użyczonej Popoverowi. [Regresje nakładek](tests/stability-followup.spec.mjs)
- **Niezmienniki 1, 2, 6 i 14.** Tooltip przechodzi między aktywnymi dialogami z tą samą instancją i dymkiem. Testy sprawdzają kontekst, własny token CSS, RTL, rzeczywiste położenie po animacji, fokus, ARIA, Escape i brak ponownej emisji podczas transferu. Nieaktywny dialog i faktyczne odłączenie zamykają dymek. Kotwica oznaczona `data-pl-persist` zachowuje instancję. [Testy portali](tests/portal-move.spec.mjs)
- Instalacja kontrolna użyła lokalnego tarballa z 450 plikami, 39 wejściami ESM i 94 plikami rozwiązywanymi z katalogu modularnego CSS. Paczka waży 2 004 162 B. Jej SHA-256 to `d1a80315fcaa413c3b2ecf895a82f3de428298de238d96b18801f2a16ae95852`. Wersja w manifeście nadal wynosi `0.10.0`.
- Wszystkie sześć nowych testów wykryło problemy na poprzedniej minifikowanej dystrybucji. Zainstalowana paczka zaliczyła te sześć przypadków w Chromium, Firefox i WebKit, zarówno z pełnym skryptem, jak i z osobnymi importami ESM. Przeszły też build dystrybucji i dokumentacji PL oraz EN, TypeScript w trybach Bundler i NodeNext oraz 20 porównań z istniejącymi baseline’ami. Sprawdzono identyczność 117 arkuszy CSS z poprzednim kandydatem.
- Szerszy zestaw 230 testów na silnik objął cykl życia, integracje komponentów, adapter Bootstrap, bezpieczeństwo, publiczne API i moduły CSS oraz JS. Chromium zaliczył 230 przypadków, Firefox i WebKit po 229. Oba pominęły test IME przeznaczony dla Chromium. Pełny przebieg Etapu 4 opisany poniżej dotyczy poprzedniego artefaktu. Aktualny inwentarz zawiera 863 testy lokalne i 843 w konfiguracji CI.

## Audyt poprzedniego kandydata

Audyt lokalnego kandydata z 7 grudnia 2026 r. Kod, paczka i dokumentacja zostały zbudowane w Node.js 22.23.5. Manifest kandydata zachowuje wersję `0.10.0` do czasu nadania numeru przez maintainerkę.

## Decyzja

**Lokalny odbiór zakończony. W wykonanym zakresie nie stwierdzono blokerów funkcjonalnych ani bezpieczeństwa.** Pierwszy przebieg bramki API wykazał brak ośmiu zamierzonych eksportów CSS w snapshocie. Po potwierdzeniu zgodności tych wejść i zatwierdzeniu aktualizacji test kontraktowy przeszedł w trzech silnikach.

Rozszerzony test warstw w Chromium przekroczył limit czasu. Pozostaje ograniczeniem weryfikacji rozszerzonej. Stanowi oddzielny wynik od zaliczonego testu CI i od dodatkowego porównania statycznych przykładów. Ostateczny numer i niezależny odbiór gotowego artefaktu pozostają po stronie wydania.

## Macierz i artefakty

Uruchomiłem cały inwentarz CI po 837 przypadków na silnik, dodatkowo z włączonym `LAYERS_FULL=1`. Pierwszy przebieg był bez ponowień. Liczby końcowe składają wyniki tego przebiegu i powtórek konkretnych testów kontraktowych na tych samych plikach `dist`.

| Silnik | Pierwszy przebieg | Wynik zakresu bramki CI po weryfikacji |
| --- | --- | --- |
| Chromium 159.0.8154.6 | 832 zaliczone, 3 pominięte, 2 niepowodzenia | 834 zaliczone, 3 pominięte. Przeszedł snapshot API oraz zwykłe porównanie warstw. |
| Firefox 159.0 | 830 zaliczonych, 6 pominiętych, 1 niepowodzenie | 831 zaliczonych, 6 pominiętych. Przeszedł snapshot API. |
| WebKit 27.2 | 830 zaliczonych, 6 pominiętych, 1 niepowodzenie | 831 zaliczonych, 6 pominiętych. Przeszedł snapshot API. |

Po zmianach w dokumentacji i snapshocie każdy silnik zaliczył dodatkowy zestaw 28 testów API, Sass, CSS, Buildera, typów i bezpieczeństwa oraz po dwa testy zaktualizowanych instrukcji PL i EN. Pominięcia w macierzy obejmują dwa osobne benchmarki oraz stronę zastępczą dla brakującego tłumaczenia, ponieważ wszystkie strony mają tłumaczenia. W Firefoxie i WebKit dochodzą dwa przypadki forced colors oraz jeden IME wymagający Chromium.

Zarówno pierwsze, jak i końcowe porównanie wizualne zaliczyło 20 scenariuszy w Google Chrome 158.0.8127.107. Sumy wszystkich istniejących baseline’ów obrazowych są identyczne.

**Rozszerzone warstwy CSS.** Test elementów w Chromium przekroczył niezmieniony limit 1 080 000 ms i pozostał niezaliczony. Domyślna wersja tego testu zaliczyła się w 1,3 min. Niezależne porównanie wykonane wewnątrz Chromium porównało obliczone wartości CSS bez serializowania ich do runnera. Znalazło zero różnic dla 279 statycznych przykładów w 16 kombinacjach stylu, motywu i akcentu, z 713 właściwościami na 3 101 elementach i ich pseudoelementach. Firefox i WebKit zaliczyły rozszerzony test obowiązującą metodą. Test warstw odnotowuje przypadki pominiętych przykładów, kiedy sam JS wygenerował różną liczbę elementów. Dodatkowe porównanie statyczne sprawdza CSS w swoim zakresie.

Katalog `docs/dist` zawiera 269 dokumentów HTML i 60 plików w `_astro`. Odczyt odwołań do `_astro` z HTML potwierdził obecność wskazywanych zasobów. Sprawdziłem język dokumentu dla stron głównych, Buildera i instrukcji instalacji PL oraz EN. TypeScript przeszedł w trybach Bundler i NodeNext w repozytorium i u konsumenta.

Tarball kontrolny `plossy-0.10.0.tgz` waży 2 003 329 B. Jego SHA-256 to `43fab9e97fe3654dbef9e299686774bf2f36b626d1482b191e817ae877590683`. Powtórny build po dopisaniu eksportów do dokumentacji i testu zachował identyczne sumy wszystkich 332 plików `dist`. Zainstalowałem także ten końcowy tarball i powtórzyłem na nim próby npm, bundlera, Sass i przeglądarek.

## Niezmienniki systemowe

Status dotyczy wykonanych scenariuszy. Szczegółowe definicje, właściciele i granice pokrycia obowiązują zgodnie z [ARCHITECTURE.md](ARCHITECTURE.md#niezmienniki-i-kryteria-odbioru).

| Niezmiennik | Dowód odbioru | Granica weryfikacji |
| --- | --- | --- |
| 1. Escape | Modal, Popover i Tooltip zamykają się kolejno. Anulowane zamknięcie zużywa naciśnięcie. Osobno sprawdzono IME w Chromium. [Dismiss](tests/dismiss.spec.mjs) | Brzegi zależne od usuwania kotwicy i kolejności importów pozostają opisane w architekturze. |
| 2. Fokus | Modal i Offcanvas zachowują decyzję aplikacji, przywracają wyzwalacz lub dostępne zastępstwo. Integracje sprawdzają klawiaturę i zmianę hosta portalu. [Etap 2](tests/architecture-stage-two.spec.mjs) · [Portale](tests/portal-move.spec.mjs) | Kolejność zastępstw w pozostałych rodzinach warstw wymaga własnych testów. |
| 3. Scroll lock | Zamykanie stosu w różnej kolejności utrzymuje blokadę ostatniego właściciela. Testy obejmują wartości i priorytety należące do aplikacji. [Etap 1](tests/architecture-stage-one.spec.mjs) · [Integracje](tests/component-integration.spec.mjs) | Ponowny zapis identycznej wartości CSS przez aplikację nie zmienia obserwowalnego stanu DOM. |
| 4. Formularze | OTP, Rating, Combobox i Sortable sprawdzają zgodność API, DOM i FormData po przebudowie, resecie, wyborze i przeciąganiu. [Regresje](tests/stability-followup.spec.mjs) · [Etap 2](tests/architecture-stage-two.spec.mjs) | Zmianę właściciela formularza w locie trzeba nadal pokrywać dla oddzielnych kontrolek. |
| 5. Zdarzenia | Zasiane sekwencje porównują kolejność i liczbę zdarzeń. Testy Tooltipa i przenoszenia Popovera sprawdzają niezależność źródeł otwarcia. [Etap 2](tests/architecture-stage-two.spec.mjs) · [Regresje](tests/stability-followup.spec.mjs) · [Portale](tests/portal-move.spec.mjs) | Pełna lista kombinacji ponownego wejścia w zdarzenia pozostaje otwarta. |
| 6. `destroy()` | Testy obejmują demontaż automatyczny i programowy, zwalnianie `once`, anulowanie zapytań i usuwanie osłon portali. [Lifecycle](tests/lifecycle.spec.mjs) · [Demontaż](tests/destroy.spec.mjs) · [Etap 1](tests/architecture-stage-one.spec.mjs) | Bilans surowych timerów i obserwatorów sprawdzono dla wybranych mechanizmów. |
| 7. `configure()` | Odbudowany Combobox zachowuje powiązania walidacyjne. Odpowiedź poprzedniej konfiguracji pozostaje bez wpływu na nową. [Etap 1](tests/architecture-stage-one.spec.mjs) · [Etap 2](tests/architecture-stage-two.spec.mjs) | Dalsze pokrycie dotyczy zewnętrznych modyfikacji ARIA i innych komponentów przebudowujących DOM. |
| 8. `mount()` | Wielokrotne skanowanie, odpinanie i ponowne wpinanie oraz mieszane importy ESM utrzymują tożsamość i liczbę instancji. [Moduły](tests/modules.spec.mjs) · [Lifecycle](tests/lifecycle.spec.mjs) · [Integracje](tests/component-integration.spec.mjs) | Egzotyczne kolejności późnych importów i synchroniczne interwencje w `init()` pozostają poza pełną macierzą. |
| 9. Asynchroniczność | Wstrzymane odpowiedzi Comboboxa oraz zastępowane operacje otwarcia i zamknięcia nie aktualizują bieżącego stanu. [Etap 2](tests/architecture-stage-two.spec.mjs) · [Lifecycle](tests/lifecycle.spec.mjs) | Dowód dotyczy testowanych źródeł opóźnień i kolejności ukończenia. |
| 10. Modularność | 39 wejść ESM, resolver, Builder i importy CSS pracują na zainstalowanym tarballu. Porównano pięć dystrybucji CSS i komplet źródeł w kaskadzie. [Moduły](tests/modules.spec.mjs) · [CSS](tests/css-modules.spec.mjs) | Interakcje w przeglądarce obejmują reprezentatywne kompozycje i wszystkie presety w tych kompozycjach. |
| 11. Anulowalność | Anulowany reset i odrzucone operacje warstwy zachowują stan pól, fokus, scroll lock, top layer i rejestrację Escape. [Dismiss](tests/dismiss.spec.mjs) · [Etap 1](tests/architecture-stage-one.spec.mjs) · [Etap 2](tests/architecture-stage-two.spec.mjs) | Nie sprawdzono osobno każdego efektu ubocznego wszystkich formularzy i nakładek. |
| 12. Reentrancy | Ponowne otwarcie lub przebudowa z callbacku, synchroniczne usunięcie i disposal adaptera są sprawdzane na stanie końcowym. [Stabilność](tests/stability.spec.mjs) · [Etap 1](tests/architecture-stage-one.spec.mjs) · [Adapter](tests/bootstrap-adapter.spec.mjs) | Pozostałe kombinacje callbacków mają udokumentowane luki w architekturze. |
| 13. Integralność animacji | Sprawdzono anulowanie, zastąpienie i jawne dokończenie operacji WAAPI oraz przełączanie preferencji ruchu i zakresów CSS. [Etap 2](tests/architecture-stage-two.spec.mjs) · [Reduced motion](tests/reduced-motion.spec.mjs) | Pozostałe rodziny komponentów i wszystkie kolejności zmiany preferencji w trakcie operacji nie mają osobnych przypadków. |
| 14. Kontekst stylistyczny | Testy obejmują 100 par presetów w obu motywach, zmiany akcentu i RTL, własne tokeny oraz ruch Popovera między dialogami. Próba zainstalowanej paczki odtwarza zmianę lokalnego tokenu widocznego Tooltippa. [Zakresy stylu](tests/style-scopes.spec.mjs) · [Etap 1](tests/architecture-stage-one.spec.mjs) · [Portale](tests/portal-move.spec.mjs) | Bezpośrednie zmiany CSSOM synchronizują się w otwartych portalach przy najbliższej obsługiwanej aktualizacji. |

## Bezpieczeństwo i dostępność

Skan npm z 7 grudnia 2026 r. zgłosił 0 advisories dla zależności wykonawczych oraz 0 dla drzewa wraz z narzędziami deweloperskimi. Pakiet ma zero zależności runtime. Porównałem źródła i kontrakty danych deklaratywnych, opcji dostępnych tylko z JS, dozwolonych źródeł adresów, tekstu formularzy, sanitacji adaptera oraz zapisu i odczytu ustawień Buildera. Pakowanie sprawdziłem pod kątem ścieżek lokalnych, raportów i pozostałości prototypu. [Polityka bezpieczeństwa](SECURITY.md) · [Testy bezpieczeństwa](tests/security.spec.mjs) · [Testy adaptera](tests/bootstrap-adapter.spec.mjs)

W każdym silniku przeszło 11 testów bezpieczeństwa, 56 przypadków adaptera i 186 testów axe. Sprawdzono między innymi restrykcyjne CSP dla Modala i Tooltippa adaptera, bezpieczne opcje deklaratywne adaptera, filtrowanie JSON, ograniczenia HTML oraz usunięcie hasła ze zdarzenia Strength. Próby forced colors w rzeczywistych pikselach oraz IME przeszły w Chromium. Wynik axe obejmuje wybrane reguły WCAG 2.1 A/AA i poziomy serious oraz critical.

## Kompatybilność i kompletność umowy

Porównanie z pobraną z npm paczką 0.10.0 wykazało zgodność **42 wcześniejszych wpisów `exports`** i identyczny zestaw symboli w **39 wejściach ESM**. Wszystkie **28 wcześniejszych arkuszy CSS** są identyczne bajtowo. Wśród sprawdzonych wartości domyślnych komponentów pojawia się udokumentowane pole OTP `letterCase`. Zmiany działania, m.in. zdarzenia OTP, dane Ratingu i zawartość zdarzenia Strength, są opisane w `[Unreleased]`.

Lokalny tarball zawiera 450 plików. W próbie instalacyjnej sprawdziłem bezpośrednio wszystkie osiem nowych typów wejść, 98 ścieżek CSS oraz warstwy, oddzielne presety i oba profile wykonawcze JS. Zainstalowana paczka zaliczyła 15 kombinacji silnik–dystrybucja, po 20 konfiguracji stylu i motywu każda. Scenariusze sprawdzały Modal, fokus, Escape, blokadę scrolla i lokalny token otwartego Tooltippa. Sprawdziłem Node.js 18.3 i import pakietu w Dart Sass 1.71.0 przez CLI z `--pkg-importer=node`. Scenariusze legacy Sass zachowują `preset()`, `preset-dark()` i `preset-accent-dark()`.

Osiem nowych wejść wyliczają obie instrukcje instalacji [PL](docs/src/content/docs/start/instalacja-krok-po-kroku.md#css-dla-wybranych-komponentów) i [EN](docs/src/content/docs-en/start/instalacja-krok-po-kroku.md#css-for-selected-components). README obejmuje wejścia CSS w definicji publicznego API, a CHANGELOG obejmuje też porównywarkę rozmiarów Buildera. Zaktualizowany snapshot zawiera wyłącznie osiem dodatkowych wpisów. Asercje i pozostałe oczekiwania testu zachowały dotychczasową treść. [Snapshot API](tests/api-snapshot.json) · [Test deklaracji](tests/types-sync.spec.mjs)

## Rozmiary i wydajność

Liczby podano w bajtach. gzip 9 i Brotli 11, z nagłówkami licencyjnymi. Wiersze CDN sumują osobno kompresowane odpowiedzi. Wynik esbuild pochodzi z jednego arkusza.

| Plik lub profil | Minified | gzip | Brotli |
| --- | ---: | ---: | ---: |
| `plossy.min.css` | 523 389 | 76 320 | 58 636 |
| `plossy.min.js` | 311 610 | 94 532 | 79 736 |
| `plossy.bootstrap.min.js` | 43 258 | 14 777 | 13 111 |
| Modal i zależności, Soft, 6 plików CDN | 88 691 | 14 310 | 12 203 |
| Modal i zależności, 10 presetów, jeden arkusz esbuild | 113 338 | 16 092 | 12 897 |
| Wszystkie moduły, utilities i presety, 80 plików CDN | 544 336 | 128 234 | 107 961 |

Względem opublikowanego 0.10.0 minifikowany JS wzrósł o 4 515 B gzip i 3 888 B Brotli. Adapter JS wzrósł o 1 204 B gzip i 1 044 B Brotli. Pełne arkusze zachowały rozmiary. [Pełna metodologia CSS](ARCHITECTURE.md#etap-3--modularność-css)

Przeszły oba opt-in scenariusze `tests/performance.spec.mjs`. Jedna oficjalna próba kandydata dała 4,5 ms startu JS z CPU ×4 oraz 129,1 ms dla wymiany 100 produktów, wobec 29,7 ms dla samego HTML. Historyczna próba na kandydacie dała mediany 16,6 i 9,1 ms dla montowania i demontażu 100 kart oraz 159,9 i 55,4 ms dla 1000 kart.

W osobnej próbie porównałem faktyczną paczkę z npm i zainstalowanego kandydata w pięciu naprzemiennych seriach Chromium 159. W tym zestawieniu CSS był identyczny. Czasy próby poniżej to mediany serii w milisekundach, bez równoległej macierzy.

| Scenariusz | 0.10.0 z npm | Kandydat |
| --- | ---: | ---: |
| Start skryptu, CPU ×4 | 6,5 | 5,9 |
| Wymiana 100 produktów, CPU ×4 | 124,8 | 132,0 |
| Montowanie 100 kart | 15,4 | 14,4 |
| Demontaż 100 kart | 8,8 | 8,9 |
| Montowanie 1000 kart | 153,6 | 163,1 |
| Demontaż 1000 kart | 47,5 | 52,4 |

Wymiana 100 produktów oraz montaż i demontaż 1000 kart trwały dłużej u kandydata w każdej z pięciu sparowanych prób. To potwierdzony lokalny koszt dużych przebudów, bez ustalonego udziału poszczególnych zmian. Zmiany czasu startu mieściły się w rozrzucie prób. Brak uzgodnionego budżetu dla tego scenariusza oznacza, że raport widzi koszt wydajnościowy, a jego wpływ na konkretne wdrożenia wymaga ich własnych pomiarów.

Na 100 statycznych kartach, przy 40 wymuszonych zmianach stylu, motywu i akcentu, czasy pełnego i modularnego CSS wyniosły odpowiednio 174,1 i 135,8 ms. Sumy `RecalcStyleDuration` wyniosły 94,9 i 65,4 ms. Wszystkie próbki kolorów i wysokości w tym scenariuszu były zgodne. Są to pomiary lokalnego renderowania, przy obsłudze plików z lokalnej trasy testowej.

## Znane ograniczenia i następne usprawnienia

- Galeria `/examples/` przeszła w pełnym przebiegu Firefox i w 12 dodatkowych uruchomieniach bez ponowień. Powód historycznego przepełnienia 36 px nadal pozostaje nieustalony. [Historia pomiarów](ARCHITECTURE.md#etap-1--domknięcie-potwierdzonych-błędów)
- Adapter Bootstrap pozostaje celowo częściowy. Nie obsługuje `popperConfig`. Wspólna delegacja modali w fazie bąbelkowania zachowuje udokumentowaną różnicę względem Bootstrap 5. [Kontrakt adaptera](docs/src/content/docs-en/start/bootstrap.md)
- Kompatybilność starszych presetów Sass i kontrast gwarantowany przez testy dotyczą udokumentowanych przypadków. Własne selektory Sass obowiązuje zwykła kaskada, a dla dowolnych akcentów podlegających mapowaniu gamutu istnieją udokumentowane ograniczenia wyboru foreground.
- Przebiegi przeglądarkowe używały współczesnych silników Playwright. Weryfikacja nie obejmowała rzeczywistych instalacji wszystkich minimalnych wersji przeglądarek, produkcyjnych sklepów i infrastruktury hostingu.
- Opcjonalnie można wersjonować źródło baz wizualnych dla CI, rozbudować pokrycie luk wskazanych przy niezmiennikach oraz rozważyć analogiczne pomiary na innych urządzeniach. Kompilacja Astro zgłosiła ostrzeżenie o deprecjacji konfiguracji pluginów Markdown, zachowując poprawny wynik.
