# Ile naprawdę kosztuje aplikacja webowa i MVP w 2026 roku

Kiedy właściciel firmy B2B, założyciel startupu albo CTO pyta mnie o koszt aplikacji webowej, zwykle ma już za sobą rozmowy zakończone odpowiedzią „to zależy”. Taka deklaracja nie pomaga zaplanować budżetu ani ocenić, czy tańsza oferta jest okazją, czy pułapką. W praktyce wycena oprogramowania rządzi się konkretnymi zasadami, które dobrze widać po wdrożeniach produkcyjnych i audytach cudzego kodu.

W tym przewodniku zebrałem realne widełki na 2026 rok z projektów, które sam projektuję, buduję i audytuję. Pokazuję, co naprawdę podnosi cenę systemu, jakie pozycje znikają z pierwszych ofert oraz jak porównywać propozycje wykonawców przed podpisaniem umowy.

## Co naprawdę wpływa na cenę aplikacji webowej

Ostateczny budżet rzadko zależy od liczby ekranów. Widziałem aplikacje z trzydziestoma prostymi formularzami gotowe w dwa miesiące i małe narzędzia z pięcioma widokami, które wymagały kilku miesięcy prac inżynierskich. Różnica prawie zawsze leży pod interfejsem.

### Logika biznesowa i role użytkowników

Najwięcej pracy pochłania przełożenie reguł biznesowych na kod. Prosty proces — złożenie i akceptacja zamówienia — wymaga niewielu ścieżek. Gdy jednak dochodzą indywidualne cenniki, wieloetapowa akceptacja, rabaty progowe, korekty dokumentów i historia zmian, liczba przypadków brzegowych rośnie błyskawicznie.

Podobnie działa macierz uprawnień. System dla jednej grupy użytkowników jest prostszy niż portal B2B, w którym inaczej pracuje administrator, handlowiec, księgowa i klient. Każda rola oznacza nie tylko osobny widok, lecz twardą kontrolę dostępu po stronie serwera, aby jedna firma nigdy nie zobaczyła danych innej organizacji.

### Integracje z zewnętrznymi systemami

Drugim dużym czynnikiem są połączenia z oprogramowaniem firmy: ERP, księgowością, KSeF, bramką płatności czy magazynem. Na spotkaniu integracja brzmi jak jeden punkt listy, ale wymaga obsługi limitów zapytań, ponawiania wysyłek, kolejek zadań i odporności na awarie dostawcy. Dokumentacja bywa nieaktualna, a samo uzyskanie środowiska testowego potrafi spowolnić prace bardziej niż pisanie kodu.

### RODO, środowiska i utrzymanie

Aplikacja przetwarzająca dane klientów wymaga szyfrowania, dziennika zdarzeń, kopii zapasowych z testem odtwarzania oraz usuwania lub anonimizacji danych zgodnie z RODO. Do tego dochodzi rozdzielenie środowiska testowego od produkcyjnego i bezpieczne wdrażanie zmian. Jeśli tych elementów brakuje w ofercie, wrócą przed premierą jako kosztowne przeróbki. Równie ważny jest rozsądny dobór chmury, by system po starcie nie generował zbędnych rachunków.

## Ile kosztuje MVP i pełna aplikacja w 2026 roku

| Etap | Zakres | Widełki netto | Czas |
| --- | --- | --- | --- |
| Etap discovery / blueprint | Analiza procesu, makiety kluczowych ekranów, projekt architektury, lista ryzyk i wiążąca wycena pierwszej wersji (odliczana od wdrożenia w ciągu 30 dni). | 4 500 zł netto | 3–5 dni |
| Budowa MVP | Pierwsza wersja produkcyjna na jeden kluczowy proces: logowanie, podstawowe role, niezbędne integracje i wdrożenie w chmurze. | od 35 000 zł netto | 6–10 tygodni |
| Rozbudowana aplikacja / portal B2B | Wiele ról i uprawnień, złożone obiegi danych, raportowanie, kilka integracji zewnętrznych oraz osobne środowiska testowe i produkcyjne. | 70 000–140 000 zł netto | 3–6 miesięcy |
| Audyt kodu, bezpieczeństwa lub kosztów | Niezależna weryfikacja architektury, RODO, luk bezpieczeństwa, jakości kodu lub rachunków za chmurę z planem napraw. | od 4 500 zł netto | 2–4 dni |
| Diagnoza prototypu po AI | Ocena aplikacji wygenerowanej narzędziami AI pod kątem bezpieczeństwa, skali i decyzji, co zostawić, a co przepisać. | 2 500 zł netto | 48 h |
| Konsultacja decyzyjna | Sesja robocza 90 min z pisemną rekomendacją architektoniczną lub wycenową; stałe doradztwo od 5 000 zł netto. | 1 200 zł netto | 90 min |

Najważniejszy wniosek z tabeli dotyczy kolejności decyzji. Rzadko polecam uruchamianie pełnego budżetu bez etapu discovery za 4 500 zł netto. W 3–5 dni porządkuję wymagania, rysuję makiety, projektuję architekturę i podaję realistyczną wycenę pierwszej wersji — a jeśli w ciągu 30 dni zdecydujesz się na wdrożenie, kwotę odliczam od budżetu budowy. Gdy z kolei masz już prototyp zbudowany narzędziami AI, diagnoza za 2 500 zł netto w 48 h daje chłodną odpowiedź, czy kod nadaje się do naprawy, czy taniej postawić fundament od nowa.

Różnica między MVP od 35 000 zł netto (6–10 tygodni) a rozbudowaną aplikacją webową za 70 000–140 000 zł netto (3–6 miesięcy) nie polega na „gorszym kodzie” tańszej wersji. Dobrze zaprojektowane MVP ma solidną architekturę, lecz świadomie rozwiązuje jeden kluczowy problem biznesowy. Pełny portal od pierwszego dnia ma sens dopiero przy migracji działającego systemu, bez którego firma nie może pracować. Jeśli na starcie porównujesz oferty albo wahasz się między wariantami, konsultacja decyzyjna za 1 200 zł netto (90 min z pisemną rekomendacją) lub stałe doradztwo od 5 000 zł netto chronią przed kosztowną pomyłką.

<!-- configurator-cta -->

## Ukryte koszty, których nie ma w ofercie

| Obszar | Typowy koszt | Co sprawdzić |
| --- | --- | --- |
| Chmura | Część utrzymania MVP: zwykle 300–1 500 zł netto miesięcznie łącznie (orientacyjnie, zależnie od ruchu). | Czy konta są na Twoją firmę, czy ustawiono limity wydatków i czy ujęto środowisko testowe. |
| Monitoring | W ramach miesięcznego utrzymania (część puli 300–1 500 zł netto miesięcznie). | Alerty awarii, zbieranie błędów aplikacji i czas przechowywania logów do analizy incydentów. |
| Poczta transakcyjna | Niewielka część budżetu utrzymania (w ramach 300–1 500 zł netto miesięcznie z domenami). | Konfiguracja SPF, DKIM i DMARC, żeby wiadomości z hasłami i fakturami nie trafiały do spamu. |
| Integracje | Orientacyjnie dodatkowe prace wdrożeniowe oraz osobne opłaty dostawców API. | Kto opłaca licencje API, jak aplikacja znosi awarię dostawcy i kto obsługuje zmiany interfejsu. |
| RODO i AI Act | Orientacyjnie dodatkowe dni prac architektonicznych i prawnych (lub audyt od 4 500 zł netto). | Umowy powierzenia z chmurą i dostawcami AI, dane w UE, retencja logów i nadzór nad wynikami AI. |
| Utrzymanie i rozwój | Zwykle 300–1 500 zł netto miesięcznie dla MVP (chmura, monitoring, domeny, poczta, drobne aktualizacje). | Zakres gwarancji po starcie, czas reakcji na błąd krytyczny i zasady aktualizacji zależności. |
| Audyt bezpieczeństwa | Od 4 500 zł netto (2–4 dni dla zakresu podstawowego). | Weryfikacja uprawnień, izolacji danych między firmami, sekretów w kodzie i odporności bazy danych. |

Wielu przedsiębiorców liczy budżet wyłącznie do dnia premiery i dopiero po starcie poznaje koszty bieżące. Utrzymanie MVP to zwykle 300–1 500 zł netto miesięcznie za chmurę, monitoring, domeny, pocztę i drobne aktualizacje, zależnie od ruchu i integracji. To przewidywalny wydatek, jeśli architektura pasuje do skali firmy. W audytach często widzę proste systemy na przewymiarowanej chmurze lub z niekontrolowanym zużyciem modeli AI — wtedy [audyt aplikacji i kosztów](/uslugi/audyt-aplikacji-i-kosztow) od 4 500 zł netto w 2–4 dni szybko wskazuje konkretne oszczędności.

Drugim źródłem niespodzianek są przepisy i zewnętrzne zależności. Przy danych osobowych lub funkcjach AI trzeba zawczasu ułożyć zgodność z RODO oraz AI Act: lokalizację danych, brak trenowania modeli na danych klientów i retencję logów. Dostawcy płatności czy księgowości też zmieniają swoje interfejsy, więc roczna rezerwa na aktualizacje chroni firmę przed przestojami.

## Jak porównywać oferty wykonawców

| Kryterium | Czerwona flaga | Dobra praktyka |
| --- | --- | --- |
| Zakres | Kilka ogólnych haseł bez opisu procesów i bez listy rzeczy wyłączonych z wyceny. | Spisany zakres po fazie discovery, makiety kluczowych ekranów, lista wyłączeń i jasne kryteria odbioru. |
| Własność kodu | Repozytorium na koncie wykonawcy i przekazanie praw dopiero po ostatniej fakturze. | Repozytorium od pierwszego dnia na koncie Twojej firmy oraz przeniesienie praw za każdy odebrany etap. |
| Chmura | System działa na wspólnym serwerze wykonawcy bez dostępu administracyjnego dla klienta. | Konta chmurowe, domeny i bazy danych założone na Twoją firmę z pełnymi uprawnieniami właściciela. |
| Testy | Brak testów automatycznych i zapewnienie, że „wszystko przeklikamy przed wdrożeniem”. | Testy kluczowych procesów i uprawnień, osobne środowisko testowe i weryfikacja zmian przed produkcją. |
| RODO | Odkładanie tematu na sam koniec oraz brak kopii zapasowych, szyfrowania i dziennika zdarzeń. | Ochrona danych, izolacja między firmami, szyfrowanie i kopie zapasowe zaprojektowane od początku. |
| Utrzymanie | Brak kalkulacji kosztów po starcie, brak dokumentacji uruchomieniowej i uzależnienie od jednej firmy. | Realistyczna prognoza utrzymania (dla MVP zwykle 300–1 500 zł netto miesięcznie) i kompletna dokumentacja. |
| Tempo | Tygodnie bez podglądu postępów albo obietnica dużego portalu B2B w trzy tygodnie. | Regularne pokazy działającej wersji i uczciwy harmonogram: 6–10 tygodni dla MVP, 3–6 miesięcy dla portalu. |

Gdy porównuję dla klientów kilka ofert na ten sam projekt, najniższa cena niemal zawsze okazuje się najdroższa po roku. Żaden zespół nie pisze solidnego kodu trzy razy szybciej — z tańszej propozycji po prostu znikają testy, środowisko testowe, RODO, obsługa błędów integracji i dokumentacja. Na papierze obie oferty dotyczą MVP, lecz jedna daje system dla płacących klientów, a druga kruchą wersję pokazową do ratowania po starcie.

Równie uważnie sprawdzam możliwość przejęcia projektu. Jeśli repozytorium, chmura, domeny i dokumentacja od początku należą do Twojej firmy, zachowujesz pełną swobodę dalszego rozwoju — z tym samym architektem, wewnętrznym programistą lub innym zespołem. Gdy dostępy trzyma wyłącznie wykonawca, koszt zmiany dostawcy bywa wyższy niż sama rozbudowa systemu.

## Plan działania przed startem

1. **Opisz jeden kluczowy proces i cel biznesowy.** Zanim wyślesz zapytania ofertowe, spisz na jednej stronie, jaki problem ma rozwiązać pierwsza wersja, kto z niej skorzysta i jak zmierzysz zwrot po trzech miesiącach.
2. **Sprawdź wstępne widełki online.** Skorzystaj z [konfiguratora wyceny MVP](/wycena?t=mvp), aby zestawić planowany zakres, role i integracje z realistycznym budżetem oraz czasem wdrożenia.
3. **Odetnij funkcje z drugiego etapu.** Oddziel to, bez czego klient nie użyje produktu w pierwszym dniu, od listy życzeń. To najprostszy sposób, by zmieścić się w budżecie MVP zamiast płacić od razu za rozbudowany portal.
4. **Rozpocznij od płatnego etapu discovery.** Zamów 3–5 dniowy blueprint za 4 500 zł netto (odliczany od wdrożenia w ciągu 30 dni), zanim uruchomisz główny budżet. Szczegóły współpracy opisałem na stronie [budowa aplikacji MVP](/uslugi/budowa-aplikacji-mvp).
5. **Zweryfikuj gotowy prototyp lub oferty z rynku.** Jeśli masz prototyp po AI, zrób diagnozę za 2 500 zł netto w 48 h; przy ocenie istniejącego systemu lub ofert wykonawców wybierz konsultację decyzyjną (1 200 zł netto za 90 min z pisemną rekomendacją) albo [audyt aplikacji i kosztów](/uslugi/audyt-aplikacji-i-kosztow) od 4 500 zł netto.
6. **Zabezpiecz budżet na pierwszy rok utrzymania.** Do kosztu budowy dolicz z góry miesięczne utrzymanie MVP (zwykle 300–1 500 zł netto miesięcznie) oraz rezerwę na drobne korekty po pierwszych wdrożeniach u klientów.

## Podsumowanie

Koszt aplikacji webowej staje się przewidywalny, gdy dzielisz projekt na etapy: najpierw discovery, potem zawężone MVP, a od pierwszego dnia pilnujesz własności kodu, chmury i realnych wydatków po starcie. Jeśli chcesz zweryfikować swój pomysł, porównać otrzymane oferty albo zaplanować pierwszą wersję bez przepalania budżetu, [skontaktuj się ze mną](/kontakt) — omówimy założenia i wybierzemy najbezpieczniejszą ścieżkę wdrożenia.
