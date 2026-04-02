// components/home/HeroSection.tsx
import Link from "next/link";

export function HeroSection() {
  return (
    <section
      className="overflow-hidden py-16 md:py-24"
      style={{ backgroundColor: "var(--color-bg-surface)" }}
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-2">
        {/* Lewa kolumna: tekst + CTA */}
        <div className="space-y-8">
          <h1
            className="text-4xl font-extrabold leading-tight tracking-tight md:text-5xl lg:text-6xl"
            style={{
              fontFamily: "var(--font-montserrat), sans-serif",
              color: "var(--color-text-primary)",
              textTransform: "uppercase",
            }}
          >
            Twoje finanse,
            <br />
            <span style={{ color: "var(--color-primary)" }}>prosto wytłumaczone.</span>
          </h1>
          <p
            className="max-w-xl text-xl leading-relaxed"
            style={{ color: "var(--color-text-secondary)" }}
          >
            Darmowe kalkulatory i narzędzia dla każdego, kto chce świadomie inwestować
            i budować swoją wolność finansową.
          </p>
          <div className="flex flex-col gap-4 pt-4 sm:flex-row">
            <Link
              href="/kalkulator-obligacji"
              className="btn-primary rounded-md px-8 py-4 text-center text-lg font-bold transition-all active:scale-95 hover:opacity-90"
            >
              Zacznij teraz
            </Link>
            <Link
              href="#nasze-narzedzia"
              className="rounded-md border-2 px-8 py-4 text-center text-lg font-bold transition-all active:scale-95"
              style={{
                borderColor: "var(--color-text-primary)",
                color: "var(--color-text-primary)",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.backgroundColor =
                  "var(--color-text-primary)";
                (e.currentTarget as HTMLElement).style.color = "#ffffff";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.backgroundColor = "transparent";
                (e.currentTarget as HTMLElement).style.color = "var(--color-text-primary)";
              }}
            >
              Dowiedz się więcej
            </Link>
          </div>
        </div>

        {/* Prawa kolumna: dekoracyjna karta wykresu */}
        <div className="relative">
          <div
            className="ml-auto max-w-md rotate-2 rounded-xl border p-8 shadow-2xl transition-transform duration-500 hover:rotate-0"
            style={{
              backgroundColor: "#ffffff",
              borderColor: "var(--color-border-strong)",
            }}
          >
            {/* Nagłówek karty */}
            <div className="mb-6 flex items-end justify-between">
              <div>
                <p
                  className="text-sm font-semibold uppercase tracking-wider"
                  style={{ color: "var(--color-text-secondary)" }}
                >
                  Zysk z obligacji EDO
                </p>
                <h3
                  className="tabular-nums text-3xl font-bold"
                  style={{ color: "var(--color-text-primary)" }}
                >
                  +12 450,20 zł
                </h3>
              </div>
              <span className="rounded bg-green-100 px-2 py-1 text-xs font-bold text-green-700">
                +8.5% r/r
              </span>
            </div>

            {/* Pseudowykres CSS */}
            <div
              className="relative h-48 w-full overflow-hidden rounded-lg"
              style={{ backgroundColor: "var(--color-bg-surface)" }}
            >
              <div className="absolute inset-0 flex items-end justify-between space-x-2 px-4 pb-4">
                {[
                  { height: "30%", opacity: 0.2 },
                  { height: "45%", opacity: 0.3 },
                  { height: "60%", opacity: 0.4 },
                  { height: "85%", opacity: 0.6 },
                  { height: "100%", opacity: 1.0 },
                ].map((bar, i) => (
                  <div
                    key={i}
                    className="w-full rounded-t-sm"
                    style={{
                      height: bar.height,
                      backgroundColor: `rgba(211, 84, 74, ${bar.opacity})`,
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Etykiety osi X */}
            <div
              className="mt-6 flex justify-between text-xs font-semibold uppercase"
              style={{ color: "var(--color-text-secondary)" }}
            >
              {["Rok 1", "Rok 2", "Rok 3", "Rok 4", "Dziś"].map((label) => (
                <span key={label}>{label}</span>
              ))}
            </div>
          </div>

          {/* Dekoracyjne "blobs" */}
          <div
            className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full blur-3xl"
            style={{ backgroundColor: "var(--color-primary)", opacity: 0.1 }}
          />
          <div
            className="pointer-events-none absolute -bottom-10 -left-10 h-40 w-40 rounded-full blur-3xl"
            style={{ backgroundColor: "#2178c3", opacity: 0.05 }}
          />
        </div>
      </div>
    </section>
  );
}
