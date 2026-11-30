import type { Metadata } from "next";
import { PasoEnConstruccion } from "@/components/steps/PasoEnConstruccion";

export const metadata: Metadata = { title: "Paso 1 · Datos" };

export default function Paso1() {
  return <PasoEnConstruccion numero={1} />;
}
