import type { Metadata } from "next";
import { PasoEnConstruccion } from "@/components/steps/PasoEnConstruccion";

export const metadata: Metadata = { title: "Paso 4 · Normalizar" };

export default function Paso4() {
  return <PasoEnConstruccion numero={4} />;
}
