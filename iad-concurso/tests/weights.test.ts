import { describe, expect, it } from "vitest";
import { pesosAproximados, pesosMediaGeometrica, pesosVectorPropio } from "@/engine/weights";
import { esperarCerca, juiciosClase13 } from "./clase13";

const meta = juiciosClase13.meta.valores;
const economico = juiciosClase13.n_eco.valores;
const ambiental = juiciosClase13.n_amb.valores;

describe("Caso A · pesos de la Clase 13", () => {
  it("método aproximado", () => {
    esperarCerca(pesosAproximados(meta), [0.3661, 0.5321, 0.1018]);
    esperarCerca(pesosAproximados(economico), [0.7513, 0.1497, 0.0991]);
    esperarCerca(pesosAproximados(ambiental), [0.8333, 0.1667]);
  });

  it("vector propio", () => {
    const resultado = pesosVectorPropio(meta);
    esperarCerca(resultado.w, [0.3643, 0.5368, 0.0989]);
    esperarCerca([resultado.lambdaMax], [3.094]);
    esperarCerca(pesosVectorPropio(economico).w, [0.7604, 0.1441, 0.0955]);
  });

  it("media geométrica", () => {
    esperarCerca(pesosMediaGeometrica(meta), [0.3643, 0.5368, 0.0989]);
  });
});

describe("Caso B · matrices perfectamente consistentes", () => {
  const metodos = [pesosAproximados, (A: number[][]) => pesosVectorPropio(A).w, pesosMediaGeometrica];

  it("una matriz 4 × 4 de unos da pesos iguales", () => {
    const unos = Array.from({ length: 4 }, () => Array(4).fill(1));
    metodos.forEach((metodo) => esperarCerca(metodo(unos), [0.25, 0.25, 0.25, 0.25], 1e-9));
  });

  it("los tres métodos recuperan w de a_ij = w_i / w_j", () => {
    const w = [0.5, 0.3, 0.2];
    const A = w.map((wi) => w.map((wj) => wi / wj));
    metodos.forEach((metodo) => esperarCerca(metodo(A), w, 1e-9));
    expect(pesosVectorPropio(A).lambdaMax).toBeCloseTo(3, 9);
  });
});
