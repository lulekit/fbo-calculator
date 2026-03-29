import type { HTMLAttributes } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function Card({ children, className = "", ...props }: CardProps) {
  return (
    <div
      className={`rounded-[8px] border border-[#e2e8f0] bg-[#ffffff] p-5 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
