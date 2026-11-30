import { describe, expect, it } from "vitest";
import { leerNumero, minMax, normalizarAHP, sumaUno } from "@/engine/normalize";
import { convertirCualitativos } from "@/model/calculos";
import { EJEMPLOS } from "@/model/ejemplos";
import { esperarCerca } from "./clase13";

const modelo = EJEMPLOS[0].modelo;
const sentidos = modelo.criterios.map((c) => c.sentido);

describe("Caso A · normalización de la Clase 13", () => {
  const { Zprima, P } = normalizarAHP(convertirCualitativos(modelo), sentidos);

  it("Z′ mín–máx de la fila A2", () => {
    esperarCerca(Zprima[1], [0.8, 0.4444, 0.5714, 0.3636, 0.3, 0]);
  });

  it("suma de las columnas de Z′", () => {
    const sumas = sentidos.map((_, j) => Zprima.reduce((s, fila) => s + fila[j], 0));
    esperarCerca(sumas, [3.4, 2.7778, 3.7143, 3.7273, 3.3, 2.75]);
  });

  it("cada columna de P suma 1", () => {
    sentidos.forEach((_, j) => expect(Math.abs(P.reduce((s, fila) => s + fila[j], 0) - 1)).toBeLessThan(1e-12));
  });
});

describe("casos borde", () => {
  it("un criterio sin variación queda en 1 y se avisa", () => {
    expect(minMax([4, 4, 4], "max")).toEqual({ valores: [1, 1, 1], aviso: "criterio sin variación" });
  });

  it("una columna que suma 0 se reparte en partes iguales", () => {
    expect(sumaUno([0, 0])).toEqual({ valores: [0.5, 0.5], aviso: "la columna suma 0" });
  });

  it("lee números con coma decimal", () => {
    expect(leerNumero("2,5")).toBe(2.5);
    expect(leerNumero(" ")).toBeNaN();
    expect(leerNumero("abc")).toBeNaN();
  });
});
