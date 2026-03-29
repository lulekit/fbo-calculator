import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "IKE Obligacje | FBO Narzędzia",
  description:
    "Kalkulator IKE Obligacje w przygotowaniu. Już teraz uwzględnij IKE w głównym kalkulatorze obligacji skarbowych.",
};

export default function IkeObligacjePage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="max-w-md text-center">
        <h1 className="mb-3 text-2xl font-bold text-slate-800">IKE Obligacje</h1>
        <p className="mb-6 text-slate-500">
          Oddzielny kalkulator IKE Obligacje jest w przygotowaniu. Już teraz możesz uwzględnić IKE w
          głównym kalkulatorze zaznaczając opcję w parametrach zaawansowanych.
        </p>
        <Link
          href="/kalkulator-obligacji"
          className="inline-block rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
        >
          ← Wróć do kalkulatora
        </Link>
      </div>
    </div>
  );
}
