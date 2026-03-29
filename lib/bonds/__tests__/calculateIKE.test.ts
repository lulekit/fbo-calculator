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

  it("ikeVariant contains results for all 7 bond types", () => {
    const result = calculateAllBondsWithIke(IKE_PARAMS);
    expect(result.ikeVariant).toHaveLength(7);
  });
});
