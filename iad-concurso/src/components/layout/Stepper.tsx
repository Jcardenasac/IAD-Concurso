"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { aparecer, grupo } from "@/components/escena/movimiento";
import { pasoDisponible } from "@/model/calculos";
import { useResultado } from "@/model/store";
import estilos from "./layout.module.css";
import { PASOS } from "./pasos";

export function Stepper() {
  const ruta = usePathname();
  const resultado = useResultado();

  return (
    <nav aria-label="Pasos del método AHP">
      <motion.ol className={estilos.pasos} variants={grupo}>
        {PASOS.map((paso) => {
          const contenido = (
            <>
              <span className={estilos.numero}>{paso.numero}</span>
              {paso.titulo}
            </>
          );
          return (
            <motion.li key={paso.numero} variants={aparecer}>
              {pasoDisponible(resultado, paso.numero) ? (
                <Link href={paso.ruta} className={estilos.paso} aria-current={ruta === paso.ruta ? "step" : undefined}>
                  {contenido}
                </Link>
              ) : (
                <span className={estilos.paso} aria-disabled="true" title="Corrige los errores de los pasos anteriores">
                  {contenido}
                </span>
              )}
            </motion.li>
          );
        })}
      </motion.ol>
    </nav>
  );
}
