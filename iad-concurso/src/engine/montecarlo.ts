import { ranking } from "./ahp";
import { mulberry32, pesosAleatorios } from "./random";
import { ganador } from "./sensitivity";

export interface ResultadoMontecarlo {
  porcentajePrimero: number[];
  promedioPuesto: number[];
}

export function montecarlo(P: number[][], corridas: number, semilla: number, alAvanzar?: (fraccion: number) => void): ResultadoMontecarlo {
  const azar = mulberry32(semilla);
  const m = P.length;
  const primeros = Array(m).fill(0);
  const puestos = Array(m).fill(0);
  const aviso = Math.max(1, Math.floor(corridas / 20));
  for (let r = 1; r <= corridas; r++) {
    const w = pesosAleatorios(P[0].length, azar);
    const C = P.map((fila) => fila.reduce((s, p, i) => s + w[i] * p, 0));
    primeros[ganador(C)]++;
    ranking(C, true).forEach((puesto, j) => (puestos[j] += puesto));
    if (alAvanzar && r % aviso === 0) alAvanzar(r / corridas);
  }
  return { porcentajePrimero: primeros.map((x) => (100 * x) / corridas), promedioPuesto: puestos.map((x) => x / corridas) };
}
