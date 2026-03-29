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
      className="shrink-0 rounded-[8px] border border-[#bfdbfe] bg-[#eff6ff] p-5 lg:w-72 xl:w-80"
    >
      <h3 className="mb-2 text-sm font-semibold text-[#1d4ed8]">Dlaczego ten wynik?</h3>
      <p className="text-sm leading-relaxed text-[#1d4ed8]">{text}</p>
    </aside>
  );
}
