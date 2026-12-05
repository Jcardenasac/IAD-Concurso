"use client";

import { AnimatePresence, MotionConfig, useMotionValue, useSpring } from "motion/react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ContextoEscena } from "./contexto";
import estilos from "./escena.module.css";
import { Intro } from "./Intro";
import { Manchas } from "./Manchas";

const CLAVE_INTRO = "iad-bienvenida-vista";
const DURACION_INTRO = 1750;
const DURACION_INTRO_REDUCIDA = 900;
const RESORTE = { stiffness: 40, damping: 18, mass: 0.8 };

function introVista() {
  try {
    return sessionStorage.getItem(CLAVE_INTRO) === "1";
  } catch {
    return false;
  }
}

function marcarIntroVista() {
  try {
    sessionStorage.setItem(CLAVE_INTRO, "1");
  } catch {
    return;
  }
}

export function Escenario({ children }: { children: ReactNode }) {
  const [listo, setListo] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const punteroX = useSpring(x, RESORTE);
  const punteroY = useSpring(y, RESORTE);

  useEffect(() => {
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const espera = introVista() ? 0 : reducido ? DURACION_INTRO_REDUCIDA : DURACION_INTRO;
    const temporizador = window.setTimeout(() => {
      marcarIntroVista();
      setListo(true);
    }, espera);
    return () => window.clearTimeout(temporizador);
  }, []);

  useEffect(() => {
    const punteroFino = window.matchMedia("(pointer: fine)").matches;
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!punteroFino || reducido) return;
    const mover = (evento: PointerEvent) => {
      x.set((evento.clientX / window.innerWidth) * 2 - 1);
      y.set((evento.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", mover, { passive: true });
    return () => window.removeEventListener("pointermove", mover);
  }, [x, y]);

  const escena = useMemo(() => ({ listo, punteroX, punteroY }), [listo, punteroX, punteroY]);

  return (
    <MotionConfig reducedMotion="user">
      <ContextoEscena value={escena}>
        <div className={estilos.lienzo} aria-hidden="true" />
        <Manchas />
        <div className={estilos.contenido} data-revelada={listo}>
          {children}
        </div>
        <AnimatePresence>{!listo && <Intro key="intro" />}</AnimatePresence>
      </ContextoEscena>
    </MotionConfig>
  );
}
