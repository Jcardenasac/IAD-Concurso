export type Matriz = number[][];

export interface GradoSaaty {
  valor: number;
  texto: string;
  textoClase?: string;
}

export const ESCALA: GradoSaaty[] = [
  { valor: 1, texto: "igual de importante", textoClase: "igual de importante" },
  { valor: 2, texto: "entre igual y moderadamente más importante" },
  { valor: 3, texto: "moderadamente más importante", textoClase: "apenas más importante" },
  { valor: 4, texto: "entre moderada y fuertemente más importante" },
  { valor: 5, texto: "fuertemente más importante", textoClase: "bastante más importante" },
  { valor: 6, texto: "entre fuerte y muy fuertemente más importante" },
  { valor: 7, texto: "muy fuertemente más importante", textoClase: "mucho más importante" },
  { valor: 8, texto: "entre muy fuerte y extremadamente más importante" },
  { valor: 9, texto: "extremadamente más importante", textoClase: "absolutamente más importante" },
];

export function deslizadorAValor(posicion: number): number {
  if (posicion === 0) return 1;
  return posicion > 0 ? posicion + 1 : 1 / (Math.abs(posicion) + 1);
}

export function matrizReciproca(n: number, superior: number[]): Matriz {
  const esperados = (n * (n - 1)) / 2;
  if (superior.length !== esperados) {
    throw new Error(`Se esperaban ${esperados} juicios para ${n} elementos y llegaron ${superior.length}.`);
  }
  const a: Matriz = Array.from({ length: n }, () => Array(n).fill(1));
  let k = 0;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      a[i][j] = superior[k++];
      a[j][i] = 1 / a[i][j];
    }
  }
  return a;
}

export function textoJuicio(a: string, b: string, valor: number): string {
  if (Math.abs(valor - 1) < 1e-9) return `${a} y ${b} son igual de importantes (1)`;
  const [ganador, perdedor, grado] = valor > 1 ? [a, b, Math.round(valor)] : [b, a, Math.round(1 / valor)];
  const paso = ESCALA[grado - 1];
  return `${ganador} es ${paso.textoClase ?? paso.texto} que ${perdedor} (${grado})`;
}

export function valorADeslizador(valor: number): number {
  if (valor >= 1) return Math.min(8, Math.round(valor) - 1);
  return -Math.min(8, Math.round(1 / valor) - 1);
}
