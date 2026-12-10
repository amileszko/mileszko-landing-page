# Prywatne AI i RAG w firmie: realne koszty wdrożenia, czas i RODO

W niemal każdej firmie, z którą rozmawiam, ktoś już wkleja umowy z klientami, cenniki albo wewnętrzne procedury do publicznego czatu AI, żeby zaoszczędzić kwadrans pracy. Nawet płatne konta nie rozwiązują głównego problemu: firma traci kontrolę nad tym, gdzie trafiają poufne zapisy, kto ma do nich dostęp i jak rozliczyć taki obieg dokumentów podczas kontroli. Kiedy właściciele firm pytają mnie o bezpieczną alternatywę, bardzo często zakładają, że muszą wytrenować własny model językowy od zera. W praktyce mija się to z celem. Trenowanie modelu na firmowych plikach pochłania duży budżet, wymaga ogromnej liczby przykładów i zamraża wiedzę w wagach sieci – gdy zmieni się zapis w umowie albo odejdzie pracownik, nie da się łatwo usunąć jednej informacji z wytrenowanego modelu.

Prywatny system RAG działa zupełnie inaczej. Zamiast uczyć model firmowych tajemnic, oddzielam silnik językowy od zamkniętej bazy dokumentów. Kiedy użytkownik zadaje pytanie, system wyszukuje wyłącznie te fragmenty plików, do których dana osoba ma uprawnienia, i na ich podstawie buduje odpowiedź ze wskazaniem źródła. Wystarczy usunąć plik z bazy, a model natychmiast przestaje go widzieć. Tę samą zasadę pełnej kontroli nad przepływem dokumentów zastosowałem podczas [wdrożenia Quick Quote](/projekty#quick-quote), gdzie materiały z wyceny przechodzą przez uporządkowaną ścieżkę aż do gotowego pliku bez opuszczania wyznaczonych granic. Poniżej pokazuję, jak zaplanować taki system w firmie, jakie decyzje architektoniczne mają znaczenie i ile naprawdę kosztuje pierwsze dwanaście miesięcy działania.

## Co oznacza prywatne wdrożenie AI i RAG

RAG (wyszukiwanie wspomagane generowaniem) rozwiązuje główny problem modeli językowych w firmie. Zamiast polegać na ogólnej pamięci modelu albo kosztownie go dotrenowywać, system wyszukuje trafne fragmenty w firmowym indeksie dokumentów i przekazuje je modelowi, który układa odpowiedź z odnośnikami do źródeł. Pracownik od razu widzi, z której procedury lub umowy pochodzi konkretna informacja.

### Dane w UE, izolacja i kontrola uprawnień

Prywatność zaczyna się od architektury, nie od ogólnych deklaracji dostawcy. Dla firm z Unii Europejskiej umieszczam bazę dokumentów, indeks wektorowy i wywołania modeli w regionach europejskich, korzystając z płatnych interfejsów API z umownym zakazem trenowania modeli na danych klienta. Zasoby każdej firmy pozostają odizolowane, więc zapytanie jednej organizacji nigdy nie sięgnie do dokumentów innej.

Równie ważna jest kontrola uprawnień wewnątrz zespołu. W produkcyjnych wdrożeniach łączę narzędzie z firmowym logowaniem i odwzorowuję uprawnienia do folderów w warstwie wyszukiwania. Jeśli handlowiec nie ma dostępu do dokumentów zarządu albo akt kadrowych, wyszukiwarka odfiltruje te treści jeszcze przed wysłaniem kontekstu do modelu.

### Indeks dokumentów, dobór modelu i ewaluacja jakości

O jakości systemu RAG bardziej niż najdroższy model decyduje porządek w źródłach. Przed indeksacją usuwam duplikaty i nieaktualne procedury, poprawnie odczytuję tabele oraz skany PDF, a treść dzielę na spójne fragmenty z metadanymi (data, dział, właściciel). Dopiero na takim indeksie dobieram model – proste zapytania kieruję do szybszych i tańszych modeli, a mocniejsze zostawiam do bardziej złożonej analizy.

Przed oddaniem narzędzia zespołowi prowadzę ewaluację jakości na autentycznych pytaniach pracowników. Sprawdzam, czy wyszukiwarka trafia we właściwe fragmenty, czy odpowiedź wiernie cytuje dokument oraz czy asystent uczciwie odmawia odpowiedzi, gdy w bazie brakuje danych. Taka weryfikacja ogranicza ryzyko zmyślonych odpowiedzi.

### Rola człowieka w procesie

Prywatne AI nie przejmuje odpowiedzialności za decyzje biznesowe ani prawne. Asystent przyspiesza wyszukiwanie i szkicowanie odpowiedzi, lecz człowiek weryfikuje cytowane źródło przed wysłaniem oferty lub pisma do kontrahenta. Dlatego po stronie firmy potrzebny jest właściciel procesu, który przegląda zgłoszone błędy, usuwa przestarzałe dokumenty i decyduje o rozwijaniu bazy wiedzy.

## Ile kosztuje pilotaż i pełne wdrożenie AI

| Etap | Zakres | Widełki netto | Czas |
| --- | --- | --- | --- |
| Konsultacja decyzyjna | Sesja robocza o architekturze, wyborze procesu, ryzykach danych i ocenie ofert z pisemną rekomendacją (stałe doradztwo od 5 000 zł netto/mies.). | 1 200 zł netto | 90 min |
| Pilotaż jednego procesu | Prywatna baza wiedzy RAG dla jednego obszaru, podstawowe role, cytowanie źródeł i testy jakości na realnych pytaniach zespołu. | od 9 000 zł netto | 1–2 tygodnie |
| Pełne wdrożenie RAG | Rozwiązanie dla kilku działów: logowanie firmowe, dziedziczenie uprawnień, synchronizacja źródeł, dziennik zdarzeń i monitoring. | od 20 000 zł netto | 3–5 tygodni |
| Audyt AI i kosztów | Niezależna weryfikacja architektury, bezpieczeństwa danych, uprawnień, jakości wyszukiwania oraz rachunków za modele i chmurę. | od 4 500 zł netto | 2–4 dni |
| Chmura UE z tokenami | Serwery, baza wektorowa, kopie zapasowe i monitoring plus zmienne zużycie tokenów. | zwykle 100–500 zł netto/mies. | rozliczenie miesięczne |
| Model lokalny / GPU | Dedykowany serwer z kartą graficzną i utrzymanie modelu open-weights. | zwykle 600–1 800 zł netto/mies. | rozliczenie miesięczne |

Właściwa kolejność działań chroni budżet przed nietrafioną inwestycją. Gdy zarząd wybiera pierwszy proces albo porównuje oferty, punktem wyjścia bywa konsultacja decyzyjna za 1 200 zł netto (90 min z pisemną rekomendacją) lub stałe doradztwo od 5 000 zł netto/mies. Kolejnym krokiem jest pilotaż jednego procesu albo pojedynczej bazy wiedzy od 9 000 zł netto w 1–2 tygodnie – zespół sprawdza trafność odpowiedzi na własnych plikach, zanim uruchomi większy budżet. Szczegóły współpracy opisałem na stronie [wdrożenia AI dla firm](/uslugi/wdrozenia-ai-dla-firm).

Aby zestawić ten budżet z budową pełnego produktu od podstaw, zajrzyj do [przewodnika o kosztach aplikacji internetowej i MVP](/przewodniki/ile-kosztuje-aplikacja-webowa-i-mvp), gdzie rozpisuję typowe przedziały cenowe.

Pełniejsze wdrożenie prywatnego AI i RAG w firmie zaczyna się od 20 000 zł netto i zajmuje zwykle 3–5 tygodni, zależnie od liczby źródeł, uprawnień oraz integracji. Do budżetu dochodzi utrzymanie infrastruktury AI/RAG: zwykle 100–500 zł netto/mies. w chmurze UE z tokenami albo 600–1 800 zł netto/mies. przy modelu lokalnym na GPU; wysokość tych kosztów zależy od liczby zapytań oraz długości dokumentów. Orientacyjne widełki sprawdzisz w [konfiguratorze wyceny AI](/wycena?t=ai), a istniejące rozwiązanie ocenisz przez [audyt aplikacji i kosztów](/uslugi/audyt-aplikacji-i-kosztow) od 4 500 zł netto w 2–4 dni.

### Przykład: koszt pilotażu i pełnego wdrożenia

Planując budżet na prywatny RAG, zawsze oddzielam jednorazowy koszt wdrożenia od stałego kosztu utrzymania. Mieszanie tych dwóch pozycji prowadzi do nietrafionych decyzji: firma widzi wysoką kwotę na starcie albo odwrotnie – skupia się na tanim uruchomieniu i dopiero po kilku miesiącach zauważa rachunki za serwery.

Zamiast od razu przeznaczać pełny budżet, proponuję podział na dwa etapy. Pierwszy to pilotaż za 9 000 zł realizowany w 1–2 tygodnie, w którym uruchamiam wyszukiwanie na jednym wybranym zestawie dokumentów i sprawdzam jakość odpowiedzi na realnych pytaniach zespołu. Drugi etap to rozbudowa do pełnego wdrożenia RAG – całość zamyka się w 20 000 zł i trwa 3–5 tygodni, obejmując podział uprawnień, automatyczną aktualizację indeksu oraz weryfikację źródeł.

Dopiero obok budżetu wdrożenia stawiam miesięczne utrzymanie, które zależy od wybranej infrastruktury:

- chmura w UE z opłatą za zużyte tokeny: 100–500 zł miesięcznie, czyli 1 200 – 6 000 zł w skali roku;
- model lokalny uruchomiony na serwerze z kartą GPU: 600–1 800 zł miesięcznie, czyli 7 200 – 21 600 zł w skali roku.

Przy pełnym wdrożeniu RAG koszt całego pierwszego roku zamyka się więc w przedziale 21 200 – 26 000 zł w wariancie chmurowym oraz 27 200 – 41 600 zł w wariancie lokalnym z GPU. Od drugiego roku znika opłata wdrożeniowa i zostaje samo utrzymanie. Właśnie dlatego w większości małych i średnich firm zaczynam od chmury w UE, a po własne karty GPU sięgam dopiero wtedy, gdy wymagają tego umowy z klientami lub rygorystyczne przepisy branżowe.

<!-- configurator-cta -->

## RODO i AI Act – co sprawdzić przed startem

| Obszar | Pytanie kontrolne | Dobra praktyka |
| --- | --- | --- |
| Podstawa przetwarzania | Czy określono podstawę prawną przetwarzania danych osobowych w indeksowanych plikach? | Ogranicz źródła do dokumentów potrzebnych w procesie i zanonimizuj zbędne dane osobowe przed indeksacją. |
| Umowy powierzenia (DPA) | Czy z dostawcą chmury i API modeli zawarto umowę powierzenia przetwarzania danych? | Zweryfikuj zakaz trenowania modeli na danych klienta oraz aktualną listę podprocesorów. |
| Rezydencja danych | Czy dokumenty, wektory, kopie zapasowe i zapytania pozostają w UE lub EOG? | Wymuś przetwarzanie w regionach europejskich i sprawdź lokalizację logów technicznych dostawcy. |
| Retencja | Jak długo przechowywane są historie zapytań i logi oraz jak usuwane są stare pliki? | Ustal automatyczne czyszczenie historii i powiąż usuwanie pliku z usunięciem jego wektorów. |
| Dostęp i logi | Czy system respektuje firmowe uprawnienia i rejestruje, kto korzystał z danych? | Połącz narzędzie z firmowym logowaniem, filtruj wyniki po rolach i prowadź dziennik dostępu. |
| Transparentność | Czy użytkownicy wiedzą, kiedy czytają odpowiedź AI i z jakiego źródła ona pochodzi? | Oznaczaj odpowiedzi asystenta, dołączaj linki do dokumentów źródłowych i udostępnij instrukcję użycia. |
| Nadzór człowieka | Kto sprawdza odpowiedź przed jej użyciem w ofercie, umowie lub decyzji wobec osoby? | Traktuj AI jako wsparcie wyszukiwania, nie automat decyzyjny; przypisz zatwierdzanie konkretnej roli. |
| Ocena skutków (DPIA) | Czy przetwarzanie niesie wysokie ryzyko dla praw i wolności osób fizycznych? | Przy większej skali danych osobowych lub danych wrażliwych wykonaj z prawnikiem albo Inspektorem Ochrony Danych (IOD) analizę ryzyka i DPIA. |
| Obowiązki AI Act | Do jakiej kategorii ryzyka trafia narzędzie i jakie wymogi organizacyjne nakłada? | Spisz przeznaczenie systemu, wyklucz zastosowania zakazane, oceń przesłanki wysokiego ryzyka i przeszkol zespół z podstaw pracy z AI. |

Powyższa lista ma charakter techniczno-organizacyjny i nie stanowi porady prawnej. Sama architektura RAG nie daje automatycznej gwarancji zgodności z RODO ani AI Act – podstawy przetwarzania, umowy powierzenia (DPA), klauzule informacyjne, ocenę skutków (DPIA) oraz obowiązki wynikające z AI Act musi każdorazowo zweryfikować prawnik lub Inspektor Ochrony Danych (IOD).

Moją rolą jako architekta jest dostarczenie twardych materiałów do takiej weryfikacji: schematu przepływu danych, wykazu regionów i podprocesorów, opisu retencji oraz testów kontroli uprawnień. Dzięki temu dział prawny lub klient korporacyjny ocenia konkretne mechanizmy zamiast ogólnych obietnic.

## Jak wygląda wdrożenie krok po kroku

1. **Wybór procesu i miernika sukcesu.** Wskazuję z klientem jeden powtarzalny proces, w którym zespół traci najwięcej czasu na szukanie informacji, i ustalam prosty sposób oceny efektów po starcie.
2. **Audyt danych, źródeł i uprawnień.** Sprawdzam formaty plików, aktualność dokumentacji, obecność danych osobowych oraz układ uprawnień, aby odsiać nieaktualne lub zbyt wrażliwe materiały.
3. **Prototyp i pilotaż jednego procesu.** W ramach pilotażu (od 9 000 zł netto, 1–2 tygodnie) uruchamiam prywatne środowisko dla wybranego wycinka dokumentów z indeksem wektorowym i cytowaniem źródeł.
4. **Ewaluacja jakości na realnych pytaniach.** Zespół testuje narzędzie na codziennych pytaniach; weryfikujemy trafność wyszukiwania, wierność cytowań oraz odmowy przy braku danych, a następnie poprawiamy podział dokumentów i reguły odpowiedzi.
5. **Wdrożenie produkcyjne i szkolenie.** Po udanym pilotażu realizuję pełne wdrożenie (od 20 000 zł netto, 3–5 tygodni): integruję firmowe logowanie, dziedziczenie uprawnień, automatyczną synchronizację źródeł oraz dziennik zdarzeń i szkolę użytkowników.
6. **Monitoring kosztów, bezpieczeństwa i trafności.** Po starcie kontroluję błędy, czas odpowiedzi, zużycie tokenów w podziale na działy oraz zgłoszone nieścisłości, zanim osłabią zaufanie zespołu.
7. **Rozwój i opieka nad bazą wiedzy.** Właściciel procesu usuwa przestarzałe procedury i włącza kolejne obszary, a przy większych zmianach lub przeglądach architektonicznych można oprzeć się na audycie albo stałym doradztwie od 5 000 zł netto/mies.

### Czego nauczyły mnie wdrożenia Quick Quote, Retrivis i projekty enterprise

Większość błędów we wdrożeniach AI nie wynika z wyboru słabszego modelu, lecz ze zbyt luźnego podejścia do struktury danych i uprawnień. Przekonałem się o tym w trzech bardzo różnych projektach.

Przy [Quick Quote](/projekty#quick-quote) zbudowałem przepływ, w którym nagranie głosowe zamienia się w uporządkowane pozycje kosztorysu, a następnie w gotowy plik PDF z podpiętą płatnością Stripe. Najważniejsza lekcja była prosta: model językowy sprawdza się w firmie wtedy, gdy zamykam go w sztywnych ramach wejścia i wyjścia, zamiast pozwalać na dowolną odpowiedź tekstową.

W [Retrivis](/projekty#retrivis), który zebrał ponad 50 zapisów, uruchomiłem wielodostępną platformę z automatycznym indeksowaniem stron internetowych i ścisłą izolacją danych między organizacjami. Obok warstwy SaaS zbudowałem wydzielony silnik wyszukiwania semantycznego i RAG (Python, LangChain, Qdrant, Temporal), przygotowany do integracji z platformą oraz jako gotowa baza dla dedykowanych wdrożeń u klientów. Taka rozdzielona architektura potwierdziła, że fundamentem wiarygodnego AI są najpierw porządek w indeksie, twardy rozdział danych i kontrola jakości wyszukiwania.

Trzecie źródło tej wiedzy to moje [doświadczenie branżowe](/projekty#doswiadczenie-branzowe) w globalnej organizacji doradczo-technologicznej, gdzie w około 25-osobowym zespole inżynierskim rozwijam rozwiązania enterprise oparte na RAG, LangGraph i MCP dla regulowanego sektora farmaceutycznego w USA. W tak rygorystycznym środowisku każda odpowiedź musi mieć czytelne źródło, a każdy krok pracy narzędzia podlega kontroli. Przenoszę dziś te same zasady do mniejszych firm: prostsza architektura, jasne granice dostępu i mierzalny efekt zamiast kosztownych eksperymentów.

## Jak ograniczyć koszty tokenów i utrzymania

| Obszar | Typowy koszt | Jak ograniczyć |
| --- | --- | --- |
| Tokeny | Zmienny, zależny od liczby zapytań, długości kontekstu i klasy modelu. | Używaj pamięci podręcznej dla częstych pytań, wysyłaj tylko trafne fragmenty zamiast całych plików i kieruj proste pytania do mniejszych modeli. |
| Wektory | Część utrzymania infrastruktury (100–500 zł netto/mies. w chmurze UE lub 600–1 800 zł netto/mies. na GPU) plus przeliczanie zmian. | Indeksuj przyrostowo wyłącznie zmienione dokumenty, usuwaj duplikaty i czyść indeks z archiwalnych plików. |
| Infrastruktura | Zwykle 100–500 zł netto/mies. w chmurze UE z tokenami albo 600–1 800 zł netto/mies. przy modelu lokalnym na GPU. | Dobierz serwery do realnego ruchu zespołu, wyłączaj środowiska testowe po godzinach i unikaj przewymiarowanych klastrów. |
| Monitoring | Niewielka część miesięcznego utrzymania infrastruktury (w ramach 100–500 zł netto/mies. lub 600–1 800 zł netto/mies. na GPU). | Ustaw limity i alerty zużycia tokenów na użytkownika i dział, loguj zwięzłe metryki zamiast całych plików i pilnuj retencji. |
| Aktualizacje modeli | Koszt testów regresji i drobnych korekt przy zmianie wersji lub dostawcy. | Oddziel kod aplikacji od jednego dostawcy API, utrzymuj zestaw pytań testowych i przechodź na tańsze modele po sprawdzeniu jakości. |

Jeśli wydatki na tokeny zaczną rosnąć wraz z liczbą zapytań zespołu, w [przewodniku o obniżaniu kosztów chmury i tokenów AI](/przewodniki/jak-obnizyc-koszty-chmury-aws-i-ai) opisuję konkretne sposoby na zmniejszenie tych rachunków bez pogorszenia jakości odpowiedzi.

W audytach gotowych rozwiązań AI powtarzają się te same źródła zbędnych opłat: przesyłanie całych obszernych plików zamiast wybranych akapitów, kierowanie każdego prostego pytania do najdroższego modelu bez pamięci podręcznej oraz codzienne przebudowywanie całego indeksu mimo drobnych zmian w dokumentach.

Dobrze zaprojektowana architektura rozdziela stałe utrzymanie infrastruktury (100–500 zł netto/mies. w chmurze UE lub 600–1 800 zł netto/mies. na GPU) od zmiennego kosztu tokenów, który rośnie adekwatnie do realnego użycia. Gdy obecne narzędzie AI generuje zbyt wysokie rachunki, [audyt aplikacji i kosztów](/uslugi/audyt-aplikacji-i-kosztow) od 4 500 zł netto w 2–4 dni szybko wskazuje źródła przecieków i plan optymalizacji.

## Podsumowanie

Prywatne AI i baza wiedzy RAG dają mierzalny zwrot, gdy zaczynasz od jednego uporządkowanego procesu, pilnujesz izolacji danych w UE oraz uprawnień, włączasz prawnika w ocenę RODO i AI Act, a koszty tokenów kontrolujesz w architekturze. Jeśli chcesz ocenić gotowość dokumentów lub zaplanować bezpieczny pilotaż, [skontaktuj się ze mną](/kontakt) – omówimy proces i dobierzemy pierwszy krok.
