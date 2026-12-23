# Jak obniżyć koszty chmury i tokenów AI bez utraty wydajności

Kiedy wchodzę do firmy na przegląd infrastruktury, rzadko widzę rachunek napompowany przez nagły wzrost liczby użytkowników. Zwykle ruch pozostaje stabilny, a faktura od dostawcy chmury rośnie co kwartał o kolejne kilka lub kilkanaście procent. Powód bywa prozaiczny: architektura kumuluje decyzje podjęte w pośpiechu sprzed miesięcy. Ktoś podniósł rozmiar bazy danych przed większą kampanią i nie cofnął zmiany, inny zespół zostawił logi w trybie debug na produkcji, a usługi zaczęły przesyłać gigabajty danych przez płatny transfer sieciowy między strefami. Gdy dochodzą do tego funkcje AI, koszt rośnie jeszcze szybciej, bo każde zapytanie trafia do najdroższego modelu bez pamięci podręcznej i z przesadnie rozbudowanym kontekstem.

Większość tych wydatków wynika z projektowania na zapas, a nie z rzeczywistego obciążenia. Pieniądze uciekają na domyślne ustawienia dostawcy, nieograniczoną retencję logów i środowiska testowe działające po godzinach. Sam staram się pilnować kosztów jeszcze zanim powstanie pierwsza linia kodu. Dobrym przykładem takiej dyscypliny jest [mileszko.pl](/projekty#mileszko-pl), gdzie prosty stos technologiczny i rezygnacja ze zbędnych warstw pośrednich pozwoliły utrzymać miesięczne opłaty na symbolicznym poziomie, przy zachowaniu krótkich czasów odpowiedzi. Tę samą zasadę stosuję w rozbudowanych systemach chmurowych i projektach AI: najpierw odcinam zasoby pracujące na jałowym biegu, a dopiero później negocjuję plany rabatowe czy rozważam zmianę dostawcy.

## Skąd naprawdę biorą się koszty chmury

Faktura od dostawcy chmury to zbiór niezależnych liczników, których nie widać z poziomu samej aplikacji. Najbardziej oczywista jest moc obliczeniowa (compute) – maszyny wirtualne, kontenery i funkcje bezserwerowe. Obok nich pracują zarządzane bazy danych z replikami odczytowymi, pamięć masowa (storage) pełna starych migawek oraz usługi równoważenia ruchu naliczające opłaty za samą gotowość i wolumen połączeń.

Drugą warstwą zaskakującą zarządy i zespoły są sieć oraz obserwowalność. Ruch wychodzący z chmury (egress, czyli dane wysyłane poza infrastrukturę dostawcy), transfer między strefami dostępności i bramy NAT (płatne przejścia dla ruchu wewnętrznego) potrafią pochłonąć sporą część faktury. Podobnie działają logi i monitoring: domyślna konfiguracja zapisuje każdy komunikat bez daty usunięcia, a narzędzia analityczne rozliczają zarówno przyjmowanie danych, jak i ich przechowywanie oraz zapytania.

Trzecim źródłem wzrostu stały się tokeny AI oraz licencje oprogramowania kupowanego przez AWS/Azure Marketplace lub w abonamencie. Przy modelach LLM płacisz za każdy znak wysłany w instrukcji, historii rozmowy i załączonym kontekście, a stawki między najmocniejszym a mniejszym modelem różnią się wielokrotnie. Do tego dochodzą płatne licencje baz komercyjnych, wyszukiwarek i narzędzi bezpieczeństwa pozostawione na środowiskach testowych. Dopiero łączne spojrzenie na te warstwy wyjaśnia, dlaczego koszt rośnie mimo stabilnego ruchu.

## Ile kosztuje audyt i optymalizacja kosztów

Zanim podejmiesz decyzję o zmianach w infrastrukturze, warto rozdzielić diagnozę od wdrożenia oraz stałego nadzoru. Skuteczna optymalizacja i kontrola kosztów chmury (FinOps) oraz tokenów AI zaczyna się od pomiaru – poniżej zestawiam widełki współpracy:

| Etap | Zakres | Stała cena netto | Czas |
| --- | --- | --- | --- |
| Audyt kosztów chmury i AI (mały system) | 1 główna aplikacja (rachunki poniżej 3 000 zł/mies.) – mapa faktur, baz, sieci, logów i LLM z planem zmian. | 5 000 zł netto | 2–3 dni |
| Audyt kosztów (średni system / SaaS) | Kilka usług lub rachunki 3 000–15 000 zł/mies. (+2 000 zł, +1 dzień, typowy potencjał FinOps 15–70 tys. zł/rok). | 7 000 zł netto | 3–4 dni |
| Audyt kosztów (rozbudowana platforma) | Wiele środowisk lub rachunki powyżej 15 000 zł/mies. (+4 500 zł, +2 dni, typowy potencjał FinOps 60–200+ tys. zł/rok). | 9 500 zł netto | 4–5 dni |
| Konsultacja decyzyjna | Indywidualna konsultacja poświęcona konkretnemu problemowi kosztowemu, architekturze lub ofertom dostawców, zakończona pisemną rekomendacją. | 1 200 zł netto | 90 min + pisemna rekomendacja |
| Audyt 360° | Kod, architektura, bezpieczeństwo (OWASP, RODO), koszty chmury i AI w jednym raporcie (+2 000 / +4 500 zł dla większej skali). | 11 000 zł netto | 5–6 dni |
| Stałe doradztwo technologiczne | Regularny nadzór architektoniczny i kosztowy nad pracą zespołu lub wykonawcy, przeglądy zmian i kontrola higieny chmury (10 h/mies.). | 3 500 zł/mies. netto | stała współpraca |
| Wdrożenie rekomendacji | Realizacja zmian w infrastrukturze, zapytaniach bazodanowych, logach, sieci i wywołaniach AI zgodnie z planem po audycie. | wycena indywidualna | zależnie od zakresu po audycie |

Po audycie typowe szybkie oszczędności mieszczą się w przedziale 25–60%, a przy zasobach mocno zawyżonych względem ruchu lub migracji do architektury bezserwerowej sięgają do 80% w obszarach takich jak nieużywane zasoby, źle dobrane serwery, retencja logów, transfer sieciowy, bazy danych i tokeny AI. Nigdy jednak nie obiecuję konkretnego procentu przed zajrzeniem do rachunku i metryk – dobrze utrzymane środowisko ma mniejszy margines szybkich cięć niż infrastruktura rozwijana latami bez nadzoru. Dlatego punktem wyjścia jest [audyt aplikacji i kosztów](/uslugi/audyt-aplikacji-i-kosztow), który w 2–5 dni (zależnie od skali systemu) zamienia domysły w konkretną listę zmian.

Wdrożenie rekomendacji wyceniam zawsze indywidualnie po poznaniu zakresu prac, dobierając kolejność zmian tak, aby jak najszybciej obniżyć miesięczne koszty utrzymania (OPEX). Czym innym jest wyłączenie odpiętych dysków i skrócenie retencji logów – zwłaszcza gdy projekt wykorzystuje infrastrukturę zapisaną jako kod (IaC) – a czym innym optymalizacja wolnych zapytań w bazie, dodanie pamięci podręcznej czy przebudowa wywołań modeli AI. Jeśli chcesz wstępnie określić zakres przed rozmową, zaznacz interesujące Cię obszary w [konfiguratorze wyceny audytu kosztów](/wycena?t=audit&p=cost_opt).

### Przykład: rachunek przed i po optymalizacji

Aby pokazać skalę możliwych zmian, posłużę się typowym scenariuszem aplikacji SaaS lub sklepu z modułem AI, który generuje miesięczny rachunek na poziomie 8 000 zł. W punkcie wyjścia budżet rozkłada się następująco:

- compute (serwery i kontenery): 3 200 zł przez zbyt duże serwery dobrane na zapas bez automatycznego skalowania,
- bazy danych: 1 600 zł za zbyt duży klaster z nadmiarowymi kopiami zapasowymi,
- sieć i bramy NAT: 900 zł przez ruch między strefami i brak prywatnych endpointów,
- logi i monitoring: 700 zł przy długiej retencji i zbyt szczegółowym poziomie zapisu,
- środowiska testowe: 600 zł za maszyny działające bez przerwy przez całą dobę,
- wywołania LLM: 1 000 zł, bo wszystkie zadania obsługuje jeden, najdroższy model.

Po uporządkowaniu konfiguracji ten sam system kosztuje znacznie mniej. Zmniejszenie i dopasowanie maszyn wraz z automatycznym skalowaniem obniża compute do 1 900 zł, a przegląd instancji i indeksów ścina koszt baz do 900 zł. Przełączenie komunikacji na wewnętrzne endpointy zmniejsza opłaty sieciowe do 300 zł, ograniczenie retencji sprowadza logi do 250 zł, a wyłączanie środowisk testowych po godzinach pracy zamyka tę pozycję w przedziale 0–150 zł. Po dodaniu pamięci podręcznej i routingu prostszych zapytań do tańszych modeli rachunek za LLM spada do 450 zł.

Nowa faktura wynosi około 3 800–3 950 zł. Daje to oszczędność na poziomie około 51–53% miesięcznie, czyli około 49–51 tys. zł rocznie. Zawsze podkreślam, że to wyłącznie poglądowy przykład, a nie gwarancja takiego samego wyniku. Rzeczywista skala oszczędności zależy od punktu startowego, profilu ruchu, architektury aplikacji i zakresu zmian, na które zespół może sobie pozwolić bez ryzyka dla stabilności usług.

<!-- configurator-cta -->

## 8 obszarów, w których najczęściej ukryte są oszczędności

W audytach systemów produkcyjnych straty skupiają się niemal zawsze w ośmiu obszarach: siedmiu klasycznych warstwach chmurowych oraz tokenach AI, które rosną najszybciej. Poniższa tabela zbiera najczęstsze marnotrawstwo i pierwszy bezpieczny krok:

| Obszar | Typowe marnotrawstwo | Potencjał | Pierwszy krok |
| --- | --- | --- | --- |
| Nieużywane zasoby | Odpięte dyski, wolne adresy IP, porzucone środowiska testowe i stare migawki po zamkniętych projektach. | Wysoki (najszybszy zwrot) | Inwentaryzacja zasobów bez ruchu i oznaczenie kandydatów do archiwizacji lub usunięcia. |
| Dobór serwerów | Zbyt duże maszyny obciążone w kilku procentach lub stare generacje o gorszej relacji ceny do wydajności. | Wysoki | Zebranie metryk procesora i pamięci z 30 dni z uwzględnieniem szczytów ruchu. |
| Autoscaling | Stała liczba instancji dobrana pod szczyt sprzedaży, działająca bez przerwy w nocy i w weekendy. | Średni do wysokiego | Harmonogramy wygaszania środowisk testowych i skalowanie oparte na metrykach. |
| Storage i retencja | Pliki archiwalne i kopie zapasowe trzymane bezterminowo w najdroższej klasie pamięci masowej. | Średni do wysokiego | Reguły cyklu życia danych z przenoszeniem do tańszych warstw i datą wygasania. |
| Bazy danych | Brak indeksów, ciężkie powtarzalne zapytania i zbyt duże serwery kupione zamiast poprawy zapytań lub pamięci podręcznej. | Wysoki | Analiza najwolniejszych zapytań i planu wykonania przed zmianą rozmiaru bazy. |
| Egress i sieć | Zbędny transfer między regionami lub strefami, brak CDN oraz kosztowne bramy NAT dla ruchu wewnętrznego. | Średni do wysokiego | Mapa przepływu danych i kierowanie ruchu wewnętrznego przez punkty końcowe bez płatnego tranzytu. |
| Logi i monitoring | Pełne logi diagnostyczne na produkcji, indeksowanie zbędnych pól i brak limitu retencji. | Średni do wysokiego | Ograniczenie poziomu logów na produkcji, filtrowanie szumu i jasne okresy retencji. |
| Tokeny AI | Wysyłanie prostych zadań do najdroższego modelu, długie instrukcje i pełna historia rozmowy bez pamięci podręcznej. | Bardzo wysoki | Rozbicie kosztów API na typy zadań i pomiar średniej liczby tokenów na wywołanie. |

Te obszary wzajemnie się napędzają. Zbyt duża baza danych często idzie w parze z brakiem pamięci podręcznej i zbędnym ruchem sieciowym, a nadmiarowe logi podbijają równolegle rachunek za monitoring i pamięć masową. Dlatego doraźne przycięcie jednej pozycji bez spojrzenia na całość daje zwykle tylko część możliwego efektu.

Osobnego podejścia wymagają modele językowe. W klasycznej chmurze płacisz głównie za zarezerwowaną pojemność, a w AI za każde wywołanie i długość przesłanego kontekstu. Kierowanie prostszych zadań do mniejszych, wielokrotnie tańszych modeli, skrócenie poleceń systemowych, pamięć podręczna dla powtarzalnych zapytań oraz limity zużycia na użytkownika często przynoszą najszybszy spadek kosztów – po rzetelnym sprawdzeniu jakości odpowiedzi na własnych danych.

## Jak przeprowadzić audyt kosztów krok po kroku

Aby optymalizacja nie skończyła się jednorazową akcją ani wyłączeniem potrzebnej usługi, prowadzę audyt w ośmiu stałych krokach:

1. **Mapa kosztów.** Rozbijam rachunki z ostatnich 2–3 miesięcy na konkretne usługi, środowiska (produkcja, testy, rozwój) i procesy biznesowe, żeby faktura stała się czytelna dla zarządu i zespołu.
2. **Tagowanie i właściciele.** Wprowadzam spójne etykiety zasobów: projekt, środowisko, zespół i właściciel techniczny. Zasób bez właściciela najszybciej zamienia się w stały koszt, o którym nikt nie pamięta.
3. **Top 10 pozycji na fakturze.** Zamiast rozpraszać się na drobiazgi, skupiam się na dziesięciu największych liniach kosztowych. Zazwyczaj odpowiadają one za lwią część rachunku i dają najwyższy zwrot z pracy.
4. **Analiza wykorzystania zasobów.** Zestawiam każdą kluczową pozycję z metrykami z co najmniej 30 dni: użyciem procesora, pamięci, operacji dyskowych, objętością logów, ruchem sieciowym i zużyciem tokenów AI.
5. **Plan zmian według ryzyka i wpływu.** Dzielę rekomendacje na szybkie porządki bez ingerencji w kod (martwe zasoby, retencja, harmonogramy), zmiany konfiguracyjne (instancje, skalowanie, sieć) oraz zmiany aplikacyjne (baza, pamięć podręczna, dobór modeli AI).
6. **Wdrożenie etapami.** Najpierw wprowadzam modyfikacje na środowisku testowym, sprawdzając czasy odpowiedzi i błędy pod obciążeniem. Dopiero potem przechodzę na produkcję z przygotowaną ścieżką szybkiego cofnięcia.
7. **Monitoring i alerty anomalii.** Ustawiam progi budżetowe oraz automatyczne alerty nagłych skoków wydatków w chmurze i w API modeli AI, aby wyłapać błąd w pętli zapytań w ciągu godzin, a nie na koniec miesiąca.
8. **Comiesięczny przegląd kosztów.** Krótki miesięczny przegląd trendu wydatków względem skali biznesu pilnuje, by wypracowane oszczędności nie zniknęły po dwóch kwartałach rozwoju produktu.

## Kiedy oszczędności są bezpieczne, a kiedy ryzykowne

Nie każda obniżka faktury jest dobrą decyzją. Cięcie zasobów bez danych z monitoringu kończy się spowolnieniem w godzinach szczytu, brakiem śladów do diagnozy awarii albo miesiącami pracy zespołu zamrożonymi w mało opłacalnej migracji. Poniżej zestawiam typowe decyzje, ich ryzyka i warunki bezpiecznego wdrożenia:

| Decyzja | Ryzyko | Bezpieczny warunek |
| --- | --- | --- |
| Wyłączanie zasobów | Usunięcie elementu wspierającego rzadki proces, np. rozliczenia miesięczne lub raporty okresowe. | Sprawdzenie zależności, kopia zapasowa i czasowe zatrzymanie zasobu przed trwałym usunięciem. |
| Downsizing (zmniejszenie rozmiaru instancji) | Przeciążenie serwera lub bazy w szczycie ruchu, dłuższe odpowiedzi i błędy braku pamięci. | Analiza szczytów z co najmniej 30 dni, zachowanie marginesu zapasu i testy przed zmianą na produkcji. |
| Rezerwacje | Zablokowanie budżetu na 1–3 lata dla źle dobranych lub zbyt dużych zasobów. | Najpierw porządek w architekturze i rozmiarze serwerów, potem rezerwacje tylko dla stabilnej bazy obciążenia. |
| Zmiana dostawcy | Wysoki koszt pracy zespołu, opłaty za transfer danych i wielomiesięczne wstrzymanie rozwoju produktu. | Rzetelne porównanie pełnego kosztu migracji z oszczędnościami dostępnymi u obecnego dostawcy. |
| Ograniczenie logów | Utrata danych potrzebnych do diagnozy awarii, incydentu bezpieczeństwa lub wymogów RODO. | Oddzielenie logów audytowych i błędów krytycznych od szumu diagnostycznego oraz retencja zgodna z wymogami. |
| Tańszy model AI | Spadek trafności odpowiedzi, więcej błędów merytorycznych lub uszkodzony format danych. | Zestaw testowy na realnych przykładach z firmy i ocena jakości przed przełączeniem produkcji. |

Gdy rachunki za modele językowe zaczynają ciążyć budżetowi, układam routing zapytań i warstwę cache dla LLM w ramach [wdrożeń AI dla firm](/uslugi/wdrozenia-ai-dla-firm).

Najczęściej odradzam dwa skrajne ruchy: kupowanie długich rezerwacji przed uporządkowaniem infrastruktury oraz pochopną zmianę dostawcy chmury jako pierwszą reakcję na wysoką fakturę. W obu przypadkach zamrażasz nieefektywną architekturę albo płacisz czasem inżynierów znacznie więcej, niż wyniesie oszczędność na serwerach. Najlepszy zwrot daje najpierw higiena zasobów, poprawa bazy, uporządkowanie logów i kontrola wywołań AI.

Jeżeli poza kosztami planujesz bezpieczne użycie danych firmowych lub wybór partnera do realizacji projektu, opisałem te tematy osobno w przewodnikach o [wdrożeniu AI, RAG i RODO](/przewodniki/wdrozenie-ai-rag-w-firmie-koszty-i-rodo) oraz [weryfikacji wykonawcy, ROI i SLA](/przewodniki/jak-zweryfikowac-software-house-sla-i-roi).

Gdy w firmie brakuje osoby pilnującej styku między decyzjami programistów a fakturą za chmurę, sprawdza się [stałe doradztwo technologiczne](/uslugi/doradztwo-technologiczne) za 3 500 zł/mies. netto (10 h/mies.). Pozwala utrzymać dyscyplinę kosztową przy kolejnych wdrożeniach bez tworzenia etatu, a przy pojedynczej decyzji wystarcza konsultacja za 1 200 zł netto (90 minut z pisemną rekomendacją).

## Podsumowanie

Rosnący rachunek za AWS, Azure, GCP czy modele AI rzadko wymaga rezygnacji z wydajności albo kosztownej migracji. Zdecydowana większość oszczędności wynika z pomiaru, usunięcia marnotrawstwa i dopasowania infrastruktury oraz wywołań LLM do realnego użycia. Jeśli chcesz sprawdzić, gdzie w Twojej firmie uciekają pieniądze i ułożyć bezpieczny plan zmian, [skontaktuj się ze mną](/kontakt) – omówimy obecny stan środowiska i wybierzemy właściwy pierwszy krok, od konsultacji decyzyjnej po pełny audyt kosztów.
