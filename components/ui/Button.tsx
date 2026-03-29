import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-semibold px-5 py-2.5 rounded-[8px] transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
  secondary:
    "border border-[#e2e8f0] hover:border-[#cbd5e1] bg-white text-[#0f172a] font-medium px-5 py-2.5 rounded-[8px] transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
  ghost:
    "text-[#2563eb] hover:underline font-medium px-2 py-1 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
};

export function Button({ variant = "primary", className = "", children, ...props }: ButtonProps) {
  return (
    <button className={`${variantClasses[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}
