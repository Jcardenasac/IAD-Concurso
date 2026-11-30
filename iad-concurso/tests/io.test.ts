import { describe, expect, it } from "vitest";
import { abrirModelo, guardarModelo } from "@/model/io-json";
import { EJEMPLOS } from "@/model/ejemplos";

describe("archivos .ahp.json", () => {
  it("guardar y volver a abrir da el mismo modelo", () => {
    const modelo = EJEMPLOS[0].modelo;
    expect(abrirModelo(guardarModelo(modelo))).toEqual(modelo);
  });

  it("rechaza archivos dañados con un mensaje claro", () => {
    expect(() => abrirModelo("{no es json")).toThrow(/JSON bien formado/);
    expect(() => abrirModelo(JSON.stringify({ version: 2 }))).toThrow(/versión/);
    const sinCriterios = { ...JSON.parse(guardarModelo(EJEMPLOS[0].modelo)), criterios: "x" };
    expect(() => abrirModelo(JSON.stringify(sinCriterios))).toThrow(/criterios/);
  });
});
