# Weryfikacja software house'u, SLA i ROI – jak sprawdzam pracę wykonawcy i opłacalność projektu IT

Kiedy czytam oferty firm programistycznych przed podpisaniem umowy, niemal w każdej znajduję obietnice wysokiej dostępności, szybkiego wsparcia i pełnej odpowiedzialności za produkcję. Problem wychodzi na jaw przy pierwszej poważnej awarii, gdy okazuje się, że za tymi zdaniami nie stoją żadne mierzalne kryteria. Najczęstsza pułapka kryje się w zapisie o czasie reakcji. Wykonawca deklaruje odpowiedź w piętnaście minut i po kwadransie faktycznie spełnia warunek umowy, wysyłając wiadomość, że zespół analizuje zgłoszenie. System nadal nie działa, klienci nie mogą dokończyć transakcji, ale brakuje zapisu o czasie przywrócenia usługi, więc formalnie nikt nie złamał kontraktu.

Z własnego [doświadczenia z systemem fintech 99,95% SLA](/projekty#doswiadczenie-branzowe) wiem, że rzetelność wykonawcy da się ocenić dopiero wtedy, gdy przełożę ogólne deklaracje na konkretne liczby i jasne zasady odpowiedzialności. Zanim zarekomenduję współpracę albo przejmę nadzór nad projektem, sprawdzam, jak zespół mierzy dostępność, jakie zdarzenia wyłącza z pomiaru i ile w praktyce trwa przywrócenie działania po incydencie. Zestawiam też koszt utrzymania ze stratą, jaką wywołuje każda godzina przestoju. Dopiero rozdzielenie czasu reakcji od czasu przywrócenia usługi oraz powiązanie parametrów technicznych z wynikiem finansowym pozwala mi ocenić, czy oferta broni się pod kątem ROI, zamiast dobrze wyglądać wyłącznie w umowie.

## SLA, SLO i error budget bez żargonu

W umowach wdrożeniowych i utrzymaniowych najczęściej miesza się trzy pojęcia: **SLA**, **SLO** oraz **error budget**, czyli **budżet błędów**. **SLA** to formalna umowa między Twoją firmą a wykonawcą. Zapisuje ona wiążące zobowiązania: w jakich godzinach aplikacja ma działać, ile czasu ma zespół na reakcję przy awarii określonej kategorii oraz jakie konsekwencje finansowe grożą za niedotrzymanie progów. Dobre SLA unika ogólnych deklaracji o należytej staranności – jasno definiuje klasy błędów, sposób liczenia przerw, wyłączenia na okna serwisowe oraz źródło danych do rozliczeń.

**SLO** to wewnętrzny cel jakościowy, który zespół techniczny wyznacza sobie na co dzień, zwykle bardziej rygorystyczny niż próg z umowy. Podczas gdy SLA wyznacza granicę konsekwencji kontraktowych, SLO działa jak system wczesnego ostrzegania. Przykładowo: umowa SLA może gwarantować ciągłość kluczowego formularza zamówień w godzinach pracy i określony czas reakcji na awarię krytyczną, natomiast wewnętrzne SLO pilnuje dodatkowo szybkości odpowiedzi aplikacji oraz stabilności zapytań. Dzięki temu inżynierowie widzą spadek jakości zanim odczują go klienci i zanim sprawa przerodzi się w spór umowny.

**Error budget**, czyli budżet błędów, to dopuszczalny margines niedoskonałości wynikający z przyjętego SLO w danym okresie rozliczeniowym. Żaden rozwijany system nie działa ze stuprocentową niezawodnością przez cały rok, ponieważ każda zmiana w kodzie, aktualizacja biblioteki czy migracja bazy niesie ryzyko. Budżet błędów równoważy tempo rozwoju ze stabilnością: dopóki usterki mieszczą się w limicie, zespół wdraża kolejne funkcje. Po wyczerpaniu limitu priorytetem stają się stabilizacja, testy i usunięcie przyczyn źródłowych. Traktuję SLA, SLO i budżet błędów jako ramę pomiaru oraz zarządzania ryzykiem, a nie obietnicę pełnej bezawaryjności.

### Przykład: ile przestoju oznacza 99,9% SLA?

W rozmowach o umowach utrzymaniowych różnica jednej cyfry po przecinku wygląda niepozornie, ale wystarczy, że przeliczę progi dostępności na skalę 30-dniowego miesiąca, by zobaczyć, jak szybko kurczy się margines na błędy:

- 99,0% SLA to ~7,3 h przestoju,
- 99,9% SLA to ~43 min,
- 99,95% SLA to ~22 min,
- 99,99% SLA to ~4,3 min.

Sam procent dostępności niewiele jednak znaczy bez precyzyjnego SLI (Service Level Indicator), czyli mierzalnego wskaźnika jakości od strony użytkownika. Zamiast sprawdzać wyłącznie, czy serwer odpowiada, wolę mierzyć na przykład odsetek płatności realizowanych poniżej 400 ms bez błędu serwera. Różnica między 100% a zobowiązaniem w SLA wyznacza error budget, czyli dopuszczalną pulę błędów i przerw w danym miesiącu. Kiedy zespół go wyczerpie, wstrzymuję ryzykowne wdrożenia nowych funkcji i kieruję pracę na stabilizację. Trzecia metryka, na którą zawsze patrzę, to MTTR (Mean Time to Recovery), czyli średni czas przywrócenia usługi od wykrycia awarii do jej usunięcia.

W systemie fintech z gwarancją 99,95% SLA cały miesięczny budżet na przestoje zamyka się w około 22 minutach. Jeśli MTTR wynosi choćby 35 minut, jedna poważniejsza awaria natychmiast pochłania cały error budget. Dlatego każde wymaganie SLA przeliczam na realny koszt przestoju: utracone prowizje, zablokowane transakcje, pracę zespołu wsparcia i potencjalne kary umowne. Dopiero zestawienie tej straty z wydatkami na redundancję oraz dyżury pokazuje mi, czy przejście z 99,9% na 99,95% lub 99,99% ma uzasadnienie biznesowe.

## Ile kosztuje weryfikacja wykonawcy i audyt SLA

| Etap | Zakres | Stała cena netto | Czas |
| --- | --- | --- | --- |
| Weryfikacja wykonawcy i kodu (mały system) | 1 główna aplikacja – przegląd repozytorium, architektury, testów, bezpieczeństwa i zapisów SLA z raportem. | 7 000 zł netto | 3–4 dni |
| Weryfikacja wykonawcy (średni system / SaaS) | Kilka usług lub średni system firmowy (+2 000 zł, +1 dzień). | 9 000 zł netto | 4–5 dni |
| Weryfikacja wykonawcy (rozbudowana platforma) | Wiele środowisk i architektura rozproszona (+4 500 zł, +2 dni). | 11 500 zł netto | 5–6 dni |
| Audyt 360° | Kod, architektura, bezpieczeństwo (OWASP, RODO), chmura i koszty w jednym raporcie (+2 000 / +4 500 zł dla większej skali). | 11 000 zł netto | 5–6 dni |
| Audyt kosztów chmury i AI (FinOps) | Analiza samych rachunków i wykorzystania infrastruktury (+2 000 / +4 500 zł dla większej skali). | 5 000 zł netto | 2–3 dni |
| Konsultacja decyzyjna | Konkretna analiza umowy SLA, raportów wykonawcy, ryzyk technicznych albo planu przejęcia projektu zakończona pisemną rekomendacją. | 1 200 zł netto | 90 min |
| Stałe doradztwo technologiczne | Ciągły nadzór architektoniczny po stronie firmy, weryfikacja postępów software house'u, ocena wycen i kontrola odbiorów (10 h/mies.). | 3 500 zł/mies. netto | Współpraca ciągła |
| Wdrożenie poprawek po audycie | Usunięcie luk bezpieczeństwa, uporządkowanie krytycznych modułów, naprawa procesu wdrożeń albo stabilizacja produkcji. | Wycena indywidualna | Zależnie od zakresu |

Koszt niezależnej weryfikacji warto odnieść do skali budżetu, jaki firma wydaje co miesiąc bez obiektywnej kontroli jakości. Najczęściej zaczynam od [weryfikacji wykonawcy i kodu](/uslugi/audyt-aplikacji-i-kosztow) w stałej cenie 7 000 zł netto w 3–4 dni (9 000 zł dla średniego systemu, 11 500 zł dla dużej platformy), ponieważ szybko daje ona zarządowi pełny obraz kodu, chmury i zapisów SLA bez zakłócania pracy zespołu wykonawcy. Gdy trzeba najpierw przygotować się do rozmowy z dostawcą albo przeanalizować projekt umowy utrzymaniowej, wystarcza 90-minutowa konsultacja decyzyjna za 1 200 zł netto z pisemną rekomendacją.

Jeżeli przegląd wykaże potrzebę stałego pilnowania kolejnych etapów bez własnego działu technicznego, sprawdza się [doradztwo technologiczne](/uslugi/doradztwo-technologiczne) za 3 500 zł/mies. netto (10 h/mies.). Samo wdrożenie poprawek po audycie zawsze wyceniam indywidualnie po poznaniu stanu kodu, skali długu technicznego i priorytetów biznesowych – rzetelna cena bez wglądu w repozytorium byłaby zgadywaniem. Aby wstępnie dobrać zakres niezależnego przeglądu, możesz skorzystać z [konfiguratora wyceny audytu wykonawcy](/wycena?t=audit&p=vendor_verify).

<!-- configurator-cta -->

## Jak mierzyć ROI projektu IT

| Metryka | Co mierzy | Jak często | Dobry kierunek |
| --- | --- | --- | --- |
| Koszt całkowity | Pełne nakłady na budowę, chmurę, licencje, opiekę wykonawcy, czas własnego zespołu oraz poprawki po wdrożeniu. | Miesięcznie i kwartalnie | Przewidywalny względem budżetu, malejący udział kosztów nieplanowanych |
| Przychód lub oszczędność | Mierzalny efekt biznesowy: nowy przychód, skrócony czas procesu operacyjnego lub mniejsza liczba ręcznych pomyłek. | Miesięcznie i kwartalnie | Systematyczny wzrost wartości powiązany z kolejnymi wydaniami |
| Czas dostarczenia | Czas od zatwierdzenia wymagania biznesowego do uruchomienia gotowej funkcji dla użytkowników na produkcji. | Co etap lub miesięcznie | Krótszy i powtarzalny bez nieuzasadnionych przestojów w odbiorach |
| Częstotliwość wdrożeń | Jak regularnie zespół publikuje mniejsze, przetestowane zmiany zamiast rzadkich, ryzykownych wydań zbiorczych. | Miesięcznie | Stały, przewidywalny rytm małych wdrożeń bez zakłócania pracy firmy |
| Liczba incydentów | Łączna liczba błędów produkcyjnych wpływających na użytkowników lub ciągłość procesu, w podziale na krytyczność. | Miesięcznie | Spadkowy trend awarii krytycznych mimo dalszego rozwoju aplikacji |
| MTTR | Średni czas od wykrycia awarii do pełnego przywrócenia poprawnego działania usługi. | Po incydencie i kwartalnie | Coraz krótszy czas powrotu do sprawności dzięki monitoringowi i procedurom |
| Koszt utrzymania | Miesięczne wydatki na infrastrukturę, kopie zapasowe, monitoring, aktualizacje bezpieczeństwa i opiekę powdrożeniową. | Miesięcznie | Stabilny i proporcjonalny do skali systemu oraz liczby użytkowników |

W rozmowach z zarządami podkreślam, że ROI projektu IT jest ramą pomiaru, a nie gwarancją wyniku finansowego. Żaden uczciwy architekt ani software house nie zagwarantuje z góry konkretnej stopy zwrotu, bo na efekt końcowy wpływają też sprzedaż, adopcja narzędzia przez zespół oraz decyzje produktowe firmy. Dobrze dobrane metryki służą czemuś innemu: pokazują co miesiąc i co kwartał, czy budżet przekłada się na sprawne dostarczanie zmian i poprawę procesów, czy grzęźnie w łataniu usterek.

Częstym błędem jest zatrzymanie kalkulacji na pierwszej fakturze za budowę i pominięcie wydatków po starcie. Sama chmura po wdrożeniu kosztuje zwykle 80–350 zł netto/mies., opcjonalna opieka utrzymaniowa (monitoring i aktualizacje bezpieczeństwa, do 4 h/mies.) 1 500 zł netto/mies., a pełne SLA z rozwojem (do 10 h/mies.) 3 500 zł netto/mies. Gdy jednak kod powstał bez testów i dyscypliny architektonicznej, po wdrożeniu rośnie liczba incydentów, wydłuża się MTTR, a budżet rozwojowy zaczyna finansować ciągłe naprawy. Dopiero wspólna obserwacja wszystkich siedmiu metryk z tabeli pokazuje, czy oprogramowanie realnie pracuje na firmę.

## Jak sprawdzić pracę software house'u

Skuteczna weryfikacja zewnętrznego zespołu nie wymaga codziennego patrzenia programistom na ręce. W audytach sprawdzam osiem konkretnych obszarów, w których nie da się ukryć faktycznego stanu projektu:

1. **Dostęp do repozytorium.** Sprawdzam, czy repozytorium należy bezpośrednio do organizacji Twojej firmy oraz czy masz pełne uprawnienia właścicielskie. Jeśli kod leży wyłącznie na koncie wykonawcy, tracisz kontrolę nad aktywem finansowanym z firmowego budżetu.
2. **Historia commitów.** Analizuję rytm i jakość zmian: czy kod trafia do repozytorium regularnie w małych, zrozumiałych paczkach poddawanych przeglądowi, czy pojawia się rzadko jako jedna ogromna zmiana przed odbiorem. Porównuję też realny przyrost funkcji z raportowanym czasem pracy, co szybko ujawnia kosztowne poprawki własnych błędów.
3. **Testy.** Weryfikuję, czy krytyczne ścieżki – logowanie, uprawnienia, rozliczenia, integracje i przetwarzanie danych – są pokryte testami automatycznymi uruchamianymi przed wdrożeniem. Brak testów sprawia, że każda kolejna zmiana grozi usterką w działających już funkcjach i podnosi koszty utrzymania.
4. **Środowiska.** Sprawdzam oddzielenie środowiska produkcyjnego od testowego oraz powtarzalność wdrożeń – czy działają automatyczne potoki CI/CD, a zasoby opisuje infrastruktura zapisana jako kod (IaC). Ręczne poprawki na serwerze produkcyjnym albo brak możliwości odtworzenia konfiguracji z repozytorium oznaczają wysokie ryzyko przestojów.
5. **Dokumentacja.** Oceniam, czy w repozytorium jest aktualny opis architektury, instrukcja uruchomienia, lista zmiennych środowiskowych, wykaz integracji i rejestr kluczowych decyzji architektonicznych (ADR). Dobra dokumentacja pozwala kolejnemu inżynierowi bezpiecznie przejąć pracę nad aplikacją bez wielotygodniowego zgadywania.
6. **Raporty SLA.** Weryfikuję, czy raporty dostępności i błędów pochodzą wprost z automatycznego monitoringu, a nie z ręcznych podsumowań w prezentacji. Sprawdzam też zgodność klasyfikacji awarii z umową oraz to, czy przerw w działaniu nie ukrywa się jako rutynowych prac serwisowych.
7. **Reakcja na incydenty.** Przeglądam historię zgłoszeń i logi z ostatnich awarii, oceniając czas wykrycia problemu, komunikację z firmą i analizę przyczyn źródłowych. Powtarzające się regularnie te same usterki świadczą o gaszeniu pożarów zamiast trwałej naprawy.
8. **Plan wyjścia.** Sprawdzam, czy umowa i organizacja projektu przewidują uporządkowane przekazanie systemu: pełne dostępy do chmury, domen, kluczy konfiguracyjnych, zweryfikowane kopie zapasowe oraz sesję przekazania wiedzy. Weryfikuję przy tym zgodność przetwarzania danych z RODO i umowę powierzenia danych (DPA), w tym zasady zwrotu lub usunięcia danych po zakończeniu współpracy. Dojrzały software house utrzymuje porządek ułatwiający przekazanie projektu, zamiast wiązać klienta blokadą dostępów.

Przejście przez te osiem kontroli pozwala szybko odróżnić przejściowe potknięcie od głębokiego problemu jakościowego. W wielu firmach już samo uporządkowanie własności repozytorium, raportów SLA i zasad odbioru zauważalnie podnosi dyscyplinę obecnego wykonawcy.

## Co powinien zawierać raport z audytu

Niezależny audyt ma wartość dopiero wtedy, gdy prowadzi do konkretnych decyzji biznesowych i technicznych. Rzetelny raport powinien obejmować osiem jasno rozdzielonych elementów:

- **Zakres.** Dokładne wskazanie repozytoriów, środowisk, kont chmurowych, dokumentów i zapisów SLA objętych przeglądem oraz obszarów świadomie wyłączonych z analizy.
- **Metodologia.** Jasny opis sposobu weryfikacji: na jakich logach, wynikach testów, raportach monitoringu i przeglądach konfiguracji oparto wnioski, aby raport wytrzymał merytoryczną rozmowę z wykonawcą.
- **Znaleziska.** Konkretne obserwacje poparte przykładami z kodu, infrastruktury, historii zmian lub umowy SLA – sformułowane rzeczowo, bez domysłów i ocen personalnych.
- **Ryzyka.** Przełożenie uchybień technicznych na zrozumiałe konsekwencje biznesowe: zagrożenie ciągłości działania, utratę danych, niekontrolowany wzrost kosztów chmury albo uzależnienie od jednego dostawcy.
- **Priorytety.** Czytelny podział problemów według wpływu na bezpieczeństwo i ciągłość firmy, rozdzielający tematy pilne od usprawnień na kolejne etapy.
- **Rekomendacje.** Konkretne działania naprawcze w warstwie technicznej i organizacyjnej, w tym korekty zapisów SLA, wprowadzenie testów krytycznych ścieżek czy zmianę zasad odbioru prac.
- **Szacunek kosztów.** Realistyczne określenie skali prac naprawczych dla najważniejszych obszarów oraz wyraźne wskazanie pozycji wymagających indywidualnej wyceny wdrożenia przed decyzją budżetową.
- **Plan działań.** Uporządkowana kolejność kroków dla zarządu i zespołu technicznego: od zabezpieczenia dostępów i rozmowy z obecnym software house'em na bazie dowodów, aż po przygotowanie bezpiecznej zmiany wykonawcy.

Tak przygotowany raport nie służy szukaniu winnych, lecz przywróceniu równowagi informacyjnej. Zarząd otrzymuje zwięzłą podstawę do decyzji o budżecie i umowie, a zespół techniczny – konkretną listę punktów do rozliczenia.

Jeśli obecny wykonawca zawodzi i musisz przejąć od niego kod oraz utrzymanie systemu, szczegóły współpracy opisałem na stronie [vibecoding, dokończenie po AI i naprawa aplikacji](/uslugi/vibecoding-i-naprawa-aplikacji). W kolejnym kroku możesz też sięgnąć po moje teksty o [wyborze wykonawcy IT](/przewodniki/software-house-freelancer-czy-architekt-kogo-wybrac) oraz [optymalizacji kosztów chmury](/przewodniki/jak-obnizyc-koszty-chmury-aws-i-ai), w których rozwijam temat oceny ofert i kontroli budżetu infrastruktury.

## Podsumowanie

Współpraca z software house'em staje się przewidywalna dopiero wtedy, gdy opiera się na jasnych ramach pomiaru: precyzyjnym SLA, spójnych metrykach ROI oraz pełnej własności repozytorium, środowisk i dokumentacji. Jeśli chcesz niezależnie zweryfikować pracę wykonawcy, sprawdzić umowę SLA albo przygotować bezpieczny plan naprawczy, [skontaktuj się ze mną](/kontakt) – omówimy Twoją sytuację i wybierzemy najlepszy pierwszy krok.
