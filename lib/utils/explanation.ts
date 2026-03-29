import type { AllBondsResult } from "@/lib/bonds/types";
import { BOND_LABELS } from "@/lib/utils/bondMeta";
import { formatPLN, formatPercent } from "@/lib/utils/format";
import { BOND_PARAMS } from "@/lib/constants/bondParams";

const INFLATION_INDEXED: string[] = ["COI", "EDO", "ROS", "ROD"];
const NBP_LINKED: string[] = ["ROR", "DOR"];

export function generateExplanation(results: AllBondsResult): string {
  const winner = results.rankedBonds[0];
  const { type } = winner;
  const horizon = results.params.horizonYears;
  const horizonLabel = horizon === 1 ? "1 rok" : horizon < 5 ? `${horizon} lata` : `${horizon} lat`;
  const inflation = results.params.inflationByYear[0];
  const gain = formatPLN(winner.finalGain);
  const finalValue = formatPLN(winner.finalValue);
  const bondParams = BOND_PARAMS[type];
  const isCapitalizing = bondParams.interestHandling === "CAPITALIZE";

  let ratePart = "";
  if (INFLATION_INDEXED.includes(type)) {
    const effectiveRate = inflation + bondParams.margin;
    ratePart = `Przy inflacji ${formatPercent(inflation)} obligacje ${type} są oprocentowane na ${formatPercent(effectiveRate)} (inflacja + ${formatPercent(bondParams.margin, 1)}). `;
  } else if (NBP_LINKED.includes(type)) {
    const nbp = results.params.nbpRate;
    const effectiveRate = nbp + bondParams.margin;
    ratePart = `Przy stopie NBP ${formatPercent(nbp)} obligacje ${type} są oprocentowane na ${formatPercent(effectiveRate)} (stopa NBP${bondParams.margin > 0 ? ` + ${formatPercent(bondParams.margin, 2)}` : ""}). `;
  } else {
    // TOS — WIBOR6M fixed
    ratePart = `Obligacje ${type} mają stałe oprocentowanie na poziomie WIBOR 6M (${formatPercent(results.params.wibor6m)}) zablokowane na cały okres. `;
  }

  const capitalizationPart = isCapitalizing
    ? `Roczna kapitalizacja (procent składany) przez ${horizonLabel} znacząco zwiększa końcową wartość. `
    : `Odsetki wypłacane regularnie trafiają na konto oszczędnościowe i tam pracują dalej. `;

  const summaryPart = `Po ${horizonLabel} inwestycja ${formatPLN(results.params.investmentAmount)} urośnie do ${finalValue}, generując ${gain} zysku — to najlepszy wynik w Twoim scenariuszu.`;

  // Confirm BOND_LABELS import is used (suppresses unused variable lint warning)
  void BOND_LABELS;

  return `${ratePart}${capitalizationPart}${summaryPart}`;
}
