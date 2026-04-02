// components/home/ToolsGrid.tsx
import Link from "next/link";

type ToolStatus = "active" | "coming-soon";

interface Tool {
  title: string;
  description: string;
  href: string;
  status: ToolStatus;
  icon: string;
}

const TOOLS: Tool[] = [
  {
    title: "Kalkulator Obligacji Skarbowych",
    description: "Porównaj 7 typów obligacji i oblicz zysk przy swoich założeniach.",
    href: "/kalkulator-obligacji",
    status: "active",
    icon: "bar_chart",
  },
  {
    title: "IKE Obligacje",
    description: "Sprawdź ile zaoszczędzisz na podatku Belki inwestując przez konto IKE.",
    href: "/ike-obligacje",
    status: "active",
    icon: "savings",
  },
  {
    title: "Kalkulator Portfela",
    description: "Śledź swoje aktywa w jednym miejscu i analizuj dywersyfikację swojego majątku.",
    href: "#",
    status: "coming-soon",
    icon: "account_balance_wallet",
  },
  {
    title: "Kalkulator Inflacji",
    description: "Zobacz jak realnie zmienia się siła nabywcza Twoich oszczędności w czasie.",
    href: "#",
    status: "coming-soon",
    icon: "trending_up",
  },
  {
    title: "Lokaty vs Obligacje",
    description: "Szybkie porównanie aktualnych ofert lokat bankowych z obligacjami skarbowymi.",
    href: "#",
    status: "coming-soon",
    icon: "compare_arrows",
  },
  {
    title: "Kalkulator ETF",
    description: "Oblicz koszty i potencjalne stopy zwrotu z pasywnych funduszy ETF.",
    href: "#",
    status: "coming-soon",
    icon: "query_stats",
  },
];

function ActiveCard({ tool }: { tool: Tool }) {
  return (
    <Link href={tool.href} className="block" style={{ textDecoration: "none" }}>
      <div
        className="flex h-full flex-col rounded-xl border p-8 shadow-sm transition-all duration-300 hover:shadow-xl"
        style={{
          backgroundColor: "#ffffff",
          borderColor: "var(--color-border)",
          borderTopWidth: "4px",
          borderTopColor: "var(--color-primary)",
        }}
      >
        <div
          className="mb-6 flex h-14 w-14 items-center justify-center rounded-lg"
          style={{ backgroundColor: "var(--color-bg-surface)" }}
        >
          <span
            className="material-symbols-outlined"
            style={{ color: "var(--color-primary)", fontSize: "28px" }}
          >
            {tool.icon}
          </span>
        </div>
        <h3
          className="mb-3 text-xl font-bold"
          style={{
            fontFamily: "var(--font-montserrat), sans-serif",
            color: "var(--color-text-primary)",
          }}
        >
          {tool.title}
        </h3>
        <p className="mb-8 flex-grow leading-relaxed" style={{ color: "var(--color-text-secondary)" }}>
          {tool.description}
        </p>
        <span className="inline-flex items-center font-bold" style={{ color: "var(--color-primary)" }}>
          Otwórz <span className="ml-2">→</span>
        </span>
      </div>
    </Link>
  );
}

function ComingSoonCard({ tool }: { tool: Tool }) {
  return (
    <div
      className="relative flex h-full flex-col rounded-xl border border-dashed p-8"
      style={{
        backgroundColor: "var(--color-bg-surface)",
        borderColor: "#8b716e",
        opacity: 0.7,
      }}
    >
      <span
        className="absolute right-4 top-4 rounded px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white"
        style={{ backgroundColor: "var(--color-text-secondary)" }}
      >
        Wkrótce
      </span>
      <div
        className="mb-6 flex h-14 w-14 items-center justify-center rounded-lg"
        style={{ backgroundColor: "var(--color-border)" }}
      >
        <span
          className="material-symbols-outlined"
          style={{ color: "var(--color-text-secondary)", fontSize: "28px" }}
        >
          {tool.icon}
        </span>
      </div>
      <h3
        className="mb-3 text-xl font-bold"
        style={{
          fontFamily: "var(--font-montserrat), sans-serif",
          color: "var(--color-text-secondary)",
        }}
      >
        {tool.title}
      </h3>
      <p className="flex-grow leading-relaxed" style={{ color: "var(--color-text-muted)" }}>
        {tool.description}
      </p>
    </div>
  );
}

export function ToolsGrid() {
  return (
    <section id="nasze-narzedzia" className="py-20" style={{ backgroundColor: "#ffffff" }}>
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12">
          <h2
            className="mb-2 text-3xl font-extrabold uppercase tracking-tight"
            style={{
              fontFamily: "var(--font-montserrat), sans-serif",
              color: "var(--color-text-primary)",
            }}
          >
            Nasze narzędzia
          </h2>
          <div
            className="h-1.5 w-20 rounded-full"
            style={{ backgroundColor: "var(--color-primary)" }}
          />
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((tool) =>
            tool.status === "active" ? (
              <ActiveCard key={tool.title} tool={tool} />
            ) : (
              <ComingSoonCard key={tool.title} tool={tool} />
            )
          )}
        </div>
      </div>
    </section>
  );
}
