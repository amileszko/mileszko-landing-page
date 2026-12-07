# Jak wdrożyć prototyp z Lovable, Bolt lub Cursor na produkcję — 7 luk i koszt naprawy

Narzędzia takie jak Lovable, Bolt czy Cursor radykalnie skróciły drogę od pomysłu do klikalnego prototypu. W kilka dni powstaje ekran logowania, formularze i panel, które na prezentacji wyglądają spójnie. Kiedy jednak audytuję takie aplikacje przed otwarciem sprzedaży, niemal zawsze widzę ten sam problem: demo działa pod okiem autora, ale pod spodem brakuje izolacji danych, poprawnego uwierzytelniania, odpornych płatności i kontroli nad infrastrukturą.

Ten przewodnik napisałem dla założycieli i zespołów, które zbudowały prototyp z użyciem AI i chcą bezpiecznie wejść na produkcję. Zebrałem tu siedem najczęstszych luk blokujących premierę, realne koszty diagnozy i naprawy, zasady wyboru między ratowaniem kodu a przepisaniem go od zera oraz plan bezpiecznego uruchomienia.

## Dlaczego prototyp AI to jeszcze nie produkcja

Różnica między prototypem a systemem produkcyjnym nie leży w wyglądzie ekranów. Na demo testujesz własne konto, wpisujesz poprawne dane i znasz dokładną ścieżkę kliknięć. Na produkcji pojawiają się płacący klienci, nietypowe zachowania, dane osobowe objęte RODO, opóźnienia bramek płatniczych oraz osoby sprawdzające słabe punkty aplikacji.

### Główna ścieżka kontra realny ruch

Generatory kodu skupiają się na szybkim efekcie wizualnym i scenariuszu bez błędów. Zamiast projektować model uprawnień, spójność transakcji i obsługę wyjątków, dopisują fragmenty kodu tak, aby dany widok przestał zgłaszać błędy. Gdy w prawdziwym ruchu dwa żądania dotrą równocześnie, użytkownik odświeży stronę w trakcie zapisu albo zewnętrzne API odpowie z opóźnieniem, aplikacja zaczyna gubić rekordy lub dublować operacje.

### Dane osobowe, płatności i odpowiedzialność

Z chwilą przyjęcia pierwszego klienta przestajesz testować hipotezę, a zaczynasz odpowiadać za cudze dane, rozliczenia i ciągłość usługi. Jeśli zalogowany użytkownik odczyta rekordy innej firmy albo wyciągnie klucz płatnego API z przeglądarki, konsekwencje wykraczają daleko poza błąd w kodzie. W grę wchodzą reklamacje, nieautoryzowane koszty u dostawców, zgłoszenie naruszenia ochrony danych i utrata zaufania rynku.

### Pętla poprawek i narastający dług techniczny

Wielu założycieli zgłasza się do mnie, gdy każda nowa zmiana wprowadzana przez AI psuje wcześniej działające funkcje. Kod rozrasta się o powielone komponenty, sprzeczne zapytania do bazy i doraźne obejścia błędów. Zamiast przyspieszać, zespół traci czas na cofanie skutków poprzednich poprawek — to wyraźny sygnał, że prototyp potrzebuje uporządkowania fundamentów.

## 7 luk, które najczęściej blokują premierę

| Luka | Ryzyko | Co zrobić |
| --- | --- | --- |
| Brak izolacji danych i reguł RLS | Zalogowany użytkownik może odczytać, zmienić lub usunąć rekordy innych klientów bezpośrednio w bazie. | Włączyć i przetestować reguły RLS w bazie danych oraz przypisać każdy rekord do konta lub organizacji. |
| Klucze API w kodzie klienta | Każdy może odczytać sekrety w przeglądarce, przejąć konta zewnętrzne lub wygenerować wysokie rachunki za modele AI i pocztę. | Przenieść klucze na serwer do zmiennych środowiskowych, wywoływać płatne usługi przez serwer i unieważnić ujawnione klucze. |
| Brak poprawnego uwierzytelniania i ról | Przejęcie sesji, słaby reset hasła, brak rozdziału ról użytkownika i administratora oraz sprawdzanie dostępu wyłącznie w widoku. | Wdrożyć bezpieczne sesje, poprawny reset hasła, role po stronie serwera i twarde odrzucanie nieautoryzowanych żądań. |
| Brak kontroli uprawnień do zasobów | Podmiana identyfikatora w adresie lub żądaniu API pozwala otworzyć cudzy dokument, fakturę albo ustawienia innego zespołu. | Weryfikować własność zasobu i uprawnienia na serwerze przy każdej operacji odczytu, zapisu i usuwania. |
| Nieobsłużone płatności i webhooki | Aktywacja planu bez opłaty, brak dostępu po wpłacie, podwójne księgowanie przy ponowieniu powiadomienia lub ufanie cenie z przeglądarki. | Pobierać ceny wyłącznie na serwerze, sprawdzać podpisy kryptograficzne webhooków i obsłużyć powtórzenia bez duplikatów. |
| Brak RODO, retencji i logów | Brak usuwania konta na żądanie, nieuporządkowane zgody, przetrzymywanie zbędnych danych i brak śladu przy analizie incydentu. | Wdrożyć minimalizację danych, usuwanie konta, politykę retencji i dziennik zdarzeń, a aspekty prawne potwierdzić z prawnikiem lub IOD. |
| Brak testów, monitoringu i CI/CD | Awarie wykrywane dopiero po skargach klientów, ręczne wdrożenia obarczone ryzykiem błędu i brak automatycznych kopii bazy. | Dodać testy krytycznych ścieżek, automatyczne wdrożenia CI/CD, monitoring błędów z alertami i kopie zapasowe z testem odtwarzania. |

W praktyce te siedem luk rzadko występuje osobno — najczęściej wzajemnie się wzmacniają. Typowy przypadek w prototypach po AI wygląda tak: warstwa wizualna ukrywa panel administratora lub przycisk usuwania, ale punkt końcowy na serwerze albo tabela w bazie przyjmuje żądanie od każdego zalogowanego konta. Podczas zwykłego klikania ekranów wszystko wydaje się poprawne, lecz wystarczy podgląd ruchu sieciowego w przeglądarce, aby ominąć zabezpieczenia.

Biznesowo najdotkliwsze są usterki na styku płatności, kluczy zewnętrznych i RODO. Jedno ujawnione połączenie z płatnym API potrafi szybko wyczerpać budżet, a wadliwe webhooki od razu psują doświadczenie pierwszych płacących klientów. Dlatego przed premierą zawsze uszczelniam najpierw bazę, uprawnienia i rozliczenia, a dopiero później dopracowuję poboczne widoki.

## Ile kosztuje diagnoza i naprawa aplikacji po AI

| Etap | Zakres | Widełki netto | Czas |
| --- | --- | --- | --- |
| Diagnoza repozytorium 48 h | Przegląd kodu, bazy, uprawnień, kluczy, płatności i infrastruktury z pisemnym raportem priorytetów oraz planem naprawy. | 2 500 zł netto | 48 h |
| Naprawa wybranego modułu | Uszczelnienie krytycznego obszaru (np. RLS i uprawnień, uwierzytelniania albo płatności i webhooków) wraz z weryfikacją. | od 6 500 zł netto | zwykle 1–4 tygodnie |
| Pełne doprowadzenie do produkcji | Usunięcie luk bezpieczeństwa, uporządkowanie bazy, ról, płatności, podstaw technicznych RODO, środowisk, testów i monitoringu. | od 6 500 zł netto (zależnie od długu) | zwykle 1–4 tygodnie |
| Audyt bezpieczeństwa, kodu lub kosztów | Niezależna ocena repozytorium, konfiguracji chmury, ochrony danych lub źródeł zawyżonych rachunków za infrastrukturę. | od 4 500 zł netto | 2–4 dni |
| Utrzymanie miesięczne | Opieka nad małą aplikacją po naprawie: chmura, monitoring, domeny, poczta transakcyjna i planowe aktualizacje. | 300–1 500 zł netto miesięcznie | rozliczenie miesięczne |

Rzetelny kosztorys powstaje na podstawie kodu, bazy i chmury, a nie zrzutów ekranu z demo. Dlatego pracę zaczynam zazwyczaj od diagnozy repozytorium i planu naprawy za 2 500 zł netto w 48 h, która wskazuje dokładną listę blokad i kolejność działań. Naprawa albo dokończenie aplikacji zaczyna się od 6 500 zł netto i trwa zwykle 1–4 tygodnie, zależnie od liczby modułów oraz skali długu technicznego. Gdy potrzebujesz samej niezależnej oceny kodu, bezpieczeństwa lub rachunków chmurowych, właściwym krokiem jest [audyt aplikacji i kosztów](/uslugi/audyt-aplikacji-i-kosztow) od 4 500 zł netto w 2–4 dni.

Jeśli przed wejściem w kod chcesz rozstrzygnąć kierunek architektoniczny i budżetowy, sprawdza się konsultacja decyzyjna za 1 200 zł netto za 90 min z pisemną rekomendacją, a przy dłuższej współpracy stałe doradztwo od 5 000 zł netto. W planie po premierze warto też ująć stałe utrzymanie małej aplikacji — zwykle 300–1 500 zł netto miesięcznie za chmurę, monitoring, domeny, pocztę i aktualizacje. Orientacyjne widełki sprawdzisz w [konfiguratorze wyceny naprawy](/wycena?t=rescue), a pełny zakres prac opisałem na stronie [dokończenie i naprawa aplikacji](/uslugi/dokonczenie-i-naprawa-aplikacji).

<!-- configurator-cta -->

## Kiedy naprawiać, a kiedy przepisać od zera

| Sytuacja | Rekomendacja | Uzasadnienie |
| --- | --- | --- |
| Działający prototyp z dobrym UI | Naprawiać etapami | Sprawdzony interfejs ma realną wartość; zazwyczaj wystarczy uszczelnić bazę, uprawnienia, płatności i logikę serwerową bez wyrzucania ekranów. |
| Brak testów i chaotyczna baza | Decyzja po diagnozie | Jeśli schemat tabel da się bezpiecznie uporządkować, naprawa bywa szybsza; gdy relacje przeczą logice biznesowej, czysty model oszczędza koszty. |
| Klucze i dane poza kontrolą | Pilne uszczelnienie, potem dalsza decyzja | Wyciek sekretów i otwarta baza wymagają natychmiastowej wymiany kluczy i blokady luk niezależnie od późniejszej decyzji o reszcie kodu. |
| Kod bez właściciela | Najpierw przejęcie kont i repozytorium | Gdy domena, chmura, baza i kod zależą od cudzych kont lub zamkniętego narzędzia, przed inwestycją trzeba odzyskać pełną własność aktywów. |
| System już zarabia | Naprawiać przyrostowo bez przestoju | Przepisanie działającej usługi naraz grozi utratą klientów; bezpieczniej zamknąć krytyczne luki, dodać testy i wymieniać najsłabsze moduły po kolei. |

Nie zakładam z góry, że każdy prototyp po AI da się rozsądnie uratować, i nigdy nie daję takiej gwarancji przed analizą repozytorium. Bywają projekty, w których ekrany działają tylko pozornie, a model danych, zależności i logika rozliczeń są tak splątane, że każda poprawka wywołuje kolejne usterki. Wtedy uczciwie rekomenduję przepisanie rdzenia na czystej architekturze z wykorzystaniem doświadczeń z prototypu.

Równie kosztowne bywa pochopne wyrzucenie całego projektu. Jeśli interfejs został zweryfikowany z odbiorcami, a główne blokady dotyczą reguł RLS, kluczy w przeglądarce i niedomkniętych webhooków, celowana naprawa doprowadzi produkt do sprzedaży znacznie szybciej niż budowa od zera. Krótka diagnoza pozwala podjąć tę decyzję na podstawie stanu kodu, a nie przeczucia.

## Plan bezpiecznego wdrożenia na produkcję

1. **Zamrożenie demo i zatrzymanie nowych funkcji.** Przestajesz dopisywać kolejne ekrany przez AI, aby ustabilizować kod i uniknąć nowych usterek w trakcie naprawy.
2. **Audyt repozytorium, bazy i dostępów.** Wykonuję diagnozę w 48 h (2 500 zł netto) albo audyt bezpieczeństwa (od 4 500 zł netto w 2–4 dni), spisując luki, sekrety, integracje oraz właścicieli kont i domen.
3. **Zamknięcie priorytetów bezpieczeństwa.** W pierwszej kolejności usuwam ryzyka wycieku danych i kosztów: unieważniam i wymieniam ujawnione klucze API, wdrażam reguły RLS, porządkuję uwierzytelnianie, role i uprawnienia do zasobów.
4. **Uszczelnienie płatności, logiki i podstaw RODO.** Przenoszę wyliczenia na serwer, zabezpieczam webhooki płatnicze przed fałszywymi podpisami i powtórzeniami oraz wdrażam mechanizmy retencji, usuwania konta i logowania zdarzeń.
5. **Testy automatyczne krytycznych ścieżek.** Pokrywam testami logowanie, próby dostępu do cudzych danych, proces zakupu i zmiany planu, aby kolejne wdrożenia nie psuły kluczowych funkcji.
6. **Rozdzielenie środowisk i automatyzacja CI/CD.** Tworzę osobne środowisko testowe i produkcyjne z oddzielnymi bazami oraz automatyczne wdrożenia z firmowego repozytorium bez ręcznego kopiowania plików.
7. **Monitoring, kopie zapasowe i miękkie uruchomienie.** Konfiguruję rejestrowanie błędów, alerty dostępności oraz automatyczne kopie bazy z testem odtwarzania, a następnie wpuszczam małą grupę pierwszych użytkowników przed pełnym otwarciem sprzedaży.

## Podsumowanie

Prototyp z Lovable, Bolt lub Cursor przyspiesza sprawdzenie pomysłu, ale przed przyjęciem płacących klientów wymaga twardej weryfikacji bezpieczeństwa, bazy danych, płatności i infrastruktury. Zamiast testować odporność aplikacji na pierwszych klientach, bezpieczniej zacząć od diagnozy repozytorium i jasnego planu naprawy. Jeśli przygotowujesz aplikację po AI do premiery i chcesz bezpiecznie wejść na produkcję, [skontaktuj się ze mną](/kontakt) — ocenimy stan projektu i wybierzemy najlepszy pierwszy krok.
