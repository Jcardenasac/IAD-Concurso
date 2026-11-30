import type { Metadata } from "next";
import { Paso3Pesos } from "@/components/steps/Paso3Pesos";
import { Protegido } from "@/components/steps/Protegido";

export const metadata: Metadata = { title: "Paso 3 · Pesos" };

export default function Paso3() {
  return (
    <Protegido numero={3}>
      <Paso3Pesos />
    </Protegido>
  );
}
