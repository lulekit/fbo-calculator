import Link from "next/link";

export function Footer() {
  return (
    <footer style={{ backgroundColor: "var(--color-bg-dark)", color: "var(--color-text-inverse)" }}>
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="flex flex-col gap-8 md:flex-row md:justify-between">
          {/* Brand */}
          <div className="flex flex-col gap-2">
            <span
              className="text-lg font-bold"
              style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
            >
              <span style={{ color: "var(--color-primary)" }}>FBO</span>
              <span className="font-normal"> Narzędzia</span>
            </span>
            <p className="max-w-xs text-sm" style={{ color: "#888888" }}>
              Darmowe kalkulatory finansowe dla każdego, kto chce świadomie inwestować.
            </p>
          </div>

          {/* Links */}
          <div className="flex gap-12 text-sm">
            <div className="flex flex-col gap-3">
              <span className="font-semibold uppercase tracking-wide" style={{ fontSize: "11px", color: "#888888" }}>
                Kalkulatory
              </span>
              <Link href="/kalkulator-obligacji" className="transition-colors hover:text-white" style={{ color: "#cccccc" }}>
                Obligacje skarbowe
              </Link>
              <Link href="/ike-obligacje" className="transition-colors hover:text-white" style={{ color: "#cccccc" }}>
                IKE Obligacje
              </Link>
            </div>
            <div className="flex flex-col gap-3">
              <span className="font-semibold uppercase tracking-wide" style={{ fontSize: "11px", color: "#888888" }}>
                Więcej
              </span>
              <Link
                href="https://marciniwuc.com"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-white"
                style={{ color: "#cccccc" }}
              >
                Blog FBO
              </Link>
              <Link href="/o-projekcie" className="transition-colors hover:text-white" style={{ color: "#cccccc" }}>
                O projekcie
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t pt-6 text-xs" style={{ borderColor: "#333333", color: "#666666" }}>
          <p>
            Narzędzie ma charakter informacyjny i nie stanowi doradztwa inwestycyjnego.
            &nbsp;©&nbsp;{new Date().getFullYear()}&nbsp;FBO&nbsp;Narzędzia.
          </p>
        </div>
      </div>
    </footer>
  );
}
