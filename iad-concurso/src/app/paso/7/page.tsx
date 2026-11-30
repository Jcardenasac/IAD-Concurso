import type { Metadata } from "next";
import { PasoEnConstruccion } from "@/components/steps/PasoEnConstruccion";

export const metadata: Metadata = { title: "Paso 7 · Sensibilidad" };

export default function Paso7() {
  return <PasoEnConstruccion numero={7} />;
}
