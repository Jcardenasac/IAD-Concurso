"use client";

import { motion } from "motion/react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Escalonado } from "@/components/escena/Coreografia";
import { revelar } from "@/components/escena/movimiento";
import estilos from "@/components/layout/layout.module.css";
import { PASOS } from "@/components/layout/pasos";
import { Aviso } from "@/components/ui/Aviso";
import { pasoDisponible } from "@/model/calculos";
import { useResultado } from "@/model/store";

export function Protegido({ numero, children }: { numero: number; children: ReactNode }) {
  const resultado = useResultado();
  if (pasoDisponible(resultado, numero)) return <Escalonado key="disponible">{children}</Escalonado>;
  const pendiente = PASOS.find((paso) => !pasoDisponible(resultado, paso.numero + 1))!;
  return (
    <Escalonado key="bloqueado">
      <motion.main className={`${estilos.tarjeta} ${estilos.ancho}`} variants={revelar}>
        <h1>Paso {numero} · {PASOS[numero - 1].titulo}</h1>
        <Aviso tipo="alerta">
          <p>
            Este paso todavía no está habilitado: el paso {pendiente.numero} · {pendiente.titulo} tiene errores.
          </p>
          <Link href={pendiente.ruta}>Ir al paso {pendiente.numero}</Link>
        </Aviso>
      </motion.main>
    </Escalonado>
  );
}
