import type { AllBondsResult, BondResult } from "@/lib/bonds/types";
import { Badge } from "@/components/ui/Badge";
import { formatPLN, formatPercent } from "@/lib/utils/format";

interface ResultsTableProps {
  results: AllBondsResult;
}

function VsInflationCell({ diff }: { diff: number }) {
  const positive = diff >= 0;
  return (
    <span className={`font-medium ${positive ? "text-[#15803d]" : "text-[#dc2626]"}`}>
      {positive ? "+" : ""}
      {formatPLN(diff)}
    </span>
  );
}

interface RowProps {
  bond: BondResult;
  inflationFinalValue: number;
  isIke?: boolean;
}

function BondRow({ bond, inflationFinalValue, isIke = false }: RowProps) {
  return (
    <tr className={isIke ? "bg-blue-50" : "odd:bg-white even:bg-slate-50"}>
      <td className="px-4 py-3 whitespace-nowrap">
        <div className="flex items-center gap-2">
          <Badge type={bond.type} />
          {isIke && (
            <span className="text-xs text-blue-600 font-medium">IKE</span>
          )}
        </div>
      </td>
      <td className="px-4 py-3 font-medium text-[#0f172a]">{formatPLN(bond.finalValue)}</td>
      <td className="px-4 py-3 text-[#475569]">{formatPLN(bond.finalGain)}</td>
      <td className="px-4 py-3 text-[#475569]">{formatPercent(bond.finalReturnRate)}</td>
      <td className="px-4 py-3">
        <VsInflationCell diff={bond.finalValue - inflationFinalValue} />
      </td>
    </tr>
  );
}

export function ResultsTable({ results }: ResultsTableProps) {
  const { rankedBonds, ikeVariant, inflation } = results;

  return (
    <div className="overflow-x-auto rounded-[8px] border border-[#e2e8f0]">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="bg-slate-50 border-b border-[#e2e8f0]">
            <th className="px-4 py-3 text-left font-semibold text-[#475569]">Typ</th>
            <th className="px-4 py-3 text-left font-semibold text-[#475569]">Wartość końcowa</th>
            <th className="px-4 py-3 text-left font-semibold text-[#475569]">Zysk</th>
            <th className="px-4 py-3 text-left font-semibold text-[#475569]">Stopa zwrotu</th>
            <th className="px-4 py-3 text-left font-semibold text-[#475569]">vs Inflacja</th>
          </tr>
        </thead>
        <tbody>
          {rankedBonds.map((bond) => (
            <BondRow
              key={bond.type}
              bond={bond}
              inflationFinalValue={inflation.finalValue}
            />
          ))}
          {ikeVariant &&
            [...ikeVariant]
              .sort((a, b) => b.finalValue - a.finalValue)
              .map((bond) => (
                <BondRow
                  key={`ike-${bond.type}`}
                  bond={bond}
                  inflationFinalValue={inflation.finalValue}
                  isIke
                />
              ))}
        </tbody>
      </table>
    </div>
  );
}
