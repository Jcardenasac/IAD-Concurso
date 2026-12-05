"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { revelar } from "@/components/escena/movimiento";
import { pasoDisponible } from "@/model/calculos";
import { useResultado } from "@/model/store";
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
  const indice = PASOS.findIndex((paso) => paso.ruta === ruta);
  const siguiente = PASOS[indice + 1];

  return (
    <motion.footer className={estilos.pie} variants={revelar}>
      <Enlace paso={PASOS[indice - 1]} texto="← Anterior" />
      <Enlace paso={siguiente && pasoDisponible(resultado, siguiente.numero) ? siguiente : undefined} texto="Siguiente →" />
    </motion.footer>
  );
}
