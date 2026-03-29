import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QuickStart } from "@/components/calculator/QuickStart";

const defaultProps = {
  investmentAmount: 10_000,
  horizonYears: 10,
  onInvestmentAmountChange: vi.fn(),
  onHorizonYearsChange: vi.fn(),
  onCalculate: vi.fn(),
};

describe("QuickStart", () => {
  it("renders amount input with default value", () => {
    render(<QuickStart {...defaultProps} />);
    const input = screen.getByLabelText(/kwota/i);
    expect(input).toHaveValue(10_000);
  });

  it("renders horizon dropdown", () => {
    render(<QuickStart {...defaultProps} />);
    expect(screen.getByRole("combobox")).toBeInTheDocument();
  });

  it("renders Oblicz button", () => {
    render(<QuickStart {...defaultProps} />);
    expect(screen.getByRole("button", { name: /oblicz/i })).toBeInTheDocument();
  });

  it("calls onCalculate when Oblicz is clicked", async () => {
    const onCalculate = vi.fn();
    render(<QuickStart {...defaultProps} onCalculate={onCalculate} />);
    await userEvent.click(screen.getByRole("button", { name: /oblicz/i }));
    expect(onCalculate).toHaveBeenCalledTimes(1);
  });

  it("calls onHorizonYearsChange when a new horizon is selected", async () => {
    const onHorizonYearsChange = vi.fn();
    render(<QuickStart {...defaultProps} onHorizonYearsChange={onHorizonYearsChange} />);
    await userEvent.selectOptions(screen.getByRole("combobox"), "5");
    expect(onHorizonYearsChange).toHaveBeenCalledWith(5);
  });

  it("rounds amount to nearest 100 on blur", async () => {
    const onInvestmentAmountChange = vi.fn();
    render(
      <QuickStart
        {...defaultProps}
        investmentAmount={10_000}
        onInvestmentAmountChange={onInvestmentAmountChange}
      />
    );
    const input = screen.getByLabelText(/kwota/i);
    await userEvent.clear(input);
    await userEvent.type(input, "10350");
    await userEvent.tab(); // trigger blur
    expect(onInvestmentAmountChange).toHaveBeenCalledWith(10_400);
  });
});
