import { describe, expect, it } from "vitest";
import { pesosGlobales, pesosLocales } from "@/engine/hierarchy";
import { esperarCerca, jerarquiaClase13, juiciosClase13 } from "./clase13";

const hojas = ["h_beneficio", "h_turismo", "h_capital", "h_deterioro", "h_fertilizantes", "h_legales"];

describe("Caso A · jerarquía de la Clase 13", () => {
  it("pesos globales con el método aproximado", () => {
    const locales = pesosLocales(jerarquiaClase13, juiciosClase13, "aproximado");
    const globales = pesosGlobales(jerarquiaClase13, locales.pesos);
    esperarCerca(
      hojas.map((id) => globales[id]),
      [0.275, 0.0548, 0.0363, 0.4435, 0.0887, 0.1018],
    );
    expect(Math.abs(Object.values(globales).reduce((a, b) => a + b, 0) - 1)).toBeLessThan(1e-9);
  });

  it("un nodo con un solo hijo le da peso 1 y guarda la consistencia de cada nodo", () => {
    const locales = pesosLocales(jerarquiaClase13, juiciosClase13, "vectorPropio");
    expect(locales.pesos.h_legales).toBe(1);
    expect(Object.keys(locales.consistencia).sort()).toEqual(["meta", "n_amb", "n_eco"]);
    esperarCerca([locales.consistencia.meta.RC], [0.081]);
  });

  it("avisa cuando a un nodo le faltan juicios", () => {
    const incompletos = { meta: juiciosClase13.meta, n_eco: juiciosClase13.n_eco };
    expect(() => pesosLocales(jerarquiaClase13, incompletos, "aproximado")).toThrow(/Ambiental/);
  });
});

describe("Caso C · segundo ejemplo de AHP de la clase", () => {
  it.todo("prioridades y RC del segundo ejemplo (pendiente: datos del equipo)");
});
