import type { Metadata } from "next";
import { Paso7Sensibilidad } from "@/components/steps/Paso7Sensibilidad";
import { Protegido } from "@/components/steps/Protegido";

export const metadata: Metadata = { title: "Paso 7 · Sensibilidad" };

export default function Paso7() {
  return (
    <Protegido numero={7}>
      <Paso7Sensibilidad />
    </Protegido>
  );
}
