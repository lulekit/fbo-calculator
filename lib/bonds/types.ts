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
