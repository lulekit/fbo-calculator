import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ResultsSummary } from "@/components/calculator/ResultsSummary";
import { calculateAllBondsWithIke } from "@/lib/bonds/calculateIKE";
import { DEFAULT_PARAMS } from "@/lib/constants/defaults";

const results = calculateAllBondsWithIke(DEFAULT_PARAMS);
const resultsWithIke = calculateAllBondsWithIke({ ...DEFAULT_PARAMS, includeIke: true });

describe("ResultsSummary", () => {
  it("renders 'Najlepszy wynik' card heading", () => {
    render(<ResultsSummary results={results} />);
    expect(screen.getByText("Najlepszy wynik")).toBeInTheDocument();
  });

  it("renders 'Drugi wynik' card heading", () => {
    render(<ResultsSummary results={results} />);
    expect(screen.getByText("Drugi wynik")).toBeInTheDocument();
  });

  it("renders 'Przewaga nad inflacją' card heading", () => {
    render(<ResultsSummary results={results} />);
    expect(screen.getByText("Przewaga nad inflacją")).toBeInTheDocument();
  });

  it("renders 'IKE Obligacje' card heading", () => {
    render(<ResultsSummary results={results} />);
    expect(screen.getByText("IKE Obligacje")).toBeInTheDocument();
  });

  it("shows IKE prompt when IKE is not enabled", () => {
    render(<ResultsSummary results={results} />);
    expect(screen.getByText(/włącz ike/i)).toBeInTheDocument();
  });

  it("shows tax savings amount when IKE is enabled", () => {
    render(<ResultsSummary results={resultsWithIke} />);
    expect(screen.queryByText(/włącz ike/i)).not.toBeInTheDocument();
    expect(screen.getByText(/zaoszczędzonego podatku/i)).toBeInTheDocument();
  });

  it("shows winner bond type badge", () => {
    render(<ResultsSummary results={results} />);
    const winner = results.rankedBonds[0].type;
    // Badge renders bond type as text content
    expect(screen.getAllByText(winner).length).toBeGreaterThanOrEqual(1);
  });
});
