import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { StickySummaryCard } from "@/components/calculator/StickySummaryCard";
import type { AllBondsResult } from "@/lib/bonds/types";

const mockResults: AllBondsResult = {
  params: {
    investmentAmount: 10000,
    horizonYears: 3,
    inflationByYear: Array(12).fill(0.045),
    nbpRate: 0.0575,
    wibor6m: 0.0588,
    depositRate: 0.036,
    belkaTax: 0.19,
    includeIke: false,
  },
  bonds: [],
  ikeVariant: null,
  deposit: { yearlyResults: [], finalValue: 10360, finalGain: 360, finalReturnRate: 0.036 },
  inflation: { yearlyResults: [], finalValue: 10140 },
  rankedBonds: [
    { type: "EDO", yearlyResults: [], finalValue: 12460, finalGain: 2460, finalReturnRate: 0.082 },
    { type: "COI", yearlyResults: [], finalValue: 12250, finalGain: 2250, finalReturnRate: 0.075 },
    { type: "ROR", yearlyResults: [], finalValue: 11720, finalGain: 1720, finalReturnRate: 0.051 },
  ],
};

describe("StickySummaryCard", () => {
  it("shows three dashes when results is null", () => {
    render(<StickySummaryCard results={null} />);
    const dashes = screen.getAllByText("—");
    expect(dashes.length).toBe(3);
  });

  it("shows best return rate from rankedBonds[0]", () => {
    render(<StickySummaryCard results={mockResults} />);
    expect(screen.getByText("8,20%")).toBeInTheDocument();
  });

  it("shows highest gain formatted in PLN", () => {
    render(<StickySummaryCard results={mockResults} />);
    expect(screen.getByText(/2\s*460/)).toBeInTheDocument();
  });

  it("shows worst result return rate from last ranked bond", () => {
    render(<StickySummaryCard results={mockResults} />);
    expect(screen.getByText("5,10%")).toBeInTheDocument();
  });
});
