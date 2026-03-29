import { useState, useEffect } from "react";
import { HORIZON_OPTIONS } from "@/lib/constants/defaults";
import { Button } from "@/components/ui/Button";

interface QuickStartProps {
  investmentAmount: number;
  horizonYears: number;
  onInvestmentAmountChange: (value: number) => void;
  onHorizonYearsChange: (value: number) => void;
  onCalculate: () => void;
}

export function QuickStart({
  investmentAmount,
  horizonYears,
  onInvestmentAmountChange,
  onHorizonYearsChange,
  onCalculate,
}: QuickStartProps) {
  // Track raw input string locally so the controlled input doesn't reset mid-typing.
  const [rawAmount, setRawAmount] = useState(String(investmentAmount));

  // Sync when the prop changes externally (e.g. reset from parent).
  useEffect(() => {
    setRawAmount(String(investmentAmount));
  }, [investmentAmount]);

  function handleAmountBlur() {
    const parsed = parseFloat(rawAmount);
    if (!isNaN(parsed)) {
      const rounded = Math.round(parsed / 100) * 100;
      onInvestmentAmountChange(Math.max(100, rounded));
    }
  }

  return (
    <div className="flex flex-col items-end gap-4 sm:flex-row">
      <div className="flex flex-1 flex-col gap-1">
        <label htmlFor="investment-amount" className="text-sm font-medium text-slate-300">
          Kwota inwestycji (PLN)
        </label>
        <input
          id="investment-amount"
          type="number"
          step={100}
          min={100}
          value={rawAmount}
          onChange={(e) => setRawAmount(e.target.value)}
          onBlur={handleAmountBlur}
          className="rounded-[8px] border border-slate-600 bg-slate-800 px-3 py-2.5 text-base text-white focus:border-blue-500 focus:outline-none"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="horizon-years" className="text-sm font-medium text-slate-300">
          Horyzont
        </label>
        <select
          id="horizon-years"
          value={horizonYears}
          onChange={(e) => onHorizonYearsChange(parseInt(e.target.value, 10))}
          className="rounded-[8px] border border-slate-600 bg-slate-800 px-3 py-2.5 text-base text-white focus:border-blue-500 focus:outline-none"
        >
          {HORIZON_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <Button onClick={onCalculate} className="whitespace-nowrap">
        Oblicz →
      </Button>
    </div>
  );
}
