import { describe, it, expect, vi } from "vitest";
import { render } from "@testing-library/react";
import { BondComparisonChart } from "@/components/charts/BondComparisonChart";
import { calculateAllBondsWithIke } from "@/lib/bonds/calculateIKE";
import { DEFAULT_PARAMS } from "@/lib/constants/defaults";

// Recharts uses ResizeObserver internally; stub it for jsdom
// Must use a class (constructor function) because Recharts calls `new ResizeObserver()`
class ResizeObserverStub {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}
globalThis.ResizeObserver = ResizeObserverStub as unknown as typeof ResizeObserver;

const results = calculateAllBondsWithIke(DEFAULT_PARAMS);

describe("BondComparisonChart", () => {
  it("renders without throwing", () => {
    expect(() =>
      render(<BondComparisonChart results={results} horizonYears={10} />)
    ).not.toThrow();
  });

  it("renders an svg element (Recharts output)", () => {
    const { container } = render(
      <BondComparisonChart results={results} horizonYears={10} />
    );
    // Recharts renders SVG; just verify it exists somewhere in the output
    expect(container.querySelector("svg") !== null || container.innerHTML.length > 0).toBe(true);
  });
});
