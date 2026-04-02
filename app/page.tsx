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
    icon: "📊",
  },
  {
    title: "IKE Obligacje",
    description: "Sprawdź ile zaoszczędzisz na podatku Belki inwestując przez konto IKE.",
    href: "/ike-obligacje",
    status: "active",
    icon: "🐷",
  },
  {
    title: "Kalkulator Portfela",
    description: "Analiza składu i ryzyka portfela inwestycyjnego.",
    href: "#",
    status: "coming-soon",
    icon: "🥧",
  },
  {
    title: "Kalkulator Inflacji",
    description: "Sprawdź ile traci na wartości Twoje oszczędności.",
    href: "#",
    status: "coming-soon",
    icon: "📈",
  },
  {
    title: "Lokaty vs Obligacje",
    description: "Porównaj rentowność lokat bankowych i obligacji skarbowych.",
    href: "#",
    status: "coming-soon",
    icon: "⚖️",
  },
  {
    title: "Kalkulator ETF",
    description: "Długoterminowe inwestowanie w fundusze ETF.",
    href: "#",
    status: "coming-soon",
    icon: "🌍",
  },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section
        className="py-16 md:py-24"
        style={{ backgroundColor: "var(--color-bg-surface)" }}
      >
        <div className="mx-auto max-w-7xl px-6 text-center">
          <h1
            className="mb-4 text-4xl font-extrabold leading-tight tracking-tight md:text-5xl"
            style={{
              fontFamily: "var(--font-montserrat), sans-serif",
              color: "var(--color-text-primary)",
            }}
          >
            Twoje finanse,{" "}
            <span style={{ color: "var(--color-primary)" }}>prosto wytłumaczone.</span>
          </h1>
          <p
            className="mx-auto mb-8 max-w-xl text-lg"
            style={{ color: "var(--color-text-secondary)" }}
          >
            Darmowe kalkulatory i narzędzia dla każdego, kto chce świadomie inwestować —
            bez żargonu finansowego.
          </p>
          <Link
            href="/kalkulator-obligacji"
            className="btn-primary inline-block rounded-lg px-6 py-3 text-sm font-semibold"
          >
            Zacznij teraz →
          </Link>
        </div>
      </section>

      {/* Tools grid */}
      <section className="py-16" style={{ backgroundColor: "var(--color-bg-page)" }}>
        <div className="mx-auto max-w-7xl px-6">
          <h2
            className="mb-2 text-2xl font-bold"
            style={{
              fontFamily: "var(--font-montserrat), sans-serif",
              color: "var(--color-text-primary)",
            }}
          >
            Nasze narzędzia
          </h2>
          <p className="mb-10 text-sm" style={{ color: "var(--color-text-secondary)" }}>
            Kalkulatory i narzędzia, które pomagają podejmować lepsze decyzje finansowe.
          </p>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {TOOLS.map((tool) => (
              <ToolCard key={tool.title} tool={tool} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function ToolCard({ tool }: { tool: Tool }) {
  const isActive = tool.status === "active";

  const card = (
    <div
      className="flex h-full flex-col rounded-lg border p-6 transition-shadow"
      style={{
        backgroundColor: "var(--color-bg-page)",
        borderColor: "var(--color-border)",
        boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
        opacity: isActive ? 1 : 0.55,
      }}
    >
      <div className="mb-4 flex items-start justify-between">
        <span className="text-3xl" aria-hidden="true">
          {tool.icon}
        </span>
        {!isActive && (
          <span
            className="rounded-full px-2 py-0.5 text-xs font-medium"
            style={{ backgroundColor: "var(--color-bg-surface)", color: "var(--color-text-muted)" }}
          >
            Wkrótce
          </span>
        )}
      </div>
      <h3
        className="mb-2 text-base font-bold"
        style={{ color: "var(--color-text-primary)", fontFamily: "var(--font-montserrat), sans-serif" }}
      >
        {tool.title}
      </h3>
      <p className="mb-4 flex-1 text-sm" style={{ color: "var(--color-text-secondary)" }}>
        {tool.description}
      </p>
      {isActive && (
        <span
          className="text-sm font-semibold"
          style={{ color: "var(--color-primary)" }}
        >
          Otwórz →
        </span>
      )}
    </div>
  );

  if (!isActive) return card;

  return (
    <Link
      href={tool.href}
      className="block"
      style={{ textDecoration: "none" }}
    >
      {card}
    </Link>
  );
}
