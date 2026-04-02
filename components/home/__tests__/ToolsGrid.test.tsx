import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ToolsGrid } from "@/components/home/ToolsGrid";

describe("ToolsGrid", () => {
  it("renders section with id nasze-narzedzia", () => {
    render(<ToolsGrid />);
    expect(document.getElementById("nasze-narzedzia")).toBeInTheDocument();
  });

  it("renders the section heading", () => {
    render(<ToolsGrid />);
    expect(screen.getByRole("heading", { name: /nasze narzędzia/i })).toBeInTheDocument();
  });

  it("renders links for active tools", () => {
    render(<ToolsGrid />);
    const obligacjeLink = screen.getByRole("link", { name: /kalkulator obligacji skarbowych/i });
    expect(obligacjeLink).toHaveAttribute("href", "/kalkulator-obligacji");

    const ikeLink = screen.getByRole("link", { name: /ike obligacje/i });
    expect(ikeLink).toHaveAttribute("href", "/ike-obligacje");
  });

  it("renders coming-soon tools without links", () => {
    render(<ToolsGrid />);
    // Coming-soon tools appear as text, not links
    expect(screen.getByText("Kalkulator Portfela")).toBeInTheDocument();
    expect(screen.getByText("Kalkulator Inflacji")).toBeInTheDocument();
    expect(screen.getByText("Lokaty vs Obligacje")).toBeInTheDocument();
    expect(screen.getByText("Kalkulator ETF")).toBeInTheDocument();
  });

  it("shows Wkrótce badge for all coming-soon tools", () => {
    render(<ToolsGrid />);
    const badges = screen.getAllByText(/wkrótce/i);
    expect(badges).toHaveLength(4);
  });

  it("renders exactly 6 tools total", () => {
    render(<ToolsGrid />);
    // Active tools have h3 headings inside links; all tools have h3 headings
    const headings = screen.getAllByRole("heading", { level: 3 });
    expect(headings).toHaveLength(6);
  });
});
