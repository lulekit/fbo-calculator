import Link from "next/link";

const NAV_ITEMS = [
  { label: "Obligacje", href: "/kalkulator-obligacji", active: true },
  { label: "IKE Obligacje", href: "/ike-obligacje", comingSoon: true },
  { label: "Portfel", href: "#", comingSoon: true },
];

export function Navbar() {
  return (
    <nav
      className="bg-[#0f172a] text-slate-200 px-6 py-3 flex items-center justify-between"
      aria-label="Główna nawigacja"
    >
      <Link
        href="/kalkulator-obligacji"
        className="font-bold text-base text-white hover:text-sky-400 transition-colors"
      >
        💰 FBO Narzędzia
      </Link>

      <ul className="flex gap-6 text-sm items-center" role="list">
        {NAV_ITEMS.map((item) => (
          <li key={item.label}>
            {item.comingSoon ? (
              <span
                className="text-slate-500 cursor-default select-none"
                title="W przygotowaniu"
                aria-label={`${item.label} — wkrótce`}
              >
                {item.label}
                <span className="ml-1 text-xs text-slate-600">(wkrótce)</span>
              </span>
            ) : (
              <Link
                href={item.href}
                className="text-sky-400 font-semibold hover:text-sky-300 transition-colors"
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
