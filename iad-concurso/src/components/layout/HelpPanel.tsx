"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { revelar } from "@/components/escena/movimiento";
import estilos from "./layout.module.css";

export function HelpPanel({ children }: { children: ReactNode }) {
  return (
    <motion.aside className={estilos.tarjeta} aria-labelledby="titulo-ayuda" variants={revelar}>
      <h2 id="titulo-ayuda">¿Qué significa?</h2>
      {children}
    </motion.aside>
  );
}
