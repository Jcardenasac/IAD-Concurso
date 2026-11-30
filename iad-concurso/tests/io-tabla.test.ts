import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { calcular, convertirCualitativos } from "@/model/calculos";
import { EJEMPLOS } from "@/model/ejemplos";
import { leerCSV, modeloATabla, tablaAModelo } from "@/model/io-tabla";

const base = EJEMPLOS[0].modelo;

describe("importar CSV", () => {
  const modelo = tablaAModelo(leerCSV(readFileSync("public/ejemplos/plantilla-matriz.csv", "utf8")), base);

  it("la plantilla da la matriz de la Clase 13", () => {
    expect(modelo.alternativas.map((a) => a.nombre)).toEqual(["A1", "A2", "A3", "A4", "A5", "A6"]);
    expect(modelo.criterios.map((c) => c.sentido)).toEqual(["max", "max", "min", "min", "min", "max"]);
    expect(modelo.criterios[5].tipo).toBe("cualitativo");
    expect(modelo.criterios[3].unidad).toBe("m³");
    expect(convertirCualitativos(modelo)).toEqual(convertirCualitativos(base));
  });

  it("deja una jerarquía plana válida", () => {
    const r = calcular(modelo);
    expect(r.erroresJerarquia).toEqual([]);
    expect(r.calculo).not.toBeNull();
  });

  it("acepta punto y coma y coma decimal", () => {
    const m = tablaAModelo(leerCSV("Alt;X;Y\nA;1,5;2\nB;3;4\n"), base);
    expect(m.matriz.A1).toEqual({ c1: 1.5, c2: 2 });
  });

  it("ida y vuelta con modeloATabla", () => {
    expect(convertirCualitativos(tablaAModelo(modeloATabla(base), base))).toEqual(convertirCualitativos(base));
  });

  it("rechaza encabezados repetidos y filas de largo distinto", () => {
    expect(() => tablaAModelo([["Alt", "X", "x"], ["A", "1", "2"]], base)).toThrow(/repetido/);
    expect(() => tablaAModelo([["Alt", "X", "Y"], ["A", "1"]], base)).toThrow(/columnas/);
  });
});
