export interface CalificacionAHP {
  C: number[];
  aportes: number[][];
}

export function calificacionAHP(P: number[][], w: number[]): CalificacionAHP {
  const aportes = P.map((fila) => fila.map((p, i) => w[i] * p));
  return { C: aportes.map((fila) => fila.reduce((suma, x) => suma + x, 0)), aportes };
}

export function ranking(valores: number[], mayorEsMejor: boolean): number[] {
  const signo = mayorEsMejor ? 1 : -1;
  return valores.map((v) => 1 + valores.filter((otro) => signo * (otro - v) > 1e-9).length);
}

export function ordenPorPuesto(puestos: number[]): number[] {
  return puestos.map((_, i) => i).sort((a, b) => puestos[a] - puestos[b] || a - b);
}
