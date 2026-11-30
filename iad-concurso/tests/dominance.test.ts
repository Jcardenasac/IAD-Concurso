import { describe, expect, it } from "vitest";
import { dominadas } from "@/engine/dominance";
import { calcular } from "@/model/calculos";
import { EJEMPLOS } from "@/model/ejemplos";

describe("dominancia", () => {
  it("Caso A: ninguna alternativa está dominada", () => {
    expect(calcular(EJEMPLOS[0].modelo).calculo!.dominadas).toEqual([]);
  });

  it("detecta a quien es igual o peor en todo y peor en algo", () => {
    expect(dominadas([[1, 0.5], [0.8, 0.5], [0, 1], [0.8, 0.5]])).toEqual([
      { dominada: 1, por: 0 },
      { dominada: 3, por: 0 },
    ]);
  });
});
