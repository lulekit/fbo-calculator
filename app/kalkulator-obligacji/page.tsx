import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kalkulator Obligacji Skarbowych | FBO Narzędzia",
  description:
    "Porównaj 7 typów polskich obligacji skarbowych (ROR, DOR, TOS, COI, EDO, ROS, ROD) i sprawdź ile zarobisz przy swoich założeniach.",
};

export default function KalkulatorObligacjiPage() {
  return (
    <div className="min-h-screen">
      {/* Hero / Quick start */}
      <section
        className="bg-gradient-to-br from-[#0f172a] to-[#1e3a5f] text-slate-200 px-6 py-10"
        aria-labelledby="hero-heading"
      >
        <div className="max-w-4xl mx-auto">
          <h1 id="hero-heading" className="text-2xl font-bold text-white mb-2">
            Kalkulator Obligacji Skarbowych
          </h1>
          <p className="text-slate-400 mb-8">
            Sprawdź, ile zarobisz na obligacjach skarbowych i które wybrać przy Twoich założeniach.
          </p>

          {/* TODO: QuickStart component */}
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 text-slate-400 text-sm">
            Formularz kalkulatora — w budowie
          </div>
        </div>
      </section>

      {/* Results */}
      <section className="px-6 py-8 max-w-4xl mx-auto" aria-label="Wyniki kalkulacji">
        {/* TODO: ResultsSummary, ResultsChart, ResultsTable, ResultsExplanation */}
        <div className="bg-white border border-slate-200 rounded-lg p-6 text-slate-400 text-sm text-center">
          Tutaj pojawią się wyniki po obliczeniu
        </div>
      </section>
    </div>
  );
}
