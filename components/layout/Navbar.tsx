"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const NAV_ITEMS = [
  { label: "Kalkulatory", href: "/" },
  { label: "Blog", href: "https://marciniwuc.com", external: true },
  { label: "O projekcie", href: "/o-projekcie" },
];

export function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/" || pathname.startsWith("/kalkulator") || pathname.startsWith("/ike");
    return pathname === href;
  };

  return (
    <header className="sticky top-0 z-50 border-b bg-white" style={{ borderColor: "var(--color-border)" }}>
      <nav
        className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3"
        aria-label="Główna nawigacja"
      >
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-1 text-lg font-bold leading-none"
          style={{ fontFamily: "var(--font-montserrat), sans-serif" }}
        >
          <span style={{ color: "var(--color-primary)" }}>FBO</span>
          <span style={{ color: "var(--color-text-primary)", fontWeight: 400 }}>
            &nbsp;Narzędzia
          </span>
        </Link>

        {/* Desktop nav links */}
        <ul className="hidden items-center gap-8 text-sm font-medium md:flex" role="list">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <li key={item.label}>
                <Link
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noopener noreferrer" : undefined}
                  className="relative pb-1 transition-colors"
                  style={{
                    color: active ? "var(--color-primary)" : "var(--color-text-secondary)",
                    borderBottom: active ? "2px solid var(--color-primary)" : "2px solid transparent",
                  }}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Hamburger button (mobile only) */}
        <button
          type="button"
          className="flex h-9 w-9 items-center justify-center rounded-md transition-colors md:hidden"
          style={{ color: "var(--color-text-primary)" }}
          aria-label={menuOpen ? "Zamknij menu" : "Otwórz menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen((v) => !v)}
        >
          <span className="material-symbols-outlined">
            {menuOpen ? "close" : "menu"}
          </span>
        </button>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div
          id="mobile-menu"
          className="border-t md:hidden"
          style={{ borderColor: "var(--color-border)", backgroundColor: "#ffffff" }}
        >
          <ul className="mx-auto max-w-7xl px-6 py-4 flex flex-col gap-1" role="list">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    target={item.external ? "_blank" : undefined}
                    rel={item.external ? "noopener noreferrer" : undefined}
                    className="block rounded-md px-3 py-2 text-sm font-medium transition-colors"
                    style={{
                      color: active ? "var(--color-primary)" : "var(--color-text-secondary)",
                      backgroundColor: active ? "var(--color-bg-surface)" : "transparent",
                    }}
                    onClick={() => setMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </header>
  );
}
