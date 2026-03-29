import Link from "next/link";

const NAV_ITEMS = [
  { label: "Obligacje", href: "/kalkulator-obligacji" },
  { label: "IKE Obligacje", href: "/ike-obligacje", comingSoon: true },
  { label: "Portfel", href: "#", comingSoon: true },
];

export function Navbar() {
  return (
    <nav
      className="flex items-center justify-between bg-[#0f172a] px-6 py-3 text-slate-200"
      aria-label="Główna nawigacja"
    >
      <Link
        href="/"
        className="text-base font-bold text-white transition-colors hover:text-sky-400"
      >
        <span aria-hidden="true">💰</span> FBO Narzędzia
      </Link>

      <ul className="flex items-center gap-6 text-sm" role="list">
        {NAV_ITEMS.map((item) => (
          <li key={item.label}>
            {item.comingSoon ? (
              <span
                className="cursor-default text-slate-500 select-none"
                title="W przygotowaniu"
                aria-label={`${item.label} — wkrótce`}
              >
                {item.label}
                <span className="ml-1 text-xs text-slate-600">(wkrótce)</span>
              </span>
            ) : (
              <Link
                href={item.href}
                className="font-semibold text-sky-400 transition-colors hover:text-sky-300"
              >
                {item.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
