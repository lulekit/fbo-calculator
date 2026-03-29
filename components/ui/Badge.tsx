import type { BondType } from "@/lib/bonds/types";
import { BOND_COLORS } from "@/lib/utils/bondMeta";

interface BadgeProps {
  type: BondType;
  className?: string;
}

export function Badge({ type, className = "" }: BadgeProps) {
  const color = BOND_COLORS[type];
  return (
    <span
      className={`inline-block rounded px-2 py-0.5 text-xs font-bold text-white ${className}`}
      style={{ backgroundColor: color }}
    >
      {type}
    </span>
  );
}
