"use client";

import { motion, useTransform } from "motion/react";
import { useEscena } from "./contexto";
import estilos from "./escena.module.css";

const MANCHAS = ["ambarA", "cobaltoA", "ambarB", "cobaltoB", "ambarC", "cobaltoC"] as const;

export function Manchas() {
  const { punteroX, punteroY } = useEscena();
  const x = useTransform(punteroX, [-1, 1], [16, -16]);
  const y = useTransform(punteroY, [-1, 1], [12, -12]);
  return (
    <motion.div className={estilos.manchas} style={{ x, y }} aria-hidden="true">
      {MANCHAS.map((mancha) => (
        <span key={mancha} className={`${estilos.mancha} ${estilos[mancha]}`} />
      ))}
    </motion.div>
  );
}
