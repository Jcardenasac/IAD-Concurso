import type { ReactNode } from "react";
import estilos from "./ui.module.css";

export function Aviso({ tipo, children }: { tipo: "ok" | "alerta" | "error"; children: ReactNode }) {
  return (
    <div className={`${estilos.aviso} ${estilos[tipo]}`} role={tipo === "ok" ? "status" : "alert"}>
      {children}
    </div>
  );
}
