import type { HTMLAttributes, ReactNode } from "react";
import ui from "./ui.module.css";

export function Desplazable({ etiqueta, children, ...resto }: HTMLAttributes<HTMLDivElement> & { etiqueta: string; children: ReactNode }) {
  return (
    <div className={ui.desplazable} role="region" aria-label={etiqueta} tabIndex={0} {...resto}>
      {children}
    </div>
  );
}
