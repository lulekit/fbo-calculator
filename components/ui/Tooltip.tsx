"use client";

import { useState } from "react";

interface TooltipProps {
  text: string;
}

export function Tooltip({ text }: TooltipProps) {
  const [visible, setVisible] = useState(false);

  return (
    <span className="relative inline-block">
      <button
        type="button"
        aria-label="Wyjaśnienie"
        className="h-4 w-4 rounded-full bg-slate-600 text-[10px] leading-none font-bold text-white transition-colors hover:bg-slate-500"
        onMouseEnter={() => setVisible(true)}
        onMouseLeave={() => setVisible(false)}
        onFocus={() => setVisible(true)}
        onBlur={() => setVisible(false)}
      >
        ?
      </button>
      {visible && (
        <span
          role="tooltip"
          className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 w-56 -translate-x-1/2 rounded-[8px] bg-[#0f172a] px-3 py-2 text-xs text-slate-200 shadow-lg"
        >
          {text}
        </span>
      )}
    </span>
  );
}
