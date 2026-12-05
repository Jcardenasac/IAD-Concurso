"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { useEscena } from "./contexto";
import estilos from "./escena.module.css";
import { coreografia, escalonado, revelar } from "./movimiento";

export function Coreografia({ className, children }: { className?: string; children: ReactNode }) {
  const { listo } = useEscena();
  return (
    <motion.div className={className} initial="oculto" animate={listo ? "visible" : "oculto"} variants={coreografia}>
      {children}
    </motion.div>
  );
}

export function Escalonado({ children }: { children: ReactNode }) {
  const { listo } = useEscena();
  return (
    <motion.div className={estilos.contenidos} initial="oculto" animate={listo ? "visible" : "oculto"} variants={escalonado}>
      {children}
    </motion.div>
  );
}

export function Pieza({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <motion.div className={className} variants={revelar}>
      {children}
    </motion.div>
  );
}
