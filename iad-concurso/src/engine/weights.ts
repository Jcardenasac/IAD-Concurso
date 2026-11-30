import type { Matriz } from "./saaty";

export type MetodoPesos = "aproximado" | "vectorPropio" | "mediaGeometrica";

function multiplicar(A: Matriz, w: number[]): number[] {
  return A.map((fila) => fila.reduce((suma, a, j) => suma + a * w[j], 0));
}

function normalizarSuma(v: number[]): number[] {
  const total = v.reduce((suma, x) => suma + x, 0);
  return v.map((x) => x / total);
}

export function pesosAproximados(A: Matriz): number[] {
  const n = A.length;
  const sumasColumna = A[0].map((_, j) => A.reduce((suma, fila) => suma + fila[j], 0));
  return A.map((fila) => fila.reduce((suma, a, j) => suma + a / sumasColumna[j], 0) / n);
}

export function pesosVectorPropio(
  A: Matriz,
  { tol = 1e-10, maxIter = 1000 }: { tol?: number; maxIter?: number } = {},
): { w: number[]; lambdaMax: number } {
  const n = A.length;
  let w = Array(n).fill(1 / n);
  for (let iteracion = 0; iteracion < maxIter; iteracion++) {
    const siguiente = normalizarSuma(multiplicar(A, w));
    const cambio = Math.max(...siguiente.map((x, i) => Math.abs(x - w[i])));
    w = siguiente;
    if (cambio < tol) break;
  }
  const Aw = multiplicar(A, w);
  const lambdaMax = Aw.reduce((suma, x, i) => suma + x / w[i], 0) / n;
  return { w, lambdaMax };
}

export function pesosMediaGeometrica(A: Matriz): number[] {
  const n = A.length;
  return normalizarSuma(A.map((fila) => Math.exp(fila.reduce((suma, a) => suma + Math.log(a), 0) / n)));
}

export function calcularPesos(A: Matriz, metodo: MetodoPesos): number[] {
  if (metodo === "aproximado") return pesosAproximados(A);
  if (metodo === "mediaGeometrica") return pesosMediaGeometrica(A);
  return pesosVectorPropio(A).w;
}
