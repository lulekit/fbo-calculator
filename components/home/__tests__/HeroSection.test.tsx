import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { HeroSection } from "@/components/home/HeroSection";

describe("HeroSection", () => {
  it("renders the main headline", () => {
    render(<HeroSection />);
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    expect(screen.getByText(/twoje finanse/i)).toBeInTheDocument();
    expect(screen.getByText(/prosto wytłumaczone/i)).toBeInTheDocument();
  });

  it('"Zacznij teraz" links to /kalkulator-obligacji', () => {
    render(<HeroSection />);
    const link = screen.getByRole("link", { name: /zacznij teraz/i });
    expect(link).toHaveAttribute("href", "/kalkulator-obligacji");
  });

  it('"Dowiedz się więcej" links to #nasze-narzedzia', () => {
    render(<HeroSection />);
    const link = screen.getByRole("link", { name: /dowiedz się więcej/i });
    expect(link).toHaveAttribute("href", "#nasze-narzedzia");
  });

  it("decorative chart section is hidden from screen readers", () => {
    render(<HeroSection />);
    // The right-column decorative card must have aria-hidden
    const hidden = document.querySelector('[aria-hidden="true"]');
    expect(hidden).toBeInTheDocument();
  });
});
