export interface Dominancia {
  dominada: number;
  por: number;
}

export function dominadas(Zprima: number[][]): Dominancia[] {
  const lista: Dominancia[] = [];
  Zprima.forEach((a, i) => {
    Zprima.forEach((b, j) => {
      if (i === j) return;
      const nuncaPeor = b.every((x, k) => x >= a[k] - 1e-12);
      const algunaMejor = b.some((x, k) => x > a[k] + 1e-12);
      if (nuncaPeor && algunaMejor) lista.push({ dominada: i, por: j });
    });
  });
  return lista;
}
