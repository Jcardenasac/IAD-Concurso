import type { Metadata } from "next";
import { Paso4Normalizar } from "@/components/steps/Paso4Normalizar";
import { Protegido } from "@/components/steps/Protegido";

export const metadata: Metadata = { title: "Paso 4 · Normalizar" };

export default function Paso4() {
  return (
    <Protegido numero={4}>
      <Paso4Normalizar />
    </Protegido>
  );
}
