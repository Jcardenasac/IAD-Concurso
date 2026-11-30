import type { Metadata } from "next";
import { Paso5Resultados } from "@/components/steps/Paso5Resultados";
import { Protegido } from "@/components/steps/Protegido";

export const metadata: Metadata = { title: "Paso 5 · Resultados AHP" };

export default function Paso5() {
  return (
    <Protegido numero={5}>
      <Paso5Resultados />
    </Protegido>
  );
}
