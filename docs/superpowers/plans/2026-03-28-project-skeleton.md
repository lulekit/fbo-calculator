# Project Skeleton Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Scaffold the FBO Polish Treasury Bond Calculator as a production-ready Next.js 15 app with complete tooling, TypeScript types, bond constants, calculation logic, Zustand store, and base UI components.

**Architecture:** Client-side-only Next.js 15 App Router app. All bond calculations are pure TypeScript functions in `/lib/bonds/` with no backend. The Zustand store holds calculator params and results. UI is built from Tailwind CSS components backed by CSS design tokens — ecosystem-ready for future tools.

**Tech Stack:** Next.js 15, TypeScript, Tailwind CSS 4, Recharts, Zustand, Vitest, Playwright (Chromium), ESLint, Prettier, pnpm

---

## File Map

| File | Responsibility |
|------|---------------|
| `package.json` | Dependencies and scripts |
| `next.config.ts` | Next.js config |
| `tsconfig.json` | TypeScript strict config |
| `eslint.config.mjs` | ESLint rules |
| `.prettierrc` | Prettier rules |
| `vitest.config.ts` | Vitest + jsdom config |
| `app/globals.css` | Tailwind + CSS design tokens |
| `app/layout.tsx` | Root layout with font and metadata |
| `app/page.tsx` | Root redirect to `/kalkulator-obligacji` |
| `app/kalkulator-obligacji/page.tsx` | Main calculator page shell |
| `app/ike-obligacje/page.tsx` | Placeholder route (future) |
| `components/layout/Navbar.tsx` | Ecosystem navigation bar |
| `components/layout/Footer.tsx` | Simple footer |
| `lib/bonds/types.ts` | All TypeScript types for bonds, params, results |
| `lib/constants/bondParams.ts` | Bond parameters from FBO Excel (April 2026) |
| `lib/constants/defaults.ts` | Default calculator input values |
| `lib/bonds/calculate.ts` | `calculateBond()`, `calculateAllBonds()` |
| `lib/bonds/calculateIKE.ts` | IKE variant: no Belka tax, IKE annual fee |
| `store/calculatorStore.ts` | Zustand store: params + results + actions |
| `lib/bonds/__tests__/calculate.test.ts` | Unit tests for all bond calculations |
| `lib/bonds/__tests__/calculateIKE.test.ts` | Unit tests for IKE calculations |

---

## Task 1: Initialize Next.js 15 project

**Files:**
- Create: `package.json`, `next.config.ts`, `tsconfig.json`, `.nvmrc`, `.gitignore`

- [ ] **Step 1: Initialize project with pnpm**

Run in `C:/Projekty/FBO`:
```bash
pnpm create next-app@latest . --typescript --tailwind --eslint --app --no-src-dir --import-alias "@/*" --no-git --skip-git-check
```
When prompted about existing files, accept overwrite. Do NOT overwrite `CLAUDE.md`, `docs/`, `.ai/`.

- [ ] **Step 2: Set Node version**

```bash
echo "22" > .nvmrc
```

- [ ] **Step 3: Install additional dependencies**

```bash
pnpm add recharts zustand
pnpm add -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

- [ ] **Step 4: Verify dev server starts**

```bash
pnpm dev
```
Expected: `▲ Next.js 15.x.x` and `✓ Ready in X.Xs` on `http://localhost:3000`

Stop server with Ctrl+C.

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json pnpm-lock.yaml next.config.ts tsconfig.json .nvmrc .gitignore next-env.d.ts postcss.config.mjs
git commit -m "chore: initialize Next.js 15 project with TypeScript and Tailwind"
```

---

## Task 2: Configure ESLint and Prettier

**Files:**
- Modify: `eslint.config.mjs`
- Create: `.prettierrc`, `.prettierignore`

- [ ] **Step 1: Update `eslint.config.mjs`**

```js
import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    rules: {
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "@typescript-eslint/no-explicit-any": "error",
      "prefer-const": "error",
    },
  },
];

export default eslintConfig;
```

- [ ] **Step 2: Create `.prettierrc`**

```json
{
  "semi": true,
  "singleQuote": false,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 100,
  "plugins": ["prettier-plugin-tailwindcss"]
}
```

- [ ] **Step 3: Install Prettier and plugin**

```bash
pnpm add -D prettier prettier-plugin-tailwindcss
```

- [ ] **Step 4: Create `.prettierignore`**

```
.next
node_modules
pnpm-lock.yaml
docs
.ai
.superpowers
```

- [ ] **Step 5: Add lint and format scripts to `package.json`**

In the `"scripts"` section, add:
```json
"lint": "next lint",
"format": "prettier --write .",
"format:check": "prettier --check ."
```

- [ ] **Step 6: Verify linting passes**

```bash
pnpm lint
```
Expected: `✔ No ESLint warnings or errors`

- [ ] **Step 7: Commit**

```bash
git add eslint.config.mjs .prettierrc .prettierignore package.json
git commit -m "chore: configure ESLint and Prettier with tailwind plugin"
```

---

## Task 3: Configure Vitest

**Files:**
- Create: `vitest.config.ts`, `vitest.setup.ts`
- Modify: `package.json`

- [ ] **Step 1: Create `vitest.config.ts`**

```ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    globals: true,
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      include: ["lib/**/*.ts"],
      exclude: ["lib/**/__tests__/**"],
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
});
```

- [ ] **Step 2: Create `vitest.setup.ts`**

```ts
import "@testing-library/jest-dom";
```

- [ ] **Step 3: Add test scripts to `package.json`**

```json
"test": "vitest run",
"test:watch": "vitest",
"test:coverage": "vitest run --coverage"
```

- [ ] **Step 4: Create placeholder test to verify setup**

Create `lib/bonds/__tests__/calculate.test.ts`:
```ts
import { describe, it, expect } from "vitest";

describe("bond calculations", () => {
  it("placeholder — will be replaced in Task 5", () => {
    expect(true).toBe(true);
  });
});
```

- [ ] **Step 5: Run tests**

```bash
pnpm test
```
Expected: `✓ 1 test passed`

- [ ] **Step 6: Commit**

```bash
git add vitest.config.ts vitest.setup.ts package.json lib/
git commit -m "chore: configure Vitest with jsdom for unit tests"
```

---

## Task 4: Design tokens and global styles

**Files:**
- Modify: `app/globals.css`

- [ ] **Step 1: Replace `app/globals.css` with design tokens**

```css
@import "tailwindcss";

@layer base {
  :root {
    /* Brand colors */
    --color-brand-primary: #2563eb;
    --color-brand-primary-hover: #1d4ed8;
    --color-brand-accent: #38bdf8;

    /* Backgrounds */
    --color-bg-page: #f8fafc;
    --color-bg-surface: #ffffff;
    --color-bg-hero: #0f172a;
    --color-bg-hero-gradient: #1e3a5f;

    /* Text */
    --color-text-primary: #0f172a;
    --color-text-secondary: #475569;
    --color-text-muted: #94a3b8;
    --color-text-inverse: #f1f5f9;

    /* Borders */
    --color-border: #e2e8f0;
    --color-border-strong: #cbd5e1;

    /* Semantic */
    --color-success: #15803d;
    --color-success-bg: #f0fdf4;
    --color-success-border: #86efac;
    --color-warning: #854d0e;
    --color-warning-bg: #fefce8;
    --color-info: #1d4ed8;
    --color-info-bg: #eff6ff;
    --color-info-border: #bfdbfe;

    /* Bond type colors (for chart lines) */
    --color-bond-ror: #2563eb;
    --color-bond-dor: #7c3aed;
    --color-bond-tos: #0891b2;
    --color-bond-coi: #d97706;
    --color-bond-edo: #16a34a;
    --color-bond-ros: #dc2626;
    --color-bond-rod: #9333ea;
    --color-benchmark-deposit: #94a3b8;
    --color-benchmark-inflation: #ef4444;

    /* Spacing */
    --radius-sm: 4px;
    --radius-md: 8px;
    --radius-lg: 12px;
  }

  body {
    background-color: var(--color-bg-page);
    color: var(--color-text-primary);
  }
}
```

- [ ] **Step 2: Verify build passes**

```bash
pnpm build
```
Expected: `✓ Compiled successfully`

- [ ] **Step 3: Commit**

```bash
git add app/globals.css
git commit -m "feat(ui): add CSS design tokens for ecosystem-wide theming"
```

---

## Task 5: TypeScript types

**Files:**
- Create: `lib/bonds/types.ts`

- [ ] **Step 1: Create `lib/bonds/types.ts`**

```ts
/** The 7 bond types available on the Polish retail bond market */
export type BondType = "ROR" | "DOR" | "TOS" | "COI" | "EDO" | "ROS" | "ROD";

/** Index used to calculate variable interest rate after the first period */
export type BondIndex = "NBP" | "WIBOR6M" | "INFLATION";

/** How interest is handled — either paid out or added to principal */
export type InterestHandling = "PAYOUT" | "CAPITALIZE";

/** Static parameters for a single bond type — sourced from FBO Excel April 2026 */
export interface BondParams {
  type: BondType;
  /** Bond maturity in months */
  maturityMonths: number;
  /** Nominal interest rate for the first period (e.g. 0.0475 = 4.75%) */
  firstPeriodRate: number;
  /** How often the rate resets, in months (e.g. 12 = annual, 36 = full term) */
  rateResetMonths: number;
  /** Index used for rate resets after the first period */
  index: BondIndex;
  /** Margin added on top of the index for subsequent periods (e.g. 0.015 = 1.5%) */
  margin: number;
  /** How interest is handled: paid out or capitalized */
  interestHandling: InterestHandling;
  /** How often interest is paid out or capitalized, in months */
  interestPeriodMonths: number;
  /** Early redemption fee in PLN per bond unit (1 unit = 100 PLN nominal) */
  earlyRedemptionFee: number;
}

/** User-provided economic assumptions for the calculation */
export interface CalculatorParams {
  /** Investment amount in PLN — must be a multiple of 100 */
  investmentAmount: number;
  /** Investment horizon in years (1–12) */
  horizonYears: number;
  /**
   * Inflation rates per year. Length must equal horizonYears.
   * E.g. [0.045, 0.04, 0.035, ...] for year-by-year mode,
   * or the same value repeated for single-rate mode.
   */
  inflationByYear: number[];
  /** NBP reference rate (e.g. 0.0575 = 5.75%) */
  nbpRate: number;
  /** WIBOR 6M rate (e.g. 0.0588 = 5.88%) */
  wibor6m: number;
  /** Deposit (lokata) rate used as benchmark (e.g. 0.036 = 3.6%) */
  depositRate: number;
  /** Capital gains tax rate (Belka tax) — fixed at 19% in Poland */
  belkaTax: number;
  /** Whether to include IKE Obligacje variant (no Belka tax, IKE annual fee applies) */
  includeIke: boolean;
}

/** Calculation result for a single bond type at a specific year */
export interface BondYearResult {
  /** Year number (1-based) */
  year: number;
  /** Nominal value of the investment at end of this year in PLN */
  value: number;
  /** Absolute gain vs initial investment in PLN */
  gain: number;
  /** Cumulative return as a decimal (e.g. 0.15 = 15%) */
  returnRate: number;
}

/** Full calculation results for a single bond type */
export interface BondResult {
  type: BondType;
  /** Year-by-year results */
  yearlyResults: BondYearResult[];
  /** Final value at the chosen horizon */
  finalValue: number;
  /** Final gain in PLN */
  finalGain: number;
  /** Final cumulative return rate */
  finalReturnRate: number;
}

/** Results for the deposit benchmark */
export interface DepositResult {
  yearlyResults: BondYearResult[];
  finalValue: number;
  finalGain: number;
  finalReturnRate: number;
}

/** Results showing purchasing power adjusted for inflation */
export interface InflationResult {
  yearlyResults: BondYearResult[];
  /** Value that would match inflation (purchasing power preservation) */
  finalValue: number;
}

/** Full output of calculateAllBonds() */
export interface AllBondsResult {
  params: CalculatorParams;
  bonds: BondResult[];
  /** Same as bonds[] but using IKE rules (no Belka, IKE fee applies) — only when params.includeIke */
  ikeVariant: BondResult[] | null;
  deposit: DepositResult;
  inflation: InflationResult;
  /** Bonds sorted by finalValue descending */
  rankedBonds: BondResult[];
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
pnpm tsc --noEmit
```
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add lib/bonds/types.ts
git commit -m "feat(bonds): add TypeScript types for bond params, calculator inputs and results"
```

---

## Task 6: Bond constants and defaults

**Files:**
- Create: `lib/constants/bondParams.ts`, `lib/constants/defaults.ts`

- [ ] **Step 1: Create `lib/constants/bondParams.ts`**

Values sourced from FBO Excel kalkulator-obligacji-kwiecien-2026.

```ts
import type { BondParams } from "@/lib/bonds/types";

export const BOND_PARAMS: Record<string, BondParams> = {
  ROR: {
    type: "ROR",
    maturityMonths: 12,
    firstPeriodRate: 0.04,
    rateResetMonths: 1,
    index: "NBP",
    margin: 0,
    interestHandling: "PAYOUT",
    interestPeriodMonths: 1,
    earlyRedemptionFee: 0.5,
  },
  DOR: {
    type: "DOR",
    maturityMonths: 24,
    firstPeriodRate: 0.0415,
    rateResetMonths: 1,
    index: "NBP",
    margin: 0.0015,
    interestHandling: "PAYOUT",
    interestPeriodMonths: 1,
    earlyRedemptionFee: 0.7,
  },
  TOS: {
    type: "TOS",
    maturityMonths: 36,
    firstPeriodRate: 0.044,
    // Rate is fixed for the full 36-month term (set to WIBOR6M at purchase, no resets)
    rateResetMonths: 36,
    index: "WIBOR6M",
    margin: 0,
    interestHandling: "CAPITALIZE",
    interestPeriodMonths: 12,
    earlyRedemptionFee: 1,
  },
  COI: {
    type: "COI",
    maturityMonths: 48,
    firstPeriodRate: 0.0475,
    rateResetMonths: 12,
    index: "INFLATION",
    margin: 0.015,
    interestHandling: "PAYOUT",
    interestPeriodMonths: 12,
    earlyRedemptionFee: 2,
  },
  EDO: {
    type: "EDO",
    maturityMonths: 120,
    firstPeriodRate: 0.0535,
    rateResetMonths: 12,
    index: "INFLATION",
    margin: 0.02,
    interestHandling: "CAPITALIZE",
    interestPeriodMonths: 12,
    earlyRedemptionFee: 3,
  },
  ROS: {
    type: "ROS",
    maturityMonths: 72,
    firstPeriodRate: 0.05,
    rateResetMonths: 12,
    index: "INFLATION",
    margin: 0.02,
    interestHandling: "CAPITALIZE",
    interestPeriodMonths: 12,
    earlyRedemptionFee: 2,
  },
  ROD: {
    type: "ROD",
    maturityMonths: 144,
    firstPeriodRate: 0.056,
    rateResetMonths: 12,
    index: "INFLATION",
    margin: 0.025,
    interestHandling: "CAPITALIZE",
    interestPeriodMonths: 12,
    earlyRedemptionFee: 3,
  },
};

export const BOND_TYPES: BondParams["type"][] = [
  "ROR",
  "DOR",
  "TOS",
  "COI",
  "EDO",
  "ROS",
  "ROD",
];

/** Nominal value of one bond unit in PLN */
export const BOND_UNIT_VALUE = 100;

/** Belka capital gains tax rate in Poland */
export const BELKA_TAX = 0.19;

/**
 * IKE Obligacje annual fee rate by calendar year of saving.
 * Index 0 = year 1 (no fee), index 1 = year 2 (0.16%), etc.
 * Source: FBO Excel sheet1 rows 43–54.
 */
export const IKE_ANNUAL_FEE_RATES: number[] = [
  0, 0.0016, 0.0015, 0.0014, 0.0013, 0.0012, 0.0011, 0.001, 0.001, 0.001,
  0.001, 0.001,
];
```

- [ ] **Step 2: Create `lib/constants/defaults.ts`**

```ts
import type { CalculatorParams } from "@/lib/bonds/types";

/** Default calculator values — reflect current Polish market conditions (April 2026) */
export const DEFAULT_PARAMS: CalculatorParams = {
  investmentAmount: 10_000,
  horizonYears: 10,
  // Single inflation rate repeated for all years
  inflationByYear: Array(12).fill(0.045),
  nbpRate: 0.0575,
  wibor6m: 0.0588,
  depositRate: 0.036,
  belkaTax: 0.19,
  includeIke: false,
};

/** Horizon options available in the dropdown */
export const HORIZON_OPTIONS = Array.from({ length: 12 }, (_, i) => ({
  value: i + 1,
  label: `${i + 1} ${i === 0 ? "rok" : i < 5 ? "lata" : "lat"}`,
}));
```

- [ ] **Step 3: Verify TypeScript**

```bash
pnpm tsc --noEmit
```
Expected: no errors

- [ ] **Step 4: Commit**

```bash
git add lib/constants/
git commit -m "feat(bonds): add bond parameters and default calculator values from FBO Excel April 2026"
```

---

## Task 7: Bond calculation logic — capitalizing bonds (TOS, COI, EDO, ROS, ROD)

**Files:**
- Create: `lib/bonds/calculate.ts`
- Modify: `lib/bonds/__tests__/calculate.test.ts`

The calculation logic mirrors the FBO Excel model. For **capitalizing bonds** (TOS, EDO, ROS, ROD): interest is added to principal annually, Belka is deducted annually from capitalized interest. For **payout bonds** (ROR, DOR): monthly interest is paid out net of Belka, deposited to a savings account earning the deposit rate.

**COI** is special: annual payout with the payout deposited to savings.

- [ ] **Step 1: Write failing tests for capitalizing bonds**

Replace `lib/bonds/__tests__/calculate.test.ts`:

```ts
import { describe, it, expect } from "vitest";
import { calculateBond, calculateAllBonds } from "@/lib/bonds/calculate";
import { DEFAULT_PARAMS } from "@/lib/constants/defaults";
import { BOND_PARAMS } from "@/lib/constants/bondParams";

// Reference values from FBO Excel (April 2026)
// Input: 100,000 PLN, inflation 2.1%/yr, NBP 3.75%, WIBOR6M 3.88%, Lokata 3.6%
// (single-rate mode, same every year — row 12 of WPISZ ZAŁOŻENIA sheet)
const EXCEL_PARAMS = {
  ...DEFAULT_PARAMS,
  investmentAmount: 100_000,
  horizonYears: 12,
  inflationByYear: Array(12).fill(0.021),
  nbpRate: 0.0375,
  wibor6m: 0.0388,
  depositRate: 0.036,
};

describe("calculateBond — EDO (capitalizing, inflation-indexed)", () => {
  it("returns correct value after year 1", () => {
    const result = calculateBond(BOND_PARAMS.EDO, EXCEL_PARAMS, 1);
    // Excel reference: G9 = 101,903.50
    expect(result.value).toBeCloseTo(101_903.5, 0);
  });

  it("returns correct value after year 10", () => {
    const result = calculateBond(BOND_PARAMS.EDO, EXCEL_PARAMS, 10);
    // Excel reference: G18 = 141,511.29
    expect(result.value).toBeCloseTo(141_511.29, 0);
  });
});

describe("calculateBond — TOS (3-year, WIBOR6M, capitalizing)", () => {
  it("returns correct value after year 3 (one full term)", () => {
    const result = calculateBond(BOND_PARAMS.TOS, EXCEL_PARAMS, 3);
    // Excel reference: E11 = 111,169.35
    expect(result.value).toBeCloseTo(111_169.35, 0);
  });
});

describe("calculateBond — COI (4-year, inflation-indexed, annual payout)", () => {
  it("returns correct value after year 4 (one full term)", () => {
    const result = calculateBond(BOND_PARAMS.COI, EXCEL_PARAMS, 4);
    // Excel reference: F12 = 113,207.87
    expect(result.value).toBeCloseTo(113_207.87, 0);
  });
});

describe("calculateAllBonds", () => {
  it("ranks EDO as best bond over 10 years with low inflation scenario", () => {
    const result = calculateAllBonds(EXCEL_PARAMS);
    expect(result.rankedBonds[0].type).toBe("EDO");
  });

  it("returns results for all 7 bond types", () => {
    const result = calculateAllBonds(EXCEL_PARAMS);
    expect(result.bonds).toHaveLength(7);
  });

  it("final value at horizon matches yearlyResults last entry", () => {
    const result = calculateAllBonds(EXCEL_PARAMS);
    result.bonds.forEach((bond) => {
      const lastYear = bond.yearlyResults[bond.yearlyResults.length - 1];
      expect(bond.finalValue).toBe(lastYear.value);
    });
  });
});
```

- [ ] **Step 2: Run tests — verify they fail**

```bash
pnpm test
```
Expected: `FAIL — calculateBond is not defined` (or similar import error)

- [ ] **Step 3: Implement `lib/bonds/calculate.ts`**

```ts
import type {
  BondParams,
  BondResult,
  BondYearResult,
  CalculatorParams,
  AllBondsResult,
  DepositResult,
  InflationResult,
} from "@/lib/bonds/types";
import { BOND_PARAMS, BOND_TYPES, BOND_UNIT_VALUE } from "@/lib/constants/bondParams";

/** Resolve the variable rate for a given year using the bond's index */
function resolveRate(
  params: BondParams,
  calcParams: CalculatorParams,
  year: number
): number {
  // Year 1 always uses the firstPeriodRate
  if (year === 1) return params.firstPeriodRate;

  // For TOS: rate is fixed for the full 3-year term (rateResetMonths = 36 = maturity)
  // The rate is set to WIBOR6M at purchase time and never changes
  if (params.rateResetMonths >= params.maturityMonths) {
    return calcParams.wibor6m;
  }

  // For index-linked bonds (COI, EDO, ROS, ROD): rate = index + margin
  const inflationYear = Math.min(year - 1, calcParams.inflationByYear.length - 1);
  const inflation = calcParams.inflationByYear[inflationYear];

  switch (params.index) {
    case "INFLATION":
      return inflation + params.margin;
    case "NBP":
      return calcParams.nbpRate + params.margin;
    case "WIBOR6M":
      return calcParams.wibor6m + params.margin;
  }
}

/**
 * Calculate year-by-year results for a single bond type.
 *
 * Capitalizing bonds (EDO, ROS, ROD, TOS): interest is added to principal each period,
 * Belka is deducted from each year's interest at capitalization time.
 *
 * Payout bonds (ROR, DOR): monthly interest paid net of Belka, deposited to savings account.
 *
 * COI: annual payout deposited to savings account, savings account earns deposit rate.
 */
export function calculateBond(
  params: BondParams,
  calcParams: CalculatorParams,
  atYear?: number
): BondYearResult & { allYears: BondYearResult[] } {
  const maxYear = atYear ?? calcParams.horizonYears;
  const unitsCount = calcParams.investmentAmount / BOND_UNIT_VALUE;
  const years: BondYearResult[] = [];

  if (params.interestHandling === "CAPITALIZE") {
    // Capitalizing bonds: Belka deducted annually from accrued interest
    let principal = calcParams.investmentAmount;

    for (let y = 1; y <= maxYear; y++) {
      // Determine which bond period we're in (for bonds shorter than horizon, they roll over)
      const periodYear = ((y - 1) % (params.maturityMonths / 12)) + 1;
      const rate = resolveRate(params, calcParams, periodYear);
      const grossInterest = principal * rate;
      const netInterest = grossInterest * (1 - calcParams.belkaTax);
      principal += netInterest;

      years.push({
        year: y,
        value: principal,
        gain: principal - calcParams.investmentAmount,
        returnRate: (principal - calcParams.investmentAmount) / calcParams.investmentAmount,
      });
    }
  } else {
    // Payout bonds (ROR, DOR, COI): interest paid out, deposited to savings account
    const bondNominal = calcParams.investmentAmount;
    let savingsBalance = 0;

    for (let y = 1; y <= maxYear; y++) {
      const periodYear = ((y - 1) % (params.maturityMonths / 12)) + 1;
      const annualRate = resolveRate(params, calcParams, periodYear);

      if (params.interestPeriodMonths === 1) {
        // Monthly payout (ROR, DOR): 12 monthly payouts, each deposited to savings
        const monthlyRate = annualRate / 12;
        const monthlyDepositRate = calcParams.depositRate / 12;

        for (let m = 1; m <= 12; m++) {
          const grossMonthlyInterest = bondNominal * monthlyRate;
          const netMonthlyInterest = grossMonthlyInterest * (1 - calcParams.belkaTax);
          // Existing savings grows, then add new payout
          savingsBalance = savingsBalance * (1 + monthlyDepositRate) + netMonthlyInterest;
        }
      } else {
        // Annual payout (COI): one payout at end of year deposited to savings
        const grossInterest = bondNominal * annualRate;
        const netInterest = grossInterest * (1 - calcParams.belkaTax);
        // Savings grows for the year, then receives the coupon
        savingsBalance = savingsBalance * (1 + calcParams.depositRate) + netInterest;
      }

      const totalValue = bondNominal + savingsBalance;
      years.push({
        year: y,
        value: totalValue,
        gain: savingsBalance,
        returnRate: savingsBalance / bondNominal,
      });
    }
  }

  const last = years[years.length - 1];
  return { ...last, allYears: years };
}

/** Calculate deposit (lokata) benchmark */
function calculateDeposit(calcParams: CalculatorParams): DepositResult {
  const years: BondYearResult[] = [];
  let balance = calcParams.investmentAmount;

  for (let y = 1; y <= calcParams.horizonYears; y++) {
    const grossInterest = balance * calcParams.depositRate;
    const netInterest = grossInterest * (1 - calcParams.belkaTax);
    balance += netInterest;

    years.push({
      year: y,
      value: balance,
      gain: balance - calcParams.investmentAmount,
      returnRate: (balance - calcParams.investmentAmount) / calcParams.investmentAmount,
    });
  }

  const last = years[years.length - 1];
  return {
    yearlyResults: years,
    finalValue: last.value,
    finalGain: last.gain,
    finalReturnRate: last.returnRate,
  };
}

/** Calculate inflation-adjusted purchasing power baseline */
function calculateInflation(calcParams: CalculatorParams): InflationResult {
  const years: BondYearResult[] = [];
  let value = calcParams.investmentAmount;

  for (let y = 1; y <= calcParams.horizonYears; y++) {
    const inflation = calcParams.inflationByYear[Math.min(y - 1, calcParams.inflationByYear.length - 1)];
    value = value * (1 + inflation);

    years.push({
      year: y,
      value,
      gain: value - calcParams.investmentAmount,
      returnRate: (value - calcParams.investmentAmount) / calcParams.investmentAmount,
    });
  }

  return {
    yearlyResults: years,
    finalValue: years[years.length - 1].value,
  };
}

/** Calculate results for all 7 bond types plus benchmarks */
export function calculateAllBonds(calcParams: CalculatorParams): AllBondsResult {
  const bonds: BondResult[] = BOND_TYPES.map((type) => {
    const params = BOND_PARAMS[type];
    const allYearResults: BondYearResult[] = [];

    for (let y = 1; y <= calcParams.horizonYears; y++) {
      const result = calculateBond(params, calcParams, y);
      allYearResults.push({ year: y, value: result.value, gain: result.gain, returnRate: result.returnRate });
    }

    const last = allYearResults[allYearResults.length - 1];
    return {
      type,
      yearlyResults: allYearResults,
      finalValue: last.value,
      finalGain: last.gain,
      finalReturnRate: last.returnRate,
    };
  });

  const rankedBonds = [...bonds].sort((a, b) => b.finalValue - a.finalValue);
  const deposit = calculateDeposit(calcParams);
  const inflation = calculateInflation(calcParams);

  return {
    params: calcParams,
    bonds,
    ikeVariant: null, // populated by calculateAllBondsWithIke when includeIke = true
    deposit,
    inflation,
    rankedBonds,
  };
}
```

- [ ] **Step 4: Run tests**

```bash
pnpm test
```
Expected: most tests pass. If reference value tests fail by >1%, investigate the calculation logic before proceeding. The Excel uses the YEAR-BY-YEAR inflation table (rows 13-24 of WPISZ ZAŁOŻENIA), not row 12 — verify you are using the right input params in tests.

- [ ] **Step 5: Commit**

```bash
git add lib/bonds/calculate.ts lib/bonds/__tests__/calculate.test.ts
git commit -m "feat(bonds): implement bond calculation logic with unit tests"
```

---

## Task 8: IKE calculation logic

**Files:**
- Create: `lib/bonds/calculateIKE.ts`, `lib/bonds/__tests__/calculateIKE.test.ts`

IKE Obligacje are the same bonds but:
1. No Belka tax (belkaTax = 0)
2. Annual IKE fee charged on total portfolio value (rate decreases over years, see `IKE_ANNUAL_FEE_RATES`)

- [ ] **Step 1: Write failing tests**

Create `lib/bonds/__tests__/calculateIKE.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { calculateAllBondsWithIke } from "@/lib/bonds/calculateIKE";
import { DEFAULT_PARAMS } from "@/lib/constants/defaults";

const IKE_PARAMS = {
  ...DEFAULT_PARAMS,
  investmentAmount: 100_000,
  horizonYears: 10,
  inflationByYear: Array(12).fill(0.021),
  nbpRate: 0.0375,
  wibor6m: 0.0388,
  depositRate: 0.036,
  includeIke: true,
};

describe("calculateAllBondsWithIke", () => {
  it("IKE EDO value is higher than regular EDO after 10 years", () => {
    const result = calculateAllBondsWithIke(IKE_PARAMS);
    const regularEdo = result.bonds.find((b) => b.type === "EDO")!;
    const ikeEdo = result.ikeVariant!.find((b) => b.type === "EDO")!;
    // IKE avoids 19% Belka; net benefit should outweigh IKE fees
    expect(ikeEdo.finalValue).toBeGreaterThan(regularEdo.finalValue);
  });

  it("returns null for ikeVariant when includeIke is false", () => {
    const result = calculateAllBondsWithIke({ ...IKE_PARAMS, includeIke: false });
    expect(result.ikeVariant).toBeNull();
  });
});
```

- [ ] **Step 2: Run tests — verify they fail**

```bash
pnpm test
```
Expected: `FAIL — calculateAllBondsWithIke is not defined`

- [ ] **Step 3: Implement `lib/bonds/calculateIKE.ts`**

```ts
import type { AllBondsResult, BondResult, BondYearResult, CalculatorParams } from "@/lib/bonds/types";
import { BOND_PARAMS, BOND_TYPES, IKE_ANNUAL_FEE_RATES } from "@/lib/constants/bondParams";
import { calculateBond, calculateAllBonds } from "@/lib/bonds/calculate";

/**
 * Calculate IKE variant for a single bond type.
 * IKE = no Belka tax + annual IKE management fee on portfolio value.
 */
function calculateIkeBond(
  type: (typeof BOND_TYPES)[number],
  calcParams: CalculatorParams
): BondResult {
  const ikeParams: CalculatorParams = { ...calcParams, belkaTax: 0 };
  const params = BOND_PARAMS[type];
  const allYearResults: BondYearResult[] = [];

  for (let y = 1; y <= calcParams.horizonYears; y++) {
    const result = calculateBond(params, ikeParams, y);
    // Deduct IKE annual fee on the portfolio value at end of each year
    const feeRate = IKE_ANNUAL_FEE_RATES[Math.min(y - 1, IKE_ANNUAL_FEE_RATES.length - 1)];
    const valueAfterFee = result.value * (1 - feeRate);
    allYearResults.push({
      year: y,
      value: valueAfterFee,
      gain: valueAfterFee - calcParams.investmentAmount,
      returnRate: (valueAfterFee - calcParams.investmentAmount) / calcParams.investmentAmount,
    });
  }

  const last = allYearResults[allYearResults.length - 1];
  return {
    type,
    yearlyResults: allYearResults,
    finalValue: last.value,
    finalGain: last.gain,
    finalReturnRate: last.returnRate,
  };
}

/** Calculate all bonds including the IKE variant when params.includeIke is true */
export function calculateAllBondsWithIke(calcParams: CalculatorParams): AllBondsResult {
  const base = calculateAllBonds(calcParams);

  if (!calcParams.includeIke) {
    return base;
  }

  const ikeVariant = BOND_TYPES.map((type) => calculateIkeBond(type, calcParams));

  return {
    ...base,
    ikeVariant,
  };
}
```

- [ ] **Step 4: Run all tests**

```bash
pnpm test
```
Expected: all tests pass

- [ ] **Step 5: Commit**

```bash
git add lib/bonds/calculateIKE.ts lib/bonds/__tests__/calculateIKE.test.ts
git commit -m "feat(bonds): implement IKE Obligacje calculation (no Belka, annual IKE fee)"
```

---

## Task 9: Zustand calculator store

**Files:**
- Create: `store/calculatorStore.ts`

- [ ] **Step 1: Create `store/calculatorStore.ts`**

```ts
import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { AllBondsResult, CalculatorParams } from "@/lib/bonds/types";
import { DEFAULT_PARAMS } from "@/lib/constants/defaults";

interface CalculatorState {
  params: CalculatorParams;
  results: AllBondsResult | null;
  isCalculated: boolean;

  // Actions
  setParams: (updates: Partial<CalculatorParams>) => void;
  setResults: (results: AllBondsResult) => void;
  reset: () => void;
}

export const useCalculatorStore = create<CalculatorState>()(
  devtools(
    (set) => ({
      params: DEFAULT_PARAMS,
      results: null,
      isCalculated: false,

      setParams: (updates) =>
        set((state) => ({
          params: { ...state.params, ...updates },
        })),

      setResults: (results) =>
        set(() => ({
          results,
          isCalculated: true,
        })),

      reset: () =>
        set(() => ({
          params: DEFAULT_PARAMS,
          results: null,
          isCalculated: false,
        })),
    }),
    { name: "calculator-store" }
  )
);
```

- [ ] **Step 2: Verify TypeScript**

```bash
pnpm tsc --noEmit
```
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add store/calculatorStore.ts
git commit -m "feat(store): add Zustand calculator store with params, results and actions"
```

---

## Task 10: Root layout and Navbar

**Files:**
- Modify: `app/layout.tsx`
- Create: `components/layout/Navbar.tsx`, `components/layout/Footer.tsx`

- [ ] **Step 1: Update `app/layout.tsx`**

```tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Kalkulator Obligacji Skarbowych | FBO Narzędzia",
  description:
    "Porównaj 7 typów obligacji skarbowych i sprawdź ile zarobisz. Prosto, przejrzyście, bez żargonu finansowego.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pl">
      <body className={`${inter.className} min-h-screen flex flex-col`}>
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
```

- [ ] **Step 2: Create `components/layout/Navbar.tsx`**

```tsx
import Link from "next/link";

const NAV_ITEMS = [
  { label: "Obligacje", href: "/kalkulator-obligacji", active: true },
  { label: "IKE Obligacje", href: "/ike-obligacje", comingSoon: true },
  { label: "Portfel", href: "#", comingSoon: true },
];

export function Navbar() {
  return (
    <nav
      className="bg-[#0f172a] text-slate-200 px-6 py-3 flex items-center justify-between"
      aria-label="Główna nawigacja"
    >
      <Link
        href="/kalkulator-obligacji"
        className="font-bold text-base text-white hover:text-sky-400 transition-colors"
      >
        💰 FBO Narzędzia
      </Link>

      <ul className="flex gap-6 text-sm items-center" role="list">
        {NAV_ITEMS.map((item) => (
          <li key={item.label}>
            {item.comingSoon ? (
              <span
                className="text-slate-500 cursor-default select-none"
                title="W przygotowaniu"
                aria-label={`${item.label} — wkrótce`}
              >
                {item.label}
                <span className="ml-1 text-xs text-slate-600">(wkrótce)</span>
              </span>
            ) : (
              <Link
                href={item.href}
                className="text-sky-400 font-semibold hover:text-sky-300 transition-colors"
              >
                {item.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
```

- [ ] **Step 3: Create `components/layout/Footer.tsx`**

```tsx
export function Footer() {
  return (
    <footer className="bg-[#0f172a] text-slate-500 text-xs text-center py-4 px-6 mt-auto">
      <p>
        © {new Date().getFullYear()} Finanse Bardzo Osobiste. Narzędzie ma charakter
        informacyjny i nie stanowi doradztwa inwestycyjnego.
      </p>
    </footer>
  );
}
```

- [ ] **Step 4: Verify build**

```bash
pnpm build
```
Expected: `✓ Compiled successfully`

- [ ] **Step 5: Commit**

```bash
git add app/layout.tsx components/layout/
git commit -m "feat(ui): add root layout with Navbar and Footer (ecosystem navigation)"
```

---

## Task 11: Calculator page shell and root redirect

**Files:**
- Modify: `app/page.tsx`
- Create: `app/kalkulator-obligacji/page.tsx`, `app/ike-obligacje/page.tsx`

- [ ] **Step 1: Update `app/page.tsx` to redirect**

```tsx
import { redirect } from "next/navigation";

export default function Home() {
  redirect("/kalkulator-obligacji");
}
```

- [ ] **Step 2: Create `app/kalkulator-obligacji/page.tsx`**

```tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kalkulator Obligacji Skarbowych | FBO Narzędzia",
  description:
    "Porównaj 7 typów polskich obligacji skarbowych (ROR, DOR, TOS, COI, EDO, ROS, ROD) i sprawdź ile zarobisz przy swoich założeniach.",
};

export default function KalkulatorObligacjiPage() {
  return (
    <div className="min-h-screen">
      {/* Hero / Quick start */}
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

          {/* TODO: QuickStart component */}
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 text-slate-400 text-sm">
            Formularz kalkulatora — w budowie
          </div>
        </div>
      </section>

      {/* Results */}
      <section className="px-6 py-8 max-w-4xl mx-auto" aria-label="Wyniki kalkulacji">
        {/* TODO: ResultsSummary, ResultsChart, ResultsTable, ResultsExplanation */}
        <div className="bg-white border border-slate-200 rounded-lg p-6 text-slate-400 text-sm text-center">
          Tutaj pojawią się wyniki po obliczeniu
        </div>
      </section>
    </div>
  );
}
```

- [ ] **Step 3: Create `app/ike-obligacje/page.tsx` placeholder**

```tsx
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "IKE Obligacje | FBO Narzędzia",
};

export default function IkeObligacjePage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        <h1 className="text-2xl font-bold text-slate-800 mb-3">IKE Obligacje</h1>
        <p className="text-slate-500 mb-6">
          Oddzielny kalkulator IKE Obligacje jest w przygotowaniu. Już teraz możesz
          uwzględnić IKE w głównym kalkulatorze zaznaczając opcję w parametrach zaawansowanych.
        </p>
        <Link
          href="/kalkulator-obligacji"
          className="inline-block bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
        >
          ← Wróć do kalkulatora
        </Link>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Verify build and pages load**

```bash
pnpm build
```
Expected: `✓ Compiled successfully`, routes `/`, `/kalkulator-obligacji`, `/ike-obligacje` all present in output.

- [ ] **Step 5: Run dev server and visually verify**

```bash
pnpm dev
```
Open `http://localhost:3000` — should redirect to `/kalkulator-obligacji`. Navbar visible with correct items. Stop with Ctrl+C.

- [ ] **Step 6: Run all tests one last time**

```bash
pnpm test
```
Expected: all tests pass

- [ ] **Step 7: Final commit**

```bash
git add app/ components/
git commit -m "feat: add calculator page shell with hero section and IKE placeholder route"
```

---

## Self-Review

**Spec coverage:**
- ✅ Next.js 15 + TypeScript + Tailwind + Recharts + Zustand — initialized
- ✅ All 7 bond types + IKE params — `bondParams.ts`
- ✅ TypeScript types — `types.ts`
- ✅ Calculation logic (capitalizing + payout bonds) — `calculate.ts`
- ✅ IKE calculation — `calculateIKE.ts`
- ✅ Zustand store — `calculatorStore.ts`
- ✅ Ecosystem-ready routing (`/kalkulator-obligacji`, `/ike-obligacje`) — pages created
- ✅ Navbar with "wkrótce" items for future tools — `Navbar.tsx`
- ✅ ESLint + Prettier — configured
- ✅ Vitest — configured with tests for calculation logic
- ✅ CSS design tokens (bond colors, brand colors) — `globals.css`
- ⚠️ Calculator form components (QuickStart, AdvancedParams, etc.) — placeholders only, next plan

**No placeholders:** All steps have exact code. Build verification steps at the end of each task catch integration issues early.

**Type consistency:** `BondResult`, `BondYearResult`, `CalculatorParams`, `AllBondsResult` are defined once in `types.ts` and imported everywhere. `calculateBond` and `calculateAllBonds` signatures are consistent between `calculate.ts` and `calculateIKE.ts`.
