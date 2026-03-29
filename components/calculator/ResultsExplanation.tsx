import type { AllBondsResult } from "@/lib/bonds/types";
import { generateExplanation } from "@/lib/utils/explanation";

interface ResultsExplanationProps {
  results: AllBondsResult;
}

export function ResultsExplanation({ results }: ResultsExplanationProps) {
  const text = generateExplanation(results);

  return (
    <aside
      aria-label="Wyjaśnienie wyników"
      className="bg-[#eff6ff] border border-[#bfdbfe] rounded-[8px] p-5 lg:w-72 xl:w-80 shrink-0"
    >
      <h3 className="text-sm font-semibold text-[#1d4ed8] mb-2">Dlaczego ten wynik?</h3>
      <p className="text-sm text-[#1d4ed8] leading-relaxed">{text}</p>
    </aside>
  );
}
