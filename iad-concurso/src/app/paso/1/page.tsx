import type { Metadata } from "next";
import { Paso1Datos } from "@/components/steps/Paso1Datos";
import { Protegido } from "@/components/steps/Protegido";

export const metadata: Metadata = { title: "Paso 1 · Datos" };

export default function Paso1() {
  return (
    <Protegido numero={1}>
      <Paso1Datos />
    </Protegido>
  );
}
