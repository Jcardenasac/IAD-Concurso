export interface PuntoDeCambio {
  t: number;
  antes: number;
  despues: number;
}

export function reajustar(w: number[], k: number, nuevo: number): number[] {
  const resto = 1 - w[k];
  return w.map((x, i) => (i === k ? nuevo : resto < 1e-12 ? (1 - nuevo) / (w.length - 1) : (x * (1 - nuevo)) / resto));
}

export function ganador(C: number[]): number {
  return C.reduce((mejor, x, j) => (x > C[mejor] + 1e-12 ? j : mejor), 0);
}

export function curvas(f: (t: number) => number[], pasos = 101): { t: number[]; C: number[][] } {
  const t = Array.from({ length: pasos }, (_, k) => k / (pasos - 1));
  return { t, C: t.map(f) };
}

export function puntosDeCambio(f: (t: number) => number[], pasos = 101, tol = 1e-4): PuntoDeCambio[] {
  const cambios: PuntoDeCambio[] = [];
  const buscar = (a: number, ga: number, b: number, gb: number) => {
    let [izq, der] = [a, b];
    while (der - izq > tol) {
      const medio = (izq + der) / 2;
      if (ganador(f(medio)) === ga) izq = medio;
      else der = medio;
    }
    const despues = ganador(f(der));
    cambios.push({ t: (izq + der) / 2, antes: ga, despues });
    if (despues !== gb && der < b) buscar(der, despues, b, gb);
  };
  let a = 0;
  let ga = ganador(f(0));
  for (let k = 1; k < pasos; k++) {
    const b = k / (pasos - 1);
    const gb = ganador(f(b));
    if (gb !== ga) buscar(a, ga, b, gb);
    a = b;
    ga = gb;
  }
  return cambios;
}
