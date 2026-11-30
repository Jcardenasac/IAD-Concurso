import type { Metadata } from "next";
import { Paso8Decision } from "@/components/steps/Paso8Decision";
import { Protegido } from "@/components/steps/Protegido";

export const metadata: Metadata = { title: "Paso 8 · Decisión" };

export default function Paso8() {
  return (
    <Protegido numero={8}>
      <Paso8Decision />
    </Protegido>
  );
}
