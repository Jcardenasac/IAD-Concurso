"use client";

import { motion, stagger, type Variants } from "motion/react";
import { Acentos } from "./Acentos";
import estilos from "./escena.module.css";
import { CURVA } from "./movimiento";

const SALUDO = "Bienvenido";

const capa: Variants = {
  entrada: {},
  presente: { transition: { delayChildren: stagger(0.12) } },
  salida: { transition: { duration: 0.8 } },
};

const panel: Variants = {
  entrada: { opacity: 0, scale: 0.96, y: 18 },
  presente: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.9, ease: CURVA, delayChildren: stagger(0.045, { startDelay: 0.15 }) },
  },
  salida: { opacity: 0, scale: 1.04, filter: "blur(6px)", transition: { duration: 0.75, ease: CURVA } },
};

const letra: Variants = {
  entrada: { opacity: 0, y: 14, filter: "blur(10px)" },
  presente: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.8, ease: CURVA } },
};

const linea: Variants = {
  entrada: { scaleX: 0, opacity: 0 },
  presente: { scaleX: 1, opacity: 1, transition: { duration: 1.3, ease: CURVA, delay: 0.2 } },
};

const lema: Variants = {
  entrada: { opacity: 0, y: 8 },
  presente: { opacity: 1, y: 0, transition: { duration: 0.8, ease: CURVA, delay: 0.75 } },
};

export function Intro() {
  return (
    <motion.div className={estilos.intro} initial="entrada" animate="presente" exit="salida" variants={capa} aria-hidden="true">
      <motion.div className={estilos.introPanel} variants={panel}>
        <Acentos variante="intro" />
        <p className={estilos.introSaludo}>
          {SALUDO.split("").map((caracter, i) => (
            <motion.span key={i} className={estilos.introLetra} variants={letra}>
              {caracter}
            </motion.span>
          ))}
          <motion.span className={estilos.introBarras} variants={letra}>
            {"//"}
          </motion.span>
        </p>
        <motion.span className={estilos.introLinea} variants={linea} />
        <motion.p className={estilos.introLema} variants={lema}>
          AHP · Programación de compromiso
        </motion.p>
      </motion.div>
    </motion.div>
  );
}
