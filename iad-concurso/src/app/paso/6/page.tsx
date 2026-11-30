import type { Metadata } from "next";
import { PasoEnConstruccion } from "@/components/steps/PasoEnConstruccion";

export const metadata: Metadata = { title: "Paso 6 · Compromiso" };

export default function Paso6() {
  return <PasoEnConstruccion numero={6} />;
}
