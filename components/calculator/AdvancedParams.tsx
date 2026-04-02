"use client";

import { useState } from "react";
import { Tooltip } from "@/components/ui/Tooltip";

interface AdvancedParamsProps {
  inflationByYear: number[];
  nbpRate: number;
  wibor6m: number;
  depositRate: number;
  horizonYears: number;
  onInflationChange: (value: number[]) => void;
  onNbpRateChange: (value: number) => void;
  onWibor6mChange: (value: number) => void;
  onDepositRateChange: (value: number) => void;
}

type InflationMode = "single" | "yearly";

interface PercentInputProps {
  id: string;
  initialValue: number;
  step?: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
  className?: string;
  style?: React.CSSProperties;
}

function PercentInput({
  id,
  initialValue,
  step = 0.1,
  min = 0,
  max = 30,
  onChange,
  className,
  style,
}: PercentInputProps) {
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
      style={style}
    />
  );
}

export function AdvancedParams({
  inflationByYear,
  nbpRate,
  wibor6m,
  depositRate,
  horizonYears,
  onInflationChange,
  onNbpRateChange,
  onWibor6mChange,
  onDepositRateChange,
}: AdvancedParamsProps) {
  const [expanded, setExpanded] = useState(false);
  const [inflationMode, setInflationMode] = useState<InflationMode>("single");

  const inputClass = "w-28 rounded-[8px] border px-3 py-2 text-sm focus:outline-none focus:ring-1";
  const inputStyle: React.CSSProperties = {
    borderColor: "var(--color-border)",
    color: "var(--color-text-primary)",
    backgroundColor: "#ffffff",
  };
  const labelStyle: React.CSSProperties = { color: "var(--color-text-secondary)" };

  return (
    <div className="mt-4">
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls="advanced-params-panel"
        className="flex items-center gap-2 text-sm font-medium transition-colors hover:text-[#d3544a]"
        style={{ color: "var(--color-text-secondary)" }}
        onClick={() => setExpanded((v) => !v)}
      >
        <span aria-label="Parametry zaawansowane">Parametry zaawansowane</span>
        <span aria-hidden="true">{expanded ? "▲" : "▼"}</span>
      </button>

      {expanded && (
        <div
          id="advanced-params-panel"
          className="mt-4 grid grid-cols-1 gap-x-6 gap-y-5 rounded-lg border p-6 sm:grid-cols-2"
          style={{
            borderColor: "var(--color-border)",
            backgroundColor: "var(--color-bg-surface)",
          }}
        >
          {/* Inflacja */}
          <div className="sm:col-span-2">
            <div className="mb-2 flex items-center gap-3">
              <span className="flex items-center gap-1.5 text-sm font-medium" style={labelStyle}>
                Inflacja
                <Tooltip text="Przewidywana roczna inflacja wpływa na oprocentowanie obligacji indeksowanych (COI, EDO, ROS, ROD). Wyższy poziom inflacji = wyższe odsetki." />
              </span>
              <label className="flex cursor-pointer items-center gap-1.5 text-xs" style={labelStyle}>
                <input
                  type="radio"
                  name="inflation-mode"
                  value="single"
                  checked={inflationMode === "single"}
                  onChange={() => setInflationMode("single")}
                  style={{ accentColor: "var(--color-primary)" }}
                />
                Jeden poziom
              </label>
              <label className="flex cursor-pointer items-center gap-1.5 text-xs" style={labelStyle}>
                <input
                  type="radio"
                  name="inflation-mode"
                  value="yearly"
                  checked={inflationMode === "yearly"}
                  onChange={() => setInflationMode("yearly")}
                  style={{ accentColor: "var(--color-primary)" }}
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
                  style={inputStyle}
                />
                <span className="text-sm" style={labelStyle}>
                  %
                </span>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {Array.from({ length: horizonYears }, (_, i) => (
                  <div key={i} className="flex flex-col items-center gap-0.5">
                    <span className="text-xs" style={{ color: "var(--color-text-muted)" }}>
                      Rok {i + 1}
                    </span>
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
                      className="w-16 rounded-[8px] border px-2 py-1.5 text-sm focus:outline-none"
                      style={inputStyle}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Stopa NBP */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-sm font-medium" style={labelStyle}>
              <label htmlFor="nbp-rate">Stopa referencyjna NBP</label>
              <Tooltip text="Główna stopa procentowa Narodowego Banku Polskiego. Wpływa na oprocentowanie obligacji ROR i DOR. Przy wysokiej stopie NBP obligacje krótkoterminowe stają się atrakcyjne." />
            </div>
            <div className="flex items-center gap-2">
              <PercentInput
                id="nbp-rate"
                initialValue={nbpRate}
                onChange={onNbpRateChange}
                className={inputClass}
                style={inputStyle}
              />
              <span className="text-sm" style={labelStyle}>%</span>
            </div>
          </div>

          {/* WIBOR 6M */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-sm font-medium" style={labelStyle}>
              <label htmlFor="wibor-6m">WIBOR 6M</label>
              <Tooltip text="Warsaw Interbank Offered Rate — stopa, po której banki pożyczają sobie pieniądze na 6 miesięcy. Obligacje TOS mają oprocentowanie zablokowane na poziomie WIBOR 6M w momencie zakupu." />
            </div>
            <div className="flex items-center gap-2">
              <PercentInput
                id="wibor-6m"
                initialValue={wibor6m}
                onChange={onWibor6mChange}
                className={inputClass}
                style={inputStyle}
              />
              <span className="text-sm" style={labelStyle}>%</span>
            </div>
          </div>

          {/* Oprocentowanie lokaty */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-sm font-medium" style={labelStyle}>
              <label htmlFor="deposit-rate">Oprocentowanie lokaty</label>
              <Tooltip text="Roczna stopa zwrotu z lokaty bankowej. Służy jako benchmark — odsetki z obligacji przelewanych są na lokatę i dalej pracują. Wpływa też bezpośrednio na linię benchmarku na wykresie." />
            </div>
            <div className="flex items-center gap-2">
              <PercentInput
                id="deposit-rate"
                initialValue={depositRate}
                onChange={onDepositRateChange}
                className={inputClass}
                style={inputStyle}
              />
              <span className="text-sm" style={labelStyle}>%</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
