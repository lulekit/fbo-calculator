import type { BondParams, BondType } from "@/lib/bonds/types";

export const BOND_PARAMS: Record<BondType, BondParams> = {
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

export const BOND_TYPES: BondParams["type"][] = ["ROR", "DOR", "TOS", "COI", "EDO", "ROS", "ROD"];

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
  0, 0.0016, 0.0015, 0.0014, 0.0013, 0.0012, 0.0011, 0.001, 0.001, 0.001, 0.001, 0.001,
];
