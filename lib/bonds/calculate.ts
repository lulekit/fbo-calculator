import type {
  BondParams,
  BondResult,
  BondYearResult,
  CalculatorParams,
  AllBondsResult,
  DepositResult,
  InflationResult,
} from "@/lib/bonds/types";
import { BOND_PARAMS, BOND_TYPES } from "@/lib/constants/bondParams";

/**
 * Resolve the rate for a given period year within a bond term.
 *
 * For TOS the rate is fixed at the firstPeriodRate for all years (locked at purchase;
 * rateResetMonths === maturityMonths means no mid-term resets).
 * For inflation-linked bonds, year 1 uses firstPeriodRate and subsequent years use
 * the index + margin formula.
 */
function resolveRate(params: BondParams, calcParams: CalculatorParams, periodYear: number): number {
  // Year 1 always uses firstPeriodRate
  if (periodYear === 1) return params.firstPeriodRate;

  // Rate is locked for the full term (e.g. TOS): continue using firstPeriodRate
  if (params.rateResetMonths >= params.maturityMonths) {
    return params.firstPeriodRate;
  }

  // Index-linked bonds: rate = index + margin; use inflation from previous year
  const inflationIdx = Math.min(periodYear - 1, calcParams.inflationByYear.length - 1);
  const inflation = calcParams.inflationByYear[inflationIdx];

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
 * Calculate the net value of a capitalizing bond at a given year.
 *
 * These bonds compound gross (no annual Belka). Tax is deferred and applied on exit:
 * - At maturity: Belka on total gain, no redemption fee
 * - Early redemption: Belka on (gross_after_fee - principal), fee deducted first
 */
function calcCapitalizingBond(
  params: BondParams,
  calcParams: CalculatorParams,
  atYear: number
): BondYearResult[] {
  const years: BondYearResult[] = [];
  // grossPrincipal tracks the pre-tax compounding balance within the current term
  let grossPrincipal = calcParams.investmentAmount;
  // termPrincipal is what was reinvested at the start of the current term —
  // used as the cost basis for gain/fee calculations within that term
  let termPrincipal = calcParams.investmentAmount;
  const maturityYears = params.maturityMonths / 12;

  for (let y = 1; y <= atYear; y++) {
    const periodYear = ((y - 1) % maturityYears) + 1;
    const rate = resolveRate(params, calcParams, periodYear);
    grossPrincipal *= 1 + rate;

    // At maturity: no early redemption fee; at early exit: fee based on current units held
    const isMaturity = y % maturityYears === 0;
    const currentUnits = termPrincipal / 100;
    const fee = isMaturity ? 0 : currentUnits * params.earlyRedemptionFee;

    const valueAfterFee = grossPrincipal - fee;
    const gain = Math.max(0, valueAfterFee - termPrincipal);
    const tax = gain * calcParams.belkaTax;
    const netValue = valueAfterFee - tax;

    years.push({
      year: y,
      value: netValue,
      gain: netValue - calcParams.investmentAmount,
      returnRate: (netValue - calcParams.investmentAmount) / calcParams.investmentAmount,
    });

    // Roll over: reinvest net proceeds as the new term's principal
    if (isMaturity) {
      grossPrincipal = netValue;
      termPrincipal = netValue;
    }
  }

  return years;
}

/**
 * Calculate the net value of an annual-payout bond (e.g. COI).
 *
 * Bond interest is paid annually (net of Belka) into a savings account.
 * The savings account compounds monthly at depositRate/12, with interest
 * subject to Belka (applied monthly).
 */
function calcAnnualPayoutBond(
  params: BondParams,
  calcParams: CalculatorParams,
  atYear: number
): BondYearResult[] {
  const years: BondYearResult[] = [];
  const bondNominal = calcParams.investmentAmount;
  const maturityYears = params.maturityMonths / 12;
  // Savings account monthly growth rate net of Belka
  const monthlyDepositNetRate = (calcParams.depositRate / 12) * (1 - calcParams.belkaTax);
  let savingsBalance = 0;

  for (let y = 1; y <= atYear; y++) {
    const periodYear = ((y - 1) % maturityYears) + 1;
    const annualRate = resolveRate(params, calcParams, periodYear);

    // Savings compounds monthly for 12 months
    for (let m = 0; m < 12; m++) {
      savingsBalance *= 1 + monthlyDepositNetRate;
    }
    // Bond interest added at year end, net of Belka
    const netInterest = bondNominal * annualRate * (1 - calcParams.belkaTax);
    savingsBalance += netInterest;

    const totalValue = bondNominal + savingsBalance;
    years.push({
      year: y,
      value: totalValue,
      gain: savingsBalance,
      returnRate: savingsBalance / bondNominal,
    });
  }

  return years;
}

/**
 * Calculate the net value of a monthly-payout bond (e.g. ROR, DOR).
 *
 * Bond interest is paid monthly (net of Belka) into a savings account.
 * The savings account compounds monthly at depositRate/12, with interest
 * subject to Belka (applied monthly).
 */
function calcMonthlyPayoutBond(
  params: BondParams,
  calcParams: CalculatorParams,
  atYear: number
): BondYearResult[] {
  const years: BondYearResult[] = [];
  const bondNominal = calcParams.investmentAmount;
  const maturityYears = params.maturityMonths / 12;
  const monthlyDepositNetRate = (calcParams.depositRate / 12) * (1 - calcParams.belkaTax);
  let savingsBalance = 0;

  for (let y = 1; y <= atYear; y++) {
    const periodYear = ((y - 1) % maturityYears) + 1;
    const annualRate = resolveRate(params, calcParams, periodYear);
    const monthlyBondRate = annualRate / 12;

    // Each month: savings compounds, then bond interest is deposited
    for (let m = 0; m < 12; m++) {
      savingsBalance *= 1 + monthlyDepositNetRate;
      const netMonthlyInterest = bondNominal * monthlyBondRate * (1 - calcParams.belkaTax);
      savingsBalance += netMonthlyInterest;
    }

    const totalValue = bondNominal + savingsBalance;
    years.push({
      year: y,
      value: totalValue,
      gain: savingsBalance,
      returnRate: savingsBalance / bondNominal,
    });
  }

  return years;
}

export function calculateBond(
  params: BondParams,
  calcParams: CalculatorParams,
  atYear: number
): BondYearResult & { allYears: BondYearResult[] } {
  let years: BondYearResult[];

  if (params.interestHandling === "CAPITALIZE") {
    years = calcCapitalizingBond(params, calcParams, atYear);
  } else if (params.interestPeriodMonths === 1) {
    years = calcMonthlyPayoutBond(params, calcParams, atYear);
  } else {
    years = calcAnnualPayoutBond(params, calcParams, atYear);
  }

  const last = years[years.length - 1];
  return { ...last, allYears: years };
}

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

function calculateInflation(calcParams: CalculatorParams): InflationResult {
  const years: BondYearResult[] = [];
  let value = calcParams.investmentAmount;

  for (let y = 1; y <= calcParams.horizonYears; y++) {
    const inflation =
      calcParams.inflationByYear[Math.min(y - 1, calcParams.inflationByYear.length - 1)];
    value *= 1 + inflation;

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

export function calculateAllBonds(calcParams: CalculatorParams): AllBondsResult {
  const bonds: BondResult[] = BOND_TYPES.map((type) => {
    const params = BOND_PARAMS[type];
    const allYearResults: BondYearResult[] = [];

    for (let y = 1; y <= calcParams.horizonYears; y++) {
      const result = calculateBond(params, calcParams, y);
      allYearResults.push({
        year: y,
        value: result.value,
        gain: result.gain,
        returnRate: result.returnRate,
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
  });

  const rankedBonds = [...bonds].sort((a, b) => b.finalValue - a.finalValue);
  const deposit = calculateDeposit(calcParams);
  const inflation = calculateInflation(calcParams);

  return {
    params: calcParams,
    bonds,
    ikeVariant: null,
    deposit,
    inflation,
    rankedBonds,
  };
}
