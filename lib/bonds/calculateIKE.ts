import type {
  AllBondsResult,
  BondResult,
  BondYearResult,
  CalculatorParams,
} from "@/lib/bonds/types";
import { BOND_PARAMS, BOND_TYPES, IKE_ANNUAL_FEE_RATES } from "@/lib/constants/bondParams";
import { calculateBond, calculateAllBonds } from "@/lib/bonds/calculate";

/**
 * Calculate IKE variant for a single bond type.
 *
 * IKE Obligacje applies:
 * - No Belka tax (belkaTax = 0) to avoid annual capital gains taxation
 * - Annual IKE management fee on portfolio value at end of each year
 */
function calculateIkeBond(
  type: (typeof BOND_TYPES)[number],
  calcParams: CalculatorParams
): BondResult {
  // Create IKE parameters: no Belka tax, IKE fees will be applied per year
  const ikeParams: CalculatorParams = { ...calcParams, belkaTax: 0 };
  const params = BOND_PARAMS[type];
  const allYearResults: BondYearResult[] = [];

  for (let y = 1; y <= calcParams.horizonYears; y++) {
    const result = calculateBond(params, ikeParams, y);
    // Fee is applied to the snapshot value at year y (the value if redeemed at year y).
    // This is consistent with how calculateAllBonds treats yearly results — each year
    // is an independent "what would I have if I redeemed today" calculation.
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

/**
 * Calculate all bonds including the IKE variant when params.includeIke is true.
 *
 * IKE Obligacje is a special account type that:
 * - Eliminates Belka tax (19% capital gains tax)
 * - Charges an annual management fee (0–0.16% depending on year)
 *
 * The function returns:
 * - Regular bonds (with Belka tax) in result.bonds[]
 * - IKE variant (no Belka, with IKE fees) in result.ikeVariant[] (only if includeIke=true)
 * - null for ikeVariant if includeIke=false
 */
export function calculateAllBondsWithIke(calcParams: CalculatorParams): AllBondsResult {
  // Calculate regular bonds (with Belka tax)
  const base = calculateAllBonds(calcParams);

  // If IKE is not requested, return base result with null ikeVariant
  if (!calcParams.includeIke) {
    return base;
  }

  // Calculate IKE variant for each bond type
  const ikeVariant: BondResult[] = BOND_TYPES.map((type) => calculateIkeBond(type, calcParams));

  return {
    ...base,
    ikeVariant,
  };
}
