# Aplikacja - Kalkulator Obligacji Skarbowych (MVP)

> Pierwsza część ekosystemu narzędzi finansowych Finanse Bardzo Osobiste.
> Stack: Next.js 15, TypeScript, Tailwind CSS, Recharts, Zustand.

---

## Główny problem

Polscy inwestorzy indywidualni — szczególnie ci, którzy nigdy wcześniej nie inwestowali — nie wiedzą, które obligacje skarbowe wybrać i ile na nich zarobią. Istniejące narzędzia (kalkulator na stronie PKO, arkusze Excel) są zbyt techniczne, trudne w obsłudze i nie tłumaczą wyników. Brakuje prostego, czytelnego kalkulatora, który jednocześnie edukuje i oblicza.

---

## Najmniejszy zestaw funkcjonalności

### UX Flow — hybryda: szybki start + parametry zaawansowane

Użytkownik podaje **2 obowiązkowe dane** (kwota + horyzont) i od razu widzi wyniki z domyślnymi założeniami. Może rozwinąć sekcję zaawansowaną i dostroić parametry ekonomiczne.

**Krok 1 — Quick start (hero section):**
- Pole: kwota inwestycji (domyślnie 10 000 zł, wielokrotność 100 zł)
- Pole: horyzont inwestycji (1–12 lat, dropdown)
- Przycisk „Oblicz →"

**Krok 2 — Parametry zaawansowane (zwijana sekcja):**
- Inflacja — jeden poziom dla wszystkich lat LUB rok po roku (toggle)
- Stopa referencyjna NBP
- WIBOR 6M
- Oprocentowanie lokaty (benchmark)
- Checkbox: uwzględnij IKE Obligacje (wariant bez podatku Belki)

Każde pole ma ikonę `?` z tooltipem wyjaśniającym co to jest i na co wpływa.

**Krok 3 — Wyniki:**

*4 karty summary:*
- Najlepszy wynik (typ + kwota końcowa)
- Drugi wynik
- Przewaga nad inflacją (realna ochrona kapitału)
- Ile daje IKE (uniknięty podatek Belki w PLN)

*Wykres liniowy* — wartość inwestycji w czasie dla wszystkich typów obligacji + linia lokaty + linia inflacji. Oś X: lata, oś Y: wartość w PLN.

*Tabela wyników* — ranking wszystkich typów obligacji po wybranym horyzoncie:
| Typ | Wartość końcowa | Zysk | Stopa zwrotu | vs Inflacja |
|-----|----------------|------|--------------|-------------|

*Dynamiczne wyjaśnienie wyników* — blok tekstowy generowany na podstawie parametrów:
> „Przy inflacji 4,5% obligacje EDO są oprocentowane na 6,5% (inflacja + 2%) z roczną kapitalizacją. Po 10 latach efekt procentu składanego robi różnicę — to największy zysk w Twoim scenariuszu."

### Obsługiwane typy obligacji (wszystkie 7 + IKE)

| Typ | Okres | Indeksacja | Uwagi |
|-----|-------|-----------|-------|
| ROR | 1 rok | Stopa NBP | Wypłata odsetek co miesiąc |
| DOR | 2 lata | NBP + 0,15% | Wypłata co miesiąc |
| TOS | 3 lata | WIBOR 6M | Kapitalizacja roczna |
| COI | 4 lata | Inflacja + 1,5% | Wypłata co rok |
| EDO | 10 lat | Inflacja + 2% | Kapitalizacja roczna |
| ROS | 6 lat | Inflacja + 2% | Kapitalizacja roczna |
| ROD | 12 lat | Inflacja + 2,5% | Kapitalizacja roczna |
| IKE | jak wyżej | jak wyżej | Brak podatku Belki, opłata roczna malejąca |

Parametry zakodowane na podstawie kalkulatora Excel FBO (kwiecień 2026).

### Architektura techniczna

```
Next.js 15 (App Router) + TypeScript
Tailwind CSS + CSS variables (design tokens — fundamenty design systemu ekosystemu)
Recharts — wykresy
Zustand — stan kalkulatora
```

**Struktura projektu (ecosystem-ready):**
```
/app
  /page.tsx                        ← redirect → /kalkulator-obligacji
  /kalkulator-obligacji/
    /page.tsx                      ← główny kalkulator
/components
  /ui/                             ← Button, Input, Slider, Tooltip, Card, Badge
  /calculator/
    QuickStart.tsx                 ← formularz quick start
    AdvancedParams.tsx             ← rozwijana sekcja zaawansowana
    ResultsSummary.tsx             ← 4 karty summary
    ResultsChart.tsx               ← wykres Recharts
    ResultsTable.tsx               ← tabela rankingowa
    ResultsExplanation.tsx         ← dynamiczny blok edukacyjny
  /charts/
    BondComparisonChart.tsx
/lib
  /bonds/
    calculate.ts                   ← calculateBond(), calculateAllBonds()
    calculateIKE.ts                ← logika IKE (brak Belki, opłata roczna)
    types.ts                       ← typy TS
  /constants/
    bondParams.ts                  ← parametry wszystkich obligacji (kwiecień 2026)
    defaults.ts                    ← wartości domyślne (inflacja, NBP, WIBOR)
/store
  calculatorStore.ts               ← Zustand (params + wyniki)
```

**Obliczenia — wyłącznie client-side:**
- Czyste funkcje TypeScript odwzorowujące logikę Excela FBO
- Trigger: przycisk „Oblicz →" odpala pierwsze obliczenie; każda kolejna zmiana parametru (quick start lub zaawansowane) przelicza automatycznie bez klikania
- Brak backendu, brak API, zero kosztów serwera

### Layout i nawigacja

**Nawigacja (ecosystem-ready):**
```
[Logo FBO Narzędzia]  |  Obligacje  |  IKE Obligacje (wkrótce)  |  Portfel (wkrótce)
```
IKE Obligacje w MVP to checkbox w sekcji zaawansowanej kalkulatora, nie oddzielna strona. Pozycja w nav jest placeholder pod przyszłą stronę `/ike-obligacje` (routing już gotowy w strukturze projektu).

**Desktop:** ciemny hero z quick start → rozwijane parametry zaawansowane → 4 karty summary → wykres + blok edukacyjny + tabela obok siebie.

**Mobile:** pełna funkcjonalność, układ jednolkolumnowy, wykres skalowalny, tabela z poziomym scrollem.

### Edukacja wbudowana w kalkulator

- **Tooltips przy inputach** — każde pole `?` wyjaśnia pojęcie i wpływ na wynik (co to WIBOR, dlaczego inflacja ma znaczenie, czym jest IKE)
- **Dynamiczne wyjaśnienie wyników** — auto-generowany komentarz tłumaczący dlaczego dany typ obligacji wygrał przy podanych parametrach

---

## Co NIE wchodzi w zakres MVP

- Symulator portfela (przyszły etap ekosystemu)
- Analizator ryzyka
- Konto użytkownika / zapisywanie scenariuszy
- Porównanie z funduszami inwestycyjnymi lub ETF
- Kalkulator wcześniejszego wykupu (uproszczony — informacja o opłacie, ale nie główna ścieżka)
- Scenariusze inflacji rok po roku w wersji mobilnej (tylko tryb „jeden poziom")
- Kalkulator IKE jako oddzielna strona (IKE jako zakładka/checkbox w głównym kalkulatorze)
- Eksport do PDF / Excel
- Wersje językowe (na start tylko PL)
- Blog / artykuły (oddzielna domena FBO)
- Reklamy / monetyzacja (poza zakresem MVP)

---

## Kryteria sukcesu

**Funkcjonalne:**
- Użytkownik bez wiedzy inwestycyjnej potrafi uzyskać wynik w < 30 sekund (2 pola + klik)
- Wyniki są zgodne z kalkulatorem Excel FBO (tolerancja < 0,01%)
- Kalkulator działa poprawnie na Chrome, Firefox, Safari (desktop i mobile)
- Lighthouse score: Performance > 90, Accessibility > 90

**Biznesowe:**
- Fundament gotowy do rozbudowy o kolejne narzędzia ekosystemu bez refaktoryzacji architektury
- Design system (komponenty UI + tokeny) gotowy do reużycia w symulatorze portfela

**UX:**
- Tooltip przy każdym polu edukacyjnym
- Dynamiczne wyjaśnienie pojawia się przy każdym wyniku
- Responsywność: pełna funkcjonalność na ekranie 375px

---

*Spec: Finanse Bardzo Osobiste | Data: 2026-03-28 | Wersja: 1.0*
