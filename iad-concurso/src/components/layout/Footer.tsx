"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { revelar } from "@/components/escena/movimiento";
import { RUTAS } from "@/components/inicio/rutas";
import { pasoDisponible } from "@/model/calculos";
import { useModelo, useResultado } from "@/model/store";
import estilos from "./layout.module.css";
import { PASOS, type Paso } from "./pasos";

function Enlace({ paso, texto }: { paso?: Paso; texto: string }) {
  if (!paso) {
    return (
      <span className={estilos.boton} aria-disabled="true">
        {texto}
      </span>
    );
  }
  return (
    <Link href={paso.ruta} className={estilos.boton}>
      {texto}
    </Link>
  );
}

export function Footer() {
  const ruta = usePathname();
  const resultado = useResultado();
  const idGuia = useModelo((estado) => estado.ruta);
  const guia = RUTAS.find((r) => r.id === idGuia);
  const indice = PASOS.findIndex((paso) => paso.ruta === ruta);
  const enGuia = guia?.pasos.findIndex((p) => p.paso === indice + 1) ?? -1;
  const vecino = (salto: number) => {
    const deGuia = enGuia >= 0 ? guia!.pasos[enGuia + salto] : undefined;
    return deGuia ? PASOS[deGuia.paso - 1] : PASOS[indice + salto];
  };
  const siguiente = vecino(1);

  return (
    <motion.footer className={estilos.pie} variants={revelar}>
      <Enlace paso={vecino(-1)} texto="← Anterior" />
      <Enlace paso={siguiente && pasoDisponible(resultado, siguiente.numero) ? siguiente : undefined} texto="Siguiente →" />
    </motion.footer>
  );
}
