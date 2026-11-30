import { describe, expect, it } from "vitest";
import { brechas, compromiso } from "@/engine/compromise";
import { calcular } from "@/model/calculos";
import { EJEMPLOS } from "@/model/ejemplos";
import { esperarCerca } from "./clase13";

describe("Caso D · compromiso verificado a mano", () => {
  const X = [
    [10, 5],
    [6, 9],
    [8, 7],
  ];
  const r = compromiso(X, ["max", "max"], [0.5, 0.5], 3);

  it("normalización lineal: brechas 1 − z", () => {
    expect(brechas(X, ["max", "max"], "lineal")).toEqual([
      [0, 1],
      [1, 0],
      [0.5, 0.5],
    ]);
  });

  it("L1, L2 y L∞", () => {
    esperarCerca(r.L1, [0.5, 0.5, 0.5], 1e-9);
    esperarCerca(r.L2, [0.5, 0.5, 0.3536], 1e-4);
    esperarCerca(r.Linf, [0.5, 0.5, 0.25], 1e-9);
  });

  it("C gana en L2 y L∞", () => {
    expect(r.puestos.L2[2]).toBe(1);
    expect(r.puestos.Linf[2]).toBe(1);
  });
});

describe("Caso A · compromiso de la Clase 13", () => {
  const c = calcular(EJEMPLOS[0].modelo).calculo!.compromiso!;
  const orden = (puestos: number[]) =>
    puestos
      .map((p, j) => [p, j])
      .sort((a, b) => a[0] - b[0] || a[1] - b[1])
      .map(([, j]) => `A${j + 1}`);

  it("L1", () => {
    esperarCerca(c.L1, [0.6447, 0.547, 0.3409, 0.3198, 0.3028, 0.3973]);
    expect(orden(c.puestos.L1)).toEqual(["A5", "A4", "A3", "A6", "A2", "A1"]);
  });

  it("L2", () => {
    esperarCerca(c.L2, [0.4601, 0.3131, 0.1666, 0.1726, 0.2025, 0.2875]);
    expect(orden(c.puestos.L2)).toEqual(["A3", "A4", "A5", "A6", "A2", "A1"]);
  });

  it("L∞ con A3 y A4 empatados de primeros", () => {
    esperarCerca(c.Linf, [0.4435, 0.2822, 0.1209, 0.1209, 0.1925, 0.275]);
    expect(c.puestos.Linf[2]).toBe(1);
    expect(c.puestos.Linf[3]).toBe(1);
  });

  it("conjunto compromiso {A3, A4, A5}", () => {
    expect(c.conjunto).toEqual([2, 3, 4]);
  });

  it("Lp con p = 1 coincide con L1", () => {
    const m = EJEMPLOS[0].modelo;
    const r = calcular({ ...m, config: { ...m.config, p: 1 } }).calculo!.compromiso!;
    esperarCerca(r.Lp, r.L1, 1e-12);
  });
});

describe("pesos directos y normalizaciones", () => {
  const m = EJEMPLOS[0].modelo;

  it("rechaza pesos directos que no suman 1 y p < 1", () => {
    const r = calcular({ ...m, config: { ...m.config, p: 0.5, pesosCompromiso: "directos", pesosDirectos: { c_beneficio: 0.5 } } }).calculo!;
    expect(r.compromiso).toBeNull();
    expect(r.erroresCompromiso.map((a) => a.campo)).toEqual(expect.arrayContaining(["p", "pesos"]));
  });

  it("vectorial y por suma dan brechas entre 0 y 1 con 0 en el ideal", () => {
    for (const normalizacion of ["vectorial", "suma"] as const) {
      const d = brechas([[1, 4], [2, 2], [3, 1]], ["max", "min"], normalizacion);
      expect(d[2][0]).toBe(0);
      expect(d[2][1]).toBe(0);
      d.flat().forEach((x) => expect(x).toBeGreaterThanOrEqual(0));
    }
  });
});
