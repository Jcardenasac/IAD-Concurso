"use client";

import { motionValue, type MotionValue } from "motion/react";
import { createContext, useContext } from "react";

export interface Escena {
  listo: boolean;
  punteroX: MotionValue<number>;
  punteroY: MotionValue<number>;
}

const reposo = motionValue(0);

export const ContextoEscena = createContext<Escena>({ listo: true, punteroX: reposo, punteroY: reposo });

export function useEscena() {
  return useContext(ContextoEscena);
}
