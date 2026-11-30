"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { pasoDisponible } from "@/model/calculos";
import { useResultado } from "@/model/store";
import estilos from "./layout.module.css";
import { PASOS } from "./pasos";

export function Stepper() {
  const ruta = usePathname();
  const resultado = useResultado();

  return (
    <nav aria-label="Pasos del método AHP">
      <ol className={estilos.pasos}>
        {PASOS.map((paso) => {
          const contenido = (
            <>
              <span className={estilos.numero}>{paso.numero}</span>
              {paso.titulo}
            </>
          );
          return (
            <li key={paso.numero}>
              {pasoDisponible(resultado, paso.numero) ? (
                <Link href={paso.ruta} className={estilos.paso} aria-current={ruta === paso.ruta ? "step" : undefined}>
                  {contenido}
                </Link>
              ) : (
                <span className={estilos.paso} aria-disabled="true" title="Corrige los errores de los pasos anteriores">
                  {contenido}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
