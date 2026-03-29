import type { AllBondsResult } from "@/lib/bonds/types";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatPLN } from "@/lib/utils/format";

interface ResultsSummaryProps {
  results: AllBondsResult;
}

export function ResultsSummary({ results }: ResultsSummaryProps) {
  const { rankedBonds, ikeVariant, inflation } = results;
  const first = rankedBonds[0];
  const second = rankedBonds[1];
  const inflationAdvantage = first.finalValue - inflation.finalValue;

  // Best IKE bond by final value
  const bestIke = ikeVariant
    ? [...ikeVariant].sort((a, b) => b.finalValue - a.finalValue)[0]
    : null;
  const ikeSavings = bestIke ? bestIke.finalValue - first.finalValue : null;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* Card 1 */}
      <Card>
        <p className="mb-2 text-xs font-semibold tracking-wide text-[#475569] uppercase">
          Najlepszy wynik
        </p>
        <div className="mb-1 flex items-center gap-2">
          <Badge type={first.type} />
          <span className="text-xl font-bold text-[#0f172a]">{formatPLN(first.finalValue)}</span>
        </div>
        <p className="text-sm text-[#475569]">{formatPLN(first.finalGain)} zysku</p>
      </Card>

      {/* Card 2 */}
      <Card>
        <p className="mb-2 text-xs font-semibold tracking-wide text-[#475569] uppercase">
          Drugi wynik
        </p>
        <div className="mb-1 flex items-center gap-2">
          <Badge type={second.type} />
          <span className="text-xl font-bold text-[#0f172a]">{formatPLN(second.finalValue)}</span>
        </div>
        <p className="text-sm text-[#475569]">{formatPLN(second.finalGain)} zysku</p>
      </Card>

      {/* Card 3 */}
      <Card>
        <p className="mb-2 text-xs font-semibold tracking-wide text-[#475569] uppercase">
          Przewaga nad inflacją
        </p>
        <p className="text-xl font-bold text-[#0f172a]">{formatPLN(inflationAdvantage)}</p>
        <p className="text-sm text-[#475569]">realna ochrona kapitału</p>
      </Card>

      {/* Card 4 */}
      <Card>
        <p className="mb-2 text-xs font-semibold tracking-wide text-[#475569] uppercase">
          IKE Obligacje
        </p>
        {ikeSavings !== null ? (
          <>
            <p className="text-xl font-bold text-[#0f172a]">{formatPLN(ikeSavings)}</p>
            <p className="text-sm text-[#475569]">zaoszczędzonego podatku</p>
          </>
        ) : (
          <p className="text-sm text-[#475569]">Włącz IKE w parametrach zaawansowanych</p>
        )}
      </Card>
    </div>
  );
}
