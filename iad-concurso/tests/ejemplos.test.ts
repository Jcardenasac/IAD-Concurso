import { describe, expect, it } from "vitest";
import { calcular } from "@/model/calculos";
import { EJEMPLOS } from "@/model/ejemplos";

describe("ejemplo 10 × 8", () => {
  const m = EJEMPLOS[1].modelo;
  const { calculo, erroresDatos, erroresJerarquia } = calcular(m);

  it("tiene 10 alternativas, 8 criterios y no tiene errores", () => {
    expect([m.alternativas.length, m.criterios.length]).toEqual([10, 8]);
    expect([...erroresDatos, ...erroresJerarquia]).toEqual([]);
  });

  it("muestra una alternativa dominada y un nodo con RC > 0,10", () => {
    expect(calculo!.dominadas.length).toBeGreaterThan(0);
    expect(Object.values(calculo!.locales.consistencia).some((c) => !c.aceptable)).toBe(true);
  });
});
