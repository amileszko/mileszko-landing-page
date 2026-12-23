# Ile naprawdę kosztuje aplikacja webowa i produkcyjne MVP?

Kiedy rozmawiam z przedsiębiorcami przed rozpoczęciem prac nad nową aplikacją, często widzę na ich biurku dwie oferty na ten sam projekt: jedną na 30 000 zł, drugą na 130 000 zł. Taka rozbieżność nie wynika z samych stawek, lecz z tego, co wykonawca faktycznie wliczył w cenę. Tańsza wycena często oznacza prowizoryczny prototyp bez testów, zabezpieczeń i obsługi błędów, który po kilku miesiącach trzeba pisać od nowa. Droższa bywa z kolei obciążona warstwą pośredników, funkcjami budowanymi na zapas albo niejasnym zakresem, za który później dopłacasz przy każdej zmianie. O realnym koszcie przesądzają złożoność reguł biznesowych, liczba integracji zewnętrznych oraz wymagania dotyczące niezawodności.

Jako zamawiający musisz pilnować trzech rzeczy: podziału prac na odbierane etapy, jasnego rozdzielenia kosztów budowy od późniejszego utrzymania oraz pełnego przejęcia praw do kodu. Według tych zasad prowadzę realizacje w ramach [oferty usług](/oferta) i tak właśnie podszedłem do [wdrożenia Quick Quote](/projekty#quick-quote), tworząc działający produkcyjnie system bez zbędnych dodatków w pierwszej wersji. Abyś mógł spokojnie ocenić otrzymane wyceny i zaplanować własny budżet, niżej podaję konkretne widełki cenowe dla różnych rodzajów aplikacji, koszty utrzymania oraz czynniki, które najmocniej podnoszą końcowy rachunek.

## Co naprawdę wpływa na cenę aplikacji webowej

Ostateczny budżet rzadko zależy od liczby ekranów. Widziałem aplikacje z trzydziestoma prostymi formularzami gotowe w dwa miesiące i małe narzędzia z pięcioma widokami, które wymagały kilku miesięcy prac inżynierskich. Różnica prawie zawsze leży pod interfejsem.

### Logika biznesowa i role użytkowników

Najwięcej pracy pochłania przełożenie reguł biznesowych na kod. Prosty proces – złożenie i akceptacja zamówienia – wymaga niewielu ścieżek. Gdy jednak dochodzą indywidualne cenniki, wieloetapowa akceptacja, rabaty progowe, korekty dokumentów i historia zmian, liczba przypadków brzegowych rośnie błyskawicznie.

Podobnie działa macierz uprawnień. System dla jednej grupy użytkowników jest prostszy niż portal B2B, w którym inaczej pracuje administrator, handlowiec, księgowa i klient. Każda rola oznacza nie tylko osobny widok, lecz twardą kontrolę dostępu po stronie serwera, aby jedna firma nigdy nie zobaczyła danych innej organizacji.

### Integracje z zewnętrznymi systemami

Drugim dużym czynnikiem są połączenia z oprogramowaniem firmy: ERP, księgowością, KSeF, bramką płatności czy magazynem. Na spotkaniu integracja brzmi jak jeden punkt listy, ale wymaga obsługi limitów zapytań, ponawiania wysyłek, kolejek zadań i odporności na awarie dostawcy. Dokumentacja bywa nieaktualna, a samo uzyskanie środowiska testowego potrafi spowolnić prace bardziej niż pisanie kodu.

### RODO, środowiska i utrzymanie

Aplikacja przetwarzająca dane klientów wymaga szyfrowania, dziennika zdarzeń, kopii zapasowych z testem odtwarzania oraz usuwania lub anonimizacji danych zgodnie z RODO. Do tego dochodzą osobne środowiska testowe i produkcyjne, infrastruktura zapisana jako kod (IaC) oraz bezpieczne, automatyczne wdrożenia (CI/CD). Jeśli tych elementów brakuje w ofercie, wrócą przed premierą jako kosztowne przeróbki. Równie ważny jest rozsądny dobór chmury, by system po starcie nie generował zbędnych rachunków.

## Ile kosztuje MVP i pełna aplikacja w praktyce

| Etap | Zakres | Widełki netto | Czas |
| --- | --- | --- | --- |
| Blueprint (architektura i makiety) | Analiza procesu, makiety kluczowych ekranów, projekt architektury, lista ryzyk i wiążąca wycena pierwszej wersji (ujęta w cenie budowy od pomysłu, bez podwójnej opłaty w ciągu 30 dni). | 4 500 zł netto | 3–4 dni |
| Fundament pod vibecoding | Bezpieczny szkielet pod Cursor, Lovable lub Claude Code: logowanie, bezpieczna baza danych i uprawnienia, CI/CD, testy E2E i reguły dla narzędzi AI. | 8 000–9 500 zł netto | 1–1,5 tyg. |
| Prosta aplikacja na start | Jeden główny proces biznesowy, 1–2 role, web + telefon (PWA), baza danych, testy i gotowe wdrożenie na Twoim koncie. | 16 000–20 000 zł netto | 1,5–2,5 tyg. |
| Budowa MVP | Pierwsza pełna wersja produkcyjna (3–5 modułów): strefa klienta, panel administratora, niezbędne integracje, testy i wdrożenie w chmurze. | od 29 000 zł netto (29 000–36 000 zł) | 3–4,5 tyg. |
| Rozbudowana platforma (6+ modułów) | Wiele ról i organizacji, złożone obiegi danych, raportowanie, kilka integracji zewnętrznych oraz osobne środowiska testowe i produkcyjne. | 48 000–58 000 zł netto | 5–7 tygodni |
| Duży system wieloetapowy | Rozległy system dla wielu działów lub firm, zaawansowane integracje (np. ERP, księgowość, KSeF), migracja danych i wdrożenie etapami. | 80 000+ zł netto | 3–6 miesięcy |
| Diagnoza prototypu po AI | Ocena aplikacji wygenerowanej narzędziami AI pod kątem bezpieczeństwa, skali i decyzji, co zostawić, a co przepisać. | 2 900 zł netto | 2 dni robocze (48 h), 100% odliczane przy naprawie w 30 dni |

Najważniejszy wniosek z tabeli dotyczy kolejności decyzji. Jeśli nie masz jeszcze gotowych makiet i specyfikacji, rekomenduję start od etapu Blueprint za 4 500 zł netto. W 3–4 dni porządkuję wymagania, rysuję makiety, projektuję architekturę i podaję realistyczną wycenę pierwszej wersji – a gdy w ciągu 30 dni ruszysz ze mną z budową, ta kwota jest już ujęta w budżecie budowy od pomysłu i nie płacisz za nią podwójnie. Gdy chcesz rozwijać produkt samodzielnie z AI, fundament pod vibecoding (8 000–9 500 zł netto) daje bezpieczny punkt startu bez typowych luk prototypów. Gdy z kolei masz już prototyp zbudowany narzędziami AI, diagnoza za 2 900 zł netto w 48 h daje chłodną odpowiedź, czy kod nadaje się do naprawy, czy taniej postawić fundament od nowa.

Cały proces przejścia z prototypu z Lovable, Bolta czy Cursora na wersję produkcyjną opisałem w [przewodniku o wdrożeniu aplikacji po AI na produkcję](/przewodniki/jak-wdrozyc-prototyp-ai-lovable-cursor-na-produkcje).

Różnica między prostą aplikacją (16 000–20 000 zł netto, 1,5–2,5 tyg.), MVP (29 000–36 000 zł netto, 3–4,5 tyg.), rozbudowaną platformą 6+ modułów (48 000–58 000 zł netto, 5–7 tygodni) a dużym systemem wieloetapowym (80 000+ zł netto, 3–6 miesięcy) nie polega na „gorszym kodzie” tańszej wersji. Dobrze zaprojektowane MVP ma solidną architekturę, lecz świadomie rozwiązuje jeden kluczowy problem biznesowy. Pełna platforma lub wieloetapowy system od pierwszego dnia mają sens dopiero przy migracji działającego narzędzia, bez którego firma nie może pracować. Jeśli na starcie porównujesz oferty albo wahasz się między wariantami, pomocna bywa rozmowa o zakresie i ryzykach przed uruchomieniem większego budżetu.

### Przykład: budżet MVP w praktyce

Aby nie opierać się wyłącznie na widełkach, rozpiszę konkretny rachunek dla pierwszej wersji aplikacji internetowej. Zawsze oddzielam w nim jednorazowy budżet wdrożenia od kosztów utrzymania w pierwszych dwunastu miesiącach.

**Budżet wdrożenia (jednorazowy)** zależy od tego, czy startujesz od pomysłu, czy od gotowej specyfikacji. Przy starcie od pomysłu zaczynam od etapu Blueprint za **4 500 zł** (3–4 dni), a właściwa budowa MVP startuje od **29 000 zł** – łączny jednorazowy koszt zamyka się więc w **33 500 zł** (opłacasz najpierw tylko 4 500 zł za Blueprint i dopiero po jego akceptacji decydujesz o budowie, bez podwójnej opłaty). Jeśli masz już gotowe makiety (np. Figma) lub specyfikację, pomijamy Blueprint i jednorazowy koszt budowy startuje od **29 000 zł**.

**Budżet utrzymania (12 miesięcy)** zależy od wybranego poziomu opieki. Czysta chmura – serwer, baza danych i kopie zapasowe – to wydatek **80–350 zł miesięcznie**, czyli **960–4 200 zł rocznie**. Opcjonalna opieka utrzymaniowa (aktualizacje, monitoring, do 4 h/mies.) kosztuje **1 500 zł/mies.** (**18 000 zł rocznie**), opieka architekta nad vibecodingiem (5 h/mies.) **1 800 zł/mies.**, a pełna opieka SLA z rozwojem (do 10 h/mies.) **3 500 zł/mies.** (**42 000 zł rocznie**).

Koszt całego pierwszego roku przy starcie od pomysłu (Blueprint + budowa MVP) wynosi więc:

- **Bez opieki (wdrożenie + czysta chmura):** 33 500 zł + 960–4 200 zł = **34 460–37 700 zł** (lub **29 960–33 200 zł** przy gotowej specyfikacji).
- **Z opieką utrzymaniową (wdrożenie + chmura + 1 500 zł/mies.):** 33 500 zł + 960–4 200 zł + 18 000 zł = **52 460–55 700 zł** (lub **47 960–51 200 zł** przy gotowej specyfikacji).

Dzięki takiemu rozdzieleniu od razu widzisz, ile płacisz za stworzenie narzędzia, a ile za jego bieżące działanie.

<!-- configurator-cta -->

## Ukryte koszty, których nie ma w ofercie

| Obszar | Typowy koszt | Co sprawdzić |
| --- | --- | --- |
| Chmura | 80–350 zł netto miesięcznie za same serwery, bazę danych i kopie zapasowe (zależnie od ruchu). | Czy konta są na Twoją firmę, czy ustawiono limity wydatków i czy ujęto środowisko testowe. |
| Monitoring i poczta | W ramach kosztu chmury lub niewielka dopłata do dostawcy. | Alerty awarii, zbieranie błędów aplikacji, czas przechowywania logów oraz rekordy SPF, DKIM i DMARC (wpisy DNS potwierdzające nadawcę i chroniące przed podszywaniem się). |
| Opcjonalna opieka / SLA | 1 500 zł/mies. netto (utrzymanie do 4 h), 1 800 zł/mies. (vibecoding, 5 h) lub 3 500 zł/mies. (SLA + rozwój do 10 h). | Zakres wsparcia, czas reakcji na błąd krytyczny i zasady aktualizacji zależności. |
| Integracje | Orientacyjnie dodatkowe prace wdrożeniowe oraz osobne opłaty dostawców API. | Kto opłaca licencje API, jak aplikacja znosi awarię dostawcy i kto obsługuje zmiany interfejsu. |
| RODO i AI Act | Orientacyjnie dodatkowe dni prac architektonicznych i prawnych (lub audyt od 5 000 zł netto). | Umowy powierzenia przetwarzania danych (DPA) z dostawcami chmury i AI, dane w UE, retencja logów i nadzór nad wynikami AI. |
| Audyt bezpieczeństwa i kosztów | Od 5 000 zł netto (2–3 dni FinOps) lub 7 000 zł netto (3–4 dni bezpieczeństwo i architektura). | Weryfikacja uprawnień, izolacji danych między firmami, ujawnionych kluczy API w kodzie i odporności bazy danych. |

Wielu przedsiębiorców liczy budżet wyłącznie do dnia premiery i dopiero po starcie poznaje koszty bieżące. Sama chmura i infrastruktura MVP to zwykle 80–350 zł netto miesięcznie, zależnie od ruchu i liczby usług. Osobno wyceniam opcjonalną opiekę po 30 dniach gwarancji: 1 500 zł/mies. netto za utrzymanie (do 4 h/mies.), 1 800 zł/mies. netto za opiekę architekta nad vibecodingiem (5 h/mies.) albo 3 500 zł/mies. netto za opiekę SLA z rozwojem (do 10 h/mies.). To przewidywalny wydatek, jeśli architektura pasuje do skali firmy. W audytach często widzę proste systemy na zbyt rozbudowanej i drogiej infrastrukturze lub z niekontrolowanym zużyciem modeli AI – wtedy [audyt aplikacji i kosztów](/uslugi/audyt-aplikacji-i-kosztow) od 5 000 zł netto w 2–3 dni szybko wskazuje konkretne oszczędności.

Drugim źródłem niespodzianek są przepisy i zewnętrzne zależności. Przy danych osobowych lub funkcjach AI trzeba zawczasu ułożyć zgodność z RODO oraz AI Act: lokalizację danych, brak trenowania modeli na danych klientów i retencję logów. Dostawcy płatności czy księgowości też zmieniają swoje interfejsy, więc roczna rezerwa na aktualizacje chroni firmę przed przestojami.

### Co potwierdzają moje wdrożenia

Te założenia nie biorą się z teorii, lecz z systemów, które sam zaprojektowałem i uruchomiłem dla klientów. Kiedy od początku pilnuję granic pierwszej wersji, budżet idzie w funkcje zarabiające od pierwszego dnia, zamiast znikać w rozbudowanym zapleczu, z którego nikt jeszcze nie korzysta.

W projekcie [Quick Quote](/projekty#quick-quote) skupiłem się na jednej, konkretnej ścieżce pracy fachowca: nagranie notatki głosowej podczas oględzin u klienta zamienia się w uporządkowane pozycje kosztorysowe, a system generuje z nich czytelny dokument PDF i obsługuje płatności przez Stripe. Zamiast budować rozległy system zarządzania firmą, domknąłem rdzeń procesu, który realnie skraca przygotowanie wyceny i pozwala szybciej zamykać zlecenia.

Podobne podejście zastosowałem w [apetit.io](/projekty#apetit-io). Zamiast tworzyć kosztowną aplikację mobilną wymagającą pobierania ze sklepu, postawiłem na lekkie menu otwierane przez kod QR lub znacznik NFC prosto w przeglądarce telefonu. Rozwiązanie działa już w ponad 10 lokalach i zmniejszyło liczbę porzuconych zamówień o 30%. W obu wdrożeniach oparłem się na moich [standardach technologicznych](/o-mnie#standardy-technologiczne), dzięki czemu zakres MVP udało się domknąć bez przepalania budżetu, a sam kod pozostaje gotowy na dalszą rozbudowę.

## Jak porównywać oferty wykonawców

| Kryterium | Czerwona flaga | Dobra praktyka |
| --- | --- | --- |
| Zakres | Kilka ogólnych haseł bez opisu procesów i bez listy rzeczy wyłączonych z wyceny. | Spisany zakres po etapie Blueprint, makiety kluczowych ekranów, lista wyłączeń i jasne kryteria odbioru. |
| Własność kodu | Repozytorium na koncie wykonawcy i przekazanie praw dopiero po ostatniej fakturze. | Repozytorium od pierwszego dnia na koncie Twojej firmy oraz przeniesienie praw za każdy odebrany etap. |
| Chmura | System działa na wspólnym serwerze wykonawcy bez dostępu administracyjnego dla klienta. | Konta chmurowe, domeny i bazy danych założone na Twoją firmę z pełnymi uprawnieniami właściciela. |
| Testy | Brak testów automatycznych i zapewnienie, że „wszystko przeklikamy przed wdrożeniem”. | Testy kluczowych procesów i uprawnień, osobne środowisko testowe i weryfikacja zmian przed produkcją. |
| RODO | Odkładanie tematu na sam koniec oraz brak kopii zapasowych, szyfrowania i dziennika zdarzeń. | Ochrona danych, izolacja między firmami, szyfrowanie i kopie zapasowe zaprojektowane od początku. |
| Utrzymanie | Brak kalkulacji kosztów po starcie, brak dokumentacji uruchomieniowej i uzależnienie od jednej firmy. | Realistyczna prognoza samej chmury (80–350 zł netto miesięcznie) oraz opcjonalnej opieki (1 500 / 1 800 / 3 500 zł/mies. netto) i kompletna dokumentacja. |
| Tempo | Tygodnie bez podglądu postępów albo obietnica dużego portalu B2B w trzy tygodnie. | Regularne pokazy działającej wersji i uczciwy harmonogram: 3–4,5 tyg. dla MVP, 5–7 tygodni dla platformy. |

Zanim zaczniesz porównywać konkretne wyceny, sprawdź różnice między modelami współpracy – zebrałem je w [przewodniku o wyborze wykonawcy IT](/przewodniki/software-house-freelancer-czy-architekt-kogo-wybrac).

Gdy porównuję dla klientów kilka ofert na ten sam projekt, najniższa cena niemal zawsze okazuje się najdroższa po roku. Żaden zespół nie pisze solidnego kodu trzy razy szybciej – z tańszej propozycji po prostu znikają testy, środowisko testowe, RODO, obsługa błędów integracji i dokumentacja. Na papierze obie oferty dotyczą MVP, lecz jedna daje system dla płacących klientów, a druga kruchą wersję pokazową do ratowania po starcie.

Równie uważnie sprawdzam możliwość przejęcia projektu. Jeśli repozytorium, chmura, domeny i dokumentacja od początku należą do Twojej firmy, zachowujesz pełną swobodę dalszego rozwoju – z tym samym architektem, wewnętrznym programistą lub innym zespołem. Gdy dostępy trzyma wyłącznie wykonawca, koszt zmiany dostawcy bywa wyższy niż sama rozbudowa systemu.

## Plan działania przed startem

1. **Opisz jeden kluczowy proces i cel biznesowy.** Zanim wyślesz zapytania ofertowe, spisz na jednej stronie, jaki problem ma rozwiązać pierwsza wersja, kto z niej skorzysta i jak zmierzysz zwrot po trzech miesiącach.
2. **Sprawdź wstępne widełki online.** Skorzystaj z [konfiguratora wyceny MVP](/wycena?t=mvp), aby zestawić planowany zakres, role i integracje z realistycznym budżetem oraz czasem wdrożenia.
3. **Odetnij funkcje z drugiego etapu.** Oddziel to, bez czego klient nie użyje produktu w pierwszym dniu, od listy życzeń. To najprostszy sposób, by zmieścić się w budżecie MVP zamiast płacić od razu za rozbudowany portal.
4. **Rozpocznij od płatnego etapu Blueprint.** Zamów 3–4 dniowy blueprint za 4 500 zł netto (ujęty w budżecie budowy od pomysłu w ciągu 30 dni), zanim uruchomisz główny budżet. Szczegóły współpracy opisałem na stronie [budowa aplikacji MVP](/uslugi/budowa-aplikacji-mvp).
5. **Zweryfikuj gotowy prototyp lub oferty z rynku.** Jeśli masz prototyp po AI, zrób diagnozę za 2 900 zł netto w 48 h. Przy ocenie istniejącego systemu lub ofert wykonawców wybierz konsultację decyzyjną (1 200 zł netto za 90 min z pisemną rekomendacją) albo [audyt aplikacji i kosztów](/uslugi/audyt-aplikacji-i-kosztow) od 5 000 zł netto.
6. **Zabezpiecz budżet na pierwszy rok utrzymania.** Do kosztu budowy dolicz z góry samą chmurę (zwykle 80–350 zł netto miesięcznie) oraz ewentualną opiekę (1 500 / 1 800 / 3 500 zł/mies. netto) i rezerwę na drobne korekty po pierwszych wdrożeniach u klientów.

## Podsumowanie

Koszt aplikacji webowej staje się przewidywalny, gdy dzielisz projekt na etapy: najpierw Blueprint, potem zawężone MVP, a od pierwszego dnia pilnujesz własności kodu, chmury i realnych wydatków po starcie. Jeśli chcesz zweryfikować swój pomysł, porównać otrzymane oferty albo zaplanować pierwszą wersję bez przepalania budżetu, [skontaktuj się ze mną](/kontakt) – omówimy założenia i wybierzemy najbezpieczniejszą ścieżkę wdrożenia.
