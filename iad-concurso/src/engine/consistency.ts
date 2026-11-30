import type { Matriz } from "./saaty";
import { pesosVectorPropio } from "./weights";

export const IA: Record<number, number> = {
  1: 0,
  2: 0,
  3: 0.58,
  4: 0.9,
  5: 1.12,
  6: 1.24,
  7: 1.32,
  8: 1.41,
  9: 1.45,
  10: 1.49,
};

export interface Consistencia {
  lambdaMax: number;
  IC: number;
  RC: number;
  aceptable: boolean;
}

export interface JuicioInconsistente {
  i: number;
  j: number;
  actual: number;
  sugerido: number;
}

export function indiceAleatorio(n: number): number {
  return IA[n] ?? IA[10];
}

export function consistencia(A: Matriz): Consistencia {
  const n = A.length;
  const { lambdaMax } = pesosVectorPropio(A);
  if (n <= 2) return { lambdaMax, IC: 0, RC: 0, aceptable: true };
  const IC = (lambdaMax - n) / (n - 1);
  const RC = IC / indiceAleatorio(n);
  return { lambdaMax, IC, RC, aceptable: RC <= 0.1 };
}

export function juiciosInconsistentes(A: Matriz, w: number[], k = 3): JuicioInconsistente[] {
  const candidatos: (JuicioInconsistente & { desvio: number })[] = [];
  for (let i = 0; i < A.length; i++) {
    for (let j = i + 1; j < A.length; j++) {
      const desvio = Math.abs(Math.log((A[i][j] * w[j]) / w[i]));
      candidatos.push({ i, j, actual: A[i][j], sugerido: w[i] / w[j], desvio });
    }
  }
  return candidatos
    .sort((x, y) => y.desvio - x.desvio)
    .slice(0, k)
    .map(({ i, j, actual, sugerido }) => ({ i, j, actual, sugerido }));
}
