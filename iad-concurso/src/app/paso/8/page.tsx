import type { Metadata } from "next";
import { PasoEnConstruccion } from "@/components/steps/PasoEnConstruccion";

export const metadata: Metadata = { title: "Paso 8 · Decisión" };

export default function Paso8() {
  return <PasoEnConstruccion numero={8} />;
}
