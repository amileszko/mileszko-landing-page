# Modernizacja systemu legacy i spłata długu technicznego — kiedy naprawiać, a kiedy dzielić monolit

Starsze oprogramowanie samo w sobie nie jest problemem — jeśli aplikacja stabilnie obsługuje klientów, zarabia i pozwala bez stresu wprowadzać zmiany, to po prostu spłacone narzędzie pracy. W każdym rozwijanym produkcie pojawia się dług techniczny, bo firmy świadomie wybierają szybsze wdrożenie potrzebnej funkcji kosztem późniejszego porządkowania kodu. Taki dług pozostaje normalnym kosztem działania dopóty, dopóki zespół zna jego skalę i regularnie spłaca najważniejsze zaległości.

Kłopot zaczyna się wtedy, gdy dawne skróty przejmują kontrolę nad kalendarzem firmy. Prosta zmiana w formularzu albo aktualizacja rozliczeń wywołuje usterki w niepowiązanych modułach, a programiści boją się dotykać rdzenia aplikacji. Kiedy pomagam firmom B2B w takim momencie, zawsze zaczynamy od tej samej decyzji: naprawiać obecny kod, podzielić monolit czy przepisywać system od zera. W tym przewodniku pokazuję, jak ocenić dług techniczny, jakie są widełki diagnozy i modernizacji oraz jak prowadzić zmiany bezpiecznie i mierzalnie.

## Kiedy dług techniczny jest kosztem, a kiedy ryzykiem

Granica między kosztem a ryzykiem biznesowym nie zależy od wieku języka programowania, lecz od zachowania systemu podczas zmian. Dopóki tempo dostaw jest przewidywalne, a nowa funkcja trafia na produkcję bez serii poprawek, dług techniczny pozostaje zwykłym kosztem utrzymania produktu. Gdy jednak szacunki przestają się spinać, publikacje są odkładane z obawy przed awarią, a drobna poprawka psuje inny moduł, aplikacja zaczyna hamować sprzedaż i obsługę klientów.

Drugim sygnałem ryzyka są podatności bezpieczeństwa oraz bus factor — sytuacja, w której pełną wiedzę o systemie ma jedna osoba w firmie lub u wykonawcy. Nieaktualne biblioteki bez poprawek, ręcznie konfigurowane serwery i brak sprawdzonych kopii zapasowych sprawiają, że jeden incydent potrafi zatrzymać firmę. Jeśli dodatkowo odejście lub choroba kluczowego programisty paraliżuje wdrożenia i diagnostykę, dług techniczny przestaje być sprawą IT, a staje się zagrożeniem dla ciągłości działania.

Trzeci wymiar to rosnący koszt utrzymania. Zespół spędza większość tygodnia na obejściach, ręcznym poprawianiu danych w bazie i gaszeniu powtarzających się błędów zamiast tworzyć funkcje dla klientów. Zarząd widzi to wprost: budżet na rozwój nie maleje, a rynek nie dostaje nowości. Często rośnie też rachunek za chmurę, bo wolne zapytania do bazy i ciężkie procesy w tle maskuje się coraz większymi serwerami.

## Ile kosztuje diagnoza i modernizacja systemu

Zanim zaangażujesz budżet w wielotygodniowe prace w kodzie, oddziel szybką diagnozę od właściwego wdrożenia oraz dalszego utrzymania. Poniżej zestawiam widełki współpracy przy systemie legacy:

| Etap | Zakres | Widełki netto | Czas |
| --- | --- | --- | --- |
| Diagnoza repozytorium | Przegląd kodu, bazy danych, testów, procesu wdrożeń i głównych ryzyk z pisemnym planem modernizacji. | 2 500 zł netto | 48 h |
| Modernizacja i dokończenie systemu | Etapowe usuwanie blokad, testy krytycznych ścieżek, porządkowanie modułów, aktualizacja zależności i automatyzacja wdrożeń. | od 6 500 zł netto | zwykle 2–8 tygodni |
| Audyt kodu, bezpieczeństwa lub kosztów | Pogłębiona analiza jakości kodu, luk bezpieczeństwa, architektury lub kosztów chmury z listą priorytetów. | od 4 500 zł netto | 2–4 dni |
| Konsultacja decyzyjna | Spotkanie robocze o architekturze, wyborze ścieżki modernizacji lub weryfikacji ofert wykonawców z pisemną rekomendacją. | 1 200 zł netto | 90 min + pisemna rekomendacja |
| Utrzymanie miesięczne | Opieka po modernizacji małej aplikacji: aktualizacje bezpieczeństwa, monitoring, drobne poprawki i kontrola kopii zapasowych. | 300–1 500 zł netto / mies. | rozliczenie miesięczne |

Ostateczny budżet i czas modernizacji zależą od zakresu, liczby powiązanych modułów, stanu bazy danych oraz obecności testów automatycznych. Dlatego przy [dokończeniu i naprawie aplikacji](/uslugi/dokonczenie-i-naprawa-aplikacji) zaczynam zazwyczaj od diagnozy repozytorium za 2 500 zł netto w 48 godzin. Zamienia ona ogólne poczucie bałaganu w konkretną mapę ryzyk i kolejność zadań.

Gdy głównym problemem są luki bezpieczeństwa, niejasna architektura po wykonawcy lub zawyżone rachunki za infrastrukturę, właściwym startem bywa [audyt aplikacji i kosztów](/uslugi/audyt-aplikacji-i-kosztow) od 4 500 zł netto w 2–4 dni. Firmy z własnym zespołem często wybierają konsultację decyzyjną za 1 200 zł netto (90 minut z pisemną rekomendacją) albo [stałe doradztwo technologiczne](/uslugi/doradztwo-technologiczne) od 5 000 zł netto. Wstępny zakres możesz też przejrzeć w [konfiguratorze wyceny modernizacji systemu legacy](/wycena?t=rescue&o=legacy_app).

<!-- configurator-cta -->

## Naprawiać, dzielić czy przepisywać — jak wybrać

Największe straty w projektach legacy biorą się ze złej strategii wybranej na starcie. Poniższa tabela pomaga dopasować decyzję do stanu aplikacji:

| Sytuacja | Rekomendacja | Uzasadnienie |
| --- | --- | --- |
| Stabilny monolit z testami | Naprawiać wewnątrz monolitu | Testy chronią logikę biznesową, więc porządkowanie modułów, aktualizacje i poprawa zapytań dają szybki efekt bez kosztów rozproszonej architektury. |
| Monolit bez testów | Najpierw testy, potem naprawa | Przebudowa lub podział bez testów grożą cichą zmianą działania systemu. Najpierw zabezpieczam główne procesy, a dopiero potem ruszam rdzeń. |
| Moduły o różnych cyklach zmian | Wydzielić wybrane moduły etapami | Gdy jeden obszar zmienia się często lub ma inne wymagania wydajnościowe niż reszta, jego wydzielenie odblokowuje pracę bez rozbijania całości. |
| Krytyczne luki bezpieczeństwa | Natychmiastowe łatanie i audyt | Podatne biblioteki czy błędne uprawnienia wymagają szybkiej izolacji. Czekanie na wielomiesięczne przepisanie wystawia firmę na incydent. |
| System bez dokumentacji | Diagnoza i mapowanie zamiast przepisywania | Jedynym pełnym zapisem reguł biznesowych jest działający kod i baza danych. Pisanie od zera niemal zawsze gubi kluczowe wyjątki. |
| System zarabiający | Modernizacja przyrostowa | Działający produkt finansuje firmę tu i teraz. Etapowe usuwanie najdroższych blokad utrzymuje przychód i pozwala dowozić zmiany biznesowe. |

Przepisanie systemu od zera kusi wizją czystego startu, ale w praktyce jest najbardziej ryzykownym wariantem. Zwykle zamraża rozwój funkcji, wymusza utrzymanie dwóch wersji produktu naraz i dopiero przed startem ujawnia dziesiątki nieudokumentowanych wyjątków rozliczeniowych. Pełne przepisanie ma sens rzadko — gdy technologia jest całkowicie porzucona, nie spełnia podstawowych wymogów bezpieczeństwa albo model biznesowy zmienił się tak mocno, że stary system nie pasuje już do procesów firmy.

Równie ostrożnie podchodzę do dzielenia monolitu na osobne usługi. Jeśli kod jest splątany, a różne moduły zapisują dane do tych samych tabel, mechaniczne pocięcie aplikacji nie usuwa długu. Zamienia jedynie lokalny bałagan w trudniejszy do diagnozy problem sieciowy, droższą infrastrukturę i cięższe wdrożenia. Zwykle najpierw porządkuję granice modułów wewnątrz monolitu, a wydzielam wyłącznie te fragmenty, które dają wyraźną korzyść wydajnościową lub organizacyjną.

## Jak modernizować bez przestoju

W większości firm B2B wyłączenie systemu na kilka dni blokuje przychód lub operacje, dlatego planuję prace z naciskiem na ciągłość działania. Mówię przy tym wprost: nie w każdym systemie da się i warto robić każdą zmianę całkowicie bez przestoju. W silnie splątanych aplikacjach z jedną starą bazą danych krótkie, zapowiedziane okno serwisowe poza godzinami pracy bywa bezpieczniejsze i znacznie tańsze niż budowanie złożonej warstwy przejściowej. Tam, gdzie ciągłość jest kluczowa, pracuję w ośmiu krokach:

1. **Zamrożenie zakresu.** Na czas etapu modernizacji oddzielam prace porządkowe od nowych funkcji biznesowych. Równoczesne dokładanie dużych wymagań do niestabilnego modułu rozmywa źródło błędów.
2. **Testy charakterystyczne.** Przed zmianą starego kodu dopisuję testy utrwalające obecne zachowanie na krytycznych ścieżkach: logowaniu, zamówieniach, rozliczeniach i integracjach. Od razu widać, czy porządki nie naruszyły logiki biznesowej.
3. **Środowiska.** Rozdzielam środowisko produkcyjne i testowe oraz ujednolicam konfigurację. Każda poprawka przechodzi powtarzalne wdrożenie próbne, zanim trafi do użytkowników.
4. **Feature flagi (przełączniki funkcji).** Nową wersję modułu uruchamiam równolegle ze starą i udostępniam najpierw zespołowi lub wybranym kontom. W razie błędu wracam do poprzedniej ścieżki zmianą konfiguracji, bez ponownego wdrożenia.
5. **Migracje danych.** Zmiany schematu bazy dzielę na kroki wstecznie zgodne: dodaję nowe pola, przenoszę i weryfikuję dane, a stare elementy usuwam dopiero po przełączeniu kodu. Cięższe migracje sprawdzam na kopii bazy, by ocenić ryzyko blokad.
6. **Wdrożenia canary.** Zamiast przełączać cały ruch naraz, kieruję na nową wersję najpierw małą część zapytań albo wybraną grupę odbiorców. To wyłapuje błędy wydajnościowe przy ograniczonym wpływie na klientów.
7. **Monitoring.** Przed większą zmianą porządkuję logi błędów, czasy odpowiedzi i alerty obciążenia bazy oraz serwerów. Bez bieżących metryk nie da się ocenić, czy wdrożenie naprawdę pomogło.
8. **Rollback (plan cofnięcia zmian).** Do każdego większego wydania przygotowuję sprawdzoną procedurę cofnięcia kodu i postępowania z danymi. Plan cofnięcia na papierze zawodzi dokładnie wtedy, gdy liczy się szybka reakcja.

Taki proces rozbija ryzyko na małe, odwracalne kroki. Nawet jeśli specyfika bazy wymaga pojedynczego okna serwisowego, reszta modernizacji przebiega płynnie i bez paraliżu firmy.

## Jak mierzyć sukces modernizacji

Modernizacja bez pomiaru szybko zamienia się w niekończące się porządki bez widocznego zwrotu. Podczas diagnozy zapisuję stan wyjściowy, a po pracach oceniam efekt w siedmiu metrykach:

| Metryka | Co mierzy | Dobry kierunek |
| --- | --- | --- |
| Czas buildu | Czas zbudowania aplikacji i przejścia testów automatycznych po zmianie w kodzie. | Krótszy i powtarzalny czas, który nie wybija zespołu z rytmu. |
| Częstotliwość wdrożeń | Jak często zespół bezpiecznie publikuje nową wersję na produkcji. | Częstsze, mniejsze i rutynowe publikacje zamiast rzadkich, stresujących wydań. |
| Lead time | Czas od zatwierdzenia zadania do działania zmiany u użytkowników na produkcji. | Krótsza droga od decyzji biznesowej do gotowej funkcji. |
| Liczba incydentów | Liczba awarii, regresji i ręcznych interwencji po wdrożeniach oraz w codziennej pracy. | Spadek powtarzających się błędów i usterek wywołanych przez zmiany. |
| MTTR | Średni czas od wykrycia awarii do przywrócenia poprawnego działania systemu. | Szybsza diagnoza i powrót do sprawności dzięki monitoringowi i procedurze cofnięcia. |
| Pokrycie testami | Zakres krytycznych procesów biznesowych i integracji weryfikowanych automatycznie. | Rosnące pokrycie kluczowych ścieżek zamiast sztucznego podbijania wyniku w pobocznym kodzie. |
| Koszt chmury | Miesięczne wydatki na serwery, bazę, logi i usługi towarzyszące względem skali ruchu. | Stabilizacja lub spadek kosztu na jednostkę ruchu po usunięciu wąskich gardeł. |

Te metryki łączą język programistów z perspektywą zarządu. Zamiast spierać się, czy kod jest ładniejszy, sprawdzamy, czy firma szybciej dostarcza zmiany, rzadziej gasi pożary i nie przepala budżetu chmurowego na maskowanie wolnych zapytań.

Po głównym etapie warto utrzymać podstawową higienę. Aplikacja bez aktualizacji bezpieczeństwa, przeglądów logów i kontroli kopii zapasowych z czasem znowu obrośnie zaległościami. W małej aplikacji utrzymanie po modernizacji mieści się zwykle w przedziale 300–1 500 zł netto miesięcznie, a w większych zespołach jakość wspiera stałe doradztwo technologiczne od 5 000 zł netto.

## Podsumowanie

Dług techniczny rzadko znika sam, ale jeszcze drożej kosztuje pochopne przepisanie działającego systemu od zera. Najwięcej zyskujesz, zaczynając od diagnozy repozytorium, zabezpieczenia kluczowych ścieżek testami i etapowej spłaty blokad przy jasnych metrykach. Jeśli Twój system legacy spowalnia firmę albo budzi obawy przy każdym wdrożeniu, [skontaktuj się ze mną](/kontakt) — omówimy obecny stan i wybierzemy najlepszy pierwszy krok: konsultację decyzyjną, audyt albo 48-godzinną diagnozę kodu.
