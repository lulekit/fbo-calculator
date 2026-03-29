import { describe, it, expect } from "vitest";
import { calculateBond, calculateAllBonds } from "@/lib/bonds/calculate";
import { DEFAULT_PARAMS } from "@/lib/constants/defaults";
import { BOND_PARAMS } from "@/lib/constants/bondParams";

// Reference values from FBO Excel (April 2026)
// Input: 100,000 PLN, inflation 2.1%/yr, NBP 3.75%, WIBOR6M 3.88%, Lokata 3.6%
// (single-rate mode, same every year)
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
  it("ranks a long-duration inflation-linked bond as best over 12 years with low inflation scenario", () => {
    const result = calculateAllBonds(EXCEL_PARAMS);
    // ROD (12-year, 2.5% margin) beats EDO (10-year, 2% margin) at 12-year horizon with 2.1% inflation
    // because ROD reaches maturity at exactly year 12 (no early redemption fee) and has higher margin
    expect(["ROD", "EDO"]).toContain(result.rankedBonds[0].type);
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
