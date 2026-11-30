import { useId, type ReactNode } from "react";
import estilos from "./ui.module.css";

export function Info({ termino, children }: { termino: string; children: ReactNode }) {
  const id = useId();
  return (
    <span className={estilos.info}>
      <button type="button" aria-label={`Qué es ${termino}`} aria-describedby={id}>
        ⓘ
      </button>
      <span role="tooltip" id={id}>
        {children}
      </span>
    </span>
  );
}
