# Software house, freelancer czy niezależny senior architekt — porównanie kosztów i ryzyk

Kiedy właściciel firmy B2B, założyciel startupu albo CTO prosi mnie o pomoc w wyborze wykonawcy IT, rozmowa niemal zawsze zaczyna się od stawek. Po latach projektowania systemów produkcyjnych i przejmowania aplikacji po nieudanych wdrożeniach widzę wyraźnie, że stawka jest słabym kryterium. Dwie oferty wyglądają podobnie na pierwszej stronie, a po kilku miesiącach dają zupełnie inny rachunek końcowy, tempo decyzji i poziom kontroli nad kodem.

Wybór między software house'em, freelancerem a niezależnym senior architektem to decyzja o koszcie całkowitym i podziale odpowiedzialności za ryzyko. Poniżej porównuję te trzy modele na realnych widełkach budżetowych, pokazuję ukryte koszty współpracy oraz listę punktów, które warto sprawdzić przed podpisaniem umowy.

## Trzy modele współpracy — mocne strony i ryzyka

| Model | Mocne strony | Ryzyka | Kiedy wybrać |
| --- | --- | --- | --- |
| Software house | Wielospecjalistyczny zespół, kilka strumieni prac jednocześnie, formalna struktura zastępstw oraz zaplecze testerskie. | Narzut organizacyjny (sprzedaż, zarządzanie projektem, pośrednicy), rotacja programistów, rozmyta odpowiedzialność architektoniczna i wyższy koszt całkowity. | Duża platforma wymagająca kilku równoległych zespołów, formalnych procedur lub rozbudowanego wsparcia operacyjnego po starcie. |
| Freelancer | Niski próg wejścia, bezpośredni kontakt i duża elastyczność przy pojedynczych, dobrze zdefiniowanych zadaniach w jednej warstwie systemu. | Brak odpowiedzialności za całość (chmurę, bezpieczeństwo, RODO, architekturę), zmienna dostępność przy pracy dla wielu klientów i brak dokumentacji. | Masz już własnego CTO lub architekta, gotową specyfikację i potrzebujesz wsparcia w realizacji jasno wydzielonego wycinka prac. |
| Niezależny senior architekt | Jedna osoba odpowiedzialna za architekturę, kod, chmurę i wdrożenie, bezpośrednia komunikacja bez narzutu agencji i szybkie decyzje techniczne. | Ograniczona przepustowość przy równoległej budowie wielu dużych modułów naraz — przy dużej skali potrzebne jest dołączenie kolejnych inżynierów. | MVP od zera, portal B2B średniej skali, brak wewnętrznego CTO, niezależny audyt albo ratowanie projektu po poprzednim wykonawcy. |

Różnice między modelami najmocniej widać przy pierwszej zmianie wymagań. W software house'ie modyfikacja reguły biznesowej przechodzi przez opiekuna klienta, kierownika projektu i programistę, co wydłuża reakcję i pochłania budżet na spotkania statusowe. U freelancera zmiana bywa gotowa szybko, ale bez oceny wpływu na bazę danych, uprawnienia, koszty chmury i bezpieczeństwo.

W modelu niezależnego senior architekta rozmawiasz bezpośrednio z osobą, która projektuje system i pisze kluczowy kod. Taka ścieżka eliminuje głuche telefony i pozwala dopasować architekturę wprost do celu biznesowego, a szczegółowy podział ról opisałem w [porównaniu modeli współpracy](/oferta#porownanie). Warunkiem bezpieczeństwa w każdym modelu pozostają twarde zasady własności kodu, dokumentacji i przekazania systemu.

## Koszt całkowity projektu, a nie stawka

| Zakres | Widełki netto | Co powinno zawierać |
| --- | --- | --- |
| Etap discovery / blueprint | 4 500 zł netto (3–5 dni, odliczany od wdrożenia w ciągu 30 dni) | Analiza procesu, makiety kluczowych ekranów, projekt architektury, rejestr ryzyk, podział etapów i wiążąca wycena pierwszej wersji. |
| Budowa MVP | od 35 000 zł netto (6–10 tygodni) | Pierwsza wersja produkcyjna na jeden kluczowy proces: logowanie, role, niezbędne integracje, testy krytycznych ścieżek, chmura i dokumentacja. |
| Rozbudowana aplikacja / portal B2B | 70 000–140 000 zł netto (3–6 miesięcy) | Wiele ról i uprawnień, złożona logika biznesowa, kilka integracji zewnętrznych, raportowanie, osobne środowiska oraz wymogi RODO. |
| Audyt kodu, bezpieczeństwa lub kosztów | od 4 500 zł netto (2–4 dni) | Niezależna ocena architektury, jakości kodu, uprawnień, luk bezpieczeństwa lub rachunków za chmurę wraz z planem działań naprawczych. |
| Konsultacja decyzyjna | 1 200 zł netto za 90 min (stałe doradztwo od 5 000 zł netto) | Robocza analiza architektury, wycen wykonawców lub strategii rozwoju z pisemną rekomendacją; w doradztwie stały nadzór techniczny. |
| Utrzymanie miesięczne MVP | 300–1 500 zł netto miesięcznie | Chmura, monitoring dostępności i błędów, kopie zapasowe, domeny, poczta transakcyjna oraz bieżące aktualizacje bezpieczeństwa. |

Na fakturze widać bezpośredni koszt budowy, ale całkowity budżet kształtują pozycje pomijane w pierwszych ofertach. W agencji zauważalną część wydatków pochłania narzut na zarządzanie projektem, koordynację między rolami i regularne spotkania synchronizujące. Z kolei oferta bez etapu discovery (4 500 zł netto w 3–5 dni) często wraca w formie kosztownych poprawek po starcie, bo błędy w modelu danych i uprawnieniach najtrudniej naprawiać na działającej bazie klientów.

Drugim ukrytym kosztem jest brak dokumentacji, testów oraz ryzyko bus factor — sytuacja, w której wiedza o systemie istnieje tylko w głowie jednej osoby. Jeśli po budowie MVP od 35 000 zł netto albo portalu B2B za 70 000–140 000 zł netto nie da się uruchomić środowiska z instrukcji, zmiana wykonawcy zaczyna się od płatnego odtwarzania logiki. Przed porównaniem ofert warto zestawić pełny zakres prac w [konfiguratorze wyceny](/wycena), aby oceniać kompletny projekt zamiast samej kwoty na otwarcie.

<!-- configurator-cta -->

## Własność kodu, chmury i ryzyko bus factor

| Obszar | Czerwona flaga | Dobra praktyka |
| --- | --- | --- |
| Repozytorium | Kod leży na prywatnym koncie wykonawcy, a klient dostaje paczkę plików dopiero na końcu prac. | Repozytorium jest założone na Twoją firmę od pierwszego dnia, a zmiany trafiają tam regularnie. |
| Prawa autorskie | Przeniesienie praw dopiero po ostatniej fakturze lub z pominięciem skryptów i konfiguracji infrastruktury. | Umowa przenosi majątkowe prawa autorskie do każdego opłaconego etapu wraz z testami i kodem infrastruktury. |
| Konta chmurowe | System działa na wspólnym koncie dostawcy bez dostępu administracyjnego i wglądu w rachunki. | Konta chmurowe należą bezpośrednio do Twojej firmy, mają limity kosztów, a wykonawca dostaje dostęp techniczny. |
| Domeny | Domena i konfiguracja poczty są zarejestrowane na dane agencji lub osoby prywatnej. | Rejestrator domeny, strefa DNS i poczta transakcyjna są własnością Twojej firmy z uwierzytelnianiem dwuskładnikowym. |
| Dokumentacja | Brak opisu architektury, zmiennych środowiskowych i procedury wdrożenia poza pamięcią autora. | W repozytorium jest opis architektury, lista zależności, instrukcja uruchomienia oraz spis kluczowych decyzji. |
| Przekazanie projektu | Brak opisanego procesu odbioru i wsparcia przy przekazaniu systemu innemu zespołowi. | Protokół odbioru, przetestowane kopie zapasowe oraz przekazanie pełnych dostępów i sesja wdrożeniowa dla następcy. |
| Dostęp do osób decyzyjnych | Ustalenia techniczne przechodzą wyłącznie przez handlowca bez rozmowy z projektantem systemu. | Bezpośredni kontakt z architektem lub liderem technicznym odpowiedzialnym za wyceny, ryzyka i odbiory. |

W audytach przed rozbudową lub przejęciem systemu problem własności zasobów pojawia się częściej niż krytyczne błędy w kodzie. Firma płaci za aplikację, a przy próbie zmiany partnera odkrywa brak uprawnień właścicielskich do repozytorium, chmury albo domeny. Rozstanie zamienia się wtedy w kosztowne negocjacje zamiast w rutynowe przekazanie projektu.

Ryzyko bus factor dotyczy w równym stopniu freelancera, niezależnego architekta, jak i software house'u. Duża agencja nie chroni przed utratą wiedzy, jeśli nad kodem pracowała jedna osoba bez testów automatycznych i opisu środowiska. Realną ochronę daje dopiero dyscyplina inżynierska: własne repozytorium klienta, odtwarzalna infrastruktura, testy kluczowych ścieżek i aktualna dokumentacja.

## Jak sprawdzić wykonawcę przed podpisaniem umowy

Zanim podpiszesz umowę, sprawdź wykonawcę według konkretnych kryteriów zamiast obietnic ze slajdów:

1. **Referencje z podobnych projektów.** Poproś o przykłady wdrożonych systemów zbliżonej klasy i zapytaj, jaką rolę pełniła tam osoba, która ma prowadzić Twój projekt.
2. **Zakres i lista wyłączeń.** Sprawdź, czy oferta opisuje procesy biznesowe, role, integracje, testy oraz pozycje wyłączone z wyceny. Ogólnikowy kosztorys prawie zawsze prowadzi do sporów w połowie wdrożenia.
3. **Własność kodu i infrastruktury od startu.** Zapisz w umowie, że repozytorium, chmura i domeny należą od początku do Twojej firmy, a prawa majątkowe przechodzą po każdym opłaconym etapie.
4. **Próbka myślenia technicznego.** Zamiast prezentacji sprzedażowej poproś o krótkie omówienie głównych ryzyk Twojego projektu: bezpieczeństwa, integracji, RODO oraz utrzymania po premierze.
5. **Płatny etap próbny (trial).** Zamiast uruchamiać pełny budżet w ciemno, zacznij od etapu discovery za 4 500 zł netto w 3–5 dni (odliczanego od wdrożenia w ciągu 30 dni) albo od konsultacji decyzyjnej za 1 200 zł netto.
6. **Zasady utrzymania i SLA.** Ustal przed startem czas reakcji na awarię krytyczną, zakres opieki po wdrożeniu i przewidywany budżet utrzymania (dla MVP zwykle 300–1 500 zł netto miesięcznie).
7. **Rytm komunikacji i podgląd prac.** Upewnij się, że będziesz regularnie widzieć działającą wersję na środowisku testowym i rozmawiać z osobą podejmującą decyzje architektoniczne.
8. **Plan wyjścia i przekazania.** Zapytaj wprost, jak wygląda zakończenie współpracy i przekazanie systemu innemu wykonawcy lub zespołowi wewnętrznemu.

## Kiedy wybrać architekta, a kiedy software house

| Sytuacja | Rekomendowany model | Dlaczego |
| --- | --- | --- |
| Potrzebny produkt od zera | Niezależny senior architekt | Szybkie przejście od discovery (4 500 zł netto, 3–5 dni) do MVP od 35 000 zł netto w 6–10 tygodni bez narzutu pośredników. |
| Brak CTO w firmie | Niezależny senior architekt | Łączy architekturę z wykonaniem albo wspiera zarząd konsultacją decyzyjną (1 200 zł netto) i stałym doradztwem od 5 000 zł netto. |
| Istniejący zespół | Freelancer lub doradztwo architekta | Przy wewnętrznym liderze technicznym freelancer domyka wydzielone zadania, a senior architekt porządkuje architekturę i wdrożenia. |
| Audyt lub ratunek projektu | Niezależny senior architekt | Audyt od 4 500 zł netto w 2–4 dni daje chłodny plan napraw bez interesu w sztucznym przepisywaniu całego systemu od zera. |
| Projekt regulowany | Software house albo architekt plus zespół | Przy wielu równoległych modułach i wymogach zgodności agencja daje skalę, a niezależny architekt zapewnia nadzór techniczny po stronie klienta. |
| Ograniczony budżet | Niezależny senior architekt i zawężone MVP | Zamiast ciąć testy i bezpieczeństwo, lepiej zawęzić zakres na etapie discovery i uniknąć agencyjnego narzutu organizacyjnego. |

Najczęstszy błąd przy wyborze modelu to dobieranie wykonawcy pod odległe plany zamiast pod obecny etap firmy. Startup lub firma B2B budująca pierwszą wersję portalu potrzebuje sprawnego discovery, trafnych decyzji architektonicznych i wdrożenia stabilnego MVP bez zbędnego narzutu. Przewaga software house'u zaczyna równoważyć wyższy koszt koordynacji dopiero przy rozbudowanej platformie wymagającej jednoczesnej pracy wielu specjalistów.

Oba podejścia można też połączyć. Część klientów korzysta z mojego [doradztwa technologicznego](/uslugi/doradztwo-technologiczne), aby wybrać software house, zweryfikować wycenę przed podpisaniem umowy i pilnować jakości architektury w trakcie prac. Firma zyskuje wtedy moc przerobową większego zespołu, zachowując po swojej stronie niezależnego partnera dbającego o własność kodu i realne koszty utrzymania.

## Podsumowanie

Dobrego wykonawcę IT poznasz po tym, jak rozmawia o ryzyku, kosztach po wdrożeniu i własności kodu, a nie po najniższej kwocie na pierwszej ofercie. Jeśli porównujesz właśnie wyceny, wahasz się między software house'em a niezależnym architektem albo chcesz zacząć od etapu discovery bez przepalania budżetu, [skontaktuj się ze mną](/kontakt) — omówimy Twoją sytuację i wybierzemy najbezpieczniejszy model współpracy.
