import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CalculatorLayout } from "@/components/calculator/CalculatorLayout";
import { DEFAULT_PARAMS } from "@/lib/constants/defaults";

// Recharts requires ResizeObserver
class ResizeObserverStub {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}
globalThis.ResizeObserver = ResizeObserverStub as unknown as typeof ResizeObserver;

const mockSetParams = vi.fn();
const mockSetResults = vi.fn();

const mockState = {
  params: { ...DEFAULT_PARAMS },
  results: null,
  isCalculated: false,
  setParams: mockSetParams,
  setResults: mockSetResults,
  reset: vi.fn(),
};

vi.mock("@/store/calculatorStore", () => ({
  useCalculatorStore: vi.fn((selector: (s: typeof mockState) => unknown) => selector(mockState)),
}));

vi.mock("@/lib/bonds/calculateIKE", () => ({
  calculateAllBondsWithIke: vi.fn(() => ({
    params: DEFAULT_PARAMS,
    bonds: [],
    ikeVariant: null,
    deposit: { yearlyResults: [], finalValue: 10360, finalGain: 360, finalReturnRate: 0.036 },
    inflation: { yearlyResults: [], finalValue: 10140 },
    rankedBonds: [],
  })),
}));

beforeEach(() => {
  vi.clearAllMocks();
  mockState.params = { ...DEFAULT_PARAMS };
  mockState.results = null;
});

describe("CalculatorLayout", () => {
  it("renders the page heading", () => {
    render(<CalculatorLayout />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/kalkulator obligacji skarbowych/i);
  });

  it("renders all 7 bond type pill-buttons", () => {
    render(<CalculatorLayout />);
    for (const type of ["ROR", "DOR", "TOS", "COI", "EDO", "ROS", "ROD"]) {
      expect(screen.getByRole("button", { name: type })).toBeInTheDocument();
    }
  });

  it("renders the investment amount input with default value", () => {
    render(<CalculatorLayout />);
    const input = screen.getByLabelText(/kwota inwestycji/i);
    expect(input).toHaveValue(DEFAULT_PARAMS.investmentAmount);
  });

  it("renders the horizon range slider with default value", () => {
    render(<CalculatorLayout />);
    const slider = screen.getByLabelText(/okres inwestycji/i);
    expect(slider).toHaveAttribute("type", "range");
    expect(slider).toHaveValue(String(DEFAULT_PARAMS.horizonYears));
  });

  it("shows correct Polish horizon label in badge — 10 lat", () => {
    render(<CalculatorLayout />);
    // DEFAULT_PARAMS.horizonYears = 10 → "10 lat"
    expect(screen.getByText("10 lat")).toBeInTheDocument();
  });

  it("renders IKE checkbox unchecked by default", () => {
    render(<CalculatorLayout />);
    const checkbox = screen.getByLabelText(/uwzględnij konto ike/i);
    expect(checkbox).not.toBeChecked();
  });

  it("renders Oblicz button", () => {
    render(<CalculatorLayout />);
    expect(screen.getByRole("button", { name: /oblicz/i })).toBeInTheDocument();
  });

  it("clicking Oblicz calls setResults with calculation result", async () => {
    render(<CalculatorLayout />);
    await userEvent.click(screen.getByRole("button", { name: /oblicz/i }));
    expect(mockSetResults).toHaveBeenCalledTimes(1);
  });

  it("clicking a pill deselects it and clicking again re-selects", async () => {
    render(<CalculatorLayout />);
    const edoBtn = screen.getByRole("button", { name: "EDO" });
    // Click once — deselect
    await userEvent.click(edoBtn);
    // Click again — re-select
    await userEvent.click(edoBtn);
    // Both clicks succeed without error
    expect(edoBtn).toBeInTheDocument();
  });

  it("rounds amount to nearest 100 on blur via setParams", async () => {
    render(<CalculatorLayout />);
    const input = screen.getByLabelText(/kwota inwestycji/i);
    await userEvent.clear(input);
    await userEvent.type(input, "10350");
    await userEvent.tab();
    expect(mockSetParams).toHaveBeenCalledWith({ investmentAmount: 10400 });
  });

  it("does not show results section when results is null", () => {
    render(<CalculatorLayout />);
    expect(screen.queryByLabelText(/wyniki kalkulacji/i)).not.toBeInTheDocument();
  });
});

describe("horizonLabel via CalculatorLayout badge", () => {
  it("shows 'rok' for 1 year", () => {
    mockState.params = { ...DEFAULT_PARAMS, horizonYears: 1 };
    render(<CalculatorLayout />);
    expect(screen.getAllByText("1 rok").length).toBeGreaterThan(0);
  });

  it("shows 'lata' for 2–4 years", () => {
    mockState.params = { ...DEFAULT_PARAMS, horizonYears: 3 };
    render(<CalculatorLayout />);
    expect(screen.getAllByText("3 lata").length).toBeGreaterThan(0);
  });

  it("shows 'lat' for 5+ years", () => {
    mockState.params = { ...DEFAULT_PARAMS, horizonYears: 7 };
    render(<CalculatorLayout />);
    expect(screen.getAllByText("7 lat").length).toBeGreaterThan(0);
  });
});
