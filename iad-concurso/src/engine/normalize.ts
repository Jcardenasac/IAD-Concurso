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

const NUMERO = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i;
const AMBIGUO = /^[+-]?[1-9]\d{0,2}\.\d{3}$/;

export function esAmbiguo(valor: unknown): boolean {
  return typeof valor === "string" && AMBIGUO.test(valor.trim());
}

function sinMiles(texto: string, separador: "." | ","): string | null {
  const grupo = separador === "." ? "\\." : ",";
  return new RegExp(`^[+-]?\\d{1,3}(${grupo}\\d{3})+$`).test(texto) ? texto.split(separador).join("") : null;
}

export function leerNumero(valor: unknown): number {
  if (typeof valor === "number") return Number.isFinite(valor) ? valor + 0 : NaN;
  if (typeof valor !== "string") return NaN;
  const texto = valor.trim();
  if (texto === "" || AMBIGUO.test(texto)) return NaN;
  const coma = texto.lastIndexOf(",");
  const punto = texto.lastIndexOf(".");
  let canonico: string | null = texto;
  if (coma >= 0 && punto >= 0) {
    const [decimal, miles] = coma > punto ? ([",", "."] as const) : ([".", ","] as const);
    const partes = texto.split(decimal);
    const entera = partes.length === 2 ? sinMiles(partes[0], miles) : null;
    canonico = entera === null ? null : `${entera}.${partes[1]}`;
  } else if (coma >= 0) {
    const partes = texto.split(",");
    canonico = partes.length === 2 ? partes.join(".") : sinMiles(texto, ",");
  } else if (punto >= 0 && texto.split(".").length > 2) {
    canonico = sinMiles(texto, ".");
  }
  if (canonico === null || !NUMERO.test(canonico)) return NaN;
  const numero = Number(canonico);
  return Number.isFinite(numero) ? numero + 0 : NaN;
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

export function convertirCualitativos(X: unknown[][], tipos: ("cuantitativo" | "cualitativo")[], escala: { etiqueta: string; valor: number }[]): number[][] {
  return X.map((fila) =>
    fila.map((valor, i) => {
      if (tipos[i] === "cuantitativo") return leerNumero(valor);
      const grado = escala.find((g) => g.etiqueta === valor)?.valor;
      return typeof grado === "number" && Number.isFinite(grado) ? grado : NaN;
    }),
  );
}

export function vectorial(col: number[]): number[] {
  const norma = Math.sqrt(col.reduce((s, x) => s + x * x, 0));
  return norma < 1e-12 ? col.map(() => 0) : col.map((x) => x / norma);
}

export function porSuma(col: number[]): number[] {
  const total = col.reduce((s, x) => s + x, 0);
  return Math.abs(total) < 1e-12 ? col.map(() => 0) : col.map((x) => x / total);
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
