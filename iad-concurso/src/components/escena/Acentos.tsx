"use client";

import { motion, useTransform } from "motion/react";
import { useId } from "react";
import { useEscena } from "./contexto";
import estilos from "./escena.module.css";
import { ESPIRAL_ALTO, ESPIRAL_ANCHO, ESPIRAL_ATRAS, ESPIRAL_FRENTE } from "./espiral";
import { emerger } from "./movimiento";

type Variante = "intro" | "inicio" | "pasos";
type Tono = "cobalto" | "lavanda" | "ambar";

interface Acento {
  clase: string;
  profundidad: number;
  esfera?: { tono: Tono; anillos?: boolean };
}

const ESCENAS: Record<Variante, Acento[]> = {
  intro: [
    { clase: "introEspiral", profundidad: 18 },
    { clase: "introEsferaA", profundidad: 12, esfera: { tono: "cobalto", anillos: true } },
    { clase: "introEsferaB", profundidad: 22, esfera: { tono: "lavanda" } },
  ],
  inicio: [
    { clase: "inicioEspiral", profundidad: 22 },
    { clase: "inicioEsferaA", profundidad: 14, esfera: { tono: "cobalto", anillos: true } },
    { clase: "inicioEsferaB", profundidad: 26, esfera: { tono: "ambar" } },
  ],
  pasos: [
    { clase: "pasosEsfera", profundidad: 10, esfera: { tono: "cobalto", anillos: true } },
    { clase: "pasosEspiral", profundidad: 16 },
  ],
};

function Esfera({ tono, anillos }: { tono: Tono; anillos?: boolean }) {
  return (
    <span className={`${estilos.esfera} ${estilos[tono]}`}>
      {anillos && (
        <>
          <span className={estilos.anillo} />
          <span className={`${estilos.anillo} ${estilos.anilloExterior}`} />
        </>
      )}
    </span>
  );
}

function Espiral() {
  const base = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const frente = `espiral-frente-${base}`;
  const atras = `espiral-atras-${base}`;
  return (
    <svg
      className={estilos.espiral}
      viewBox={`0 0 ${ESPIRAL_ANCHO} ${ESPIRAL_ALTO}`}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
    >
      <defs>
        <linearGradient id={frente} x1="0" y1="0" x2={ESPIRAL_ANCHO} y2={ESPIRAL_ALTO} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFD58A" />
          <stop offset="0.45" stopColor="#FF8C24" />
          <stop offset="1" stopColor="#E25E0C" />
        </linearGradient>
        <linearGradient id={atras} x1="0" y1="0" x2={ESPIRAL_ANCHO} y2={ESPIRAL_ALTO} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#C96F17" />
          <stop offset="1" stopColor="#7E3305" />
        </linearGradient>
      </defs>
      <g stroke={`url(#${atras})`}>
        {ESPIRAL_ATRAS.map((tramo) => (
          <path key={tramo.d} d={tramo.d} strokeWidth={tramo.grosor} />
        ))}
      </g>
      <g stroke={`url(#${frente})`}>
        {ESPIRAL_FRENTE.map((tramo) => (
          <path key={tramo.d} d={tramo.d} strokeWidth={tramo.grosor} />
        ))}
      </g>
      <g className={estilos.espiralBrillo} transform="translate(-1 -1.6)">
        {ESPIRAL_FRENTE.map((tramo) => (
          <path key={tramo.d} d={tramo.d} strokeWidth={Math.max(0.8, tramo.grosor * 0.2)} />
        ))}
      </g>
    </svg>
  );
}

function Flotante({ acento }: { acento: Acento }) {
  const { punteroX, punteroY } = useEscena();
  const x = useTransform(punteroX, [-1, 1], [-acento.profundidad, acento.profundidad]);
  const y = useTransform(punteroY, [-1, 1], [-acento.profundidad * 0.7, acento.profundidad * 0.7]);
  return (
    <motion.div className={`${estilos.acento} ${estilos[acento.clase]}`} style={{ x, y }} variants={emerger}>
      <span className={estilos.flota}>{acento.esfera ? <Esfera {...acento.esfera} /> : <Espiral />}</span>
    </motion.div>
  );
}

export function Acentos({ variante }: { variante: Variante }) {
  return (
    <div className={estilos.capaAcentos} aria-hidden="true">
      {ESCENAS[variante].map((acento) => (
        <Flotante key={acento.clase} acento={acento} />
      ))}
    </div>
  );
}
