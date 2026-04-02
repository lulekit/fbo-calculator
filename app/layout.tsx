import type { Metadata } from "next";
import { Montserrat, Source_Sans_3 } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

const montserrat = Montserrat({
  subsets: ["latin", "latin-ext"],
  variable: "--font-montserrat",
  display: "swap",
});

const sourceSans = Source_Sans_3({
  subsets: ["latin", "latin-ext"],
  variable: "--font-source-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "FBO Narzędzia — Kalkulatory finansowe",
  description:
    "Darmowe kalkulatory i narzędzia finansowe dla każdego, kto chce świadomie inwestować. Kalkulator obligacji skarbowych, IKE i więcej.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pl">
      <body
        className={`${montserrat.variable} ${sourceSans.variable} flex min-h-screen flex-col font-sans`}
        style={{ fontFamily: "var(--font-source-sans), sans-serif" }}
      >
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
