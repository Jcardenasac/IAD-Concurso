import type { ReactNode } from "react";
import estilos from "./layout.module.css";

export function HelpPanel({ children }: { children: ReactNode }) {
  return (
    <aside className={estilos.tarjeta} aria-labelledby="titulo-ayuda">
      <h2 id="titulo-ayuda">¿Qué significa?</h2>
      {children}
    </aside>
  );
}
