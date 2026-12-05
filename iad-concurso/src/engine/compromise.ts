import { ranking } from "./ahp";
import { columna, transponer, type Sentido } from "./normalize";

export type Normalizacion = "lineal" | "vectorial" | "suma";

export interface Compromiso {
  brechas: number[][];
  L1: number[];
  L2: number[];
  Linf: number[];
  Lp: number[];
  puestos: { L1: number[]; L2: number[]; Linf: number[]; Lp: number[] };
  conjunto: number[];
}

export function brechas(X: number[][], sentidos: Sentido[], normalizacion: Normalizacion): number[][] {
  const cols = sentidos.map((sentido, i) => {
    const raw = columna(X, i);
    let v: number[];
    if (normalizacion === "vectorial") {
      const norma = Math.sqrt(raw.reduce((s, x) => s + x * x, 0));
      v = Math.abs(norma) < 1e-12 ? raw.map(() => 0) : raw.map((x) => x / norma);
    } else if (normalizacion === "suma") {
      const total = raw.reduce((s, x) => s + x, 0);
      v = Math.abs(total) < 1e-12 ? raw.map(() => 0) : raw.map((x) => x / total);
    } else {
      v = raw;
    }
    const ideal = sentido === "max" ? Math.max(...v) : Math.min(...v);
    const anti = sentido === "max" ? Math.min(...v) : Math.max(...v);
    if (Math.abs(ideal - anti) < 1e-12) return v.map(() => 0);
    return normalizacion === "lineal" ? v.map((x) => (ideal - x) / (ideal - anti)) : v.map((x) => Math.abs(ideal - x));
  });
  return transponer(cols);
}

export function distancia(d: number[], w: number[], p: number): number {
  const t = d.map((x, i) => w[i] * x);
  if (p === Infinity) return Math.max(...t);
  return Math.pow(t.reduce((s, x) => s + Math.pow(x, p), 0), 1 / p);
}

export function compromiso(X: number[][], sentidos: Sentido[], w: number[], p: number, normalizacion: Normalizacion = "lineal"): Compromiso {
  const d = brechas(X, sentidos, normalizacion);
  const L1 = d.map((fila) => distancia(fila, w, 1));
  const L2 = d.map((fila) => distancia(fila, w, 2));
  const Linf = d.map((fila) => distancia(fila, w, Infinity));
  const Lp = d.map((fila) => distancia(fila, w, p));
  const puestos = { L1: ranking(L1, false), L2: ranking(L2, false), Linf: ranking(Linf, false), Lp: ranking(Lp, false) };
  const conjunto = X.map((_, j) => j).filter((j) => puestos.L1[j] === 1 || puestos.L2[j] === 1 || puestos.Linf[j] === 1);
  return { brechas: d, L1, L2, Linf, Lp, puestos, conjunto };
}
