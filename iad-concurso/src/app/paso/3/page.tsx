import type { Metadata } from "next";
import { PasoEnConstruccion } from "@/components/steps/PasoEnConstruccion";

export const metadata: Metadata = { title: "Paso 3 · Pesos" };

export default function Paso3() {
  return <PasoEnConstruccion numero={3} />;
}
