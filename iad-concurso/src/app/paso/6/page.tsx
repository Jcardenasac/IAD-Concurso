import type { Metadata } from "next";
import { Paso6Compromiso } from "@/components/steps/Paso6Compromiso";
import { Protegido } from "@/components/steps/Protegido";

export const metadata: Metadata = { title: "Paso 6 · Compromiso" };

export default function Paso6() {
  return (
    <Protegido numero={6}>
      <Paso6Compromiso />
    </Protegido>
  );
}
