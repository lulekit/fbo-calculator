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
