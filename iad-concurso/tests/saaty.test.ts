import { describe, expect, it } from "vitest";
import { deslizadorAValor, matrizReciproca, textoJuicio } from "@/engine/saaty";

describe("escala de Saaty", () => {
  it("convierte la posición del deslizador en un valor de Saaty", () => {
    expect(deslizadorAValor(0)).toBe(1);
    expect(deslizadorAValor(4)).toBe(5);
    expect(deslizadorAValor(-8)).toBeCloseTo(1 / 9, 12);
  });

  it("completa la matriz recíproca a partir de los juicios superiores", () => {
    expect(matrizReciproca(3, [0.5, 5, 4])).toEqual([
      [1, 0.5, 5],
      [2, 1, 4],
      [0.2, 0.25, 1],
    ]);
    expect(() => matrizReciproca(3, [2])).toThrow();
  });

  it("describe el juicio en español", () => {
    expect(textoJuicio("Económico", "Legal", 5)).toBe("Económico es bastante más importante que Legal (5)");
    expect(textoJuicio("Económico", "Ambiental", 0.5)).toBe(
      "Ambiental es entre igual y moderadamente más importante que Económico (2)",
    );
    expect(textoJuicio("A", "B", 1)).toBe("A y B son igual de importantes (1)");
  });
});
