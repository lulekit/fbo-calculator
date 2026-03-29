import type { Metadata } from "next";
import { CalculatorClient } from "@/components/calculator/CalculatorClient";

export const metadata: Metadata = {
  title: "Kalkulator Obligacji Skarbowych | FBO Narzędzia",
  description:
    "Porównaj 7 typów polskich obligacji skarbowych (ROR, DOR, TOS, COI, EDO, ROS, ROD) i sprawdź ile zarobisz przy swoich założeniach.",
};

export default function KalkulatorObligacjiPage() {
  return <CalculatorClient />;
}
