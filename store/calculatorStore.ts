import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { AllBondsResult, CalculatorParams } from "@/lib/bonds/types";
import { DEFAULT_PARAMS } from "@/lib/constants/defaults";

interface CalculatorState {
  params: CalculatorParams;
  results: AllBondsResult | null;
  isCalculated: boolean;

  // Actions
  setParams: (updates: Partial<CalculatorParams>) => void;
  setResults: (results: AllBondsResult) => void;
  reset: () => void;
}

export const useCalculatorStore = create<CalculatorState>()(
  devtools(
    (set) => ({
      params: DEFAULT_PARAMS,
      results: null,
      isCalculated: false,

      setParams: (updates) =>
        set((state) => ({
          params: { ...state.params, ...updates },
        })),

      setResults: (results) =>
        set(() => ({
          results,
          isCalculated: true,
        })),

      reset: () =>
        set(() => ({
          params: { ...DEFAULT_PARAMS, inflationByYear: [...DEFAULT_PARAMS.inflationByYear] },
          results: null,
          isCalculated: false,
        })),
    }),
    { name: "calculator-store" }
  )
);
