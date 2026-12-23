# Modernizacja systemu legacy i spłata długu technicznego – kiedy naprawiać etapami, a kiedy przepisać od zera

Kiedy ktoś przychodzi do mnie z pomysłem przepisania działającego systemu od zera, najpierw liczę koszt zamrożenia biznesu. Stary kod rzadko bywa wyłącznie bałaganem do wyrzucenia. Przez lata zebrał dziesiątki wyjątków rozliczeniowych, obejść dla kluczowych klientów i nietypowych integracji, których nie ma w żadnej dokumentacji. Masowe przepisywanie oznacza, że przez sześć albo dwanaście miesięcy płacisz za odtworzenie funkcji, które firma już posiada, a pominięte reguły wychodzą dopiero po przełączeniu ruchu. Z mojego [doświadczenia branżowego](/projekty#doswiadczenie-branzowe) wynika, że takie projekty rozbijają się zwykle o podwójne utrzymanie: zespół musi jednocześnie łatać produkcję i gonić zmieniające się wymagania w nowej wersji.

Nie udaję przy tym, że odkładanie zmian jest bezpieczne. W działającym systemie widzę ryzyko nie w samej dacie powstania kodu, ale w utracie kontroli nad wdrożeniami. Sygnały są powtarzalne: drobna poprawka wywołuje regresję w niepowiązanym module, publikacja nowej wersji wymaga ręcznej listy kroków, a brak testów sprawia, że każda zmiana w rozliczeniach budzi opór zespołu. Do tego dochodzą niewspierane biblioteki i wiedza skupiona w rękach jednej osoby, której odejście potrafi zablokować rozwój na miesiące. Dlatego zamiast ryzykować wielomiesięczną przebudowę wszystkiego naraz, dzielę prace na mierzalne etapy, które przywracają stabilność bez zatrzymywania firmy – pełny zakres takiego wsparcia opisałem w ramach mojej [oferty](/oferta).

## Kiedy dług techniczny jest kosztem, a kiedy ryzykiem

Granica między kosztem a ryzykiem biznesowym nie zależy od wieku języka programowania, lecz od zachowania systemu podczas zmian. Dopóki tempo dostaw jest przewidywalne, a nowa funkcja trafia na produkcję bez serii poprawek, dług techniczny pozostaje zwykłym kosztem utrzymania produktu. Gdy jednak szacunki przestają się spinać, publikacje są odkładane z obawy przed awarią, a drobna poprawka psuje inny moduł, aplikacja zaczyna hamować sprzedaż i obsługę klientów.

Drugim sygnałem ryzyka są podatności bezpieczeństwa oraz bus factor – sytuacja, w której pełną wiedzę o systemie ma jedna osoba w firmie lub u wykonawcy. Nieaktualne biblioteki bez poprawek, ręcznie konfigurowane serwery i brak sprawdzonych kopii zapasowych sprawiają, że jeden incydent potrafi zatrzymać firmę. Jeśli dodatkowo odejście lub choroba kluczowego programisty paraliżuje wdrożenia i diagnostykę, dług techniczny przestaje być sprawą IT, a staje się zagrożeniem dla ciągłości działania.

Trzeci wymiar to rosnący koszt utrzymania. Zespół spędza większość tygodnia na obejściach, ręcznym poprawianiu danych w bazie i gaszeniu powtarzających się błędów zamiast tworzyć funkcje dla klientów. Zarząd widzi to wprost: budżet na rozwój nie maleje, a rynek nie dostaje nowości. Często rośnie też rachunek za chmurę, bo wolne zapytania do bazy i ciężkie procesy w tle maskuje się coraz większymi serwerami.

## Ile kosztuje diagnoza i modernizacja systemu

Zanim zaangażujesz budżet w wielotygodniowe prace w kodzie, oddziel szybką diagnozę od właściwego wdrożenia oraz dalszego utrzymania. Poniżej zestawiam widełki współpracy przy systemie legacy:

| Etap | Zakres | Widełki netto | Czas |
| --- | --- | --- | --- |
| Diagnoza repozytorium | Przegląd kodu, bazy danych, testów, procesu wdrożeń i głównych ryzyk z pisemnym planem modernizacji. | 2 900 zł netto (100% odliczam przy modernizacji w 30 dni) | 2 dni robocze (48 h) |
| Modernizacja systemu legacy | Etapowe usuwanie blokad, testy krytycznych ścieżek, porządkowanie modułów, aktualizacja zależności i automatyzacja wdrożeń. | 20 000–25 000 zł netto | 2,5–3,5 tygodnia na etap |
| Audyt 360° | Pogłębiona analiza kodu, bezpieczeństwa, architektury i kosztów chmury z listą priorytetów. | od 11 000 zł netto | 5–6 dni (+1–2 dni dla większej skali) |
| Audyt kosztów chmury | Analiza samych rachunków i wykorzystania infrastruktury. | od 5 000 zł netto | 2–3 dni |
| Konsultacja decyzyjna | Indywidualna konsultacja o architekturze, wyborze ścieżki modernizacji lub weryfikacji ofert wykonawców z pisemną rekomendacją. | 1 200 zł netto | 90 min + pisemna rekomendacja |
| Chmura po modernizacji | Serwery, baza danych, kopie zapasowe i monitoring. | zwykle 80–350 zł netto/mies. | rozliczenie miesięczne |
| Opcjonalna opieka / SLA | Opieka utrzymaniowa (1 500 zł/mies., do 4 h) lub opieka SLA z rozwojem (3 500 zł/mies., do 10 h). | 1 500 / 3 500 zł netto/mies. | rozliczenie miesięczne |

Ostateczny budżet i czas modernizacji zależą od zakresu, liczby powiązanych modułów, stanu bazy danych oraz obecności testów automatycznych. Dlatego przy [vibecodingu, dokończeniu po AI i naprawie aplikacji](/uslugi/vibecoding-i-naprawa-aplikacji) zaczynam zazwyczaj od diagnozy repozytorium za 2 900 zł netto w 2 dni robocze (48 h). Zamienia ona ogólne poczucie bałaganu w konkretną mapę ryzyk i kolejność zadań.

Jeśli zamiast wieloletniego systemu legacy porządkujesz szybki prototyp wygenerowany w Lovable, Bolt albo Cursor, typowe luki bezpieczeństwa i koszt doprowadzenia go do sprzedaży opisałem w [przewodniku o przygotowaniu aplikacji po AI na produkcję](/przewodniki/jak-wdrozyc-prototyp-ai-lovable-cursor-na-produkcje).

Gdy głównym problemem są luki bezpieczeństwa, niejasna architektura po wykonawcy lub zawyżone rachunki za infrastrukturę, właściwym startem bywa [audyt aplikacji i kosztów](/uslugi/audyt-aplikacji-i-kosztow) od 5 000 zł netto w 2–3 dni. Firmy z własnym zespołem często wybierają konsultację decyzyjną za 1 200 zł netto (90 minut z pisemną notatką) albo [stałe doradztwo technologiczne](/uslugi/doradztwo-technologiczne) za 3 500 zł/mies. netto (10 h/mies.). Wstępny zakres możesz też przejrzeć w [konfiguratorze wyceny modernizacji systemu legacy](/wycena?t=rescue&o=legacy_app).

### Przykład: budżet etapowej modernizacji

Aby łatwiej zaplanować budżet, rozpisuję konkretny rachunek dla działającego systemu, który porządkuję etapami zamiast pisać od zera (wszystkie kwoty netto). Zawsze rozdzielam koszt jednorazowego wejścia i pierwszego etapu prac od stałych opłat za utrzymanie w pierwszych dwunastu miesiącach.

**Start i pierwszy etap modernizacji** zaczynam od diagnozy repozytorium za **2 900 zł** w 2 dni robocze (48 h). Podczas tego przeglądu mapuję wąskie gardła, ryzyka bezpieczeństwa i kolejność zmian, a przy przejściu do realizacji **100% kwoty za diagnozę odliczam** od rozliczenia wdrożenia. Pierwszy etap modernizacji kosztuje **20 000–25 000 zł** i trwa **2,5–3,5 tygodnia** – obejmuje zabezpieczenie krytycznych ścieżek testami, automatyzację wdrożeń oraz uporządkowanie najbardziej problematycznego modułu. Dzięki pełnemu odliczeniu diagnozy jednorazowy wydatek zamyka się w **20 000–25 000 zł**, a nie 22 900–27 900 zł.

**Utrzymanie przez pierwsze 12 miesięcy** zależy od tego, czy opiekę bierzesz na swój zespół. Sama chmura po uporządkowaniu zasobów kosztuje zwykle **80–350 zł/mies.** (**960–4 200 zł rocznie**). Opcjonalna opieka utrzymaniowa (monitoring, aktualizacje, do 4 h/mies.) to **1 500 zł/mies.** (**18 000 zł rocznie**), a pełna opieka SLA z rozwojem (do 10 h/mies.) to **3 500 zł/mies.** (**42 000 zł rocznie**).

Łączny koszt pierwszego roku:

- **Bez opieki (pierwszy etap + czysta chmura):** 20 000–25 000 zł + 960–4 200 zł = **20 960–29 200 zł**.
- **Z opieką utrzymaniową (pierwszy etap + chmura + 1 500 zł/mies.):** 20 000–25 000 zł + 960–4 200 zł + 18 000 zł = **38 960–47 200 zł**.
- **Z opieką SLA i rozwojem (pierwszy etap + chmura + 3 500 zł/mies.):** 20 000–25 000 zł + 960–4 200 zł + 42 000 zł = **62 960–71 200 zł**.

Przy dużym, wieloletnim monolicie, gdzie 48 h nie wystarcza na pełną ocenę architektury, bazy i bezpieczeństwa, zaczynam od **Audytu 360°** od **11 000 zł** (**5–6 dni**, +1–2 dni dla rozbudowanych platform).

<!-- configurator-cta -->

### Komercyjna praktyka modernizacji systemów produkcyjnych bez przestojów

Etapowa przebudowa zastanych systemów nie jest dla mnie ani teorią, ani zamkniętym rozdziałem – to aktywna specjalizacja oparta na ponad 9 latach ciągłej praktyki produkcyjnej. W jej ramach przeszedłem w komercyjnej firmie wytwarzającej oprogramowanie drogę od młodszego programisty do architekta systemów. Obok projektowania rozproszonych systemów biznesowych i mentoringu 6-osobowego zespołu inżynierów prowadziłem tam etapowe modernizacje architektury oraz automatycznych testów i wdrożeń (CI/CD) w aplikacjach, z których użytkownicy korzystali bez przerwy. Zamiast zatrzymywać rozwój biznesu na wielomiesięczne przepisywanie od zera, dzieliłem zmiany na bezpieczne kroki i przeprowadzałem migracje bez przestojów – tę samą metodykę stosuję w modernizacjach realizowanych dziś.

Największą różnicę dało połączenie porządków w architekturze z automatyzacją budowania i wdrażania. Rozbicie splątanych zależności, dopisanie testów w krytycznych miejscach oraz usprawnienie potoków CI/CD sprawiło, że budowanie aplikacji przyspieszyło 3×, a liczba incydentów produkcyjnych spadła o 50%. Zespół przestał traktować każde wydanie jak ryzykowne wydarzenie, a odzyskany czas wrócił do pracy nad funkcjami dla odbiorców.

Metodykę bezpiecznego wydzielania modułów i pracy z zastanym kodem uporządkowałem dodatkowo w programie Devstyle Legacy Fighter. Mój ponad 9-letni dorobek łączy niezależne wdrożenia dla firm i startupów, własne produkty SaaS oraz projekty w organizacjach enterprise i firmach programistycznych objęte umowami o poufności (NDA). Ich kontekst opisałem w podsumowaniu [doświadczenia](/projekty#doswiadczenie-branzowe), a zasady, na których opieram dzisiejsze modernizacje, zebrałem na liście [standardów](/o-mnie#standardy-technologiczne).

## Naprawiać, dzielić czy przepisywać – jak wybrać

Kiedy dług techniczny przekłada się przede wszystkim na zawyżone rachunki za serwery, bazę danych albo usługi AI, konkretne metody cięcia wydatków bez ryzyka dla stabilności zebrałem w [przewodniku o obniżaniu kosztów chmury i AI](/przewodniki/jak-obnizyc-koszty-chmury-aws-i-ai).

Największe straty w projektach legacy biorą się ze złej strategii wybranej na starcie. Poniższa tabela pomaga dopasować decyzję do stanu aplikacji:

| Sytuacja | Rekomendacja | Uzasadnienie |
| --- | --- | --- |
| Stabilny monolit z testami | Naprawiać wewnątrz monolitu | Testy chronią logikę biznesową, więc porządkowanie modułów, aktualizacje i poprawa zapytań dają szybki efekt bez kosztów rozproszonej architektury. |
| Monolit bez testów | Najpierw testy, potem naprawa | Przebudowa lub podział bez testów grożą cichą zmianą działania systemu. Najpierw zabezpieczam główne procesy, a dopiero potem ruszam rdzeń. |
| Moduły o różnych cyklach zmian | Wydzielić wybrane moduły etapami | Gdy jeden obszar zmienia się często lub ma inne wymagania wydajnościowe niż reszta, jego wydzielenie odblokowuje pracę bez rozbijania całości. |
| Krytyczne luki bezpieczeństwa | Natychmiastowe łatanie i audyt | Podatne biblioteki czy błędne uprawnienia wymagają szybkiej izolacji. Czekanie na wielomiesięczne przepisanie wystawia firmę na incydent. |
| System bez dokumentacji | Diagnoza i mapowanie zamiast przepisywania | Jedynym pełnym zapisem reguł biznesowych jest działający kod i baza danych. Pisanie od zera niemal zawsze gubi kluczowe wyjątki. |
| System zarabiający | Modernizacja przyrostowa | Działający produkt finansuje firmę tu i teraz. Etapowe usuwanie najdroższych blokad utrzymuje przychód i pozwala dowozić zmiany biznesowe. |

Przepisanie systemu od zera kusi wizją czystego startu, ale w praktyce jest najbardziej ryzykownym wariantem. Zwykle zamraża rozwój funkcji, wymusza utrzymanie dwóch wersji produktu naraz i dopiero przed startem ujawnia dziesiątki nieudokumentowanych wyjątków rozliczeniowych. Pełne przepisanie ma sens rzadko – gdy technologia jest całkowicie porzucona, nie spełnia podstawowych wymogów bezpieczeństwa albo model biznesowy zmienił się tak mocno, że stary system nie pasuje już do procesów firmy.

Równie ostrożnie podchodzę do dzielenia monolitu na osobne usługi. Jeśli kod jest splątany, a różne moduły zapisują dane do tych samych tabel, mechaniczne pocięcie aplikacji nie usuwa długu. Zamienia jedynie lokalny bałagan w trudniejszy do diagnozy problem sieciowy, droższą infrastrukturę i cięższe wdrożenia. Zwykle najpierw porządkuję granice modułów wewnątrz monolitu, a wydzielam wyłącznie te fragmenty, które dają wyraźną korzyść wydajnościową lub organizacyjną.

## Jak modernizować bez przestoju

W większości firm wyłączenie systemu na kilka dni blokuje przychód lub operacje, dlatego planuję prace z naciskiem na ciągłość działania. Mówię przy tym wprost: nie w każdym systemie da się i warto robić każdą zmianę całkowicie bez przestoju. W silnie splątanych aplikacjach z jedną starą bazą danych krótkie, zapowiedziane okno serwisowe poza godzinami pracy bywa bezpieczniejsze i znacznie tańsze niż budowanie złożonej warstwy przejściowej. Tam, gdzie ciągłość jest kluczowa, pracuję w ośmiu krokach:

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

Po głównym etapie warto utrzymać podstawową higienę. Aplikacja bez aktualizacji bezpieczeństwa, przeglądów logów i kontroli kopii zapasowych z czasem znowu obrośnie zaległościami. W małej aplikacji sama chmura po modernizacji kosztuje zwykle 80–350 zł netto/mies., opcjonalna opieka 1 500 zł/mies. (utrzymaniowa) lub 3 500 zł/mies. (SLA + rozwój), a w większych zespołach jakość wspiera stałe doradztwo technologiczne (3 500 zł/mies. za 10 h lub 8 500 zł/mies. za 25 h).

## Podsumowanie

Dług techniczny rzadko znika sam, ale jeszcze drożej kosztuje pochopne przepisanie działającego systemu od zera. Najwięcej zyskujesz, zaczynając od diagnozy repozytorium, zabezpieczenia kluczowych ścieżek testami i etapowej spłaty blokad przy jasnych metrykach. Jeśli Twój system legacy spowalnia firmę albo budzi obawy przy każdym wdrożeniu, [skontaktuj się ze mną](/kontakt) – omówimy obecny stan i wybierzemy najlepszy pierwszy krok: konsultację decyzyjną, audyt albo 48-godzinną diagnozę kodu.
