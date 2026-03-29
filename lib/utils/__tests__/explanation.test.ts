import { describe, it, expect } from "vitest";
import { generateExplanation } from "@/lib/utils/explanation";
import { calculateAllBondsWithIke } from "@/lib/bonds/calculateIKE";
import { DEFAULT_PARAMS } from "@/lib/constants/defaults";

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
    const results = makeResults({ inflationByYear: Array(12).fill(0.08) });
    const winner = results.rankedBonds[0].type;
    const inflationIndexed = ["COI", "EDO", "ROS", "ROD"];
    if (inflationIndexed.includes(winner)) {
      const text = generateExplanation(results);
      expect(text.toLowerCase()).toMatch(/inflacj/);
    }
  });

  it("mentions NBP for NBP-linked winners (ROR/DOR)", () => {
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

  it("mentions capitalization for CAPITALIZE bonds winning", () => {
    const results = makeResults({ inflationByYear: Array(12).fill(0.06), horizonYears: 10 });
    const winner = results.rankedBonds[0].type;
    const capitalizing = ["TOS", "EDO", "ROS", "ROD"];
    if (capitalizing.includes(winner)) {
      const text = generateExplanation(results);
      expect(text.toLowerCase()).toMatch(/kapitalizacj|procent składany/);
    }
  });
});
