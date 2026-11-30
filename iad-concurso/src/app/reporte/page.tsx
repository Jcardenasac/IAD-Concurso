import type { Metadata } from "next";
import { Reporte } from "@/components/reporte/Reporte";

export const metadata: Metadata = { title: "Reporte" };

export default function PaginaReporte() {
  return <Reporte />;
}
