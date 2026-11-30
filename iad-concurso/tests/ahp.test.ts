import { describe, expect, it } from "vitest";
import { ranking } from "@/engine/ahp";
import { calcular } from "@/model/calculos";
import { EJEMPLOS } from "@/model/ejemplos";
import { esperarCerca } from "./clase13";

describe("Caso A · calificación AHP de la Clase 13 (método aproximado)", () => {
  const { calculo } = calcular(EJEMPLOS[0].modelo);

  it("el ejemplo no tiene errores", () => {
    expect(calculo).not.toBeNull();
  });

  it("pesos globales por criterio", () => {
    esperarCerca(calculo!.w, [0.275, 0.0548, 0.0363, 0.4435, 0.0887, 0.1018]);
  });

  it("C_AHP de cada alternativa", () => {
    esperarCerca(calculo!.C, [0.1099, 0.1304, 0.1888, 0.1974, 0.2041, 0.1694]);
  });

  it("orden A5, A4, A3, A6, A2, A1", () => {
    expect(calculo!.orden.map((i) => `A${i + 1}`)).toEqual(["A5", "A4", "A3", "A6", "A2", "A1"]);
  });

  it("los aportes de cada fila suman su calificación", () => {
    calculo!.aportes.forEach((fila, j) =>
      expect(Math.abs(fila.reduce((s, x) => s + x, 0) - calculo!.C[j])).toBeLessThan(1e-12),
    );
  });
});

describe("ranking", () => {
  it("da el mismo puesto a los empates", () => {
    expect(ranking([0.3, 0.5, 0.3, 0.1], true)).toEqual([2, 1, 2, 4]);
    expect(ranking([0.3, 0.5, 0.3, 0.1], false)).toEqual([2, 4, 2, 1]);
  });
});

describe("evaluación pareada de alternativas", () => {
  it("usa los vectores de los juicios de cada hoja en lugar de la matriz", () => {
    const base = EJEMPLOS[0].modelo;
    const juiciosAlternativas = Object.fromEntries(
      ["h_beneficio", "h_turismo", "h_capital", "h_deterioro", "h_fertilizantes", "h_legales"].map((h) => [
        h,
        base.alternativas.map((_, i) => base.alternativas.map((_, j) => (i === 4 && j !== 4 ? 9 : j === 4 && i !== 4 ? 1 / 9 : 1))),
      ]),
    );
    const { calculo } = calcular({ ...base, matriz: {}, evaluacionAlternativas: "pareada", juiciosAlternativas });
    expect(calculo!.orden[0]).toBe(4);
    expect(Math.abs(calculo!.C.reduce((s, x) => s + x, 0) - 1)).toBeLessThan(1e-9);
  });
});
