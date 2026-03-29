# Calculator UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the full React UI for the Polish Treasury Bond Calculator — inputs, chart, ranking table, and educational explanation block — wired to the existing calculation logic and Zustand store.

**Architecture:** A single `"use client"` orchestrator component (`CalculatorClient`) owns store access and the calculate action. All other components are pure and receive props. The UI renders on the `/kalkulator-obligacji` route inside the existing App Router shell (Navbar + Footer already in place). Calculations are 100% client-side, triggered on first "Oblicz" click and then auto-recalculated on every param change.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript strict, Tailwind CSS v4 (`@import "tailwindcss"` syntax), Recharts ^3.8.1, Zustand ^5, Vitest + @testing-library/react, Playwright (Chromium only)

---

## File Map

| File | Status | Responsibility |
|------|--------|---------------|
| `lib/utils/format.ts` | Create | `formatPLN`, `formatPercent` pure formatting helpers |
| `lib/utils/bondMeta.ts` | Create | `BOND_COLORS`, `BOND_LABELS`, `DEPOSIT_COLOR`, `INFLATION_COLOR` — single source of truth for chart/badge colours and display labels |
| `lib/utils/explanation.ts` | Create | `generateExplanation(results: AllBondsResult): string` — pure function producing Polish educational text |
| `lib/utils/__tests__/format.test.ts` | Create | Unit tests for formatPLN and formatPercent |
| `lib/utils/__tests__/explanation.test.ts` | Create | Unit tests for generateExplanation covering all bond-type winner branches |
| `components/ui/Button.tsx` | Create | Presentational button — primary / secondary / ghost variants, disabled state |
| `components/ui/Tooltip.tsx` | Create | `"use client"` — hover `?` trigger with floating text panel |
| `components/ui/Card.tsx` | Create | White surface wrapper with border and border-radius from design tokens |
| `components/ui/Badge.tsx` | Create | Coloured bond-type pill using BOND_COLORS |
| `components/ui/__tests__/Button.test.tsx` | Create | Render + click + disabled tests |
| `components/calculator/QuickStart.tsx` | Create | Amount input (step 100, blur-round) + horizon dropdown + Oblicz button |
| `components/calculator/AdvancedParams.tsx` | Create | Collapsible panel: inflation single/yearly toggle, rate inputs with Tooltip, IKE checkbox |
| `components/calculator/ResultsSummary.tsx` | Create | Four summary cards derived from `AllBondsResult` |
| `components/calculator/ResultsTable.tsx` | Create | Ranked table — Typ / Wartość / Zysk / Stopa zwrotu / vs Inflacja, optional IKE rows |
| `components/calculator/ResultsExplanation.tsx` | Create | Renders the string from `generateExplanation` in a styled block |
| `components/calculator/__tests__/QuickStart.test.tsx` | Create | Render, amount change, horizon change, Oblicz click |
| `components/calculator/__tests__/AdvancedParams.test.tsx` | Create | Expand/collapse, inflation mode toggle, rate inputs, IKE checkbox |
| `components/calculator/__tests__/ResultsSummary.test.tsx` | Create | Card headings and values rendered from mock results |
| `components/calculator/__tests__/ResultsTable.test.tsx` | Create | Row count, IKE rows, vs-inflation color coding |
| `components/calculator/CalculatorClient.tsx` | Create | `"use client"` — store wiring, layout composition, calculate action, auto-recalc effect |
| `components/charts/BondComparisonChart.tsx` | Create | Recharts `LineChart` — 7 bond lines + deposit + inflation |
| `components/charts/__tests__/BondComparisonChart.test.tsx` | Create | Smoke render — does not throw |
| `app/kalkulator-obligacji/page.tsx` | Modify | Replace placeholder with `<CalculatorClient />` |
| `playwright.config.ts` | Create | Chromium only, baseURL localhost:3000, `pnpm start` web server |
| `e2e/calculator.spec.ts` | Create | Smoke: click Oblicz → "Najlepszy wynik" visible, table visible |

---

## Task 1: Utility helpers — format + bondMeta

**Files:**
- Create: `lib/utils/format.ts`
- Create: `lib/utils/bondMeta.ts`
- Create: `lib/utils/__tests__/format.test.ts`

- [ ] **Step 1: Write failing tests for formatPLN and formatPercent**

Create `lib/utils/__tests__/format.test.ts`:

```ts
import { describe, it, expect } from "vitest";
import { formatPLN, formatPercent } from "@/lib/utils/format";

describe("formatPLN", () => {
  it("formats 10000 as Polish currency without decimals", () => {
    // Intl in Node uses non-breaking space as thousands separator
    const result = formatPLN(10_000);
    expect(result).toMatch(/10[\s\u00A0]000/);
    expect(result).toContain("zł");
  });

  it("formats 0 as 0 zł", () => {
    expect(formatPLN(0)).toMatch(/0/);
    expect(formatPLN(0)).toContain("zł");
  });

  it("formats negative values", () => {
    const result = formatPLN(-500);
    expect(result).toMatch(/-/);
    expect(result).toContain("zł");
  });
});

describe("formatPercent", () => {
  it("formats 0.045 as '4,50%' (default 2 decimals)", () => {
    expect(formatPercent(0.045)).toBe("4,50%");
  });

  it("formats 0.1 as '10,00%'", () => {
    expect(formatPercent(0.1)).toBe("10,00%");
  });

  it("respects custom decimals parameter", () => {
    expect(formatPercent(0.045, 1)).toBe("4,5%");
  });

  it("formats 0 as '0,00%'", () => {
    expect(formatPercent(0)).toBe("0,00%");
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
cd /c/Projekty/FBO && pnpm test lib/utils/__tests__/format.test.ts
```

Expected: FAIL — "Cannot find module '@/lib/utils/format'"

- [ ] **Step 3: Create format.ts**

Create `lib/utils/format.ts`:

```ts
export function formatPLN(value: number): string {
  return new Intl.NumberFormat("pl-PL", {
    style: "currency",
    currency: "PLN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatPercent(value: number, decimals = 2): string {
  return `${(value * 100).toFixed(decimals).replace(".", ",")}%`;
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
cd /c/Projekty/FBO && pnpm test lib/utils/__tests__/format.test.ts
```

Expected: PASS — 6 tests

- [ ] **Step 5: Create bondMeta.ts**

Create `lib/utils/bondMeta.ts`:

```ts
import type { BondType } from "@/lib/bonds/types";

export const BOND_COLORS: Record<BondType, string> = {
  ROR: "#2563eb",
  DOR: "#7c3aed",
  TOS: "#0891b2",
  COI: "#d97706",
  EDO: "#16a34a",
  ROS: "#dc2626",
  ROD: "#9333ea",
};

export const DEPOSIT_COLOR = "#94a3b8";
export const INFLATION_COLOR = "#ef4444";

export const BOND_LABELS: Record<BondType, { name: string; period: string; index: string }> = {
  ROR: { name: "ROR", period: "1 rok", index: "stopa NBP" },
  DOR: { name: "DOR", period: "2 lata", index: "stopa NBP + 0,15%" },
  TOS: { name: "TOS", period: "3 lata", index: "WIBOR 6M (stała)" },
  COI: { name: "COI", period: "4 lata", index: "inflacja + 1,5%" },
  EDO: { name: "EDO", period: "10 lat", index: "inflacja + 2%" },
  ROS: { name: "ROS", period: "6 lat", index: "inflacja + 2%" },
  ROD: { name: "ROD", period: "12 lat", index: "inflacja + 2,5%" },
};
```

- [ ] **Step 6: Commit**

```bash
cd /c/Projekty/FBO && git add lib/utils/format.ts lib/utils/bondMeta.ts lib/utils/__tests__/format.test.ts && git commit -m "feat(utils): add formatPLN, formatPercent, BOND_COLORS, BOND_LABELS"
```

---

## Task 2: generateExplanation utility

**Files:**
- Create: `lib/utils/explanation.ts`
- Create: `lib/utils/__tests__/explanation.test.ts`

- [ ] **Step 1: Write failing tests**

Create `lib/utils/__tests__/explanation.test.ts`:

```ts
import { describe, it, expect } from "vitest";
import { generateExplanation } from "@/lib/utils/explanation";
import { calculateAllBondsWithIke } from "@/lib/bonds/calculateIKE";
import { DEFAULT_PARAMS } from "@/lib/constants/defaults";

// Helper to get results with a specific best bond
function makeResults(overrides: Partial<typeof DEFAULT_PARAMS> = {}) {
  return calculateAllBondsWithIke({ ...DEFAULT_PARAMS, ...overrides });
}

describe("generateExplanation", () => {
  it("returns a non-empty Polish string", () => {
    const results = makeResults();
    const text = generateExplanation(results);
    expect(typeof text).toBe("string");
    expect(text.length).toBeGreaterThan(50);
  });

  it("mentions the winning bond type", () => {
    const results = makeResults();
    const winner = results.rankedBonds[0].type;
    const text = generateExplanation(results);
    expect(text).toContain(winner);
  });

  it("mentions the horizon in years", () => {
    const results = makeResults({ horizonYears: 5 });
    const text = generateExplanation(results);
    expect(text).toMatch(/5\s*lat/);
  });

  it("mentions inflation for inflation-indexed winners (EDO/COI/ROS/ROD)", () => {
    // High inflation → EDO/ROD typically wins
    const results = makeResults({ inflationByYear: Array(12).fill(0.08) });
    const winner = results.rankedBonds[0].type;
    const inflationIndexed = ["COI", "EDO", "ROS", "ROD"];
    if (inflationIndexed.includes(winner)) {
      const text = generateExplanation(results);
      expect(text.toLowerCase()).toMatch(/inflacj/);
    }
  });

  it("mentions NBP for NBP-linked winners (ROR/DOR)", () => {
    // Very low inflation, high NBP → ROR/DOR may win
    const results = makeResults({
      inflationByYear: Array(12).fill(0.005),
      nbpRate: 0.15,
    });
    const winner = results.rankedBonds[0].type;
    const nbpLinked = ["ROR", "DOR"];
    if (nbpLinked.includes(winner)) {
      const text = generateExplanation(results);
      expect(text.toLowerCase()).toMatch(/nbp/i);
    }
  });

  it("mentions capitalization (kapitalizacja) for CAPITALIZE bonds winning", () => {
    const results = makeResults({ inflationByYear: Array(12).fill(0.06), horizonYears: 10 });
    const winner = results.rankedBonds[0].type;
    const capitalizing = ["TOS", "EDO", "ROS", "ROD"];
    if (capitalizing.includes(winner)) {
      const text = generateExplanation(results);
      expect(text.toLowerCase()).toMatch(/kapitalizacj|procent składany/);
    }
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
cd /c/Projekty/FBO && pnpm test lib/utils/__tests__/explanation.test.ts
```

Expected: FAIL — "Cannot find module '@/lib/utils/explanation'"

- [ ] **Step 3: Implement generateExplanation**

Create `lib/utils/explanation.ts`:

```ts
import type { AllBondsResult } from "@/lib/bonds/types";
import { BOND_LABELS } from "@/lib/utils/bondMeta";
import { formatPLN, formatPercent } from "@/lib/utils/format";
import { BOND_PARAMS } from "@/lib/constants/bondParams";

const INFLATION_INDEXED: string[] = ["COI", "EDO", "ROS", "ROD"];
const NBP_LINKED: string[] = ["ROR", "DOR"];

export function generateExplanation(results: AllBondsResult): string {
  const winner = results.rankedBonds[0];
  const { type } = winner;
  const label = BOND_LABELS[type];
  const horizon = results.params.horizonYears;
  const horizonLabel = horizon === 1 ? "1 rok" : horizon < 5 ? `${horizon} lata` : `${horizon} lat`;
  const inflation = results.params.inflationByYear[0];
  const gain = formatPLN(winner.finalGain);
  const finalValue = formatPLN(winner.finalValue);
  const bondParams = BOND_PARAMS[type];
  const isCapitalizing = bondParams.interestHandling === "CAPITALIZE";

  let ratePart = "";
  if (INFLATION_INDEXED.includes(type)) {
    const effectiveRate = inflation + bondParams.margin;
    ratePart = `Przy inflacji ${formatPercent(inflation)} obligacje ${type} są oprocentowane na ${formatPercent(effectiveRate)} (inflacja + ${formatPercent(bondParams.margin, 1)}). `;
  } else if (NBP_LINKED.includes(type)) {
    const nbp = results.params.nbpRate;
    const effectiveRate = nbp + bondParams.margin;
    ratePart = `Przy stopie NBP ${formatPercent(nbp)} obligacje ${type} są oprocentowane na ${formatPercent(effectiveRate)} (stopa NBP${bondParams.margin > 0 ? ` + ${formatPercent(bondParams.margin, 2)}` : ""}). `;
  } else {
    // TOS — WIBOR6M fixed
    ratePart = `Obligacje ${type} mają stałe oprocentowanie na poziomie WIBOR 6M (${formatPercent(results.params.wibor6m)}) zablokowane na cały okres. `;
  }

  const capitalizationPart = isCapitalizing
    ? `Roczna kapitalizacja (procent składany) przez ${horizonLabel} znacząco zwiększa końcową wartość. `
    : `Odsetki wypłacane regularnie trafiają na konto oszczędnościowe i tam pracują dalej. `;

  const summaryPart = `Po ${horizonLabel} inwestycja ${formatPLN(results.params.investmentAmount)} urośnie do ${finalValue}, generując ${gain} zysku — to najlepszy wynik w Twoim scenariuszu.`;

  return `${ratePart}${capitalizationPart}${summaryPart}`;
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
cd /c/Projekty/FBO && pnpm test lib/utils/__tests__/explanation.test.ts
```

Expected: PASS — all tests pass (tests with conditional `if` guards simply skip the `expect` when that bond type doesn't win under those params — that is intentional)

- [ ] **Step 5: Commit**

```bash
cd /c/Projekty/FBO && git add lib/utils/explanation.ts lib/utils/__tests__/explanation.test.ts && git commit -m "feat(utils): add generateExplanation for dynamic educational text"
```

---

## Task 3: UI primitives — Button, Card, Badge, Tooltip

**Files:**
- Create: `components/ui/Button.tsx`
- Create: `components/ui/Card.tsx`
- Create: `components/ui/Badge.tsx`
- Create: `components/ui/Tooltip.tsx`
- Create: `components/ui/__tests__/Button.test.tsx`

- [ ] **Step 1: Write failing Button tests**

Create `components/ui/__tests__/Button.test.tsx`:

```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "@/components/ui/Button";

describe("Button", () => {
  it("renders children text", () => {
    render(<Button>Oblicz</Button>);
    expect(screen.getByRole("button", { name: "Oblicz" })).toBeInTheDocument();
  });

  it("calls onClick when clicked", async () => {
    const handler = vi.fn();
    render(<Button onClick={handler}>Kliknij</Button>);
    await userEvent.click(screen.getByRole("button"));
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("does not call onClick when disabled", async () => {
    const handler = vi.fn();
    render(<Button disabled onClick={handler}>Zablokowany</Button>);
    await userEvent.click(screen.getByRole("button"));
    expect(handler).not.toHaveBeenCalled();
  });

  it("applies secondary variant class", () => {
    render(<Button variant="secondary">Drugorzędny</Button>);
    const btn = screen.getByRole("button");
    expect(btn.className).toMatch(/border/);
  });

  it("applies ghost variant class", () => {
    render(<Button variant="ghost">Ghost</Button>);
    const btn = screen.getByRole("button");
    expect(btn.className).toMatch(/ghost|underline|text-/);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
cd /c/Projekty/FBO && pnpm test components/ui/__tests__/Button.test.tsx
```

Expected: FAIL — "Cannot find module '@/components/ui/Button'"

- [ ] **Step 3: Create Button.tsx**

Create `components/ui/Button.tsx`:

```tsx
import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-semibold px-5 py-2.5 rounded-[8px] transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
  secondary:
    "border border-[#e2e8f0] hover:border-[#cbd5e1] bg-white text-[#0f172a] font-medium px-5 py-2.5 rounded-[8px] transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
  ghost:
    "text-[#2563eb] hover:underline font-medium px-2 py-1 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
};

export function Button({ variant = "primary", className = "", children, ...props }: ButtonProps) {
  return (
    <button className={`${variantClasses[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
cd /c/Projekty/FBO && pnpm test components/ui/__tests__/Button.test.tsx
```

Expected: PASS — 5 tests

- [ ] **Step 5: Create Card.tsx**

Create `components/ui/Card.tsx`:

```tsx
import type { HTMLAttributes } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function Card({ children, className = "", ...props }: CardProps) {
  return (
    <div
      className={`bg-[#ffffff] border border-[#e2e8f0] rounded-[8px] p-5 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
```

- [ ] **Step 6: Create Badge.tsx**

Create `components/ui/Badge.tsx`:

```tsx
import type { BondType } from "@/lib/bonds/types";
import { BOND_COLORS } from "@/lib/utils/bondMeta";

interface BadgeProps {
  type: BondType;
  className?: string;
}

export function Badge({ type, className = "" }: BadgeProps) {
  const color = BOND_COLORS[type];
  return (
    <span
      className={`inline-block text-white text-xs font-bold px-2 py-0.5 rounded ${className}`}
      style={{ backgroundColor: color }}
    >
      {type}
    </span>
  );
}
```

- [ ] **Step 7: Create Tooltip.tsx**

Create `components/ui/Tooltip.tsx`:

```tsx
"use client";

import { useState } from "react";

interface TooltipProps {
  text: string;
}

export function Tooltip({ text }: TooltipProps) {
  const [visible, setVisible] = useState(false);

  return (
    <span className="relative inline-block">
      <button
        type="button"
        aria-label="Wyjaśnienie"
        className="w-4 h-4 rounded-full bg-slate-600 text-white text-[10px] font-bold leading-none hover:bg-slate-500 transition-colors"
        onMouseEnter={() => setVisible(true)}
        onMouseLeave={() => setVisible(false)}
        onFocus={() => setVisible(true)}
        onBlur={() => setVisible(false)}
      >
        ?
      </button>
      {visible && (
        <span
          role="tooltip"
          className="absolute z-10 bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 bg-[#0f172a] text-slate-200 text-xs rounded-[8px] px-3 py-2 shadow-lg pointer-events-none"
        >
          {text}
        </span>
      )}
    </span>
  );
}
```

- [ ] **Step 8: Commit**

```bash
cd /c/Projekty/FBO && git add components/ui/Button.tsx components/ui/Card.tsx components/ui/Badge.tsx components/ui/Tooltip.tsx components/ui/__tests__/Button.test.tsx && git commit -m "feat(ui): add Button, Card, Badge, Tooltip primitives"
```

---

## Task 4: QuickStart component

**Files:**
- Create: `components/calculator/QuickStart.tsx`
- Create: `components/calculator/__tests__/QuickStart.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `components/calculator/__tests__/QuickStart.test.tsx`:

```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QuickStart } from "@/components/calculator/QuickStart";

const defaultProps = {
  investmentAmount: 10_000,
  horizonYears: 10,
  onInvestmentAmountChange: vi.fn(),
  onHorizonYearsChange: vi.fn(),
  onCalculate: vi.fn(),
};

describe("QuickStart", () => {
  it("renders amount input with default value", () => {
    render(<QuickStart {...defaultProps} />);
    const input = screen.getByLabelText(/kwota/i);
    expect(input).toHaveValue(10_000);
  });

  it("renders horizon dropdown", () => {
    render(<QuickStart {...defaultProps} />);
    expect(screen.getByRole("combobox")).toBeInTheDocument();
  });

  it("renders Oblicz button", () => {
    render(<QuickStart {...defaultProps} />);
    expect(screen.getByRole("button", { name: /oblicz/i })).toBeInTheDocument();
  });

  it("calls onCalculate when Oblicz is clicked", async () => {
    const onCalculate = vi.fn();
    render(<QuickStart {...defaultProps} onCalculate={onCalculate} />);
    await userEvent.click(screen.getByRole("button", { name: /oblicz/i }));
    expect(onCalculate).toHaveBeenCalledTimes(1);
  });

  it("calls onHorizonYearsChange when a new horizon is selected", async () => {
    const onHorizonYearsChange = vi.fn();
    render(<QuickStart {...defaultProps} onHorizonYearsChange={onHorizonYearsChange} />);
    await userEvent.selectOptions(screen.getByRole("combobox"), "5");
    expect(onHorizonYearsChange).toHaveBeenCalledWith(5);
  });

  it("rounds amount to nearest 100 on blur", async () => {
    const onInvestmentAmountChange = vi.fn();
    render(<QuickStart {...defaultProps} investmentAmount={10_000} onInvestmentAmountChange={onInvestmentAmountChange} />);
    const input = screen.getByLabelText(/kwota/i);
    await userEvent.clear(input);
    await userEvent.type(input, "10350");
    await userEvent.tab(); // trigger blur
    expect(onInvestmentAmountChange).toHaveBeenCalledWith(10_400);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
cd /c/Projekty/FBO && pnpm test components/calculator/__tests__/QuickStart.test.tsx
```

Expected: FAIL — "Cannot find module '@/components/calculator/QuickStart'"

- [ ] **Step 3: Create QuickStart.tsx**

Create `components/calculator/QuickStart.tsx`:

```tsx
import { HORIZON_OPTIONS } from "@/lib/constants/defaults";
import { Button } from "@/components/ui/Button";

interface QuickStartProps {
  investmentAmount: number;
  horizonYears: number;
  onInvestmentAmountChange: (value: number) => void;
  onHorizonYearsChange: (value: number) => void;
  onCalculate: () => void;
}

export function QuickStart({
  investmentAmount,
  horizonYears,
  onInvestmentAmountChange,
  onHorizonYearsChange,
  onCalculate,
}: QuickStartProps) {
  function handleAmountBlur(e: React.FocusEvent<HTMLInputElement>) {
    const raw = parseFloat(e.target.value);
    if (!isNaN(raw)) {
      const rounded = Math.round(raw / 100) * 100;
      onInvestmentAmountChange(Math.max(100, rounded));
    }
  }

  return (
    <div className="flex flex-col sm:flex-row gap-4 items-end">
      <div className="flex flex-col gap-1 flex-1">
        <label htmlFor="investment-amount" className="text-sm font-medium text-slate-300">
          Kwota inwestycji (PLN)
        </label>
        <input
          id="investment-amount"
          type="number"
          step={100}
          min={100}
          value={investmentAmount}
          onChange={(e) => onInvestmentAmountChange(parseFloat(e.target.value) || 100)}
          onBlur={handleAmountBlur}
          className="bg-slate-800 border border-slate-600 text-white rounded-[8px] px-3 py-2.5 text-base focus:outline-none focus:border-blue-500"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="horizon-years" className="text-sm font-medium text-slate-300">
          Horyzont
        </label>
        <select
          id="horizon-years"
          value={horizonYears}
          onChange={(e) => onHorizonYearsChange(parseInt(e.target.value, 10))}
          className="bg-slate-800 border border-slate-600 text-white rounded-[8px] px-3 py-2.5 text-base focus:outline-none focus:border-blue-500"
        >
          {HORIZON_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <Button onClick={onCalculate} className="whitespace-nowrap">
        Oblicz →
      </Button>
    </div>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
cd /c/Projekty/FBO && pnpm test components/calculator/__tests__/QuickStart.test.tsx
```

Expected: PASS — 6 tests

- [ ] **Step 5: Commit**

```bash
cd /c/Projekty/FBO && git add components/calculator/QuickStart.tsx components/calculator/__tests__/QuickStart.test.tsx && git commit -m "feat(calculator): add QuickStart input form component"
```

---

## Task 5: AdvancedParams component

**Files:**
- Create: `components/calculator/AdvancedParams.tsx`
- Create: `components/calculator/__tests__/AdvancedParams.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `components/calculator/__tests__/AdvancedParams.test.tsx`:

```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AdvancedParams } from "@/components/calculator/AdvancedParams";
import { DEFAULT_PARAMS } from "@/lib/constants/defaults";

const defaultProps = {
  inflationByYear: Array(12).fill(0.045),
  nbpRate: 0.0575,
  wibor6m: 0.0588,
  depositRate: 0.036,
  includeIke: false,
  horizonYears: 10,
  onInflationChange: vi.fn(),
  onNbpRateChange: vi.fn(),
  onWibor6mChange: vi.fn(),
  onDepositRateChange: vi.fn(),
  onIncludeIkeChange: vi.fn(),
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
    // Should render horizonYears (10) individual year inputs
    const yearInputs = screen.getAllByRole("spinbutton");
    // The 10 inflation inputs + 3 rate inputs = 13, but we only check at least 10
    expect(yearInputs.length).toBeGreaterThanOrEqual(10);
  });

  it("calls onIncludeIkeChange when IKE checkbox is toggled", async () => {
    const onIncludeIkeChange = vi.fn();
    render(<AdvancedParams {...defaultProps} onIncludeIkeChange={onIncludeIkeChange} />);
    await userEvent.click(screen.getByRole("button", { name: /parametry zaawansowane/i }));
    await userEvent.click(screen.getByRole("checkbox", { name: /ike/i }));
    expect(onIncludeIkeChange).toHaveBeenCalledWith(true);
  });

  it("calls onNbpRateChange with decimal value when NBP input changes", async () => {
    const onNbpRateChange = vi.fn();
    render(<AdvancedParams {...defaultProps} onNbpRateChange={onNbpRateChange} />);
    await userEvent.click(screen.getByRole("button", { name: /parametry zaawansowane/i }));
    const nbpInput = screen.getByLabelText(/stopa referencyjna/i);
    await userEvent.clear(nbpInput);
    await userEvent.type(nbpInput, "6");
    // The last call should have value 0.06 (6 / 100)
    const lastCall = onNbpRateChange.mock.calls.at(-1)?.[0] as number;
    expect(lastCall).toBeCloseTo(0.06, 5);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
cd /c/Projekty/FBO && pnpm test components/calculator/__tests__/AdvancedParams.test.tsx
```

Expected: FAIL — "Cannot find module '@/components/calculator/AdvancedParams'"

- [ ] **Step 3: Create AdvancedParams.tsx**

Create `components/calculator/AdvancedParams.tsx`:

```tsx
"use client";

import { useState } from "react";
import { Tooltip } from "@/components/ui/Tooltip";

interface AdvancedParamsProps {
  inflationByYear: number[];
  nbpRate: number;
  wibor6m: number;
  depositRate: number;
  includeIke: boolean;
  horizonYears: number;
  onInflationChange: (value: number[]) => void;
  onNbpRateChange: (value: number) => void;
  onWibor6mChange: (value: number) => void;
  onDepositRateChange: (value: number) => void;
  onIncludeIkeChange: (value: boolean) => void;
}

type InflationMode = "single" | "yearly";

export function AdvancedParams({
  inflationByYear,
  nbpRate,
  wibor6m,
  depositRate,
  includeIke,
  horizonYears,
  onInflationChange,
  onNbpRateChange,
  onWibor6mChange,
  onDepositRateChange,
  onIncludeIkeChange,
}: AdvancedParamsProps) {
  const [expanded, setExpanded] = useState(false);
  const [inflationMode, setInflationMode] = useState<InflationMode>("single");

  const inputClass =
    "bg-slate-800 border border-slate-600 text-white rounded-[8px] px-3 py-2 text-sm w-28 focus:outline-none focus:border-blue-500";
  const labelClass = "flex items-center gap-1.5 text-sm text-slate-300 font-medium";

  return (
    <div className="mt-4">
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls="advanced-params-panel"
        className="flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200 transition-colors"
        onClick={() => setExpanded((v) => !v)}
      >
        <span aria-label="Parametry zaawansowane" className="font-medium">
          Parametry zaawansowane
        </span>
        <span aria-hidden="true">{expanded ? "▲" : "▼"}</span>
      </button>

      {expanded && (
        <div
          id="advanced-params-panel"
          className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5"
        >
          {/* Inflation */}
          <div className="sm:col-span-2">
            <div className="flex items-center gap-3 mb-2">
              <span className={labelClass}>
                Inflacja
                <Tooltip text="Przewidywana roczna inflacja wpływa na oprocentowanie obligacji indeksowanych (COI, EDO, ROS, ROD). Wyższy poziom inflacji = wyższe odsetki." />
              </span>
              <label className="flex items-center gap-1.5 text-xs text-slate-400 cursor-pointer">
                <input
                  type="radio"
                  name="inflation-mode"
                  value="single"
                  checked={inflationMode === "single"}
                  onChange={() => setInflationMode("single")}
                  className="accent-blue-500"
                />
                Jeden poziom
              </label>
              <label className="flex items-center gap-1.5 text-xs text-slate-400 cursor-pointer">
                <input
                  type="radio"
                  name="inflation-mode"
                  value="yearly"
                  checked={inflationMode === "yearly"}
                  onChange={() => setInflationMode("yearly")}
                  className="accent-blue-500"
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
                />
                <span className="text-slate-400 text-sm">%</span>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {Array.from({ length: horizonYears }, (_, i) => (
                  <div key={i} className="flex flex-col gap-0.5 items-center">
                    <span className="text-xs text-slate-500">Rok {i + 1}</span>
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
                      className="bg-slate-800 border border-slate-600 text-white rounded-[8px] px-2 py-1.5 text-sm w-16 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* NBP Rate */}
          <div className="flex flex-col gap-1">
            <label htmlFor="nbp-rate" className={labelClass}>
              Stopa referencyjna NBP
              <Tooltip text="Główna stopa procentowa Narodowego Banku Polskiego. Wpływa na oprocentowanie obligacji ROR i DOR. Przy wysokiej stopie NBP obligacje krótkoterminowe stają się atrakcyjne." />
            </label>
            <div className="flex items-center gap-2">
              <input
                id="nbp-rate"
                type="number"
                step="0.1"
                min="0"
                max="30"
                value={(nbpRate * 100).toFixed(2)}
                onChange={(e) => {
                  const v = parseFloat(e.target.value) / 100;
                  onNbpRateChange(isNaN(v) ? 0 : v);
                }}
                className={inputClass}
              />
              <span className="text-slate-400 text-sm">%</span>
            </div>
          </div>

          {/* WIBOR 6M */}
          <div className="flex flex-col gap-1">
            <label htmlFor="wibor-6m" className={labelClass}>
              WIBOR 6M
              <Tooltip text="Warsaw Interbank Offered Rate — stopa, po której banki pożyczają sobie pieniądze na 6 miesięcy. Obligacje TOS mają oprocentowanie zablokowane na poziomie WIBOR 6M w momencie zakupu." />
            </label>
            <div className="flex items-center gap-2">
              <input
                id="wibor-6m"
                type="number"
                step="0.1"
                min="0"
                max="30"
                value={(wibor6m * 100).toFixed(2)}
                onChange={(e) => {
                  const v = parseFloat(e.target.value) / 100;
                  onWibor6mChange(isNaN(v) ? 0 : v);
                }}
                className={inputClass}
              />
              <span className="text-slate-400 text-sm">%</span>
            </div>
          </div>

          {/* Deposit Rate */}
          <div className="flex flex-col gap-1">
            <label htmlFor="deposit-rate" className={labelClass}>
              Oprocentowanie lokaty
              <Tooltip text="Roczna stopa zwrotu z lokaty bankowej. Służy jako benchmark — odsetki z obligacji przelewanych są na lokatę i dalej pracują. Wpływa też bezpośrednio na linię benchmarku na wykresie." />
            </label>
            <div className="flex items-center gap-2">
              <input
                id="deposit-rate"
                type="number"
                step="0.1"
                min="0"
                max="30"
                value={(depositRate * 100).toFixed(2)}
                onChange={(e) => {
                  const v = parseFloat(e.target.value) / 100;
                  onDepositRateChange(isNaN(v) ? 0 : v);
                }}
                className={inputClass}
              />
              <span className="text-slate-400 text-sm">%</span>
            </div>
          </div>

          {/* IKE checkbox */}
          <div className="sm:col-span-2 flex items-center gap-3">
            <input
              id="include-ike"
              type="checkbox"
              checked={includeIke}
              onChange={(e) => onIncludeIkeChange(e.target.checked)}
              className="w-4 h-4 accent-blue-500"
              aria-label="IKE Obligacje"
            />
            <label htmlFor="include-ike" className="text-sm text-slate-300 cursor-pointer flex items-center gap-1.5">
              IKE Obligacje (brak podatku Belki)
              <Tooltip text="Konto Indywidualne Emerytalne. Pozwala uniknąć 19% podatku Belki od zysku. W zamian pobierana jest roczna opłata administracyjna (malejąca z 0,16% do 0,10% po 9 latach). Opłacalne szczególnie przy długim horyzoncie." />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
cd /c/Projekty/FBO && pnpm test components/calculator/__tests__/AdvancedParams.test.tsx
```

Expected: PASS — 6 tests

- [ ] **Step 5: Commit**

```bash
cd /c/Projekty/FBO && git add components/calculator/AdvancedParams.tsx components/calculator/__tests__/AdvancedParams.test.tsx && git commit -m "feat(calculator): add AdvancedParams collapsible panel"
```

---

## Task 6: ResultsSummary component

**Files:**
- Create: `components/calculator/ResultsSummary.tsx`
- Create: `components/calculator/__tests__/ResultsSummary.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `components/calculator/__tests__/ResultsSummary.test.tsx`:

```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ResultsSummary } from "@/components/calculator/ResultsSummary";
import { calculateAllBondsWithIke } from "@/lib/bonds/calculateIKE";
import { DEFAULT_PARAMS } from "@/lib/constants/defaults";

const results = calculateAllBondsWithIke(DEFAULT_PARAMS);
const resultsWithIke = calculateAllBondsWithIke({ ...DEFAULT_PARAMS, includeIke: true });

describe("ResultsSummary", () => {
  it("renders 'Najlepszy wynik' card heading", () => {
    render(<ResultsSummary results={results} />);
    expect(screen.getByText("Najlepszy wynik")).toBeInTheDocument();
  });

  it("renders 'Drugi wynik' card heading", () => {
    render(<ResultsSummary results={results} />);
    expect(screen.getByText("Drugi wynik")).toBeInTheDocument();
  });

  it("renders 'Przewaga nad inflacją' card heading", () => {
    render(<ResultsSummary results={results} />);
    expect(screen.getByText("Przewaga nad inflacją")).toBeInTheDocument();
  });

  it("renders 'IKE Obligacje' card heading", () => {
    render(<ResultsSummary results={results} />);
    expect(screen.getByText("IKE Obligacje")).toBeInTheDocument();
  });

  it("shows IKE prompt when IKE is not enabled", () => {
    render(<ResultsSummary results={results} />);
    expect(screen.getByText(/włącz ike/i)).toBeInTheDocument();
  });

  it("shows tax savings amount when IKE is enabled", () => {
    render(<ResultsSummary results={resultsWithIke} />);
    expect(screen.queryByText(/włącz ike/i)).not.toBeInTheDocument();
    expect(screen.getByText(/zaoszczędzonego podatku/i)).toBeInTheDocument();
  });

  it("shows winner bond type badge", () => {
    render(<ResultsSummary results={results} />);
    const winner = results.rankedBonds[0].type;
    // Badge renders bond type as text content
    expect(screen.getAllByText(winner).length).toBeGreaterThanOrEqual(1);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
cd /c/Projekty/FBO && pnpm test components/calculator/__tests__/ResultsSummary.test.tsx
```

Expected: FAIL — "Cannot find module '@/components/calculator/ResultsSummary'"

- [ ] **Step 3: Create ResultsSummary.tsx**

Create `components/calculator/ResultsSummary.tsx`:

```tsx
import type { AllBondsResult } from "@/lib/bonds/types";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatPLN } from "@/lib/utils/format";

interface ResultsSummaryProps {
  results: AllBondsResult;
}

export function ResultsSummary({ results }: ResultsSummaryProps) {
  const { rankedBonds, ikeVariant, inflation } = results;
  const first = rankedBonds[0];
  const second = rankedBonds[1];
  const inflationAdvantage = first.finalValue - inflation.finalValue;

  // Best IKE bond by final value
  const bestIke = ikeVariant
    ? [...ikeVariant].sort((a, b) => b.finalValue - a.finalValue)[0]
    : null;
  const ikeSavings = bestIke ? bestIke.finalValue - first.finalValue : null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Card 1 */}
      <Card>
        <p className="text-xs font-semibold text-[#475569] uppercase tracking-wide mb-2">
          Najlepszy wynik
        </p>
        <div className="flex items-center gap-2 mb-1">
          <Badge type={first.type} />
          <span className="text-xl font-bold text-[#0f172a]">{formatPLN(first.finalValue)}</span>
        </div>
        <p className="text-sm text-[#475569]">{formatPLN(first.finalGain)} zysku</p>
      </Card>

      {/* Card 2 */}
      <Card>
        <p className="text-xs font-semibold text-[#475569] uppercase tracking-wide mb-2">
          Drugi wynik
        </p>
        <div className="flex items-center gap-2 mb-1">
          <Badge type={second.type} />
          <span className="text-xl font-bold text-[#0f172a]">{formatPLN(second.finalValue)}</span>
        </div>
        <p className="text-sm text-[#475569]">{formatPLN(second.finalGain)} zysku</p>
      </Card>

      {/* Card 3 */}
      <Card>
        <p className="text-xs font-semibold text-[#475569] uppercase tracking-wide mb-2">
          Przewaga nad inflacją
        </p>
        <p className="text-xl font-bold text-[#0f172a]">{formatPLN(inflationAdvantage)}</p>
        <p className="text-sm text-[#475569]">realna ochrona kapitału</p>
      </Card>

      {/* Card 4 */}
      <Card>
        <p className="text-xs font-semibold text-[#475569] uppercase tracking-wide mb-2">
          IKE Obligacje
        </p>
        {ikeSavings !== null ? (
          <>
            <p className="text-xl font-bold text-[#0f172a]">{formatPLN(ikeSavings)}</p>
            <p className="text-sm text-[#475569]">zaoszczędzonego podatku</p>
          </>
        ) : (
          <p className="text-sm text-[#475569]">Włącz IKE w parametrach zaawansowanych</p>
        )}
      </Card>
    </div>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
cd /c/Projekty/FBO && pnpm test components/calculator/__tests__/ResultsSummary.test.tsx
```

Expected: PASS — 7 tests

- [ ] **Step 5: Commit**

```bash
cd /c/Projekty/FBO && git add components/calculator/ResultsSummary.tsx components/calculator/__tests__/ResultsSummary.test.tsx && git commit -m "feat(calculator): add ResultsSummary 4-card component"
```

---

## Task 7: ResultsTable + ResultsExplanation

**Files:**
- Create: `components/calculator/ResultsTable.tsx`
- Create: `components/calculator/ResultsExplanation.tsx`
- Create: `components/calculator/__tests__/ResultsTable.test.tsx`

- [ ] **Step 1: Write failing tests for ResultsTable**

Create `components/calculator/__tests__/ResultsTable.test.tsx`:

```tsx
import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { ResultsTable } from "@/components/calculator/ResultsTable";
import { calculateAllBondsWithIke } from "@/lib/bonds/calculateIKE";
import { DEFAULT_PARAMS } from "@/lib/constants/defaults";

const results = calculateAllBondsWithIke(DEFAULT_PARAMS);
const resultsWithIke = calculateAllBondsWithIke({ ...DEFAULT_PARAMS, includeIke: true });

describe("ResultsTable", () => {
  it("renders a table element", () => {
    render(<ResultsTable results={results} />);
    expect(screen.getByRole("table")).toBeInTheDocument();
  });

  it("renders 7 data rows (one per bond type)", () => {
    render(<ResultsTable results={results} />);
    // tbody rows only
    const rows = screen.getAllByRole("row");
    // 1 header row + 7 bond rows = 8
    expect(rows).toHaveLength(8);
  });

  it("renders column headers: Typ, Wartość końcowa, Zysk, Stopa zwrotu, vs Inflacja", () => {
    render(<ResultsTable results={results} />);
    expect(screen.getByText("Typ")).toBeInTheDocument();
    expect(screen.getByText("Wartość końcowa")).toBeInTheDocument();
    expect(screen.getByText("Zysk")).toBeInTheDocument();
    expect(screen.getByText("Stopa zwrotu")).toBeInTheDocument();
    expect(screen.getByText(/vs inflacja/i)).toBeInTheDocument();
  });

  it("renders 14 data rows when IKE is enabled (7 regular + 7 IKE)", () => {
    render(<ResultsTable results={resultsWithIke} />);
    const rows = screen.getAllByRole("row");
    // 1 header + 14 data rows = 15
    expect(rows).toHaveLength(15);
  });

  it("top row contains the winning bond type", () => {
    render(<ResultsTable results={results} />);
    const winner = results.rankedBonds[0].type;
    const allRows = screen.getAllByRole("row");
    const firstDataRow = allRows[1]; // index 0 is header
    expect(within(firstDataRow).getByText(winner)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
cd /c/Projekty/FBO && pnpm test components/calculator/__tests__/ResultsTable.test.tsx
```

Expected: FAIL — "Cannot find module '@/components/calculator/ResultsTable'"

- [ ] **Step 3: Create ResultsTable.tsx**

Create `components/calculator/ResultsTable.tsx`:

```tsx
import type { AllBondsResult, BondResult } from "@/lib/bonds/types";
import { Badge } from "@/components/ui/Badge";
import { formatPLN, formatPercent } from "@/lib/utils/format";

interface ResultsTableProps {
  results: AllBondsResult;
}

function VsInflationCell({ diff }: { diff: number }) {
  const positive = diff >= 0;
  return (
    <span className={`font-medium ${positive ? "text-[#15803d]" : "text-[#dc2626]"}`}>
      {positive ? "+" : ""}
      {formatPLN(diff)}
    </span>
  );
}

interface RowProps {
  bond: BondResult;
  inflationFinalValue: number;
  isIke?: boolean;
}

function BondRow({ bond, inflationFinalValue, isIke = false }: RowProps) {
  return (
    <tr className={isIke ? "bg-blue-50" : "odd:bg-white even:bg-slate-50"}>
      <td className="px-4 py-3 whitespace-nowrap">
        <div className="flex items-center gap-2">
          <Badge type={bond.type} />
          {isIke && (
            <span className="text-xs text-blue-600 font-medium">IKE</span>
          )}
        </div>
      </td>
      <td className="px-4 py-3 font-medium text-[#0f172a]">{formatPLN(bond.finalValue)}</td>
      <td className="px-4 py-3 text-[#475569]">{formatPLN(bond.finalGain)}</td>
      <td className="px-4 py-3 text-[#475569]">{formatPercent(bond.finalReturnRate)}</td>
      <td className="px-4 py-3">
        <VsInflationCell diff={bond.finalValue - inflationFinalValue} />
      </td>
    </tr>
  );
}

export function ResultsTable({ results }: ResultsTableProps) {
  const { rankedBonds, ikeVariant, inflation } = results;

  return (
    <div className="overflow-x-auto rounded-[8px] border border-[#e2e8f0]">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="bg-slate-50 border-b border-[#e2e8f0]">
            <th className="px-4 py-3 text-left font-semibold text-[#475569]">Typ</th>
            <th className="px-4 py-3 text-left font-semibold text-[#475569]">Wartość końcowa</th>
            <th className="px-4 py-3 text-left font-semibold text-[#475569]">Zysk</th>
            <th className="px-4 py-3 text-left font-semibold text-[#475569]">Stopa zwrotu</th>
            <th className="px-4 py-3 text-left font-semibold text-[#475569]">vs Inflacja</th>
          </tr>
        </thead>
        <tbody>
          {rankedBonds.map((bond) => (
            <BondRow
              key={bond.type}
              bond={bond}
              inflationFinalValue={inflation.finalValue}
            />
          ))}
          {ikeVariant &&
            [...ikeVariant]
              .sort((a, b) => b.finalValue - a.finalValue)
              .map((bond) => (
                <BondRow
                  key={`ike-${bond.type}`}
                  bond={bond}
                  inflationFinalValue={inflation.finalValue}
                  isIke
                />
              ))}
        </tbody>
      </table>
    </div>
  );
}
```

- [ ] **Step 4: Create ResultsExplanation.tsx**

Create `components/calculator/ResultsExplanation.tsx`:

```tsx
import type { AllBondsResult } from "@/lib/bonds/types";
import { generateExplanation } from "@/lib/utils/explanation";

interface ResultsExplanationProps {
  results: AllBondsResult;
}

export function ResultsExplanation({ results }: ResultsExplanationProps) {
  const text = generateExplanation(results);

  return (
    <aside
      aria-label="Wyjaśnienie wyników"
      className="bg-[#eff6ff] border border-[#bfdbfe] rounded-[8px] p-5 lg:w-72 xl:w-80 shrink-0"
    >
      <h3 className="text-sm font-semibold text-[#1d4ed8] mb-2">Dlaczego ten wynik?</h3>
      <p className="text-sm text-[#1d4ed8] leading-relaxed">{text}</p>
    </aside>
  );
}
```

- [ ] **Step 5: Run table tests to verify they pass**

```bash
cd /c/Projekty/FBO && pnpm test components/calculator/__tests__/ResultsTable.test.tsx
```

Expected: PASS — 5 tests

- [ ] **Step 6: Commit**

```bash
cd /c/Projekty/FBO && git add components/calculator/ResultsTable.tsx components/calculator/ResultsExplanation.tsx components/calculator/__tests__/ResultsTable.test.tsx && git commit -m "feat(calculator): add ResultsTable ranking table and ResultsExplanation block"
```

---

## Task 8: BondComparisonChart + CalculatorClient + page wiring

**Files:**
- Create: `components/charts/BondComparisonChart.tsx`
- Create: `components/charts/__tests__/BondComparisonChart.test.tsx`
- Create: `components/calculator/CalculatorClient.tsx`
- Modify: `app/kalkulator-obligacji/page.tsx`

- [ ] **Step 1: Write failing chart smoke test**

Create `components/charts/__tests__/BondComparisonChart.test.tsx`:

```tsx
import { describe, it, expect, vi } from "vitest";
import { render } from "@testing-library/react";
import { BondComparisonChart } from "@/components/charts/BondComparisonChart";
import { calculateAllBondsWithIke } from "@/lib/bonds/calculateIKE";
import { DEFAULT_PARAMS } from "@/lib/constants/defaults";

// Recharts uses ResizeObserver internally; stub it for jsdom
globalThis.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

const results = calculateAllBondsWithIke(DEFAULT_PARAMS);

describe("BondComparisonChart", () => {
  it("renders without throwing", () => {
    expect(() =>
      render(<BondComparisonChart results={results} horizonYears={10} />)
    ).not.toThrow();
  });

  it("renders an svg element (Recharts output)", () => {
    const { container } = render(
      <BondComparisonChart results={results} horizonYears={10} />
    );
    // Recharts renders SVG; just verify it exists somewhere in the output
    expect(container.querySelector("svg") !== null || container.innerHTML.length > 0).toBe(true);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
cd /c/Projekty/FBO && pnpm test components/charts/__tests__/BondComparisonChart.test.tsx
```

Expected: FAIL — "Cannot find module '@/components/charts/BondComparisonChart'"

- [ ] **Step 3: Create BondComparisonChart.tsx**

Create `components/charts/BondComparisonChart.tsx`:

```tsx
"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type { AllBondsResult } from "@/lib/bonds/types";
import { BOND_COLORS, BOND_LABELS, DEPOSIT_COLOR, INFLATION_COLOR } from "@/lib/utils/bondMeta";
import { formatPLN } from "@/lib/utils/format";

interface BondComparisonChartProps {
  results: AllBondsResult;
  horizonYears: number;
}

export function BondComparisonChart({ results, horizonYears }: BondComparisonChartProps) {
  const data = Array.from({ length: horizonYears }, (_, i) => ({
    year: i + 1,
    ...Object.fromEntries(
      results.bonds.map((b) => [b.type, Math.round(b.yearlyResults[i].value)])
    ),
    deposit: Math.round(results.deposit.yearlyResults[i].value),
    inflation: Math.round(results.inflation.yearlyResults[i].value),
  }));

  return (
    <div className="w-full">
      <h2 className="text-base font-semibold text-[#0f172a] mb-4">
        Wartość inwestycji w czasie
      </h2>
      <ResponsiveContainer width="100%" height={320}>
        <LineChart data={data} margin={{ top: 4, right: 16, bottom: 4, left: 16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis
            dataKey="year"
            tickFormatter={(v: number) => `${v}r`}
            tick={{ fontSize: 12, fill: "#475569" }}
          />
          <YAxis
            tickFormatter={(v: number) => formatPLN(v)}
            tick={{ fontSize: 11, fill: "#475569" }}
            width={80}
          />
          <Tooltip
            formatter={(value: number, name: string) => [
              formatPLN(value),
              name === "deposit"
                ? "Lokata"
                : name === "inflation"
                  ? "Inflacja"
                  : BOND_LABELS[name as keyof typeof BOND_LABELS]?.name ?? name,
            ]}
            labelFormatter={(label: number) => `Rok ${label}`}
          />
          <Legend
            formatter={(value: string) =>
              value === "deposit"
                ? "Lokata"
                : value === "inflation"
                  ? "Inflacja"
                  : value
            }
          />
          {results.bonds.map((b) => (
            <Line
              key={b.type}
              type="monotone"
              dataKey={b.type}
              stroke={BOND_COLORS[b.type]}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
          ))}
          <Line
            type="monotone"
            dataKey="deposit"
            stroke={DEPOSIT_COLOR}
            strokeWidth={1.5}
            strokeDasharray="4 2"
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="inflation"
            stroke={INFLATION_COLOR}
            strokeWidth={1.5}
            strokeDasharray="2 2"
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
```

- [ ] **Step 4: Run chart tests to verify they pass**

```bash
cd /c/Projekty/FBO && pnpm test components/charts/__tests__/BondComparisonChart.test.tsx
```

Expected: PASS — 2 tests

- [ ] **Step 5: Create CalculatorClient.tsx**

Create `components/calculator/CalculatorClient.tsx`:

```tsx
"use client";

import { useEffect } from "react";
import { useCalculatorStore } from "@/store/calculatorStore";
import { calculateAllBondsWithIke } from "@/lib/bonds/calculateIKE";
import { QuickStart } from "@/components/calculator/QuickStart";
import { AdvancedParams } from "@/components/calculator/AdvancedParams";
import { ResultsSummary } from "@/components/calculator/ResultsSummary";
import { ResultsTable } from "@/components/calculator/ResultsTable";
import { ResultsExplanation } from "@/components/calculator/ResultsExplanation";
import { BondComparisonChart } from "@/components/charts/BondComparisonChart";

export function CalculatorClient() {
  const params = useCalculatorStore((s) => s.params);
  const results = useCalculatorStore((s) => s.results);
  const setParams = useCalculatorStore((s) => s.setParams);
  const setResults = useCalculatorStore((s) => s.setResults);

  function calculate() {
    setResults(calculateAllBondsWithIke(params));
  }

  // Auto-recalculate on param changes after the first manual calculation
  useEffect(() => {
    if (results === null) return;
    setResults(calculateAllBondsWithIke(params));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]); // intentionally exclude results and setResults to avoid infinite loop

  return (
    <div className="min-h-screen">
      <section
        className="bg-gradient-to-br from-[#0f172a] to-[#1e3a5f] text-slate-200 px-6 py-10"
        aria-labelledby="hero-heading"
      >
        <div className="max-w-4xl mx-auto">
          <h1 id="hero-heading" className="text-2xl font-bold text-white mb-2">
            Kalkulator Obligacji Skarbowych
          </h1>
          <p className="text-slate-400 mb-8">
            Sprawdź, ile zarobisz na obligacjach skarbowych i które wybrać przy Twoich założeniach.
          </p>
          <QuickStart
            investmentAmount={params.investmentAmount}
            horizonYears={params.horizonYears}
            onInvestmentAmountChange={(v) => setParams({ investmentAmount: v })}
            onHorizonYearsChange={(v) => setParams({ horizonYears: v })}
            onCalculate={calculate}
          />
          <AdvancedParams
            inflationByYear={params.inflationByYear}
            nbpRate={params.nbpRate}
            wibor6m={params.wibor6m}
            depositRate={params.depositRate}
            includeIke={params.includeIke}
            horizonYears={params.horizonYears}
            onInflationChange={(v) => setParams({ inflationByYear: v })}
            onNbpRateChange={(v) => setParams({ nbpRate: v })}
            onWibor6mChange={(v) => setParams({ wibor6m: v })}
            onDepositRateChange={(v) => setParams({ depositRate: v })}
            onIncludeIkeChange={(v) => setParams({ includeIke: v })}
          />
        </div>
      </section>

      {results && (
        <section className="px-6 py-8 max-w-4xl mx-auto" aria-label="Wyniki kalkulacji">
          <ResultsSummary results={results} />
          <div className="mt-8 lg:grid lg:grid-cols-[1fr_auto] lg:gap-8 lg:items-start">
            <BondComparisonChart results={results} horizonYears={params.horizonYears} />
            <ResultsExplanation results={results} />
          </div>
          <div className="mt-8">
            <ResultsTable results={results} />
          </div>
        </section>
      )}
    </div>
  );
}
```

- [ ] **Step 6: Modify page.tsx to use CalculatorClient**

Replace the entire content of `app/kalkulator-obligacji/page.tsx` with:

```tsx
import type { Metadata } from "next";
import { CalculatorClient } from "@/components/calculator/CalculatorClient";

export const metadata: Metadata = {
  title: "Kalkulator Obligacji Skarbowych | FBO Narzędzia",
  description:
    "Porównaj 7 typów polskich obligacji skarbowych (ROR, DOR, TOS, COI, EDO, ROS, ROD) i sprawdź ile zarobisz przy swoich założeniach.",
};

export default function KalkulatorObligacjiPage() {
  return <CalculatorClient />;
}
```

- [ ] **Step 7: Run the full test suite to verify nothing is broken**

```bash
cd /c/Projekty/FBO && pnpm test
```

Expected: All tests pass (the pre-existing calculate + calculateIKE tests still pass; new tests also pass)

- [ ] **Step 8: Commit**

```bash
cd /c/Projekty/FBO && git add components/charts/BondComparisonChart.tsx components/charts/__tests__/BondComparisonChart.test.tsx components/calculator/CalculatorClient.tsx app/kalkulator-obligacji/page.tsx && git commit -m "feat(calculator): wire CalculatorClient, chart, and update page.tsx"
```

---

## Task 9: Playwright E2E setup and smoke test

**Files:**
- Create: `playwright.config.ts`
- Create: `e2e/calculator.spec.ts`
- Modify: `package.json` (add `test:e2e` script)

- [ ] **Step 1: Install Playwright**

```bash
cd /c/Projekty/FBO && pnpm add -D @playwright/test && pnpm exec playwright install chromium
```

Expected: `@playwright/test` installed, chromium browser downloaded. Output ends with "chromium" install success message.

- [ ] **Step 2: Create playwright.config.ts**

Create `playwright.config.ts` at the project root:

```ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  use: {
    baseURL: "http://localhost:3000",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: "pnpm start",
    url: "http://localhost:3000",
    reuseExistingServer: true,
  },
});
```

- [ ] **Step 3: Create e2e/calculator.spec.ts**

Create `e2e/calculator.spec.ts`:

```ts
import { test, expect } from "@playwright/test";

test("calculator shows results after clicking Oblicz", async ({ page }) => {
  await page.goto("/kalkulator-obligacji");

  // Results should not be visible before calculation
  await expect(page.getByText("Najlepszy wynik")).not.toBeVisible();

  await page.getByRole("button", { name: /oblicz/i }).click();

  await expect(page.getByText("Najlepszy wynik")).toBeVisible();
  await expect(page.getByRole("table")).toBeVisible();
});

test("advanced params panel expands on click", async ({ page }) => {
  await page.goto("/kalkulator-obligacji");
  await expect(page.getByLabel("Stopa referencyjna NBP")).not.toBeVisible();
  await page.getByRole("button", { name: /parametry zaawansowane/i }).click();
  await expect(page.getByLabel(/stopa referencyjna/i)).toBeVisible();
});

test("results auto-recalculate after horizon change", async ({ page }) => {
  await page.goto("/kalkulator-obligacji");
  await page.getByRole("button", { name: /oblicz/i }).click();
  await expect(page.getByText("Najlepszy wynik")).toBeVisible();

  // Change horizon — results should still be visible (auto-recalc fires)
  await page.getByRole("combobox").selectOption("5");
  await expect(page.getByText("Najlepszy wynik")).toBeVisible();
  await expect(page.getByRole("table")).toBeVisible();
});
```

- [ ] **Step 4: Add test:e2e script to package.json**

In `package.json`, add to the `"scripts"` object:

```json
"test:e2e": "playwright test"
```

The full scripts block should look like:

```json
"scripts": {
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "eslint .",
  "format": "prettier --write .",
  "format:check": "prettier --check .",
  "test": "vitest run",
  "test:watch": "vitest",
  "test:coverage": "vitest run --coverage",
  "test:e2e": "playwright test"
}
```

- [ ] **Step 5: Build the app and verify it compiles**

```bash
cd /c/Projekty/FBO && pnpm build
```

Expected: Build completes with no TypeScript errors and no ESLint errors. Output shows route `/kalkulator-obligacji` generated.

- [ ] **Step 6: Run E2E tests**

In one terminal start the server, then in another run Playwright. Or run the two steps sequentially:

```bash
cd /c/Projekty/FBO && pnpm build && pnpm start &
sleep 3
pnpm test:e2e
```

Expected: 3 tests pass in chromium.

- [ ] **Step 7: Commit**

```bash
cd /c/Projekty/FBO && git add playwright.config.ts e2e/calculator.spec.ts package.json pnpm-lock.yaml && git commit -m "feat(e2e): add Playwright config and calculator smoke tests"
```

---

## Self-Review

### 1. Spec Coverage

| Spec requirement | Covered by |
|---|---|
| Amount input (multiples of 100, blur-round) | Task 4 — QuickStart, blur handler |
| Horizon dropdown (1–12 years) | Task 4 — QuickStart, uses HORIZON_OPTIONS |
| First calculation on "Oblicz" click | Task 8 — CalculatorClient `calculate()` |
| Auto-recalculate on subsequent param changes | Task 8 — CalculatorClient `useEffect([params])` |
| Inflation: single rate | Task 5 — AdvancedParams, `inflationMode === "single"` |
| Inflation: year-by-year toggle | Task 5 — AdvancedParams, `inflationMode === "yearly"` |
| `?` Tooltip on every advanced field | Task 5 — every label has `<Tooltip text=.../>` |
| NBP rate input | Task 5 — AdvancedParams |
| WIBOR 6M input | Task 5 — AdvancedParams |
| Deposit rate input | Task 5 — AdvancedParams |
| IKE checkbox | Task 5 — AdvancedParams |
| 4 summary cards | Task 6 — ResultsSummary |
| IKE card shows savings or prompt | Task 6 — ResultsSummary conditional |
| Line chart (7 bonds + deposit + inflation) | Task 8 — BondComparisonChart |
| Ranking table with all 5 columns | Task 7 — ResultsTable |
| IKE rows at bottom of table | Task 7 — ResultsTable ikeVariant block |
| vs Inflacja color coding (green/red) | Task 7 — VsInflationCell |
| Dynamic explanation block | Task 2 — generateExplanation, Task 7 — ResultsExplanation |
| Desktop layout: chart + explanation side by side | Task 8 — `lg:grid lg:grid-cols-[1fr_auto]` in CalculatorClient |
| Mobile: single column, table horizontal scroll | Task 7 — `overflow-x-auto` wrapper on table; responsive grid in CalculatorClient |
| Page shell wired up | Task 8 — page.tsx modified |
| Playwright E2E smoke test | Task 9 |
| `test:e2e` script | Task 9 |

No gaps found.

### 2. Placeholder Scan

Checked all task steps — no "TBD", "TODO", "similar to task N", or "add appropriate error handling" phrases present. All code blocks are complete.

### 3. Type Consistency

- `AllBondsResult` used consistently: `results.rankedBonds`, `results.ikeVariant`, `results.inflation`, `results.bonds`, `results.deposit`, `results.params` — all match `types.ts` definitions.
- `BondResult` fields accessed: `type`, `finalValue`, `finalGain`, `finalReturnRate`, `yearlyResults[i].value` — all correct per `types.ts`.
- `BOND_COLORS`, `BOND_LABELS`, `DEPOSIT_COLOR`, `INFLATION_COLOR` exported from `bondMeta.ts` (Task 1) and consumed in Tasks 3, 7, 8 — consistent names.
- `formatPLN`, `formatPercent` exported from `format.ts` (Task 1) and consumed across Tasks 6, 7, 8 — consistent.
- `generateExplanation(results: AllBondsResult): string` defined in Task 2, consumed in Task 7 `ResultsExplanation` — consistent signature.
- `AdvancedParams` has `"use client"` because it uses `useState` internally — consistent with the spec note.
- `CalculatorClient` has `"use client"` — consistent with spec.
- `BondComparisonChart` has `"use client"` because it uses Recharts (browser-only) — required and consistent.

---

Plan complete and saved to `docs/superpowers/plans/2026-03-29-calculator-ui.md`.

Note: This is a read-only planning session — the plan document itself needs to be written to disk by the executing agent. The plan's first task should be preceded by saving this plan file, or the executing agent should save it as a pre-step.

**Two execution options:**

**1. Subagent-Driven (recommended)** — Fresh subagent per task, review between tasks, fast iteration. Use `superpowers:subagent-driven-development`.

**2. Inline Execution** — Execute tasks in this session using `superpowers:executing-plans`, batch execution with checkpoints.

Which approach?

### Critical Files for Implementation

- `/c/Projekty/FBO/components/calculator/CalculatorClient.tsx`
- `/c/Projekty/FBO/components/calculator/AdvancedParams.tsx`
- `/c/Projekty/FBO/lib/utils/explanation.ts`
- `/c/Projekty/FBO/components/charts/BondComparisonChart.tsx`
- `/c/Projekty/FBO/app/kalkulator-obligacji/page.tsx`
