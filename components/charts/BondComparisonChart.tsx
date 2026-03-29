"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type { AllBondsResult } from "@/lib/bonds/types";
import { BOND_COLORS, BOND_LABELS, DEPOSIT_COLOR, INFLATION_COLOR } from "@/lib/utils/bondMeta";
import { formatPLN } from "@/lib/utils/format";

interface BondComparisonChartProps {
  results: AllBondsResult;
  horizonYears: number;
}

export function BondComparisonChart({ results, horizonYears }: BondComparisonChartProps) {
  const data = Array.from({ length: horizonYears }, (_, i) => ({
    year: i + 1,
    ...Object.fromEntries(
      results.bonds.map((b) => [b.type, Math.round(b.yearlyResults[i].value)])
    ),
    deposit: Math.round(results.deposit.yearlyResults[i].value),
    inflation: Math.round(results.inflation.yearlyResults[i].value),
  }));

  return (
    <div className="w-full">
      <h2 className="text-base font-semibold text-[#0f172a] mb-4">
        Wartość inwestycji w czasie
      </h2>
      <ResponsiveContainer width="100%" height={320}>
        <LineChart data={data} margin={{ top: 4, right: 16, bottom: 4, left: 16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis
            dataKey="year"
            tickFormatter={(v: number) => `${v}r`}
            tick={{ fontSize: 12, fill: "#475569" }}
          />
          <YAxis
            tickFormatter={(v: number) => formatPLN(v)}
            tick={{ fontSize: 11, fill: "#475569" }}
            width={80}
          />
          <Tooltip
            formatter={(value, name) => [
              formatPLN(Number(value)),
              name === "deposit"
                ? "Lokata"
                : name === "inflation"
                  ? "Inflacja"
                  : BOND_LABELS[name as keyof typeof BOND_LABELS]?.name ?? String(name),
            ]}
            labelFormatter={(label) => `Rok ${label}`}
          />
          <Legend
            formatter={(value: string) =>
              value === "deposit"
                ? "Lokata"
                : value === "inflation"
                  ? "Inflacja"
                  : value
            }
          />
          {results.bonds.map((b) => (
            <Line
              key={b.type}
              type="monotone"
              dataKey={b.type}
              stroke={BOND_COLORS[b.type]}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
          ))}
          <Line
            type="monotone"
            dataKey="deposit"
            stroke={DEPOSIT_COLOR}
            strokeWidth={1.5}
            strokeDasharray="4 2"
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="inflation"
            stroke={INFLATION_COLOR}
            strokeWidth={1.5}
            strokeDasharray="2 2"
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
