# Design: Dostosowanie UI do makiet (strona główna + kalkulator)

**Data:** 2026-04-02  
**Makiety źródłowe:**
- `docs/mockups/stitch/03-dashboard-wariant.html` — strona główna
- `docs/mockups/stitch/01-kalkulator-obligacji.html` — kalkulator obligacji

---

## Zakres

Dostosowanie wyglądu strony głównej i kalkulatora obligacji do zatwierdzonych makiet Stitch. Bez zmian w logice obliczeń, routingu, testach jednostkowych.

**Poza zakresem:** przycisk "Zaloguj się" (brak backendu auth).

---

## Nowe pliki

| Plik | Opis |
|------|------|
| `components/home/HeroSection.tsx` | Hero 2-kolumnowy z dekoracyjną kartą |
| `components/home/ToolsGrid.tsx` | Siatka narzędzi z Material Icons |
| `components/calculator/StickySummaryCard.tsx` | Sticky karta podsumowania (3 kol.) |
| `components/calculator/CalculatorLayout.tsx` | Układ 7+3 kalkulatora |

---

## Modyfikowane pliki

| Plik | Zmiana |
|------|--------|
| `app/layout.tsx` | Dodanie `<link>` dla Material Symbols Outlined |
| `app/page.tsx` | Użycie `HeroSection` + `ToolsGrid` zamiast inline JSX |
| `components/calculator/CalculatorClient.tsx` | Użycie `CalculatorLayout` zamiast inline |

---

## Strona główna

### HeroSection

- Tło: `#f4f4f4` (`--color-bg-surface`)
- Układ: `grid grid-cols-1 lg:grid-cols-2`, padding `py-16 md:py-24`
- **Lewa kolumna:**
  - `h1`: "Twoje finanse," + `<br/>` + `<span color=primary>prosto wytłumaczone.</span>`
  - Styl: `text-4xl md:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight`
  - Font: Montserrat (via `--font-montserrat`)
  - Podtytuł: max-w-xl, color secondary
  - Dwa przyciski: "Zacznij teraz" (primary, href `/kalkulator-obligacji`) + "Dowiedz się więcej" (outlined border `--color-text-primary`, hover bg dark)
- **Prawa kolumna:**
  - Biała karta: `bg-white rounded-xl shadow-2xl border border-outline-variant p-8 max-w-md ml-auto`
  - Transformacja: `rotate-2` → `rotate-0` na hover (Tailwind `transition-transform duration-500`)
  - Nagłówek karty: "Zysk z obligacji EDO" (label) + kwota + badge "+8.5% r/r"
  - Pseudowykres: 5 divów z `bg-primary` i rosnącą `opacity` (20%→100%) i rosnącą wysokością (30%→100%), `rounded-t-sm`
  - Etykiety osi X: Rok 1 … Dziś
  - Elementy dekoracyjne: 2 blurred circle divs (opacity 10%)

### ToolsGrid

- Tło sekcji: `bg-white`
- Nagłówek sekcji: "Nasze narzędzia" + czerwona linia `h-1.5 w-20 bg-primary`
- Siatka: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8`
- **Karta aktywna:**
  - `bg-white border border-outline-variant rounded-xl p-8 shadow-sm hover:shadow-xl`
  - `border-t-4 border-t-primary` (czerwona kreska u góry)
  - Ikona: Material Symbol w kwadracie `w-14 h-14 bg-primary-fixed rounded-lg`, kolor ikony primary
  - Ikon mapowanie: `bar_chart` (obligacje), `savings` (IKE), `account_balance_wallet` (portfel), `trending_up` (inflacja), `compare_arrows` (lokaty vs obligacje), `query_stats` (ETF)
  - Link "Otwórz →" na dole
- **Karta coming-soon:**
  - `bg-surface-container opacity-70 border-dashed border-outline`
  - Badge "Wkrótce" — absolute top-right, `bg-secondary text-white`
  - Ikona w `bg-secondary-container`, kolor `text-secondary`

---

## Kalkulator

### Nagłówek strony

Zastępuje ciemną sekcję navy (`from-[#0f172a] to-[#1e3a5f]`):
- Tło: białe, `border-b border-[--color-border]`
- `px-6 py-10 max-w-7xl mx-auto`
- `h1`: "Kalkulator Obligacji Skarbowych", `text-4xl md:text-5xl font-extrabold uppercase tracking-tight`, font Montserrat
- Podtytuł: `text-lg text-secondary`

### CalculatorLayout

Układ po nagłówku:
```
<section px-6 py-12 max-w-7xl mx-auto>
  <div class="grid grid-cols-1 lg:grid-cols-10 gap-8">
    <div class="lg:col-span-7">          ← formularz + AdvancedParams
    <div class="lg:col-span-3">          ← StickySummaryCard (sticky)
  </div>
  <section>                              ← wyniki (chart + table), pełna szerokość
</section>
```

### Formularz (7 kolumn)

Biała karta `bg-white rounded-lg shadow-sm border border-[--color-border] p-8`:

1. **Kwota inwestycji** — `<input type="number">` + "PLN" span po prawej, `max-w-md`
2. **Okres inwestycji** — suwak (`range`) z badge aktywnej wartości (np. "3 lata"), skala 1–10
3. **Typ obligacji** — pill-buttons (flex-wrap): nieaktywne = border/secondary, aktywne = `bg-primary text-white border-primary shadow-md`
4. **IKE toggle** — checkbox z tooltipem (przeniesione z `AdvancedParams` do formularza)
5. **Przycisk Oblicz** — pełna szerokość, primary, uppercase, `gap-2` z ikoną Material `calculate`

`AdvancedParams` pozostaje poniżej karty formularza (bez zmian w komponentach).

### StickySummaryCard

Nowy komponent `components/calculator/StickySummaryCard.tsx`:
- `sticky top-24`
- Biała karta `bg-white rounded-lg shadow-sm border p-6`
- Nagłówek: "Podsumowanie" z ikoną `insights`
- **Stan pusty** (brak wyników):
  - 3 wiersze z "—" zamiast wartości
- **Stan z wynikami:**
  - "Najlepsza stopa zwrotu" — zielony `text-[#48c237]`
  - "Najwyższy zysk" — zielony
  - "Najgorszy wynik" — secondary
  - Data aktualizacji na dole
- Props: `results: AllBondsResult | null`

`ResultsSummary` (4 kafelki) — **usunięty z użycia** (komponent może zostać w pliku, ale nie jest renderowany). Zastępuje go `StickySummaryCard`.

### Wyniki

Bez zmian w komponentach — `BondComparisonChart`, `ResultsExplanation`, `ResultsTable` działają identycznie, wyświetlają się poniżej na pełną szerokość kontenera.

---

## Material Icons

W `app/layout.tsx` dodajemy do `<head>`:
```html
<link
  rel="stylesheet"
  href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200"
/>
```

CSS w `globals.css`:
```css
.material-symbols-outlined {
  font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
}
```

Użycie: `<span className="material-symbols-outlined">bar_chart</span>`

---

## Decyzje projektowe

- Stary `ResultsSummary` (4 kafelki nad wykresem) zostaje zastąpiony przez `StickySummaryCard` — nie koegzystują
- `QuickStart` (kwota + horyzont + przycisk) zostaje wchłonięty przez nowy formularz w `CalculatorLayout` — `QuickStart.tsx` przestaje być importowany i może zostać usunięty
- Checkbox IKE przeniesiony z `AdvancedParams` do nowego formularza (makieta umieszcza go w karcie formy). `AdvancedParams` traci prop `includeIke` i `onIncludeIkeChange`
- Brak zmian w `lib/`, `store/`, testach
