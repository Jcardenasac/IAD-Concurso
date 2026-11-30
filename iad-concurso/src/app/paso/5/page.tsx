import type { Metadata } from "next";
import { PasoEnConstruccion } from "@/components/steps/PasoEnConstruccion";

export const metadata: Metadata = { title: "Paso 5 · Resultados AHP" };

export default function Paso5() {
  return <PasoEnConstruccion numero={5} />;
}
