# FBO — Polish Treasury Bond Calculator

A web tool for readers and viewers of **Finanse Bardzo Osobiste (FBO)** that compares all 7 types of Polish treasury bonds and the IKE Obligacje variant. The target audience is first-time investors with no prior investment experience.

Live at: `/kalkulator-obligacji`

## Features

- Compare 7 bond types: **ROR, DOR, TOS, COI, EDO, ROS, ROD**
- Optional **IKE Obligacje** mode (no Belka tax, annual management fee applies)
- Configurable parameters: investment amount, horizon (1–12 years), inflation, NBP rate, WIBOR 6M, deposit rate
- Year-by-year inflation input for advanced scenarios
- Line chart showing portfolio value over time vs. deposit and inflation benchmarks
- Ranked results table with gain, return rate, and inflation-adjusted advantage
- Educational explanation block that adapts to the winning bond type

All calculations are **100% client-side** — no data ever leaves the browser.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) + React 19 |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 |
| Charts | Recharts |
| State | Zustand |
| Unit tests | Vitest + @testing-library/react |
| E2E tests | Playwright (Chromium only) |
| Package manager | pnpm |

## Getting Started

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev
```

Open [http://localhost:3000/kalkulator-obligacji](http://localhost:3000/kalkulator-obligacji).

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start development server |
| `pnpm build` | Production build |
| `pnpm start` | Start production server |
| `pnpm test` | Run unit tests (Vitest) |
| `pnpm test:watch` | Run unit tests in watch mode |
| `pnpm test:coverage` | Run unit tests with coverage report |
| `pnpm test:e2e` | Run E2E smoke tests (requires `pnpm build` first) |
| `pnpm lint` | Run ESLint |
| `pnpm format` | Format with Prettier |

## Bond Types

| Type | Term | Index | Interest |
|------|------|-------|----------|
| ROR | 1 year | NBP rate | Monthly payout |
| DOR | 2 years | NBP rate + 0.15% | Monthly payout |
| TOS | 3 years | WIBOR 6M (fixed at purchase) | Annual capitalize |
| COI | 4 years | Inflation + 1.5% | Annual payout |
| EDO | 10 years | Inflation + 2% | Annual capitalize |
| ROS | 6 years | Inflation + 2% | Annual capitalize |
| ROD | 12 years | Inflation + 2.5% | Annual capitalize |

## Project Structure

```
app/
  kalkulator-obligacji/   # Calculator page
  ike-obligacje/          # IKE information page
components/
  calculator/             # QuickStart, AdvancedParams, ResultsSummary, ResultsTable, CalculatorClient
  charts/                 # BondComparisonChart (Recharts)
  ui/                     # Button, Card, Badge, Tooltip
e2e/                      # Playwright smoke tests
lib/
  bonds/                  # Core calculation logic + types
  constants/              # Bond parameters, defaults
  utils/                  # Formatting helpers, bond metadata, explanation generator
store/
  calculatorStore.ts      # Zustand store
```

## Calculation Model

- **Capitalizing bonds** (TOS, EDO, ROS, ROD): interest compounds annually into the principal; Belka tax (19%) deducted at each maturity boundary.
- **Payout bonds** (ROR, DOR, COI): interest paid out each period to a savings account earning `depositRate`; Belka tax deducted on each payout.
- **IKE mode**: Belka tax replaced by an annual management fee (0.16% in year 1, declining to 0.10% from year 9 onward).
- **Early redemption fee**: applied when the horizon falls mid-term (e.g. cashing a 10-year EDO after 7 years).

## License

Private — all rights reserved.
