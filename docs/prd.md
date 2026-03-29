# Dokument wymagań produktu (PRD) - Kalkulator Obligacji Skarbowych MVP

## 1. Przegląd produktu

Kalkulator Obligacji Skarbowych to pierwsza część ekosystemu narzędzi finansowych Finanse Bardzo Osobiste (FBO). Jest to samodzielna aplikacja webowa zbudowana w Next.js 15, która umożliwia porównanie wszystkich 7 typów polskich obligacji skarbowych (ROR, DOR, TOS, COI, EDO, ROS, ROD) oraz wariantu IKE Obligacje.

Aplikacja jest skierowana do osób, które nigdy wcześniej nie inwestowały i potrzebują prostego, czytelnego narzędzia, które jednocześnie oblicza i edukuje. Kalkulator działa w całości po stronie klienta (client-side) — obliczenia wykonują czyste funkcje TypeScript odwzorowujące logikę kalkulatora Excel FBO (kwiecień 2026). Brak backendu, brak kont użytkowników.

Architektura projektu jest zaprojektowana jako fundament ekosystemu (ecosystem-ready): struktura katalogów, design system z tokenami CSS i routing Next.js App Router są gotowe na rozbudowę o kolejne narzędzia (symulator portfela, analizator ryzyka).

Stack technologiczny: Next.js 15 (App Router), TypeScript, Tailwind CSS z CSS variables, Recharts, Zustand.

## 2. Problem użytkownika

Polscy inwestorzy indywidualni — szczególnie osoby bez doświadczenia inwestycyjnego — nie wiedzą, które obligacje skarbowe wybrać i ile na nich zarobią. Dostępne narzędzia mają następujące wady:

- Kalkulator na stronie PKO/MF jest zbyt ubogi — nie porównuje typów obligacji między sobą
- Arkusze Excel (jak kalkulator FBO) są skuteczne, ale wymagają wiedzy i są trudne w obsłudze na telefonie
- Żadne z dostępnych narzędzi nie tłumaczy wyników w przystępny sposób

Użytkownik potrzebuje narzędzia, które w mniej niż 30 sekund odpowiada na pytanie: "Które obligacje wybrać przy moich założeniach i ile zarobię?" — bez konieczności posiadania wiedzy finansowej.

## 3. Wymagania funkcjonalne

### 3.1 Formularz wejściowy — szybki start

- Pole kwoty inwestycji: wartość liczbowa, wielokrotność 100 zł, domyślnie 10 000 zł
- Pole horyzontu inwestycji: dropdown 1–12 lat, domyślnie 10 lat
- Przycisk "Oblicz →" wyzwalający pierwsze obliczenie

### 3.2 Formularz wejściowy — parametry zaawansowane

- Sekcja domyślnie zwinięta, rozwijana kliknięciem
- Inflacja: tryb "jeden poziom dla wszystkich lat" (domyślny, suwak/pole) lub "rok po roku" (toggle, tabela 12 wierszy)
- Stopa referencyjna NBP: pole liczbowe, domyślnie 5,75%
- WIBOR 6M: pole liczbowe, domyślnie 5,88%
- Oprocentowanie lokaty (benchmark): pole liczbowe, domyślnie 3,6%
- Checkbox "Uwzględnij IKE Obligacje": włącza obliczenia wariantu bez podatku Belki z uwzględnieniem opłaty rocznej IKE
- Każde pole posiada ikonę "?" z tooltipem wyjaśniającym pojęcie i wpływ na wynik
- Zmiana dowolnego parametru zaawansowanego przelicza wyniki automatycznie (bez klikania)

### 3.3 Silnik obliczeń

- Obsługa wszystkich 7 typów obligacji: ROR (1 rok), DOR (2 lata), TOS (3 lata), COI (4 lata), EDO (10 lat), ROS (6 lat), ROD (12 lat)
- Obsługa wariantu IKE: brak podatku Belki (19%), opłata roczna malejąca od 0,16% w roku 2 do 0,10% od roku 10
- Parametry obligacji zakodowane jako stałe na podstawie kalkulatora Excel FBO (kwiecień 2026)
- Wyniki: wartość nominalna na koniec każdego roku (1–12), wartość na koniec dowolnego miesiąca (1–144), skumulowana stopa zwrotu, wartość lokaty jako benchmark, wartość po uwzględnieniu inflacji
- Dokładność wyników: zgodność z kalkulatorem Excel FBO w tolerancji < 0,01%

### 3.4 Prezentacja wyników — karty summary

- 4 karty podsumowujące wyświetlane bezpośrednio po obliczeniu:
  - Karta 1: Najlepszy wynik — nazwa typu obligacji i wartość końcowa
  - Karta 2: Drugi wynik — nazwa i wartość
  - Karta 3: Przewaga nad inflacją w punktach procentowych
  - Karta 4: Korzyść z IKE — uniknięty podatek Belki w PLN (widoczna tylko gdy IKE jest włączone)

### 3.5 Prezentacja wyników — wykres

- Wykres liniowy (Recharts) z wartością inwestycji na osi Y i latami na osi X
- Osobna linia dla każdego z 7 typów obligacji
- Osobna linia dla lokaty (benchmark)
- Osobna linia dla wartości nominalnej powiększonej o inflację (benchmark siły nabywczej)
- Legenda interaktywna: kliknięcie ukrywa/pokazuje linię
- Tooltip przy najechaniu na punkt: wartość dla danego typu w danym roku

### 3.6 Prezentacja wyników — tabela

- Tabela rankingowa posortowana malejąco po wartości końcowej
- Kolumny: Typ obligacji, Wartość końcowa, Zysk (w PLN), Stopa zwrotu (%), Przewaga vs inflacja (pp)
- Wyróżnienie wiersza z najlepszym wynikiem
- Wiersz lokaty jako benchmark (oznaczony odmiennie)
- Wiersz inflacji jako punkt odniesienia siły nabywczej

### 3.7 Edukacja — dynamiczne wyjaśnienie wyników

- Po każdym obliczeniu generowany jest blok tekstowy tłumaczący wynik
- Treść jest dynamiczna: uwzględnia konkretne wartości parametrów użytkownika
- Wyjaśnia dlaczego dany typ obligacji osiągnął najlepszy wynik
- Wyjaśnia mechanizm indeksacji (inflacja, NBP, WIBOR) w kontekście podanych założeń
- Pojawia się przy każdym przeliczeniu

### 3.8 Nawigacja i struktura strony

- Pasek nawigacji z logo FBO Narzędzia i linkami: Obligacje (aktywny), IKE Obligacje (wkrótce), Portfel (wkrótce)
- Routing: `/` przekierowuje na `/kalkulator-obligacji`
- Routing `/ike-obligacje` zdefiniowany w strukturze projektu (placeholder na przyszły etap)

### 3.9 Responsywność

- Desktop (≥ 1024px): układ dwukolumnowy w sekcji wyników (wykres + wyjaśnienie + tabela obok siebie)
- Tablet (768px–1023px): układ jednokolumnowy, wszystkie elementy pełna szerokość
- Mobile (≤ 767px): układ jednokolumnowy, wykres skalowalny, tabela z poziomym scrollem
- Minimalna obsługiwana szerokość: 375px

## 4. Granice produktu

Poniższe funkcjonalności nie wchodzą w zakres MVP i będą realizowane w kolejnych etapach ekosystemu:

- Symulator portfela inwestycyjnego
- Analizator ryzyka
- Konto użytkownika i zapisywanie scenariuszy
- Porównanie z funduszami inwestycyjnymi lub ETF
- Kalkulator wcześniejszego wykupu jako oddzielna ścieżka
- Scenariusze inflacji rok po roku w wersji mobilnej
- Kalkulator IKE jako oddzielna podstrona (w MVP IKE to checkbox w kalkulatorze)
- Eksport wyników do PDF lub Excel
- Wersje językowe (MVP wyłącznie w języku polskim)
- Blog i artykuły edukacyjne
- Monetyzacja i reklamy
- Automatyczna aktualizacja parametrów obligacji (wartości zakodowane ręcznie)

## 5. Historyjki użytkowników

### Formularz — szybki start

US-001
Tytuł: Pierwsze obliczenie bez wiedzy finansowej
Opis: Jako osoba bez doświadczenia inwestycyjnego chcę wpisać kwotę i wybrać horyzont, aby natychmiast zobaczyć który typ obligacji jest dla mnie najlepszy.
Kryteria akceptacji:
- Strona zawiera wyraźnie widoczne pole kwoty inwestycji z domyślną wartością 10 000 zł
- Strona zawiera dropdown horyzontu z opcjami 1–12 lat, domyślnie 10 lat
- Po kliknięciu "Oblicz →" wyniki pojawiają się bez przeładowania strony
- Wyniki są widoczne w mniej niż 1 sekundę od kliknięcia
- Wyniki pojawią się nawet jeśli użytkownik nie rozwinął sekcji zaawansowanej

US-002
Tytuł: Walidacja kwoty inwestycji
Opis: Jako użytkownik chcę być poinformowany gdy wpisałem błędną kwotę, żeby nie otrzymać mylącego wyniku.
Kryteria akceptacji:
- Wartości niebędące wielokrotnością 100 zł są automatycznie zaokrąglane do najbliższej wielokrotności z komunikatem
- Wartość 0 lub ujemna blokuje obliczenie i wyświetla komunikat błędu
- Wartość powyżej 10 000 000 zł wyświetla ostrzeżenie (nie blokuje obliczenia)
- Pole akceptuje wyłącznie wartości liczbowe

US-003
Tytuł: Zmiana horyzontu inwestycji
Opis: Jako użytkownik chcę zmienić horyzont inwestycji, żeby zobaczyć jak wyniki zmieniają się dla różnych okresów.
Kryteria akceptacji:
- Dropdown zawiera opcje od 1 do 12 lat
- Zmiana horyzontu (po pierwszym obliczeniu) automatycznie przelicza wyniki
- Wykres i tabela aktualizują się natychmiastowo
- Typy obligacji o terminie zapadalności krótszym niż wybrany horyzont są odpowiednio oznaczone (informacja o rolowaniu)

### Formularz — parametry zaawansowane

US-004
Tytuł: Rozwinięcie parametrów zaawansowanych
Opis: Jako użytkownik z większą wiedzą chcę dostosować założenia ekonomiczne, żeby otrzymać wynik dopasowany do mojego scenariusza.
Kryteria akceptacji:
- Sekcja zaawansowana jest domyślnie zwinięta
- Kliknięcie "Zaawansowane ▾" rozwija sekcję z animacją
- Sekcja zawiera pola: inflacja, stopa NBP, WIBOR 6M, lokata, checkbox IKE
- Domyślne wartości parametrów są wstępnie wypełnione (inflacja 4,5%, NBP 5,75%, WIBOR 5,88%, lokata 3,6%)

US-005
Tytuł: Zmiana poziomu inflacji — tryb jednolity
Opis: Jako użytkownik chcę wpisać jeden poziom inflacji dla całego okresu, żeby szybko zobaczyć wyniki dla prostego scenariusza.
Kryteria akceptacji:
- Pole inflacji przyjmuje wartość procentową (np. 4,5%)
- Zmiana wartości automatycznie przelicza wyniki
- Dynamiczne wyjaśnienie wyników uwzględnia podaną wartość inflacji
- Tooltip wyjaśnia czym jest inflacja i jak wpływa na obligacje COI, EDO, ROS, ROD

US-006
Tytuł: Zmiana inflacji rok po roku — tryb zaawansowany
Opis: Jako zaawansowany użytkownik chcę wpisać różne poziomy inflacji dla każdego roku, żeby zasymulować realistyczny scenariusz makroekonomiczny.
Kryteria akceptacji:
- Toggle "rok po roku" przełącza tryb z jednego pola na tabelę 12 wierszy (rok 1 – rok 12)
- Każdy wiersz przyjmuje osobną wartość procentową
- Domyślne wartości w tabeli są wypełnione na podstawie wartości z trybu jednolitego
- Obliczenia uwzględniają rok-po-roku wartości inflacji
- Tryb "rok po roku" jest dostępny wyłącznie na desktopie (na mobile widoczny tylko tryb jednolity)

US-007
Tytuł: Zmiana stopy referencyjnej NBP
Opis: Jako użytkownik chcę dostosować stopę NBP, żeby zobaczyć wpływ na obligacje ROR i DOR indeksowane tą stopą.
Kryteria akceptacji:
- Pole przyjmuje wartość procentową
- Zmiana automatycznie przelicza wyniki dla ROR i DOR
- Tooltip wyjaśnia czym jest stopa NBP i które obligacje są od niej zależne

US-008
Tytuł: Zmiana WIBOR 6M
Opis: Jako użytkownik chcę dostosować WIBOR 6M, żeby zobaczyć wpływ na obligacje TOS indeksowane tą stawką.
Kryteria akceptacji:
- Pole przyjmuje wartość procentową
- Zmiana automatycznie przelicza wyniki dla TOS
- Tooltip wyjaśnia czym jest WIBOR 6M i które obligacje są od niego zależne

US-009
Tytuł: Zmiana oprocentowania lokaty
Opis: Jako użytkownik chcę wpisać aktualne oprocentowanie lokaty, żeby porównać obligacje z moją alternatywą.
Kryteria akceptacji:
- Pole przyjmuje wartość procentową
- Zmiana automatycznie przelicza linię lokaty na wykresie i wiersz lokaty w tabeli
- Tooltip wyjaśnia że lokata to benchmark — punkt odniesienia do porównania

US-010
Tytuł: Włączenie wariantu IKE Obligacje
Opis: Jako użytkownik chcę zobaczyć ile zyskam korzystając z konta IKE, żeby ocenić czy warto go założyć.
Kryteria akceptacji:
- Checkbox "Uwzględnij IKE Obligacje" jest widoczny w sekcji zaawansowanej
- Zaznaczenie checkboxa aktywuje kartę summary "Korzyść z IKE" pokazującą uniknięty podatek Belki w PLN
- Tabela wyników zawiera dodatkowe wiersze z wynikami IKE dla każdego typu obligacji
- Obliczenia IKE uwzględniają: brak podatku Belki (19%) i opłatę roczną (0% rok 1, 0,16% rok 2, malejąco do 0,10% od roku 10)
- Tooltip wyjaśnia czym jest IKE i kiedy się opłaca

### Wyniki — wizualizacja

US-011
Tytuł: Odczytanie najlepszego wyniku na pierwszy rzut oka
Opis: Jako użytkownik chcę natychmiast zobaczyć który typ obligacji jest dla mnie najlepszy, bez analizowania całej tabeli.
Kryteria akceptacji:
- Po obliczeniu widoczne są 4 karty summary w wyróżnionym miejscu strony
- Karta "Najlepszy wynik" zawiera nazwę typu obligacji i wartość końcową w PLN
- Karta jest wizualnie wyróżniona (np. zielone obramowanie, ikona trofeum)
- Karta "Drugi wynik" pokazuje drugą w rankingu opcję

US-012
Tytuł: Porównanie typów obligacji na wykresie
Opis: Jako użytkownik chcę zobaczyć jak wartość każdej obligacji zmienia się w czasie, żeby wybrać odpowiednią dla swojego horyzontu.
Kryteria akceptacji:
- Wykres liniowy pokazuje osobną linię dla każdego z 7 typów obligacji
- Na wykresie widoczna jest linia lokaty (benchmark) i linia inflacji
- Każda linia ma unikalny kolor i etykietę w legendzie
- Oś X: lata od 1 do wybranego horyzontu; oś Y: wartość w PLN
- Najechanie na punkt wyświetla tooltip z dokładną wartością dla danego roku
- Kliknięcie w legendzie ukrywa/pokazuje wybraną linię

US-013
Tytuł: Odczytanie rankingu z tabeli wyników
Opis: Jako użytkownik chcę zobaczyć pełne zestawienie wszystkich typów obligacji posortowane od najlepszego, żeby porównać szczegółowo.
Kryteria akceptacji:
- Tabela jest posortowana malejąco po wartości końcowej
- Kolumny: Typ, Wartość końcowa (PLN), Zysk (PLN), Stopa zwrotu (%), Vs inflacja (pp)
- Wiersz z najlepszym wynikiem jest wizualnie wyróżniony
- Wiersz lokaty jest oznaczony jako "benchmark"
- Wiersz inflacji jest oznaczony jako "punkt odniesienia siły nabywczej"
- Na mobile tabela obsługuje poziomy scroll

US-014
Tytuł: Zrozumienie dlaczego dana obligacja wygrywa
Opis: Jako użytkownik bez wiedzy finansowej chcę przeczytać wyjaśnienie dlaczego konkretny typ obligacji osiągnął najlepszy wynik przy moich założeniach.
Kryteria akceptacji:
- Pod kartami summary wyświetlany jest blok tekstowy z wyjaśnieniem
- Wyjaśnienie zawiera konkretne wartości z obliczeń (np. "przy inflacji 4,5% EDO jest oprocentowane na 6,5%")
- Wyjaśnienie zmienia się przy każdym przeliczeniu i uwzględnia aktualne parametry
- Treść jest napisana językiem zrozumiałym dla osoby bez wiedzy inwestycyjnej

### Edukacja — tooltips

US-015
Tytuł: Zrozumienie pojęcia przez tooltip
Opis: Jako użytkownik bez wiedzy finansowej chcę móc sprawdzić co oznacza dane pole formularza, żeby wiedzieć co wpisuję.
Kryteria akceptacji:
- Każde pole w formularzu (quick start i zaawansowane) posiada ikonę "?"
- Kliknięcie/najechanie na ikonę wyświetla tooltip z definicją pojęcia i wpływem na wynik
- Tooltip jest czytelny na mobile (kliknięcie zamiast hover)
- Tooltips są dostępne dla: kwota inwestycji, horyzont, inflacja, NBP, WIBOR, lokata, IKE

### Responsywność i dostępność

US-016
Tytuł: Korzystanie z kalkulatora na telefonie
Opis: Jako użytkownik mobilny chcę móc skorzystać z kalkulatora na telefonie, żeby sprawdzić wyniki w dowolnym miejscu.
Kryteria akceptacji:
- Wszystkie elementy formularza są dostępne i obsługiwalne na ekranie 375px
- Przyciski i pola mają minimalny rozmiar dotykowy 44x44px
- Wykres skaluje się do szerokości ekranu bez utraty czytelności
- Tabela posiada poziomy scroll na mobile
- Sekcja zaawansowana "rok po roku" jest ukryta na mobile, widoczny tylko tryb jednolity
- Strona nie wymaga poziomego przewijania na mobile

US-017
Tytuł: Szybkie ładowanie strony
Opis: Jako użytkownik chcę żeby strona ładowała się szybko, żeby nie tracić czasu na oczekiwanie.
Kryteria akceptacji:
- Lighthouse Performance score ≥ 90 na desktopie i mobile
- First Contentful Paint < 1,5 sekundy
- Obliczenia wykonują się w < 100ms po kliknięciu "Oblicz →"

US-018
Tytuł: Dostępność dla czytników ekranu
Opis: Jako użytkownik korzystający z technologii asystujących chcę móc używać kalkulatora, żeby mieć równy dostęp do narzędzia.
Kryteria akceptacji:
- Lighthouse Accessibility score ≥ 90
- Wszystkie pola formularza posiadają etykiety (label)
- Wykres posiada tekstowy opis alternatywny (aria-label)
- Tooltips są dostępne przez klawiaturę (focus + Enter)
- Kontrast kolorów spełnia WCAG 2.1 AA

### Nawigacja i ekosystem

US-019
Tytuł: Nawigacja do przyszłych narzędzi
Opis: Jako użytkownik chcę widzieć że platforma będzie się rozwijać, żeby wiedzieć że warto tu wracać.
Kryteria akceptacji:
- Pasek nawigacji zawiera: logo FBO Narzędzia, aktywny link "Obligacje", nieaktywny link "IKE Obligacje (wkrótce)", nieaktywny link "Portfel (wkrótce)"
- Linki "wkrótce" są wizualnie odróżnione (szary kolor, brak kursora pointer)
- Kliknięcie linku "wkrótce" nie nawiguje nigdzie (lub wyświetla tooltip "w przygotowaniu")
- Logo linkuje do strony głównej narzędzi

## 6. Metryki sukcesu

### Metryki funkcjonalne

- Czas do pierwszego wyniku: użytkownik bez wiedzy finansowej uzyskuje wynik w < 30 sekund od wejścia na stronę
- Dokładność obliczeń: wyniki zgodne z kalkulatorem Excel FBO w tolerancji < 0,01%
- Pokrycie typów obligacji: wszystkie 7 typów + IKE zwracają poprawne wyniki
- Zgodność z przeglądarkami: Chrome, Firefox, Safari (desktop i mobile) — brak błędów krytycznych
- Lighthouse Performance ≥ 90, Accessibility ≥ 90

### Metryki techniczne (ekosystem-ready)

- Struktura katalogów umożliwia dodanie nowego narzędzia (nowa strona w `/app`) bez modyfikacji istniejącego kodu
- Komponenty UI z `/components/ui/` są reużywalne bez zmian w nowym narzędziu
- Funkcje obliczeń z `/lib/bonds/` posiadają pokrycie testami jednostkowymi ≥ 80%
- Czas budowania projektu (next build) < 60 sekund

### Metryki UX

- Tooltip jest widoczny przy każdym polu formularza
- Dynamiczne wyjaśnienie wyników jest wyświetlane po każdym obliczeniu
- Na mobile (375px) wszystkie funkcje są dostępne bez poziomego przewijania strony
- Zmiana parametru zaawansowanego przelicza wyniki automatycznie (bez dodatkowego kliknięcia)
