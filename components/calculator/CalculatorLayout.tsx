"use client";

import { useState, useEffect } from "react";
import { useCalculatorStore } from "@/store/calculatorStore";
import { calculateAllBondsWithIke } from "@/lib/bonds/calculateIKE";
import type { BondType } from "@/lib/bonds/types";
import { AdvancedParams } from "@/components/calculator/AdvancedParams";
import { StickySummaryCard } from "@/components/calculator/StickySummaryCard";
import { BondComparisonChart } from "@/components/charts/BondComparisonChart";
import { ResultsTable } from "@/components/calculator/ResultsTable";
import { ResultsExplanation } from "@/components/calculator/ResultsExplanation";

const ALL_BOND_TYPES: BondType[] = ["ROR", "DOR", "TOS", "COI", "EDO", "ROS", "ROD"];

function horizonLabel(years: number): string {
  if (years === 1) return "rok";
  if (years < 5) return "lata";
  return "lat";
}

export function CalculatorLayout() {
  const params = useCalculatorStore((s) => s.params);
  const results = useCalculatorStore((s) => s.results);
  const setParams = useCalculatorStore((s) => s.setParams);
  const setResults = useCalculatorStore((s) => s.setResults);

  const [rawAmount, setRawAmount] = useState(String(params.investmentAmount));
  const [selectedTypes, setSelectedTypes] = useState<BondType[]>(ALL_BOND_TYPES);

  useEffect(() => {
    setRawAmount(String(params.investmentAmount));
  }, [params.investmentAmount]);

  useEffect(() => {
    if (results === null) return;
    setResults(calculateAllBondsWithIke(params));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  function calculate() {
    setResults(calculateAllBondsWithIke(params));
  }

  function handleAmountBlur() {
    const parsed = parseFloat(rawAmount);
    if (!isNaN(parsed)) {
      const rounded = Math.round(parsed / 100) * 100;
      setParams({ investmentAmount: Math.max(100, rounded) });
    }
  }

  function toggleType(type: BondType) {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  }

  const displayResults =
    results && selectedTypes.length > 0
      ? {
          ...results,
          bonds: results.bonds.filter((b) => selectedTypes.includes(b.type)),
          rankedBonds: results.rankedBonds.filter((b) => selectedTypes.includes(b.type)),
        }
      : results;

  return (
    <div className="min-h-screen" style={{ backgroundColor: "var(--color-bg-page)" }}>
      {/* Nagłówek strony */}
      <div className="border-b" style={{ borderColor: "var(--color-border)" }}>
        <div className="mx-auto max-w-7xl px-6 py-10">
          <h1
            className="mb-2 text-4xl font-extrabold uppercase tracking-tight md:text-5xl"
            style={{
              fontFamily: "var(--font-montserrat), sans-serif",
              color: "var(--color-text-primary)",
            }}
          >
            Kalkulator Obligacji Skarbowych
          </h1>
          <p className="text-lg" style={{ color: "var(--color-text-secondary)" }}>
            Sprawdź, ile zarobisz na obligacjach skarbowych i które wybrać przy Twoich założeniach.
          </p>
        </div>
      </div>

      {/* Główna treść */}
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-10">
          {/* Lewa kolumna: formularz + parametry zaawansowane */}
          <div className="lg:col-span-7">
            <div
              className="rounded-lg border p-8 shadow-sm"
              style={{
                backgroundColor: "#ffffff",
                borderColor: "var(--color-border)",
              }}
            >
              <h2
                className="mb-8 flex items-center gap-2 text-xl font-bold uppercase"
                style={{ color: "var(--color-text-primary)" }}
              >
                <span
                  className="material-symbols-outlined"
                  style={{ color: "var(--color-primary)" }}
                >
                  settings_applications
                </span>
                Parametry inwestycji
              </h2>

              <div className="space-y-10">
                {/* Kwota inwestycji */}
                <div>
                  <label
                    htmlFor="investment-amount"
                    className="mb-3 block text-sm font-semibold uppercase"
                    style={{ color: "var(--color-text-secondary)" }}
                  >
                    Kwota inwestycji
                  </label>
                  <div className="relative max-w-md">
                    <input
                      id="investment-amount"
                      type="number"
                      step={100}
                      min={100}
                      value={rawAmount}
                      onChange={(e) => setRawAmount(e.target.value)}
                      onBlur={handleAmountBlur}
                      className="w-full rounded-lg border px-4 py-3 text-lg tabular-nums focus:outline-none"
                      style={{ borderColor: "var(--color-border)" }}
                    />
                    <span
                      className="absolute right-4 top-1/2 -translate-y-1/2 font-semibold"
                      style={{ color: "var(--color-text-secondary)" }}
                    >
                      PLN
                    </span>
                  </div>
                </div>

                {/* Okres inwestycji */}
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <label
                      htmlFor="horizon-range"
                      className="block text-sm font-semibold uppercase"
                      style={{ color: "var(--color-text-secondary)" }}
                    >
                      Okres inwestycji
                    </label>
                    <span
                      className="rounded-full px-3 py-1 text-sm font-bold text-white"
                      style={{ backgroundColor: "var(--color-primary)" }}
                    >
                      {params.horizonYears} {horizonLabel(params.horizonYears)}
                    </span>
                  </div>
                  <input
                    id="horizon-range"
                    type="range"
                    min={1}
                    max={12}
                    value={params.horizonYears}
                    onChange={(e) =>
                      setParams({ horizonYears: parseInt(e.target.value, 10) })
                    }
                    className="h-2 w-full cursor-pointer appearance-none rounded-lg"
                    style={{ accentColor: "var(--color-primary)" }}
                  />
                  <div
                    className="mt-2 flex justify-between px-1 text-xs font-medium"
                    style={{ color: "var(--color-text-secondary)" }}
                  >
                    <span>1 rok</span>
                    <span>12 lat</span>
                  </div>
                </div>

                {/* Typ obligacji */}
                <div>
                  <label
                    className="mb-4 block text-sm font-semibold uppercase"
                    style={{ color: "var(--color-text-secondary)" }}
                  >
                    Typ obligacji (możesz wybrać kilka)
                  </label>
                  <div className="flex flex-wrap gap-3">
                    {ALL_BOND_TYPES.map((type) => {
                      const active = selectedTypes.includes(type);
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => toggleType(type)}
                          className="rounded-full px-4 py-2 font-semibold transition-colors"
                          style={
                            active
                              ? {
                                  backgroundColor: "var(--color-primary)",
                                  color: "#ffffff",
                                  border: "1px solid var(--color-primary)",
                                  boxShadow: "0 1px 4px rgba(0,0,0,0.2)",
                                }
                              : {
                                  backgroundColor: "#ffffff",
                                  color: "var(--color-text-secondary)",
                                  border: "1px solid var(--color-border)",
                                }
                          }
                        >
                          {type}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* IKE toggle */}
                <div
                  className="flex items-center gap-3 rounded-lg p-4"
                  style={{ backgroundColor: "var(--color-bg-surface)" }}
                >
                  <input
                    id="include-ike"
                    type="checkbox"
                    checked={params.includeIke}
                    onChange={(e) => setParams({ includeIke: e.target.checked })}
                    className="h-5 w-5 cursor-pointer"
                    style={{ accentColor: "var(--color-primary)" }}
                  />
                  <label
                    htmlFor="include-ike"
                    className="flex cursor-pointer items-center gap-2 font-semibold"
                    style={{ color: "var(--color-text-primary)" }}
                  >
                    Uwzględnij konto IKE
                    <span
                      className="material-symbols-outlined cursor-help"
                      title="Zwolnienie z podatku Belki — konto IKE pozwala uniknąć 19% podatku od zysku."
                      style={{ color: "var(--color-text-secondary)", fontSize: "18px" }}
                    >
                      info
                    </span>
                  </label>
                </div>

                {/* Przycisk Oblicz */}
                <button
                  type="button"
                  onClick={calculate}
                  className="btn-primary flex w-full items-center justify-center gap-2 rounded-lg py-4 text-sm font-bold uppercase tracking-widest transition-all active:scale-[0.98]"
                >
                  <span className="material-symbols-outlined">calculate</span>
                  Oblicz
                </button>
              </div>
            </div>

            {/* Parametry zaawansowane */}
            <div className="mt-6">
              <AdvancedParams
                inflationByYear={params.inflationByYear}
                nbpRate={params.nbpRate}
                wibor6m={params.wibor6m}
                depositRate={params.depositRate}
                horizonYears={params.horizonYears}
                includeIke={params.includeIke}
                onInflationChange={(v) => setParams({ inflationByYear: v })}
                onNbpRateChange={(v) => setParams({ nbpRate: v })}
                onWibor6mChange={(v) => setParams({ wibor6m: v })}
                onDepositRateChange={(v) => setParams({ depositRate: v })}
                onIncludeIkeChange={(v) => setParams({ includeIke: v })}
              />
            </div>
          </div>

          {/* Prawa kolumna */}
          <div className="lg:col-span-3">
            <StickySummaryCard results={results} />
          </div>
        </div>

        {/* Wyniki */}
        {displayResults && displayResults.rankedBonds.length > 0 && (
          <section className="mt-12" aria-label="Wyniki kalkulacji">
            <BondComparisonChart
              results={displayResults}
              horizonYears={displayResults.params.horizonYears}
            />
            <div className="mt-6">
              <ResultsExplanation results={displayResults} />
            </div>
            <div className="mt-8">
              <ResultsTable results={displayResults} />
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
