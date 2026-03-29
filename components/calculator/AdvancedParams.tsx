"use client";

import { useState } from "react";
import { Tooltip } from "@/components/ui/Tooltip";

interface AdvancedParamsProps {
  inflationByYear: number[];
  nbpRate: number;
  wibor6m: number;
  depositRate: number;
  includeIke: boolean;
  horizonYears: number;
  onInflationChange: (value: number[]) => void;
  onNbpRateChange: (value: number) => void;
  onWibor6mChange: (value: number) => void;
  onDepositRateChange: (value: number) => void;
  onIncludeIkeChange: (value: boolean) => void;
}

type InflationMode = "single" | "yearly";

// Uncontrolled-style percent input: holds local string state so clear+type works
// correctly in tests and real usage alike. Calls onChange with decimal value on each change.
interface PercentInputProps {
  id: string;
  initialValue: number; // decimal, e.g. 0.0575
  step?: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
  className?: string;
}

function PercentInput({ id, initialValue, step = 0.1, min = 0, max = 30, onChange, className }: PercentInputProps) {
  const [localValue, setLocalValue] = useState((initialValue * 100).toFixed(2));

  return (
    <input
      id={id}
      type="number"
      step={step}
      min={min}
      max={max}
      value={localValue}
      onChange={(e) => {
        setLocalValue(e.target.value);
        const v = parseFloat(e.target.value) / 100;
        onChange(isNaN(v) ? 0 : v);
      }}
      className={className}
    />
  );
}

export function AdvancedParams({
  inflationByYear,
  nbpRate,
  wibor6m,
  depositRate,
  includeIke,
  horizonYears,
  onInflationChange,
  onNbpRateChange,
  onWibor6mChange,
  onDepositRateChange,
  onIncludeIkeChange,
}: AdvancedParamsProps) {
  const [expanded, setExpanded] = useState(false);
  const [inflationMode, setInflationMode] = useState<InflationMode>("single");

  const inputClass =
    "bg-slate-800 border border-slate-600 text-white rounded-[8px] px-3 py-2 text-sm w-28 focus:outline-none focus:border-blue-500";
  const labelClass = "flex items-center gap-1.5 text-sm text-slate-300 font-medium";

  return (
    <div className="mt-4">
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls="advanced-params-panel"
        className="flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200 transition-colors"
        onClick={() => setExpanded((v) => !v)}
      >
        <span aria-label="Parametry zaawansowane" className="font-medium">
          Parametry zaawansowane
        </span>
        <span aria-hidden="true">{expanded ? "▲" : "▼"}</span>
      </button>

      {expanded && (
        <div
          id="advanced-params-panel"
          className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5"
        >
          {/* Inflation */}
          <div className="sm:col-span-2">
            <div className="flex items-center gap-3 mb-2">
              <span className={labelClass}>
                Inflacja
                <Tooltip text="Przewidywana roczna inflacja wpływa na oprocentowanie obligacji indeksowanych (COI, EDO, ROS, ROD). Wyższy poziom inflacji = wyższe odsetki." />
              </span>
              <label className="flex items-center gap-1.5 text-xs text-slate-400 cursor-pointer">
                <input
                  type="radio"
                  name="inflation-mode"
                  value="single"
                  checked={inflationMode === "single"}
                  onChange={() => setInflationMode("single")}
                  className="accent-blue-500"
                />
                Jeden poziom
              </label>
              <label className="flex items-center gap-1.5 text-xs text-slate-400 cursor-pointer">
                <input
                  type="radio"
                  name="inflation-mode"
                  value="yearly"
                  checked={inflationMode === "yearly"}
                  onChange={() => setInflationMode("yearly")}
                  className="accent-blue-500"
                  aria-label="rok po roku"
                />
                Rok po roku
              </label>
            </div>

            {inflationMode === "single" ? (
              <div className="flex items-center gap-2">
                <label htmlFor="inflation-single" className="sr-only">
                  Inflacja (%)
                </label>
                <input
                  id="inflation-single"
                  aria-label="Inflacja"
                  type="number"
                  step="0.1"
                  min="0"
                  max="20"
                  value={(inflationByYear[0] * 100).toFixed(1)}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value) / 100;
                    onInflationChange(Array(12).fill(isNaN(v) ? 0 : v));
                  }}
                  className={inputClass}
                />
                <span className="text-slate-400 text-sm">%</span>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {Array.from({ length: horizonYears }, (_, i) => (
                  <div key={i} className="flex flex-col gap-0.5 items-center">
                    <span className="text-xs text-slate-500">Rok {i + 1}</span>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="20"
                      value={((inflationByYear[i] ?? inflationByYear[0]) * 100).toFixed(1)}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value) / 100;
                        const next = [...inflationByYear];
                        next[i] = isNaN(v) ? 0 : v;
                        onInflationChange(next);
                      }}
                      className="bg-slate-800 border border-slate-600 text-white rounded-[8px] px-2 py-1.5 text-sm w-16 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* NBP Rate */}
          <div className="flex flex-col gap-1">
            <div className={labelClass}>
              <label htmlFor="nbp-rate">
                Stopa referencyjna NBP
              </label>
              <Tooltip text="Główna stopa procentowa Narodowego Banku Polskiego. Wpływa na oprocentowanie obligacji ROR i DOR. Przy wysokiej stopie NBP obligacje krótkoterminowe stają się atrakcyjne." />
            </div>
            <div className="flex items-center gap-2">
              <PercentInput
                id="nbp-rate"
                initialValue={nbpRate}
                onChange={onNbpRateChange}
                className={inputClass}
              />
              <span className="text-slate-400 text-sm">%</span>
            </div>
          </div>

          {/* WIBOR 6M */}
          <div className="flex flex-col gap-1">
            <div className={labelClass}>
              <label htmlFor="wibor-6m">
                WIBOR 6M
              </label>
              <Tooltip text="Warsaw Interbank Offered Rate — stopa, po której banki pożyczają sobie pieniądze na 6 miesięcy. Obligacje TOS mają oprocentowanie zablokowane na poziomie WIBOR 6M w momencie zakupu." />
            </div>
            <div className="flex items-center gap-2">
              <PercentInput
                id="wibor-6m"
                initialValue={wibor6m}
                onChange={onWibor6mChange}
                className={inputClass}
              />
              <span className="text-slate-400 text-sm">%</span>
            </div>
          </div>

          {/* Deposit Rate */}
          <div className="flex flex-col gap-1">
            <div className={labelClass}>
              <label htmlFor="deposit-rate">
                Oprocentowanie lokaty
              </label>
              <Tooltip text="Roczna stopa zwrotu z lokaty bankowej. Służy jako benchmark — odsetki z obligacji przelewanych są na lokatę i dalej pracują. Wpływa też bezpośrednio na linię benchmarku na wykresie." />
            </div>
            <div className="flex items-center gap-2">
              <PercentInput
                id="deposit-rate"
                initialValue={depositRate}
                onChange={onDepositRateChange}
                className={inputClass}
              />
              <span className="text-slate-400 text-sm">%</span>
            </div>
          </div>

          {/* IKE checkbox */}
          <div className="sm:col-span-2 flex items-center gap-3">
            <input
              id="include-ike"
              type="checkbox"
              checked={includeIke}
              onChange={(e) => onIncludeIkeChange(e.target.checked)}
              className="w-4 h-4 accent-blue-500"
              aria-label="IKE Obligacje"
            />
            <label htmlFor="include-ike" className="text-sm text-slate-300 cursor-pointer flex items-center gap-1.5">
              IKE Obligacje (brak podatku Belki)
              <Tooltip text="Konto Indywidualne Emerytalne. Pozwala uniknąć 19% podatku Belki od zysku. W zamian pobierana jest roczna opłata administracyjna (malejąca z 0,16% do 0,10% po 9 latach). Opłacalne szczególnie przy długim horyzoncie." />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
