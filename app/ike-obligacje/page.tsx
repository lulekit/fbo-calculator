import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "IKE Obligacje | FBO Narzędzia",
  description:
    "Kalkulator IKE Obligacje w przygotowaniu. Już teraz uwzględnij IKE w głównym kalkulatorze obligacji skarbowych.",
};

export default function IkeObligacjePage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        <h1 className="text-2xl font-bold text-slate-800 mb-3">IKE Obligacje</h1>
        <p className="text-slate-500 mb-6">
          Oddzielny kalkulator IKE Obligacje jest w przygotowaniu. Już teraz możesz
          uwzględnić IKE w głównym kalkulatorze zaznaczając opcję w parametrach zaawansowanych.
        </p>
        <Link
          href="/kalkulator-obligacji"
          className="inline-block bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
        >
          ← Wróć do kalkulatora
        </Link>
      </div>
    </div>
  );
}
