import type { BondType } from "@/lib/bonds/types";

export const BOND_COLORS: Record<BondType, string> = {
  ROR: "#2563eb",
  DOR: "#7c3aed",
  TOS: "#0891b2",
  COI: "#d97706",
  EDO: "#16a34a",
  ROS: "#dc2626",
  ROD: "#9333ea",
};

export const DEPOSIT_COLOR = "#94a3b8";
export const INFLATION_COLOR = "#ef4444";

export const BOND_LABELS: Record<BondType, { name: string; period: string; index: string }> = {
  ROR: { name: "ROR", period: "1 rok", index: "stopa NBP" },
  DOR: { name: "DOR", period: "2 lata", index: "stopa NBP + 0,15%" },
  TOS: { name: "TOS", period: "3 lata", index: "WIBOR 6M (stała)" },
  COI: { name: "COI", period: "4 lata", index: "inflacja + 1,5%" },
  EDO: { name: "EDO", period: "10 lat", index: "inflacja + 2%" },
  ROS: { name: "ROS", period: "6 lat", index: "inflacja + 2%" },
  ROD: { name: "ROD", period: "12 lat", index: "inflacja + 2,5%" },
};
