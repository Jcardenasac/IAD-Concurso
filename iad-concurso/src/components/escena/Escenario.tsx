"use client";

import { AnimatePresence, MotionConfig, useMotionValue, useSpring } from "motion/react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ContextoEscena } from "./contexto";
import estilos from "./escena.module.css";
import { Intro } from "./Intro";
import { Manchas } from "./Manchas";

const CLAVE_INTRO = "iad-bienvenida-vista";
const DURACION_INTRO = 1750;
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
  const [fase, setFase] = useState<"inicial" | "intro" | "lista">("inicial");
  const listo = fase === "lista";
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const punteroX = useSpring(x, RESORTE);
  const punteroY = useSpring(y, RESORTE);

  useEffect(() => {
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const omitir = introVista() || reducido;
    const terminar = () => {
      marcarIntroVista();
      setFase("lista");
    };
    const inicio = window.setTimeout(() => (omitir ? terminar() : setFase("intro")), 0);
    if (omitir) return () => window.clearTimeout(inicio);
    const temporizador = window.setTimeout(terminar, DURACION_INTRO);
    window.addEventListener("pointerdown", terminar, { once: true });
    window.addEventListener("keydown", terminar, { once: true });
    return () => {
      window.clearTimeout(inicio);
      window.clearTimeout(temporizador);
      window.removeEventListener("pointerdown", terminar);
      window.removeEventListener("keydown", terminar);
    };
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
        <AnimatePresence>{fase === "intro" && <Intro key="intro" />}</AnimatePresence>
      </ContextoEscena>
    </MotionConfig>
  );
}
