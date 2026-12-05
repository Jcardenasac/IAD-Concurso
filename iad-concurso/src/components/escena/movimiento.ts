import { stagger, type Variants } from "motion/react";

export const CURVA = [0.22, 1, 0.36, 1] as const;

export const coreografia: Variants = {
  oculto: {},
  visible: { transition: { delayChildren: stagger(0.11, { startDelay: 0.08 }) } },
};

export const escalonado: Variants = {
  oculto: {},
  visible: { transition: { delayChildren: stagger(0.1, { startDelay: 0.14 }) } },
};

export const grupo: Variants = {
  oculto: {},
  visible: { transition: { delayChildren: stagger(0.05, { startDelay: 0.12 }) } },
};

export const revelar: Variants = {
  oculto: { opacity: 0, y: 32, scale: 0.985 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.95, ease: CURVA, delayChildren: stagger(0.05, { startDelay: 0.2 }) },
  },
};

export const aparecer: Variants = {
  oculto: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.75, ease: CURVA } },
};

export const emerger: Variants = {
  oculto: { opacity: 0, scale: 0.6 },
  visible: { opacity: 1, scale: 1, transition: { duration: 1.4, ease: CURVA } },
  entrada: { opacity: 0, scale: 0.6 },
  presente: { opacity: 1, scale: 1, transition: { duration: 1.4, ease: CURVA, delay: 0.3 } },
};
