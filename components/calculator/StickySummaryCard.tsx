import type { AllBondsResult } from "@/lib/bonds/types";
import { formatPLN, formatPercent } from "@/lib/utils/format";

interface StickySummaryCardProps {
  results: AllBondsResult | null;
}

interface SummaryRowProps {
  label: string;
  value: string | null;
  highlight?: boolean;
}

function SummaryRow({ label, value, highlight = false }: SummaryRowProps) {
  return (
    <div
      className="flex flex-col gap-1 rounded-lg p-4"
      style={{ backgroundColor: "var(--color-bg-surface)" }}
    >
      <span
        className="text-xs font-semibold uppercase"
        style={{ color: "var(--color-text-secondary)" }}
      >
        {label}
      </span>
      <span
        className="text-2xl font-extrabold tabular-nums"
        style={{
          color: highlight ? "var(--color-success)" : "var(--color-text-primary)",
        }}
      >
        {value ?? "—"}
      </span>
    </div>
  );
}

export function StickySummaryCard({ results }: StickySummaryCardProps) {
  const best = results?.rankedBonds[0] ?? null;
  const worst =
    results && results.rankedBonds.length > 0
      ? results.rankedBonds[results.rankedBonds.length - 1]
      : null;

  return (
    <div className="sticky top-24">
      <div
        className="rounded-lg border p-6 shadow-sm"
        style={{
          backgroundColor: "#ffffff",
          borderColor: "var(--color-border)",
        }}
      >
        <h2
          className="mb-6 flex items-center gap-2 text-lg font-bold uppercase"
          style={{ color: "var(--color-text-primary)" }}
        >
          <span
            className="material-symbols-outlined"
            style={{ color: "var(--color-primary)" }}
          >
            insights
          </span>
          Podsumowanie
        </h2>

        <div className="space-y-3">
          <SummaryRow
            label="Najlepsza stopa zwrotu"
            value={best ? formatPercent(best.finalReturnRate) : null}
            highlight={!!best}
          />
          <SummaryRow
            label="Najwyższy zysk"
            value={best ? formatPLN(best.finalGain) : null}
            highlight={!!best}
          />
          <SummaryRow
            label="Najgorszy wynik"
            value={worst ? formatPercent(worst.finalReturnRate) : null}
            highlight={false}
          />
        </div>

        {results && (
          <div
            className="mt-4 flex items-center gap-2 border-t pt-4 text-xs italic"
            style={{ borderColor: "var(--color-border)", color: "var(--color-text-muted)" }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>
              schedule
            </span>
            Zaktualizowano: kwiecień 2026
          </div>
        )}
      </div>
    </div>
  );
}
