"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import estilos from "./layout.module.css";
import { PASOS } from "./pasos";

export function Stepper() {
  const ruta = usePathname();

  return (
    <nav aria-label="Pasos del método AHP">
      <ol className={estilos.pasos}>
        {PASOS.map((paso) => (
          <li key={paso.numero}>
            <Link href={paso.ruta} className={estilos.paso} aria-current={ruta === paso.ruta ? "step" : undefined}>
              <span className={estilos.numero}>{paso.numero}</span>
              {paso.titulo}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
