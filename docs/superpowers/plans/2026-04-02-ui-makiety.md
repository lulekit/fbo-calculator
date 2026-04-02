# UI Makiety — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dostosować wygląd strony głównej i kalkulatora obligacji do zatwierdzonych makiet Stitch bez zmian w logice obliczeń.

**Architecture:** Tworzymy 4 nowe komponenty (`HeroSection`, `ToolsGrid`, `StickySummaryCard`, `CalculatorLayout`) — każdy z jedną odpowiedzialnością. Istniejące komponenty logiki (`BondComparisonChart`, `ResultsTable`, `ResultsExplanation`, `AdvancedParams`) pozostają; `AdvancedParams` traci propsy IKE i zmienia styl na jasny. `QuickStart` zostaje usunięty — jego logika trafia do `CalculatorLayout`.

**Tech Stack:** Next.js 15 App Router, TypeScript, Tailwind CSS v4 (utility + CSS variables), Zustand, Vitest + Testing Library, Material Symbols Outlined (Google Fonts icon font).

---

## Mapa plików

| Akcja | Plik |
|-------|------|
| Modyfikuj | `app/layout.tsx` |
| Modyfikuj | `app/globals.css` |
| Modyfikuj | `app/page.tsx` |
| Utwórz | `components/home/HeroSection.tsx` |
| Utwórz | `components/home/ToolsGrid.tsx` |
| Utwórz | `components/calculator/CalculatorLayout.tsx` |
| Utwórz | `components/calculator/StickySummaryCard.tsx` |
| Utwórz | `components/calculator/__tests__/StickySummaryCard.test.tsx` |
| Modyfikuj | `components/calculator/AdvancedParams.tsx` |
| Modyfikuj | `components/calculator/__tests__/AdvancedParams.test.tsx` |
| Modyfikuj | `components/calculator/CalculatorClient.tsx` |
| Usuń | `components/calculator/QuickStart.tsx` |
| Usuń | `components/calculator/__tests__/QuickStart.test.tsx` |

---

## Task 1: Material Icons — setup w layout i globals

**Files:**
- Modify: `app/layout.tsx`
- Modify: `app/globals.css`

- [ ] **Step 1: Dodaj `<link>` do Material Symbols w `app/layout.tsx`**

Zmień `RootLayout` tak, żeby zawierał `<head>` z linkiem do icon font:

```tsx
// app/layout.tsx
import type { Metadata } from "next";
import { Montserrat, Source_Sans_3 } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

const montserrat = Montserrat({
  subsets: ["latin", "latin-ext"],
  variable: "--font-montserrat",
  display: "swap",
});

const sourceSans = Source_Sans_3({
  subsets: ["latin", "latin-ext"],
  variable: "--font-source-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "FBO Narzędzia — Kalkulatory finansowe",
  description:
    "Darmowe kalkulatory i narzędzia finansowe dla każdego, kto chce świadomie inwestować. Kalkulator obligacji skarbowych, IKE i więcej.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pl">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200"
        />
      </head>
      <body
        className={`${montserrat.variable} ${sourceSans.variable} flex min-h-screen flex-col font-sans`}
        style={{ fontFamily: "var(--font-source-sans), sans-serif" }}
      >
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
```

- [ ] **Step 2: Dodaj klasę CSS dla ikon w `app/globals.css`**

Dopisz po istniejących regułach:

```css
/* app/globals.css — dopisz na końcu @layer base */
  .material-symbols-outlined {
    font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
    font-size: 24px;
    line-height: 1;
    vertical-align: middle;
  }
```

- [ ] **Step 3: Uruchom testy — upewnij się, że nie ma regresji**

```bash
pnpm test
```

Expected: wszystkie testy przechodzą (brak importów ikon w testach).

- [ ] **Step 4: Commit**

```bash
git add app/layout.tsx app/globals.css
git commit -m "feat(ui): add Material Symbols Outlined icon font"
```

---

## Task 2: HeroSection — nowy komponent strony głównej

**Files:**
- Create: `components/home/HeroSection.tsx`

- [ ] **Step 1: Utwórz `components/home/HeroSection.tsx`**

```tsx
// components/home/HeroSection.tsx
import Link from "next/link";

export function HeroSection() {
  return (
    <section
      className="overflow-hidden py-16 md:py-24"
      style={{ backgroundColor: "var(--color-bg-surface)" }}
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-2">
        {/* Lewa kolumna: tekst + CTA */}
        <div className="space-y-8">
          <h1
            className="text-4xl font-extrabold leading-tight tracking-tight md:text-5xl lg:text-6xl"
            style={{
              fontFamily: "var(--font-montserrat), sans-serif",
              color: "var(--color-text-primary)",
              textTransform: "uppercase",
            }}
          >
            Twoje finanse,
            <br />
            <span style={{ color: "var(--color-primary)" }}>prosto wytłumaczone.</span>
          </h1>
          <p
            className="max-w-xl text-xl leading-relaxed"
            style={{ color: "var(--color-text-secondary)" }}
          >
            Darmowe kalkulatory i narzędzia dla każdego, kto chce świadomie inwestować
            i budować swoją wolność finansową.
          </p>
          <div className="flex flex-col gap-4 pt-4 sm:flex-row">
            <Link
              href="/kalkulator-obligacji"
              className="btn-primary rounded-md px-8 py-4 text-center text-lg font-bold transition-all active:scale-95 hover:opacity-90"
            >
              Zacznij teraz
            </Link>
            <Link
              href="#nasze-narzedzia"
              className="rounded-md border-2 px-8 py-4 text-center text-lg font-bold transition-all active:scale-95"
              style={{
                borderColor: "var(--color-text-primary)",
                color: "var(--color-text-primary)",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.backgroundColor =
                  "var(--color-text-primary)";
                (e.currentTarget as HTMLElement).style.color = "#ffffff";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.backgroundColor = "transparent";
                (e.currentTarget as HTMLElement).style.color = "var(--color-text-primary)";
              }}
            >
              Dowiedz się więcej
            </Link>
          </div>
        </div>

        {/* Prawa kolumna: dekoracyjna karta wykresu */}
        <div className="relative">
          <div
            className="ml-auto max-w-md rotate-2 rounded-xl border p-8 shadow-2xl transition-transform duration-500 hover:rotate-0"
            style={{
              backgroundColor: "#ffffff",
              borderColor: "var(--color-border-strong)",
            }}
          >
            {/* Nagłówek karty */}
            <div className="mb-6 flex items-end justify-between">
              <div>
                <p
                  className="text-sm font-semibold uppercase tracking-wider"
                  style={{ color: "var(--color-text-secondary)" }}
                >
                  Zysk z obligacji EDO
                </p>
                <h3
                  className="tabular-nums text-3xl font-bold"
                  style={{ color: "var(--color-text-primary)" }}
                >
                  +12 450,20 zł
                </h3>
              </div>
              <span className="rounded bg-green-100 px-2 py-1 text-xs font-bold text-green-700">
                +8.5% r/r
              </span>
            </div>

            {/* Pseudowykres CSS */}
            <div
              className="relative h-48 w-full overflow-hidden rounded-lg"
              style={{ backgroundColor: "var(--color-bg-surface)" }}
            >
              <div className="absolute inset-0 flex items-end justify-between space-x-2 px-4 pb-4">
                {[
                  { height: "30%", opacity: 0.2 },
                  { height: "45%", opacity: 0.3 },
                  { height: "60%", opacity: 0.4 },
                  { height: "85%", opacity: 0.6 },
                  { height: "100%", opacity: 1.0 },
                ].map((bar, i) => (
                  <div
                    key={i}
                    className="w-full rounded-t-sm"
                    style={{
                      height: bar.height,
                      backgroundColor: `rgba(211, 84, 74, ${bar.opacity})`,
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Etykiety osi X */}
            <div
              className="mt-6 flex justify-between text-xs font-semibold uppercase"
              style={{ color: "var(--color-text-secondary)" }}
            >
              {["Rok 1", "Rok 2", "Rok 3", "Rok 4", "Dziś"].map((label) => (
                <span key={label}>{label}</span>
              ))}
            </div>
          </div>

          {/* Dekoracyjne "blobs" */}
          <div
            className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full blur-3xl"
            style={{ backgroundColor: "var(--color-primary)", opacity: 0.1 }}
          />
          <div
            className="pointer-events-none absolute -bottom-10 -left-10 h-40 w-40 rounded-full blur-3xl"
            style={{ backgroundColor: "#2178c3", opacity: 0.05 }}
          />
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Uruchom testy**

```bash
pnpm test
```

Expected: wszystkie testy przechodzą (żadne testy nie importują HeroSection).

- [ ] **Step 3: Commit**

```bash
git add components/home/HeroSection.tsx
git commit -m "feat(home): add HeroSection with 2-column layout and decorative chart card"
```

---

## Task 3: ToolsGrid — siatka narzędzi z Material Icons

**Files:**
- Create: `components/home/ToolsGrid.tsx`

- [ ] **Step 1: Utwórz `components/home/ToolsGrid.tsx`**

```tsx
// components/home/ToolsGrid.tsx
import Link from "next/link";

type ToolStatus = "active" | "coming-soon";

interface Tool {
  title: string;
  description: string;
  href: string;
  status: ToolStatus;
  icon: string; // Material Symbol name
}

const TOOLS: Tool[] = [
  {
    title: "Kalkulator Obligacji Skarbowych",
    description: "Porównaj 7 typów obligacji i oblicz zysk przy swoich założeniach.",
    href: "/kalkulator-obligacji",
    status: "active",
    icon: "bar_chart",
  },
  {
    title: "IKE Obligacje",
    description: "Sprawdź ile zaoszczędzisz na podatku Belki inwestując przez konto IKE.",
    href: "/ike-obligacje",
    status: "active",
    icon: "savings",
  },
  {
    title: "Kalkulator Portfela",
    description: "Śledź swoje aktywa w jednym miejscu i analizuj dywersyfikację swojego majątku.",
    href: "#",
    status: "coming-soon",
    icon: "account_balance_wallet",
  },
  {
    title: "Kalkulator Inflacji",
    description: "Zobacz jak realnie zmienia się siła nabywcza Twoich oszczędności w czasie.",
    href: "#",
    status: "coming-soon",
    icon: "trending_up",
  },
  {
    title: "Lokaty vs Obligacje",
    description: "Szybkie porównanie aktualnych ofert lokat bankowych z obligacjami skarbowymi.",
    href: "#",
    status: "coming-soon",
    icon: "compare_arrows",
  },
  {
    title: "Kalkulator ETF",
    description: "Oblicz koszty i potencjalne stopy zwrotu z pasywnych funduszy ETF.",
    href: "#",
    status: "coming-soon",
    icon: "query_stats",
  },
];

function ActiveCard({ tool }: { tool: Tool }) {
  return (
    <Link href={tool.href} className="block" style={{ textDecoration: "none" }}>
      <div
        className="flex h-full flex-col rounded-xl border p-8 shadow-sm transition-all duration-300 hover:shadow-xl"
        style={{
          backgroundColor: "#ffffff",
          borderColor: "var(--color-border)",
          borderTopWidth: "4px",
          borderTopColor: "var(--color-primary)",
        }}
      >
        <div
          className="mb-6 flex h-14 w-14 items-center justify-center rounded-lg"
          style={{ backgroundColor: "var(--color-bg-surface)" }}
        >
          <span
            className="material-symbols-outlined"
            style={{ color: "var(--color-primary)", fontSize: "28px" }}
          >
            {tool.icon}
          </span>
        </div>
        <h3
          className="mb-3 text-xl font-bold"
          style={{
            fontFamily: "var(--font-montserrat), sans-serif",
            color: "var(--color-text-primary)",
          }}
        >
          {tool.title}
        </h3>
        <p className="mb-8 flex-grow leading-relaxed" style={{ color: "var(--color-text-secondary)" }}>
          {tool.description}
        </p>
        <span className="inline-flex items-center font-bold" style={{ color: "var(--color-primary)" }}>
          Otwórz <span className="ml-2">→</span>
        </span>
      </div>
    </Link>
  );
}

function ComingSoonCard({ tool }: { tool: Tool }) {
  return (
    <div
      className="relative flex h-full flex-col rounded-xl border border-dashed p-8"
      style={{
        backgroundColor: "var(--color-bg-surface)",
        borderColor: "#8b716e",
        opacity: 0.7,
      }}
    >
      <span
        className="absolute right-4 top-4 rounded px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white"
        style={{ backgroundColor: "var(--color-text-secondary)" }}
      >
        Wkrótce
      </span>
      <div
        className="mb-6 flex h-14 w-14 items-center justify-center rounded-lg"
        style={{ backgroundColor: "var(--color-border)" }}
      >
        <span
          className="material-symbols-outlined"
          style={{ color: "var(--color-text-secondary)", fontSize: "28px" }}
        >
          {tool.icon}
        </span>
      </div>
      <h3
        className="mb-3 text-xl font-bold"
        style={{
          fontFamily: "var(--font-montserrat), sans-serif",
          color: "var(--color-text-secondary)",
        }}
      >
        {tool.title}
      </h3>
      <p className="flex-grow leading-relaxed" style={{ color: "var(--color-text-muted)" }}>
        {tool.description}
      </p>
    </div>
  );
}

export function ToolsGrid() {
  return (
    <section id="nasze-narzedzia" className="py-20" style={{ backgroundColor: "#ffffff" }}>
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12">
          <h2
            className="mb-2 text-3xl font-extrabold uppercase tracking-tight"
            style={{
              fontFamily: "var(--font-montserrat), sans-serif",
              color: "var(--color-text-primary)",
            }}
          >
            Nasze narzędzia
          </h2>
          <div
            className="h-1.5 w-20 rounded-full"
            style={{ backgroundColor: "var(--color-primary)" }}
          />
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((tool) =>
            tool.status === "active" ? (
              <ActiveCard key={tool.title} tool={tool} />
            ) : (
              <ComingSoonCard key={tool.title} tool={tool} />
            )
          )}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Uruchom testy**

```bash
pnpm test
```

Expected: wszystkie testy przechodzą.

- [ ] **Step 3: Commit**

```bash
git add components/home/ToolsGrid.tsx
git commit -m "feat(home): add ToolsGrid with Material Icons and active/coming-soon states"
```

---

## Task 4: Zaktualizuj page.tsx — użyj HeroSection i ToolsGrid

**Files:**
- Modify: `app/page.tsx`

- [ ] **Step 1: Zastąp zawartość `app/page.tsx`**

```tsx
// app/page.tsx
import { HeroSection } from "@/components/home/HeroSection";
import { ToolsGrid } from "@/components/home/ToolsGrid";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <ToolsGrid />
    </>
  );
}
```

- [ ] **Step 2: Uruchom testy**

```bash
pnpm test
```

Expected: wszystkie testy przechodzą.

- [ ] **Step 3: Commit**

```bash
git add app/page.tsx
git commit -m "refactor(home): replace inline JSX with HeroSection and ToolsGrid components"
```

---

## Task 5: StickySummaryCard — sticky karta podsumowania

**Files:**
- Create: `components/calculator/__tests__/StickySummaryCard.test.tsx`
- Create: `components/calculator/StickySummaryCard.tsx`

- [ ] **Step 1: Napisz failing test**

```tsx
// components/calculator/__tests__/StickySummaryCard.test.tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { StickySummaryCard } from "@/components/calculator/StickySummaryCard";
import type { AllBondsResult } from "@/lib/bonds/types";

const mockResults: AllBondsResult = {
  params: {
    investmentAmount: 10000,
    horizonYears: 3,
    inflationByYear: Array(12).fill(0.045),
    nbpRate: 0.0575,
    wibor6m: 0.0588,
    depositRate: 0.036,
    belkaTax: 0.19,
    includeIke: false,
  },
  bonds: [],
  ikeVariant: null,
  deposit: { yearlyResults: [], finalValue: 10360, finalGain: 360, finalReturnRate: 0.036 },
  inflation: { yearlyResults: [], finalValue: 10140 },
  rankedBonds: [
    { type: "EDO", yearlyResults: [], finalValue: 12460, finalGain: 2460, finalReturnRate: 0.082 },
    { type: "COI", yearlyResults: [], finalValue: 12250, finalGain: 2250, finalReturnRate: 0.075 },
    { type: "ROR", yearlyResults: [], finalValue: 11720, finalGain: 1720, finalReturnRate: 0.051 },
  ],
};

describe("StickySummaryCard", () => {
  it("shows three dashes when results is null", () => {
    render(<StickySummaryCard results={null} />);
    const dashes = screen.getAllByText("—");
    expect(dashes.length).toBe(3);
  });

  it("shows best return rate from rankedBonds[0]", () => {
    render(<StickySummaryCard results={mockResults} />);
    // formatPercent(0.082) = "8,20%"
    expect(screen.getByText("8,20%")).toBeInTheDocument();
  });

  it("shows highest gain formatted in PLN", () => {
    render(<StickySummaryCard results={mockResults} />);
    // formatPLN(2460) zawiera "2 460"
    expect(screen.getByText(/2\s*460/)).toBeInTheDocument();
  });

  it("shows worst result return rate from last ranked bond", () => {
    render(<StickySummaryCard results={mockResults} />);
    // formatPercent(0.051) = "5,10%"
    expect(screen.getByText("5,10%")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Uruchom test — upewnij się, że fail**

```bash
pnpm test StickySummaryCard
```

Expected: FAIL — "Cannot find module '@/components/calculator/StickySummaryCard'"

- [ ] **Step 3: Zaimplementuj `StickySummaryCard.tsx`**

```tsx
// components/calculator/StickySummaryCard.tsx
import type { AllBondsResult } from "@/lib/bonds/types";
import { formatPLN, formatPercent } from "@/lib/utils/format";

interface StickySummaryCardProps {
  results: AllBondsResult | null;
}

interface SummaryRowProps {
  label: string;
  value: string | null;
  highlight?: boolean;
}

function SummaryRow({ label, value, highlight = false }: SummaryRowProps) {
  return (
    <div
      className="flex flex-col gap-1 rounded-lg p-4"
      style={{ backgroundColor: "var(--color-bg-surface)" }}
    >
      <span
        className="text-xs font-semibold uppercase"
        style={{ color: "var(--color-text-secondary)" }}
      >
        {label}
      </span>
      <span
        className="text-2xl font-extrabold tabular-nums"
        style={{
          color: highlight ? "var(--color-success)" : "var(--color-text-primary)",
        }}
      >
        {value ?? "—"}
      </span>
    </div>
  );
}

export function StickySummaryCard({ results }: StickySummaryCardProps) {
  const best = results?.rankedBonds[0] ?? null;
  const worst =
    results && results.rankedBonds.length > 0
      ? results.rankedBonds[results.rankedBonds.length - 1]
      : null;

  return (
    <div className="sticky top-24">
      <div
        className="rounded-lg border p-6 shadow-sm"
        style={{
          backgroundColor: "#ffffff",
          borderColor: "var(--color-border)",
        }}
      >
        <h2
          className="mb-6 flex items-center gap-2 text-lg font-bold uppercase"
          style={{ color: "var(--color-text-primary)" }}
        >
          <span
            className="material-symbols-outlined"
            style={{ color: "var(--color-primary)" }}
          >
            insights
          </span>
          Podsumowanie
        </h2>

        <div className="space-y-3">
          <SummaryRow
            label="Najlepsza stopa zwrotu"
            value={best ? formatPercent(best.finalReturnRate) : null}
            highlight={!!best}
          />
          <SummaryRow
            label="Najwyższy zysk"
            value={best ? formatPLN(best.finalGain) : null}
            highlight={!!best}
          />
          <SummaryRow
            label="Najgorszy wynik"
            value={worst ? formatPercent(worst.finalReturnRate) : null}
            highlight={false}
          />
        </div>

        {results && (
          <div
            className="mt-4 flex items-center gap-2 border-t pt-4 text-xs italic"
            style={{ borderColor: "var(--color-border)", color: "var(--color-text-muted)" }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>
              schedule
            </span>
            Zaktualizowano: kwiecień 2026
          </div>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Uruchom test — upewnij się, że pass**

```bash
pnpm test StickySummaryCard
```

Expected: PASS — 4 testy zielone.

- [ ] **Step 5: Commit**

```bash
git add components/calculator/StickySummaryCard.tsx components/calculator/__tests__/StickySummaryCard.test.tsx
git commit -m "feat(calculator): add StickySummaryCard with empty/filled states"
```

---

## Task 6: CalculatorLayout — nowy układ 7+3 z formularzem

**Files:**
- Create: `components/calculator/CalculatorLayout.tsx`

- [ ] **Step 1: Utwórz `components/calculator/CalculatorLayout.tsx`**

```tsx
// components/calculator/CalculatorLayout.tsx
"use client";

import { useState, useEffect } from "react";
import { useCalculatorStore } from "@/store/calculatorStore";
import { calculateAllBondsWithIke } from "@/lib/bonds/calculateIKE";
import type { BondType } from "@/lib/bonds/types";
import { AdvancedParams } from "@/components/calculator/AdvancedParams";
import { StickySummaryCard } from "@/components/calculator/StickySummaryCard";
import { BondComparisonChart } from "@/components/charts/BondComparisonChart";
import { ResultsTable } from "@/components/calculator/ResultsTable";
import { ResultsExplanation } from "@/components/calculator/ResultsExplanation";

const ALL_BOND_TYPES: BondType[] = ["ROR", "DOR", "TOS", "COI", "EDO", "ROS", "ROD"];

function horizonLabel(years: number): string {
  if (years === 1) return "rok";
  if (years < 5) return "lata";
  return "lat";
}

export function CalculatorLayout() {
  const params = useCalculatorStore((s) => s.params);
  const results = useCalculatorStore((s) => s.results);
  const setParams = useCalculatorStore((s) => s.setParams);
  const setResults = useCalculatorStore((s) => s.setResults);

  const [rawAmount, setRawAmount] = useState(String(params.investmentAmount));
  const [selectedTypes, setSelectedTypes] = useState<BondType[]>(ALL_BOND_TYPES);

  // Sync rawAmount when store changes externally (e.g. reset)
  useEffect(() => {
    setRawAmount(String(params.investmentAmount));
  }, [params.investmentAmount]);

  // Auto-recalculate on param changes after first calculation
  useEffect(() => {
    if (results === null) return;
    setResults(calculateAllBondsWithIke(params));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  function calculate() {
    setResults(calculateAllBondsWithIke(params));
  }

  function handleAmountBlur() {
    const parsed = parseFloat(rawAmount);
    if (!isNaN(parsed)) {
      const rounded = Math.round(parsed / 100) * 100;
      setParams({ investmentAmount: Math.max(100, rounded) });
    }
  }

  function toggleType(type: BondType) {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  }

  // Filter displayed results by selected bond types (doesn't affect calculation)
  const displayResults =
    results && selectedTypes.length > 0
      ? {
          ...results,
          bonds: results.bonds.filter((b) => selectedTypes.includes(b.type)),
          rankedBonds: results.rankedBonds.filter((b) => selectedTypes.includes(b.type)),
        }
      : results;

  return (
    <div className="min-h-screen" style={{ backgroundColor: "var(--color-bg-page)" }}>
      {/* Nagłówek strony */}
      <div className="border-b" style={{ borderColor: "var(--color-border)" }}>
        <div className="mx-auto max-w-7xl px-6 py-10">
          <h1
            className="mb-2 text-4xl font-extrabold uppercase tracking-tight md:text-5xl"
            style={{
              fontFamily: "var(--font-montserrat), sans-serif",
              color: "var(--color-text-primary)",
            }}
          >
            Kalkulator Obligacji Skarbowych
          </h1>
          <p className="text-lg" style={{ color: "var(--color-text-secondary)" }}>
            Sprawdź, ile zarobisz na obligacjach skarbowych i które wybrać przy Twoich założeniach.
          </p>
        </div>
      </div>

      {/* Główna treść */}
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-10">
          {/* Lewa kolumna: formularz + parametry zaawansowane */}
          <div className="lg:col-span-7">
            {/* Karta formularza */}
            <div
              className="rounded-lg border p-8 shadow-sm"
              style={{
                backgroundColor: "#ffffff",
                borderColor: "var(--color-border)",
              }}
            >
              <h2
                className="mb-8 flex items-center gap-2 text-xl font-bold uppercase"
                style={{ color: "var(--color-text-primary)" }}
              >
                <span
                  className="material-symbols-outlined"
                  style={{ color: "var(--color-primary)" }}
                >
                  settings_applications
                </span>
                Parametry inwestycji
              </h2>

              <div className="space-y-10">
                {/* Kwota inwestycji */}
                <div>
                  <label
                    htmlFor="investment-amount"
                    className="mb-3 block text-sm font-semibold uppercase"
                    style={{ color: "var(--color-text-secondary)" }}
                  >
                    Kwota inwestycji
                  </label>
                  <div className="relative max-w-md">
                    <input
                      id="investment-amount"
                      type="number"
                      step={100}
                      min={100}
                      value={rawAmount}
                      onChange={(e) => setRawAmount(e.target.value)}
                      onBlur={handleAmountBlur}
                      className="w-full rounded-lg border px-4 py-3 text-lg tabular-nums focus:outline-none"
                      style={{ borderColor: "var(--color-border)" }}
                    />
                    <span
                      className="absolute right-4 top-1/2 -translate-y-1/2 font-semibold"
                      style={{ color: "var(--color-text-secondary)" }}
                    >
                      PLN
                    </span>
                  </div>
                </div>

                {/* Okres inwestycji (suwak) */}
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <label
                      htmlFor="horizon-range"
                      className="block text-sm font-semibold uppercase"
                      style={{ color: "var(--color-text-secondary)" }}
                    >
                      Okres inwestycji
                    </label>
                    <span
                      className="rounded-full px-3 py-1 text-sm font-bold text-white"
                      style={{ backgroundColor: "var(--color-primary)" }}
                    >
                      {params.horizonYears} {horizonLabel(params.horizonYears)}
                    </span>
                  </div>
                  <input
                    id="horizon-range"
                    type="range"
                    min={1}
                    max={12}
                    value={params.horizonYears}
                    onChange={(e) =>
                      setParams({ horizonYears: parseInt(e.target.value, 10) })
                    }
                    className="h-2 w-full cursor-pointer appearance-none rounded-lg"
                    style={{ accentColor: "var(--color-primary)" }}
                  />
                  <div
                    className="mt-2 flex justify-between px-1 text-xs font-medium"
                    style={{ color: "var(--color-text-secondary)" }}
                  >
                    <span>1 rok</span>
                    <span>12 lat</span>
                  </div>
                </div>

                {/* Typ obligacji */}
                <div>
                  <label
                    className="mb-4 block text-sm font-semibold uppercase"
                    style={{ color: "var(--color-text-secondary)" }}
                  >
                    Typ obligacji (możesz wybrać kilka)
                  </label>
                  <div className="flex flex-wrap gap-3">
                    {ALL_BOND_TYPES.map((type) => {
                      const active = selectedTypes.includes(type);
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => toggleType(type)}
                          className="rounded-full px-4 py-2 font-semibold transition-colors"
                          style={
                            active
                              ? {
                                  backgroundColor: "var(--color-primary)",
                                  color: "#ffffff",
                                  border: "1px solid var(--color-primary)",
                                  boxShadow: "0 1px 4px rgba(0,0,0,0.2)",
                                }
                              : {
                                  backgroundColor: "#ffffff",
                                  color: "var(--color-text-secondary)",
                                  border: "1px solid var(--color-border)",
                                }
                          }
                        >
                          {type}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* IKE toggle */}
                <div
                  className="flex items-center gap-3 rounded-lg p-4"
                  style={{ backgroundColor: "var(--color-bg-surface)" }}
                >
                  <input
                    id="include-ike"
                    type="checkbox"
                    checked={params.includeIke}
                    onChange={(e) => setParams({ includeIke: e.target.checked })}
                    className="h-5 w-5 cursor-pointer"
                    style={{ accentColor: "var(--color-primary)" }}
                  />
                  <label
                    htmlFor="include-ike"
                    className="flex cursor-pointer items-center gap-2 font-semibold"
                    style={{ color: "var(--color-text-primary)" }}
                  >
                    Uwzględnij konto IKE
                    <span
                      className="material-symbols-outlined cursor-help"
                      title="Zwolnienie z podatku Belki — konto IKE pozwala uniknąć 19% podatku od zysku."
                      style={{ color: "var(--color-text-secondary)", fontSize: "18px" }}
                    >
                      info
                    </span>
                  </label>
                </div>

                {/* Przycisk Oblicz */}
                <button
                  type="button"
                  onClick={calculate}
                  className="btn-primary flex w-full items-center justify-center gap-2 rounded-lg py-4 text-sm font-bold uppercase tracking-widest transition-all active:scale-[0.98]"
                >
                  <span className="material-symbols-outlined">calculate</span>
                  Oblicz
                </button>
              </div>
            </div>

            {/* Parametry zaawansowane */}
            <div className="mt-6">
              <AdvancedParams
                inflationByYear={params.inflationByYear}
                nbpRate={params.nbpRate}
                wibor6m={params.wibor6m}
                depositRate={params.depositRate}
                horizonYears={params.horizonYears}
                onInflationChange={(v) => setParams({ inflationByYear: v })}
                onNbpRateChange={(v) => setParams({ nbpRate: v })}
                onWibor6mChange={(v) => setParams({ wibor6m: v })}
                onDepositRateChange={(v) => setParams({ depositRate: v })}
              />
            </div>
          </div>

          {/* Prawa kolumna: sticky karta podsumowania */}
          <div className="lg:col-span-3">
            <StickySummaryCard results={results} />
          </div>
        </div>

        {/* Wyniki */}
        {displayResults && displayResults.rankedBonds.length > 0 && (
          <section className="mt-12" aria-label="Wyniki kalkulacji">
            <BondComparisonChart
              results={displayResults}
              horizonYears={displayResults.params.horizonYears}
            />
            <div className="mt-6">
              <ResultsExplanation results={displayResults} />
            </div>
            <div className="mt-8">
              <ResultsTable results={displayResults} />
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Uruchom testy**

```bash
pnpm test
```

Expected: wszystkie testy przechodzą (CalculatorLayout nie jest jeszcze importowany).

- [ ] **Step 3: Commit**

```bash
git add components/calculator/CalculatorLayout.tsx
git commit -m "feat(calculator): add CalculatorLayout with 7+3 grid, slider, bond pills, IKE toggle"
```

---

## Task 7: AdvancedParams — usuń IKE props, restyle na jasny motyw

**Files:**
- Modify: `components/calculator/AdvancedParams.tsx`
- Modify: `components/calculator/__tests__/AdvancedParams.test.tsx`

- [ ] **Step 1: Zaktualizuj test — usuń IKE props i test IKE**

Zamień całą zawartość `components/calculator/__tests__/AdvancedParams.test.tsx`:

```tsx
// components/calculator/__tests__/AdvancedParams.test.tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AdvancedParams } from "@/components/calculator/AdvancedParams";

const defaultProps = {
  inflationByYear: Array(12).fill(0.045),
  nbpRate: 0.0575,
  wibor6m: 0.0588,
  depositRate: 0.036,
  horizonYears: 10,
  onInflationChange: vi.fn(),
  onNbpRateChange: vi.fn(),
  onWibor6mChange: vi.fn(),
  onDepositRateChange: vi.fn(),
};

describe("AdvancedParams", () => {
  it("renders collapsed by default — rate inputs not visible", () => {
    render(<AdvancedParams {...defaultProps} />);
    expect(screen.queryByLabelText(/stopa referencyjna/i)).not.toBeInTheDocument();
  });

  it("expands when toggle button is clicked", async () => {
    render(<AdvancedParams {...defaultProps} />);
    await userEvent.click(screen.getByRole("button", { name: /parametry zaawansowane/i }));
    expect(screen.getByLabelText(/stopa referencyjna/i)).toBeInTheDocument();
  });

  it("shows single inflation input by default", async () => {
    render(<AdvancedParams {...defaultProps} />);
    await userEvent.click(screen.getByRole("button", { name: /parametry zaawansowane/i }));
    expect(screen.getByLabelText(/inflacja/i)).toBeInTheDocument();
  });

  it("switches to yearly inputs when yearly mode is selected", async () => {
    render(<AdvancedParams {...defaultProps} />);
    await userEvent.click(screen.getByRole("button", { name: /parametry zaawansowane/i }));
    await userEvent.click(screen.getByRole("radio", { name: /rok po roku/i }));
    const yearInputs = screen.getAllByRole("spinbutton");
    expect(yearInputs.length).toBeGreaterThanOrEqual(10);
  });

  it("calls onNbpRateChange with decimal value when NBP input changes", async () => {
    const onNbpRateChange = vi.fn();
    render(<AdvancedParams {...defaultProps} onNbpRateChange={onNbpRateChange} />);
    await userEvent.click(screen.getByRole("button", { name: /parametry zaawansowane/i }));
    const nbpInput = screen.getByLabelText(/stopa referencyjna/i);
    await userEvent.clear(nbpInput);
    await userEvent.type(nbpInput, "6");
    const lastCall = onNbpRateChange.mock.calls.at(-1)?.[0] as number;
    expect(lastCall).toBeCloseTo(0.06, 5);
  });
});
```

- [ ] **Step 2: Uruchom test — upewnij się, że fail (stary komponent ma IKE props)**

```bash
pnpm test AdvancedParams
```

Expected: FAIL — TypeScript błąd lub test o IKE nie istnieje i coś nie pasuje.

- [ ] **Step 3: Zaktualizuj `components/calculator/AdvancedParams.tsx`**

Zamień całą zawartość pliku:

```tsx
// components/calculator/AdvancedParams.tsx
"use client";

import { useState } from "react";
import { Tooltip } from "@/components/ui/Tooltip";

interface AdvancedParamsProps {
  inflationByYear: number[];
  nbpRate: number;
  wibor6m: number;
  depositRate: number;
  horizonYears: number;
  onInflationChange: (value: number[]) => void;
  onNbpRateChange: (value: number) => void;
  onWibor6mChange: (value: number) => void;
  onDepositRateChange: (value: number) => void;
}

type InflationMode = "single" | "yearly";

interface PercentInputProps {
  id: string;
  initialValue: number;
  step?: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
  className?: string;
}

function PercentInput({
  id,
  initialValue,
  step = 0.1,
  min = 0,
  max = 30,
  onChange,
  className,
}: PercentInputProps) {
  const [localValue, setLocalValue] = useState((initialValue * 100).toFixed(2));

  return (
    <input
      id={id}
      type="number"
      step={step}
      min={min}
      max={max}
      value={localValue}
      onChange={(e) => {
        setLocalValue(e.target.value);
        const v = parseFloat(e.target.value) / 100;
        onChange(isNaN(v) ? 0 : v);
      }}
      className={className}
    />
  );
}

export function AdvancedParams({
  inflationByYear,
  nbpRate,
  wibor6m,
  depositRate,
  horizonYears,
  onInflationChange,
  onNbpRateChange,
  onWibor6mChange,
  onDepositRateChange,
}: AdvancedParamsProps) {
  const [expanded, setExpanded] = useState(false);
  const [inflationMode, setInflationMode] = useState<InflationMode>("single");

  const inputClass =
    "w-28 rounded-[8px] border px-3 py-2 text-sm focus:outline-none focus:ring-1";
  const inputStyle = {
    borderColor: "var(--color-border)",
    color: "var(--color-text-primary)",
    backgroundColor: "#ffffff",
  };
  const labelClass = "flex items-center gap-1.5 text-sm font-medium";
  const labelStyle = { color: "var(--color-text-secondary)" };

  return (
    <div className="mt-4">
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls="advanced-params-panel"
        className="flex items-center gap-2 text-sm font-medium transition-colors"
        style={{ color: "var(--color-text-secondary)" }}
        onClick={() => setExpanded((v) => !v)}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.color = "var(--color-primary)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.color = "var(--color-text-secondary)";
        }}
      >
        <span aria-label="Parametry zaawansowane">Parametry zaawansowane</span>
        <span aria-hidden="true">{expanded ? "▲" : "▼"}</span>
      </button>

      {expanded && (
        <div
          id="advanced-params-panel"
          className="mt-4 grid grid-cols-1 gap-x-6 gap-y-5 rounded-lg border p-6 sm:grid-cols-2"
          style={{
            borderColor: "var(--color-border)",
            backgroundColor: "var(--color-bg-surface)",
          }}
        >
          {/* Inflacja */}
          <div className="sm:col-span-2">
            <div className="mb-2 flex items-center gap-3">
              <span className={labelClass} style={labelStyle}>
                Inflacja
                <Tooltip text="Przewidywana roczna inflacja wpływa na oprocentowanie obligacji indeksowanych (COI, EDO, ROS, ROD). Wyższy poziom inflacji = wyższe odsetki." />
              </span>
              <label className="flex cursor-pointer items-center gap-1.5 text-xs" style={labelStyle}>
                <input
                  type="radio"
                  name="inflation-mode"
                  value="single"
                  checked={inflationMode === "single"}
                  onChange={() => setInflationMode("single")}
                  style={{ accentColor: "var(--color-primary)" }}
                />
                Jeden poziom
              </label>
              <label className="flex cursor-pointer items-center gap-1.5 text-xs" style={labelStyle}>
                <input
                  type="radio"
                  name="inflation-mode"
                  value="yearly"
                  checked={inflationMode === "yearly"}
                  onChange={() => setInflationMode("yearly")}
                  style={{ accentColor: "var(--color-primary)" }}
                  aria-label="rok po roku"
                />
                Rok po roku
              </label>
            </div>

            {inflationMode === "single" ? (
              <div className="flex items-center gap-2">
                <label htmlFor="inflation-single" className="sr-only">
                  Inflacja (%)
                </label>
                <input
                  id="inflation-single"
                  aria-label="Inflacja"
                  type="number"
                  step="0.1"
                  min="0"
                  max="20"
                  value={(inflationByYear[0] * 100).toFixed(1)}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value) / 100;
                    onInflationChange(Array(12).fill(isNaN(v) ? 0 : v));
                  }}
                  className={inputClass}
                  style={inputStyle}
                />
                <span className="text-sm" style={labelStyle}>
                  %
                </span>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {Array.from({ length: horizonYears }, (_, i) => (
                  <div key={i} className="flex flex-col items-center gap-0.5">
                    <span className="text-xs" style={{ color: "var(--color-text-muted)" }}>
                      Rok {i + 1}
                    </span>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="20"
                      value={((inflationByYear[i] ?? inflationByYear[0]) * 100).toFixed(1)}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value) / 100;
                        const next = [...inflationByYear];
                        next[i] = isNaN(v) ? 0 : v;
                        onInflationChange(next);
                      }}
                      className="w-16 rounded-[8px] border px-2 py-1.5 text-sm focus:outline-none"
                      style={inputStyle}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Stopa NBP */}
          <div className="flex flex-col gap-1">
            <div className={labelClass} style={labelStyle}>
              <label htmlFor="nbp-rate">Stopa referencyjna NBP</label>
              <Tooltip text="Główna stopa procentowa Narodowego Banku Polskiego. Wpływa na oprocentowanie obligacji ROR i DOR. Przy wysokiej stopie NBP obligacje krótkoterminowe stają się atrakcyjne." />
            </div>
            <div className="flex items-center gap-2">
              <PercentInput
                id="nbp-rate"
                initialValue={nbpRate}
                onChange={onNbpRateChange}
                className={inputClass}
                style={inputStyle as React.CSSProperties}
              />
              <span className="text-sm" style={labelStyle}>
                %
              </span>
            </div>
          </div>

          {/* WIBOR 6M */}
          <div className="flex flex-col gap-1">
            <div className={labelClass} style={labelStyle}>
              <label htmlFor="wibor-6m">WIBOR 6M</label>
              <Tooltip text="Warsaw Interbank Offered Rate — stopa, po której banki pożyczają sobie pieniądze na 6 miesięcy. Obligacje TOS mają oprocentowanie zablokowane na poziomie WIBOR 6M w momencie zakupu." />
            </div>
            <div className="flex items-center gap-2">
              <PercentInput
                id="wibor-6m"
                initialValue={wibor6m}
                onChange={onWibor6mChange}
                className={inputClass}
                style={inputStyle as React.CSSProperties}
              />
              <span className="text-sm" style={labelStyle}>
                %
              </span>
            </div>
          </div>

          {/* Oprocentowanie lokaty */}
          <div className="flex flex-col gap-1">
            <div className={labelClass} style={labelStyle}>
              <label htmlFor="deposit-rate">Oprocentowanie lokaty</label>
              <Tooltip text="Roczna stopa zwrotu z lokaty bankowej. Służy jako benchmark — odsetki z obligacji przelewanych są na lokatę i dalej pracują. Wpływa też bezpośrednio na linię benchmarku na wykresie." />
            </div>
            <div className="flex items-center gap-2">
              <PercentInput
                id="deposit-rate"
                initialValue={depositRate}
                onChange={onDepositRateChange}
                className={inputClass}
                style={inputStyle as React.CSSProperties}
              />
              <span className="text-sm" style={labelStyle}>
                %
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
```

**Uwaga:** `PercentInput` nie przyjmuje `style` prop — usuń `style={inputStyle as React.CSSProperties}` z wszystkich wywołań `<PercentInput>` i zamiast tego dodaj `style` do interfejsu `PercentInputProps` lub przekaż style przez `className`. Najprościej: rozszerz `PercentInputProps` o `style?: React.CSSProperties` i przekaż dalej do `<input>`.

Finalny `PercentInputProps` i komponent:

```tsx
interface PercentInputProps {
  id: string;
  initialValue: number;
  step?: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
  className?: string;
  style?: React.CSSProperties;
}

function PercentInput({
  id,
  initialValue,
  step = 0.1,
  min = 0,
  max = 30,
  onChange,
  className,
  style,
}: PercentInputProps) {
  const [localValue, setLocalValue] = useState((initialValue * 100).toFixed(2));

  return (
    <input
      id={id}
      type="number"
      step={step}
      min={min}
      max={max}
      value={localValue}
      onChange={(e) => {
        setLocalValue(e.target.value);
        const v = parseFloat(e.target.value) / 100;
        onChange(isNaN(v) ? 0 : v);
      }}
      className={className}
      style={style}
    />
  );
}
```

- [ ] **Step 4: Uruchom testy — upewnij się, że pass**

```bash
pnpm test AdvancedParams
```

Expected: PASS — 5 testów (test IKE usunięty, pozostałe 5 zielone).

- [ ] **Step 5: Commit**

```bash
git add components/calculator/AdvancedParams.tsx components/calculator/__tests__/AdvancedParams.test.tsx
git commit -m "refactor(calculator): remove IKE props from AdvancedParams, restyle to light theme"
```

---

## Task 8: Zaktualizuj CalculatorClient — użyj CalculatorLayout

**Files:**
- Modify: `components/calculator/CalculatorClient.tsx`

- [ ] **Step 1: Zastąp zawartość `CalculatorClient.tsx`**

```tsx
// components/calculator/CalculatorClient.tsx
"use client";

import { CalculatorLayout } from "@/components/calculator/CalculatorLayout";

export function CalculatorClient() {
  return <CalculatorLayout />;
}
```

- [ ] **Step 2: Uruchom testy**

```bash
pnpm test
```

Expected: wszystkie testy przechodzą.

- [ ] **Step 3: Commit**

```bash
git add components/calculator/CalculatorClient.tsx
git commit -m "refactor(calculator): delegate rendering to CalculatorLayout"
```

---

## Task 9: Usuń QuickStart

**Files:**
- Delete: `components/calculator/QuickStart.tsx`
- Delete: `components/calculator/__tests__/QuickStart.test.tsx`

- [ ] **Step 1: Usuń pliki QuickStart**

```bash
rm components/calculator/QuickStart.tsx
rm components/calculator/__tests__/QuickStart.test.tsx
```

- [ ] **Step 2: Uruchom testy — upewnij się, że brak regresji**

```bash
pnpm test
```

Expected: wszystkie testy przechodzą. Jeśli jakiś plik jeszcze importuje `QuickStart`, TypeScript/Vitest to zgłosi — znajdź import i usuń.

```bash
grep -r "QuickStart" components/ app/
```

Expected: brak wyników.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "chore(calculator): remove QuickStart component (replaced by CalculatorLayout form)"
```

---

## Self-Review

### Pokrycie specyfikacji

| Wymaganie ze specyfikacji | Task |
|---------------------------|------|
| Material Icons via `<link>` w layout.tsx | Task 1 |
| `.material-symbols-outlined` CSS | Task 1 |
| HeroSection — 2-kolumnowy hero z dekoracyjną kartą | Task 2 |
| ToolsGrid — Material Icons, active/coming-soon cards | Task 3 |
| page.tsx — cienki wrapper | Task 4 |
| StickySummaryCard — empty + filled state | Task 5 |
| CalculatorLayout — nagłówek jasny, 7+3 grid, slider, pills, IKE, Oblicz | Task 6 |
| AdvancedParams — restyle light, usuń IKE props | Task 7 |
| CalculatorClient — cienki wrapper | Task 8 |
| Usuń QuickStart | Task 9 |
| ResultsSummary usunięty z renderowania | ✅ (Task 6 nie importuje ResultsSummary) |
| AdvancedParams poniżej formularza | ✅ (Task 6) |
| selectedBondTypes filtruje displayResults | ✅ (Task 6) |

### Placeholders

Brak — każdy krok zawiera pełny kod.

### Spójność typów

- `BondType` — używany w Task 6 jako `BondType[]`, zdefiniowany w `lib/bonds/types.ts`
- `AllBondsResult` — prop w `StickySummaryCard`, mockowany w teście
- `AdvancedParams` props — usunięto `includeIke`/`onIncludeIkeChange` w Task 7, CalculatorLayout nie przekazuje tych propsów w Task 6 ✅
- `formatPercent`, `formatPLN` — importowane z `@/lib/utils/format` w StickySummaryCard ✅
- `calculateAllBondsWithIke` — importowany z `@/lib/bonds/calculateIKE` w CalculatorLayout ✅
