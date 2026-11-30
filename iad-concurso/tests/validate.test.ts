import { describe, expect, it } from "vitest";
import { validarDatos, validarJerarquia } from "@/engine/validate";
import { EJEMPLOS } from "@/model/ejemplos";

const base = EJEMPLOS[0].modelo;

describe("validación", () => {
  it("el ejemplo de la Clase 13 es válido", () => {
    expect(validarDatos(base)).toEqual([]);
    expect(validarJerarquia(base.jerarquia, base.criterios)).toEqual([]);
  });

  it("marca celdas no numéricas y etiquetas fuera de la escala", () => {
    const matriz = { ...base.matriz, A1: { ...base.matriz.A1, c_beneficio: "mucho", c_legales: "Raro" } };
    expect(validarDatos({ ...base, matriz }).map((a) => a.campo)).toEqual(["celda:A1:c_beneficio", "celda:A1:c_legales"]);
  });

  it("pide al menos 2 alternativas y 2 criterios", () => {
    const campos = validarDatos({ ...base, alternativas: [], criterios: [] }).map((a) => a.campo);
    expect(campos).toEqual(["alternativas", "criterios"]);
  });

  it("cada columna debe estar en exactamente una hoja", () => {
    const jerarquia = { ...base.jerarquia, hijos: base.jerarquia.hijos!.slice(0, 2) };
    expect(validarJerarquia(jerarquia, base.criterios).map((a) => a.campo)).toEqual(["criterio:c_legales"]);
  });
});
