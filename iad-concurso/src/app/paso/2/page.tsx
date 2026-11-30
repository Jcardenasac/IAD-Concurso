import type { Metadata } from "next";
import { PasoEnConstruccion } from "@/components/steps/PasoEnConstruccion";

export const metadata: Metadata = { title: "Paso 2 · Jerarquía" };

export default function Paso2() {
  return <PasoEnConstruccion numero={2} />;
}
