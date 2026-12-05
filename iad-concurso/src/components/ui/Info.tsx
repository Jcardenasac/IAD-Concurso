import { useId, type ReactNode } from "react";
import estilos from "./ui.module.css";

export function Info({ termino, children }: { termino: string; children: ReactNode }) {
  const id = useId();
  return (
    <span className={estilos.info}>
      <button type="button" aria-label={`Qué es ${termino}`} aria-describedby={id}>
        <svg width="17" height="17" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <circle cx="8" cy="8" r="6.9" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <path d="M8 7.1v4.3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="8" cy="4.8" r="0.95" fill="currentColor" />
        </svg>
      </button>
      <span role="tooltip" id={id}>
        {children}
      </span>
    </span>
  );
}
