import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AdvancedParams } from "@/components/calculator/AdvancedParams";

const defaultProps = {
  inflationByYear: Array(12).fill(0.045),
  nbpRate: 0.0575,
  wibor6m: 0.0588,
  depositRate: 0.036,
  includeIke: false,
  horizonYears: 10,
  onInflationChange: vi.fn(),
  onNbpRateChange: vi.fn(),
  onWibor6mChange: vi.fn(),
  onDepositRateChange: vi.fn(),
  onIncludeIkeChange: vi.fn(),
};

describe("AdvancedParams", () => {
  it("renders collapsed by default — rate inputs not visible", () => {
    render(<AdvancedParams {...defaultProps} />);
    expect(screen.queryByLabelText(/stopa referencyjna/i)).not.toBeInTheDocument();
  });

  it("expands when toggle button is clicked", async () => {
    render(<AdvancedParams {...defaultProps} />);
    await userEvent.click(screen.getByRole("button", { name: /parametry zaawansowane/i }));
    expect(screen.getByLabelText(/stopa referencyjna/i)).toBeInTheDocument();
  });

  it("shows single inflation input by default", async () => {
    render(<AdvancedParams {...defaultProps} />);
    await userEvent.click(screen.getByRole("button", { name: /parametry zaawansowane/i }));
    expect(screen.getByLabelText(/inflacja/i)).toBeInTheDocument();
  });

  it("switches to yearly inputs when yearly mode is selected", async () => {
    render(<AdvancedParams {...defaultProps} />);
    await userEvent.click(screen.getByRole("button", { name: /parametry zaawansowane/i }));
    await userEvent.click(screen.getByRole("radio", { name: /rok po roku/i }));
    // Should render horizonYears (10) individual year inputs
    const yearInputs = screen.getAllByRole("spinbutton");
    // The 10 inflation inputs + 3 rate inputs = 13, but we only check at least 10
    expect(yearInputs.length).toBeGreaterThanOrEqual(10);
  });

  it("calls onIncludeIkeChange when IKE checkbox is toggled", async () => {
    const onIncludeIkeChange = vi.fn();
    render(<AdvancedParams {...defaultProps} onIncludeIkeChange={onIncludeIkeChange} />);
    await userEvent.click(screen.getByRole("button", { name: /parametry zaawansowane/i }));
    await userEvent.click(screen.getByRole("checkbox", { name: /ike/i }));
    expect(onIncludeIkeChange).toHaveBeenCalledWith(true);
  });

  it("calls onNbpRateChange with decimal value when NBP input changes", async () => {
    const onNbpRateChange = vi.fn();
    render(<AdvancedParams {...defaultProps} onNbpRateChange={onNbpRateChange} />);
    await userEvent.click(screen.getByRole("button", { name: /parametry zaawansowane/i }));
    const nbpInput = screen.getByLabelText(/stopa referencyjna/i);
    await userEvent.clear(nbpInput);
    await userEvent.type(nbpInput, "6");
    // The last call should have value 0.06 (6 / 100)
    const lastCall = onNbpRateChange.mock.calls.at(-1)?.[0] as number;
    expect(lastCall).toBeCloseTo(0.06, 5);
  });
});
