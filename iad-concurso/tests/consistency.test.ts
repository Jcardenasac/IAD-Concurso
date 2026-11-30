import { describe, expect, it } from "vitest";
import { consistencia, juiciosInconsistentes } from "@/engine/consistency";
import { pesosVectorPropio } from "@/engine/weights";
import { esperarCerca, juiciosClase13 } from "./clase13";

describe("Caso A · consistencia de la Clase 13", () => {
  it("meta: λmáx, IC y RC", () => {
    const resultado = consistencia(juiciosClase13.meta.valores);
    esperarCerca([resultado.lambdaMax, resultado.IC, resultado.RC], [3.094, 0.047, 0.081]);
    expect(resultado.aceptable).toBe(true);
  });

  it("Económico: RC", () => {
    esperarCerca([consistencia(juiciosClase13.n_eco.valores).RC], [0.0692]);
  });

  it("n ≤ 2 tiene IC = RC = 0", () => {
    const resultado = consistencia(juiciosClase13.n_amb.valores);
    expect([resultado.IC, resultado.RC]).toEqual([0, 0]);
  });
});

describe("Caso B · consistencia perfecta", () => {
  it("una matriz 4 × 4 de unos tiene RC = 0", () => {
    const unos = Array.from({ length: 4 }, () => Array(4).fill(1));
    expect(Math.abs(consistencia(unos).RC)).toBeLessThan(1e-9);
  });

  it("a_ij = w_i / w_j tiene RC < 1e-9", () => {
    const w = [0.5, 0.3, 0.2];
    const A = w.map((wi) => w.map((wj) => wi / wj));
    expect(Math.abs(consistencia(A).RC)).toBeLessThan(1e-9);
  });
});

describe("juicios más inconsistentes", () => {
  it("señala primero el juicio que más se aleja de w_i / w_j", () => {
    const A = [
      [1, 9, 1 / 9],
      [1 / 9, 1, 9],
      [9, 1 / 9, 1],
    ];
    const resultado = consistencia(A);
    expect(resultado.aceptable).toBe(false);
    const [peor] = juiciosInconsistentes(A, pesosVectorPropio(A).w, 1);
    expect(peor).toMatchObject({ actual: expect.any(Number), sugerido: expect.any(Number) });
    expect(Math.abs(Math.log(peor.actual / peor.sugerido))).toBeGreaterThan(1);
  });
});
