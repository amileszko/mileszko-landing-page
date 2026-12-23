# Software house, freelancer czy niezależny architekt IT: porównanie kosztów i ryzyk

Kiedy pomagam firmom porównywać wyceny na budowę aplikacji, niemal zawsze trafiam na ten sam błąd: decyzja zapada na podstawie kwoty z pierwszej oferty, a nie łącznego kosztu budowy i utrzymania w skali roku. Najniższa stawka wygląda świetnie w tabeli porównawczej, ale rzadko uwzględnia to, co naprawdę kosztuje czas i pieniądze po starcie produktu. Brak spójnej architektury, źle dobrana chmura, pominięte testy czy niejasny zakres wracają po kilku miesiącach jako wolne wdrażanie zmian, awarie na produkcji i kosztowne poprawki. Wtedy oszczędność z początku projektu bardzo szybko znika.

W swojej pracy widzę wyraźną różnicę między kupowaniem godzin programisty a zatrudnieniem kogoś, kto bierze odpowiedzialność za całość – od analizy wymagań i decyzji technicznych po wdrożenie oraz utrzymanie. Inaczej rozmawia się o budżecie, gdy celem jest konkretne narzędzie działające w firmie, tak jak w przypadku [wdrożenia Quick Quote](/projekty#quick-quote), a inaczej, gdy płacisz wyłącznie za zamykanie kolejnych zadań z listy bez spojrzenia na cały system. W ramach mojej [oferty usług](/oferta) łączę rolę architekta i wykonawcy właśnie dlatego, żeby ukryte koszty wyłapać przed napisaniem pierwszej linii kodu, a nie dopiero na fakturach za ratowanie projektu.

## Trzy modele współpracy – mocne strony i ryzyka

| Model | Mocne strony | Ryzyka | Kiedy wybrać |
| --- | --- | --- | --- |
| Software house | Wielospecjalistyczny zespół, kilka strumieni prac jednocześnie, formalna struktura zastępstw oraz zaplecze testerskie. | Narzut organizacyjny (sprzedaż, zarządzanie projektem, pośrednicy), rotacja programistów, rozmyta odpowiedzialność architektoniczna i wyższy koszt całkowity. | Duża platforma wymagająca kilku równoległych zespołów, formalnych procedur lub rozbudowanego wsparcia operacyjnego po starcie. |
| Freelancer | Niski próg wejścia, bezpośredni kontakt i duża elastyczność przy pojedynczych, dobrze zdefiniowanych zadaniach w jednej warstwie systemu. | Brak odpowiedzialności za całość (chmurę, bezpieczeństwo, RODO, architekturę), zmienna dostępność przy pracy dla wielu klientów i brak dokumentacji. | Masz już własnego CTO lub architekta, gotową specyfikację i potrzebujesz wsparcia w realizacji jasno wydzielonego wycinka prac. |
| Niezależny senior architekt | Jedna osoba odpowiedzialna za architekturę, kod, chmurę i wdrożenie, bezpośrednia komunikacja bez narzutu agencji i szybkie decyzje techniczne. | Ograniczona przepustowość przy równoległej budowie wielu dużych modułów naraz – przy dużej skali potrzebne jest dołączenie kolejnych inżynierów. | MVP od zera, portal B2B średniej skali, brak wewnętrznego CTO, niezależny audyt albo ratowanie projektu po poprzednim wykonawcy. |

Różnice między modelami najmocniej widać przy pierwszej zmianie wymagań. W software house'ie modyfikacja reguły biznesowej przechodzi przez opiekuna klienta, kierownika projektu i programistę, co wydłuża reakcję i pochłania budżet na spotkania statusowe. U freelancera zmiana bywa gotowa szybko, ale bez oceny wpływu na bazę danych, uprawnienia, koszty chmury i bezpieczeństwo.

W modelu niezależnego senior architekta rozmawiasz bezpośrednio z osobą, która projektuje system i pisze kluczowy kod. Taka ścieżka eliminuje głuche telefony i pozwala dopasować architekturę wprost do celu biznesowego, a szczegółowy podział ról opisałem w [porównaniu modeli współpracy](/oferta#porownanie). Warunkiem bezpieczeństwa w każdym modelu pozostają twarde zasady własności kodu, dokumentacji i przekazania systemu.

## Koszt całkowity projektu, a nie stawka

| Zakres | Widełki netto | Co powinno zawierać |
| --- | --- | --- |
| Blueprint (architektura i makiety) | 4 500 zł netto (3–4 dni, ujęte w budżecie budowy od pomysłu w ciągu 30 dni) | Analiza procesu, makiety kluczowych ekranów, projekt architektury, rejestr ryzyk, podział etapów i wiążąca wycena pierwszej wersji. |
| Fundament pod vibecoding | 8 000–9 500 zł netto (1–1,5 tyg.) | Bezpieczny szkielet pod Cursor, Lovable lub Claude Code: logowanie, bezpieczna baza i uprawnienia, CI/CD, testy E2E i reguły pod dalszy rozwój z AI. |
| Budowa MVP | od 29 000 zł netto (3–4,5 tyg.) | Pierwsza wersja produkcyjna na jeden kluczowy proces: logowanie, role, niezbędne integracje, testy krytycznych ścieżek, chmura i dokumentacja. |
| Rozbudowana platforma (6+ modułów) | 48 000–58 000 zł netto (5–7 tygodni) | Wiele ról i uprawnień, złożoną logikę biznesową, kilka integracji zewnętrznych, raportowanie, osobne środowiska oraz wymogi RODO i umowę powierzenia danych (DPA). |
| Duży system wieloetapowy | 80 000+ zł netto (3–6 miesięcy) | Wielomodułową architekturę dla kilku działów lub organizacji, zaawansowane integracje z ERP i systemami firmy, migrację danych oraz wdrożenie podzielone na odbierane etapy. |
| Audyt kodu, bezpieczeństwa lub kosztów | od 5 000 zł netto (2–3 dni) | Niezależna ocena architektury, jakości kodu, uprawnień, luk bezpieczeństwa lub rachunków za chmurę wraz z planem działań naprawczych. |
| Konsultacja decyzyjna | 1 200 zł netto za 90 min (opieka 1 800 zł/mies., nadzór 3 500 zł/mies.) | Konkretna analiza architektury, wycen wykonawców lub strategii rozwoju z pisemną rekomendacją, a w stałej współpracy regularny nadzór techniczny. |
| Utrzymanie miesięczne MVP | chmura 80–350 zł netto/mies., opcjonalna opieka 1 500 / 3 500 zł/mies. netto | Chmura, monitoring dostępności i błędów, kopie zapasowe, domeny, poczta transakcyjna oraz bieżące aktualizacje bezpieczeństwa. |

Na fakturze widać bezpośredni koszt budowy, ale całkowity budżet kształtują pozycje pomijane w pierwszych ofertach. W agencji zauważalną część wydatków pochłania narzut na zarządzanie projektem, koordynację między rolami i regularne spotkania synchronizujące. Z kolei oferta bez etapu Blueprint (4 500 zł netto w 3–4 dni) często wraca w formie kosztownych poprawek po starcie, bo błędy w modelu danych i uprawnieniach najtrudniej naprawiać na działającej bazie klientów.

Drugim ukrytym kosztem jest brak dokumentacji, testów oraz ryzyko bus factor – sytuacja, w której wiedza o systemie istnieje tylko w głowie jednej osoby. Jeśli po budowie MVP od 29 000 zł netto, rozbudowanej platformy za 48 000–58 000 zł netto (5–7 tygodni) albo dużego systemu wieloetapowego za 80 000+ zł netto (3–6 miesięcy) nie da się uruchomić środowiska z instrukcji, zmiana wykonawcy zaczyna się od płatnego odtwarzania logiki. Jeśli planujesz pierwszą wersję produktu i chcesz przejść od pomysłu do działającego systemu bez zbędnych warstw pośrednich, sprawdź, jak realizuję [budowę aplikacji MVP](/uslugi/budowa-aplikacji-mvp).

Przed porównaniem ofert warto zestawić pełny zakres prac w [konfiguratorze wyceny](/wycena), aby oceniać kompletny projekt zamiast samej kwoty na otwarcie.

### Przykład: łączny koszt pierwszego roku w trzech modelach współpracy

Weźmy ten sam projekt: proste MVP aplikacji biznesowej z panelem użytkownika, integracjami i bazą danych, oceniane w horyzoncie dwunastu miesięcy.

**Freelancer** często wycenia taki zakres na około 20 000 zł. Na starcie to najniższa kwota, ale w tej cenie rzadko mieści się projekt architektury, dokumentacja czy kontrola kosztów infrastruktury. Jeśli po kilku miesiącach produkt wymaga rozbudowy albo wykonawca przestaje być dostępny, pojawia się ryzyko przepisania kluczowych modułów. Jedna runda naprawcza za 25 000–35 000 zł oraz Twój czas na zarządzanie zadaniami szybko podnoszą łączny koszt pierwszego roku powyżej 50 000 zł.

**Software house** za analogiczne MVP proponuje zwykle około 60 000 zł. W budżecie finansujesz nie tylko kod, ale też pracę PM-a, spotkania koordynacyjne i narzut organizacyjny firmy. Proces bywa przewidywalny, jednak przy mniejszym projekcie płacisz za rozbudowaną strukturę, a dalsze zmiany po wdrożeniu podnoszą roczny rachunek do 75 000–90 000 zł.

**Niezależny architekt** to model, w którym sam pracuję. Przy starcie od pomysłu zaczynam od etapu Blueprint za 4 500 zł (3–4 dni), a właściwa budowa MVP startuje od 29 000 zł (prostsza aplikacja na start od 16 000 zł) – kwota Blueprintu jest już ujęta w wycenie budowy od pomysłu w ciągu 30 dni, więc nie płacisz jej podwójnie. Dobrze dobrana chmura zamyka się zwykle w 80–350 zł/mies. Opcjonalna opieka utrzymaniowa kosztuje 1 500 zł/mies. (lub 3 500 zł/mies. ze stałym rozwojem SLA), ale bierzesz ją tylko wtedy, gdy realnie potrzebujesz wsparcia. W pierwszym roku koszt pozostaje przewidywalny i bez niespodzianek w postaci przepisywania kodu.

Dlatego przy wyborze wykonawcy zawsze liczę pełne dwanaście miesięcy: najniższa stawka z pierwszej wyceny niemal nigdy nie jest najtańsza w skali roku.

<!-- configurator-cta -->

## Własność kodu, chmury i ryzyko bus factor

| Obszar | Czerwona flaga | Dobra praktyka |
| --- | --- | --- |
| Repozytorium | Kod leży na prywatnym koncie wykonawcy, a klient dostaje paczkę plików dopiero na końcu prac. | Repozytorium jest założone na Twoją firmę od pierwszego dnia, a zmiany trafiają tam regularnie. |
| Prawa autorskie | Przeniesienie praw dopiero po ostatniej fakturze lub z pominięciem skryptów i konfiguracji infrastruktury. | Umowa przenosi majątkowe prawa autorskie do każdego opłaconego etapu wraz z testami i infrastrukturą zapisaną jako kod (IaC). |
| Konta chmurowe | System działa na wspólnym koncie dostawcy bez dostępu administracyjnego i wglądu w rachunki. | Konta chmurowe należą bezpośrednio do Twojej firmy, mają limity kosztów, a wykonawca dostaje dostęp techniczny. |
| Domeny | Domena i konfiguracja poczty są zarejestrowane na dane agencji lub osoby prywatnej. | Rejestrator domeny, strefa DNS i poczta transakcyjna są własnością Twojej firmy z uwierzytelnianiem dwuskładnikowym. |
| Dokumentacja | Brak opisu architektury, zmiennych środowiskowych i procedury wdrożenia poza pamięcią autora. | W repozytorium jest opis architektury, lista zależności, instrukcja uruchomienia oraz spis kluczowych decyzji architektonicznych (ADR). |
| Przekazanie projektu | Brak opisanego procesu odbioru i wsparcia przy przekazaniu systemu innemu zespołowi. | Protokół odbioru, przetestowane kopie zapasowe oraz przekazanie pełnych dostępów i sesja wdrożeniowa dla następcy. |
| Dostęp do osób decyzyjnych | Ustalenia techniczne przechodzą wyłącznie przez handlowca bez rozmowy z projektantem systemu. | Bezpośredni kontakt z architektem lub liderem technicznym odpowiedzialnym za wyceny, ryzyka i odbiory. |

W audytach przed rozbudową lub przejęciem systemu problem własności zasobów pojawia się częściej niż krytyczne błędy w kodzie. Firma płaci za aplikację, a przy próbie zmiany partnera odkrywa brak uprawnień właścicielskich do repozytorium, chmury albo domeny. Rozstanie zamienia się wtedy w kosztowne negocjacje zamiast w rutynowe przekazanie projektu.

Ryzyko bus factor dotyczy w równym stopniu freelancera, niezależnego architekta, jak i software house'u. Duża agencja nie chroni przed utratą wiedzy, jeśli nad kodem pracowała jedna osoba bez testów automatycznych i opisu środowiska. Realną ochronę daje dopiero dyscyplina inżynierska: własne repozytorium Twojej firmy, infrastruktura zapisana jako kod (IaC), automatyczne wdrożenia (CI/CD), testy kluczowych ścieżek i aktualna dokumentacja.

Ryzyko bus factor ograniczam od początku przez czystą dokumentację, repozytorium należące do Ciebie i standardowe narzędzia – jak dokładnie pracuję, opisuję na stronie [o mnie](/o-mnie), a gotowe realizacje znajdziesz w sekcji [projekty](/projekty).

## Jak sprawdzić wykonawcę przed podpisaniem umowy

Jeżeli masz już gotowy produkt, ale rosną koszty utrzymania albo tempo zmian wyraźnie spadło, mogę sprawdzić architekturę i infrastrukturę w ramach [audytu aplikacji i kosztów](/uslugi/audyt-aplikacji-i-kosztow).

Zanim podpiszesz umowę, sprawdź wykonawcę według konkretnych kryteriów zamiast obietnic ze slajdów:

1. **Referencje z podobnych projektów.** Poproś o przykłady wdrożonych systemów zbliżonej klasy i zapytaj, jaką rolę pełniła tam osoba, która ma prowadzić Twój projekt.
2. **Zakres i lista wyłączeń.** Sprawdź, czy oferta opisuje procesy biznesowe, role, integracje, testy oraz pozycje wyłączone z wyceny. Ogólnikowy kosztorys prawie zawsze prowadzi do sporów w połowie wdrożenia.
3. **Własność kodu i infrastruktury od startu.** Zapisz w umowie, że repozytorium, chmura i domeny należą od początku do Twojej firmy, a prawa majątkowe przechodzą po każdym opłaconym etapie.
4. **Próbka myślenia technicznego.** Zamiast ogólnej prezentacji oferty poproś o krótkie omówienie głównych ryzyk Twojego projektu: bezpieczeństwa, integracji, RODO oraz utrzymania po premierze.
5. **Płatny etap Blueprint.** Zamiast uruchamiać pełny budżet w ciemno, zacznij od etapu Blueprint za 4 500 zł netto w 3–4 dni (ujęte w wycenie budowy od pomysłu w ciągu 30 dni) albo od konsultacji decyzyjnej za 1 200 zł netto.
6. **Zasady utrzymania i SLA.** Ustal przed startem czas reakcji na awarię krytyczną, zakres opieki po wdrożeniu i przewidywany budżet utrzymania (dla MVP zwykle 80–350 zł netto/mies. za chmurę oraz opcjonalną opiekę 1 500 / 3 500 zł/mies. netto).
7. **Rytm komunikacji i podgląd prac.** Upewnij się, że będziesz regularnie widzieć działającą wersję na środowisku testowym i rozmawiać z osobą podejmującą decyzje architektoniczne.
8. **Plan wyjścia i przekazania.** Zapytaj wprost, jak wygląda zakończenie współpracy i przekazanie systemu innemu wykonawcy lub zespołowi wewnętrznemu.

## Kiedy wybrać architekta, a kiedy software house

| Sytuacja | Rekomendowany model | Dlaczego |
| --- | --- | --- |
| Potrzebny produkt od zera | Niezależny senior architekt | Szybkie przejście od Blueprintu (4 500 zł netto, 3–4 dni) do fundamentu pod vibecoding (8 000–9 500 zł) lub MVP od 29 000 zł netto w 3–4,5 tyg. bez narzutu pośredników. |
| Brak lidera technicznego w firmie | Niezależny senior architekt | Łączy architekturę z wykonaniem albo wspiera zarząd konsultacją decyzyjną (1 200 zł netto) i stałym nadzorem za 3 500 zł/mies. netto (10 h/mies.). |
| Istniejący zespół | Freelancer lub doradztwo architekta | Przy wewnętrznym liderze technicznym freelancer domyka wydzielone zadania, a senior architekt porządkuje architekturę i wdrożenia. |
| Audyt lub ratunek projektu | Niezależny senior architekt | Audyt od 5 000 zł netto w 2–3 dni daje chłodny plan napraw bez interesu w sztucznym przepisywaniu całego systemu od zera. |
| Projekt regulowany | Software house albo architekt plus zespół | Przy wielu równoległych modułach i wymogach zgodności agencja daje skalę, a niezależny architekt zapewnia nadzór techniczny po stronie klienta. |
| Ograniczony budżet | Niezależny senior architekt i zawężone MVP | Zamiast ciąć testy i bezpieczeństwo, lepiej zawęzić zakres na etapie Blueprint i uniknąć agencyjnego narzutu organizacyjnego. |

Najczęstszy błąd przy wyborze modelu to dobieranie wykonawcy pod odległe plany zamiast pod obecny etap firmy. Startup lub firma B2B budująca pierwszą wersję portalu potrzebuje sprawnego Blueprintu, trafnych decyzji architektonicznych i wdrożenia stabilnego MVP bez zbędnego narzutu. Przewaga software house'u zaczyna równoważyć wyższy koszt koordynacji dopiero przy rozbudowanej platformie wymagającej jednoczesnej pracy wielu specjalistów.

Oba podejścia można też połączyć. Część klientów korzysta z mojego [doradztwa technologicznego](/uslugi/doradztwo-technologiczne), aby wybrać software house, zweryfikować wycenę przed podpisaniem umowy i pilnować jakości architektury w trakcie prac. Firma zyskuje wtedy moc przerobową większego zespołu, zachowując po swojej stronie niezależnego partnera dbającego o własność kodu i realne koszty utrzymania.

Tutaj skupiam się na samym wyborze zespołu, budżet rozpisuję w przewodniku o [kosztach aplikacji MVP](/przewodniki/ile-kosztuje-aplikacja-webowa-i-mvp), a ocenę ofert i zapisów umownych omawiam w tekście o [weryfikacji wykonawcy, SLA i ROI](/przewodniki/jak-zweryfikowac-software-house-sla-i-roi).

## Podsumowanie

Dobrego wykonawcę IT poznasz po tym, jak rozmawia o ryzyku, kosztach po wdrożeniu i własności kodu, a nie po najniższej kwocie na pierwszej ofercie. Jeśli porównujesz właśnie wyceny, wahasz się między software house'em a niezależnym architektem albo chcesz zacząć od etapu Blueprint bez przepalania budżetu, [skontaktuj się ze mną](/kontakt) – omówimy Twoją sytuację i wybierzemy najbezpieczniejszy model współpracy.
