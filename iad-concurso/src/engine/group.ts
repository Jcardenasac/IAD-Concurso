import type { Juicio } from "./hierarchy";
import type { Matriz } from "./saaty";

export function agregarJuicios(matrices: Matriz[]): Matriz {
  if (matrices.length === 0) throw new Error("Se necesita al menos un decisor.");
  const n = matrices[0].length;
  if (matrices.some((A) => A.length !== n || A.some((fila) => fila.length !== n))) {
    throw new Error("Las matrices de los decisores tienen tamaños distintos.");
  }
  return matrices[0].map((fila, i) => fila.map((_, j) => Math.exp(matrices.reduce((s, A) => s + Math.log(A[i][j]), 0) / matrices.length)));
}

export function alinear(juicio: Juicio | undefined, ids: string[]): Matriz | null {
  if (!juicio) return null;
  const pos = ids.map((id) => juicio.orden.indexOf(id));
  if (pos.some((p) => p < 0)) return null;
  const valores = pos.map((a) => pos.map((b) => juicio.valores[a]?.[b]));
  return valores.every((fila) => fila.every((v) => v !== undefined && Number.isFinite(v) && v > 0)) ? (valores as Matriz) : null;
}
