export type Sentido = "max" | "min";

export interface Normalizado {
  valores: number[];
  aviso?: string;
}

export interface NormalizacionAHP {
  Zprima: number[][];
  P: number[][];
  avisos: string[];
}

export function columna(X: number[][], j: number): number[] {
  return X.map((fila) => fila[j]);
}

export function transponer(columnas: number[][]): number[][] {
  return (columnas[0] ?? []).map((_, i) => columnas.map((col) => col[i]));
}

export function leerNumero(valor: number | string | undefined): number {
  if (typeof valor === "number") return valor;
  const texto = (valor ?? "").trim().replace(",", ".");
  return texto === "" ? NaN : Number(texto);
}

export function minMax(col: number[], sentido: Sentido): Normalizado {
  const z = sentido === "min" ? col.map((x) => -x) : col;
  const min = Math.min(...z);
  const max = Math.max(...z);
  if (max - min < 1e-12) return { valores: z.map(() => 1), aviso: "criterio sin variación" };
  return { valores: z.map((x) => (x - min) / (max - min)) };
}

export function sumaUno(col: number[]): Normalizado {
  const total = col.reduce((suma, x) => suma + x, 0);
  if (Math.abs(total) < 1e-12) return { valores: col.map(() => 1 / col.length), aviso: "la columna suma 0" };
  return { valores: col.map((x) => x / total) };
}

export function convertirCualitativos(X: (number | string | undefined)[][], tipos: ("cuantitativo" | "cualitativo")[], escala: { etiqueta: string; valor: number }[]): number[][] {
  return X.map((fila) =>
    fila.map((valor, i) => {
      if (tipos[i] === "cuantitativo") return leerNumero(valor);
      return escala.find((g) => g.etiqueta === valor)?.valor ?? NaN;
    }),
  );
}

export function vectorial(col: number[], sentido: Sentido): number[] {
  const z = sentido === "min" ? col.map((x) => -x) : col;
  const norma = Math.sqrt(z.reduce((s, x) => s + x * x, 0));
  return Math.abs(norma) < 1e-12 ? z.map(() => 0) : z.map((x) => x / norma);
}

export function porSuma(col: number[], sentido: Sentido): number[] {
  const z = sentido === "min" ? col.map((x) => -x) : col;
  const total = z.reduce((s, x) => s + x, 0);
  return Math.abs(total) < 1e-12 ? z.map(() => 0) : z.map((x) => x / total);
}

export function normalizarAHP(X: number[][], sentidos: Sentido[], nombres = sentidos.map((_, j) => `${j + 1}`)): NormalizacionAHP {
  const avisos: string[] = [];
  const conAviso = (resultado: Normalizado, j: number) => {
    if (resultado.aviso) avisos.push(`${nombres[j]}: ${resultado.aviso}.`);
    return resultado.valores;
  };
  const zCols = sentidos.map((sentido, j) => conAviso(minMax(columna(X, j), sentido), j));
  const pCols = zCols.map((col, j) => conAviso(sumaUno(col), j));
  return { Zprima: transponer(zCols), P: transponer(pCols), avisos };
}
