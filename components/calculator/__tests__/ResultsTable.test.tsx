import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { ResultsTable } from "@/components/calculator/ResultsTable";
import { calculateAllBondsWithIke } from "@/lib/bonds/calculateIKE";
import { DEFAULT_PARAMS } from "@/lib/constants/defaults";

const results = calculateAllBondsWithIke(DEFAULT_PARAMS);
const resultsWithIke = calculateAllBondsWithIke({ ...DEFAULT_PARAMS, includeIke: true });

describe("ResultsTable", () => {
  it("renders a table element", () => {
    render(<ResultsTable results={results} />);
    expect(screen.getByRole("table")).toBeInTheDocument();
  });

  it("renders 7 data rows (one per bond type)", () => {
    render(<ResultsTable results={results} />);
    // tbody rows only
    const rows = screen.getAllByRole("row");
    // 1 header row + 7 bond rows = 8
    expect(rows).toHaveLength(8);
  });

  it("renders column headers: Typ, Wartość końcowa, Zysk, Stopa zwrotu, vs Inflacja", () => {
    render(<ResultsTable results={results} />);
    expect(screen.getByText("Typ")).toBeInTheDocument();
    expect(screen.getByText("Wartość końcowa")).toBeInTheDocument();
    expect(screen.getByText("Zysk")).toBeInTheDocument();
    expect(screen.getByText("Stopa zwrotu")).toBeInTheDocument();
    expect(screen.getByText(/vs inflacja/i)).toBeInTheDocument();
  });

  it("renders 14 data rows when IKE is enabled (7 regular + 7 IKE)", () => {
    render(<ResultsTable results={resultsWithIke} />);
    const rows = screen.getAllByRole("row");
    // 1 header + 14 data rows = 15
    expect(rows).toHaveLength(15);
  });

  it("top row contains the winning bond type", () => {
    render(<ResultsTable results={results} />);
    const winner = results.rankedBonds[0].type;
    const allRows = screen.getAllByRole("row");
    const firstDataRow = allRows[1]; // index 0 is header
    expect(within(firstDataRow).getByText(winner)).toBeInTheDocument();
  });
});
