"use client";

import { useEffect } from "react";
import { useCalculatorStore } from "@/store/calculatorStore";
import { calculateAllBondsWithIke } from "@/lib/bonds/calculateIKE";
import { QuickStart } from "@/components/calculator/QuickStart";
import { AdvancedParams } from "@/components/calculator/AdvancedParams";
import { ResultsSummary } from "@/components/calculator/ResultsSummary";
import { ResultsTable } from "@/components/calculator/ResultsTable";
import { ResultsExplanation } from "@/components/calculator/ResultsExplanation";
import { BondComparisonChart } from "@/components/charts/BondComparisonChart";

export function CalculatorClient() {
  const params = useCalculatorStore((s) => s.params);
  const results = useCalculatorStore((s) => s.results);
  const setParams = useCalculatorStore((s) => s.setParams);
  const setResults = useCalculatorStore((s) => s.setResults);

  function calculate() {
    setResults(calculateAllBondsWithIke(params));
  }

  // Auto-recalculate on param changes after the first manual calculation
  useEffect(() => {
    if (results === null) return;
    setResults(calculateAllBondsWithIke(params));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]); // intentionally exclude results and setResults to avoid infinite loop

  return (
    <div className="min-h-screen">
      <section
        className="bg-gradient-to-br from-[#0f172a] to-[#1e3a5f] text-slate-200 px-6 py-10"
        aria-labelledby="hero-heading"
      >
        <div className="max-w-4xl mx-auto">
          <h1 id="hero-heading" className="text-2xl font-bold text-white mb-2">
            Kalkulator Obligacji Skarbowych
          </h1>
          <p className="text-slate-400 mb-8">
            Sprawdź, ile zarobisz na obligacjach skarbowych i które wybrać przy Twoich założeniach.
          </p>
          <QuickStart
            investmentAmount={params.investmentAmount}
            horizonYears={params.horizonYears}
            onInvestmentAmountChange={(v) => setParams({ investmentAmount: v })}
            onHorizonYearsChange={(v) => setParams({ horizonYears: v })}
            onCalculate={calculate}
          />
          <AdvancedParams
            inflationByYear={params.inflationByYear}
            nbpRate={params.nbpRate}
            wibor6m={params.wibor6m}
            depositRate={params.depositRate}
            includeIke={params.includeIke}
            horizonYears={params.horizonYears}
            onInflationChange={(v) => setParams({ inflationByYear: v })}
            onNbpRateChange={(v) => setParams({ nbpRate: v })}
            onWibor6mChange={(v) => setParams({ wibor6m: v })}
            onDepositRateChange={(v) => setParams({ depositRate: v })}
            onIncludeIkeChange={(v) => setParams({ includeIke: v })}
          />
        </div>
      </section>

      {results && (
        <section className="px-6 py-8 max-w-4xl mx-auto" aria-label="Wyniki kalkulacji">
          <ResultsSummary results={results} />
          <div className="mt-8 lg:grid lg:grid-cols-[1fr_auto] lg:gap-8 lg:items-start">
            <BondComparisonChart results={results} horizonYears={results.params.horizonYears} />
            <ResultsExplanation results={results} />
          </div>
          <div className="mt-8">
            <ResultsTable results={results} />
          </div>
        </section>
      )}
    </div>
  );
}
