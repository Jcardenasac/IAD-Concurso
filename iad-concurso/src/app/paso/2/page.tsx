import type { Metadata } from "next";
import { Paso2Jerarquia } from "@/components/steps/Paso2Jerarquia";
import { Protegido } from "@/components/steps/Protegido";

export const metadata: Metadata = { title: "Paso 2 · Jerarquía" };

export default function Paso2() {
  return (
    <Protegido numero={2}>
      <Paso2Jerarquia />
    </Protegido>
  );
}
