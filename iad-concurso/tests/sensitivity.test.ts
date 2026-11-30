import { describe, expect, it } from "vitest";
import { montecarlo } from "@/engine/montecarlo";
import { mulberry32, pesosAleatorios } from "@/engine/random";
import { puntosDeCambio, reajustar } from "@/engine/sensitivity";
import { calcular, sensibilidad } from "@/model/calculos";
import { EJEMPLOS } from "@/model/ejemplos";
import { esperarCerca } from "./clase13";

describe("reajustar", () => {
  it("reparte el resto en proporción y suma 1", () => {
    esperarCerca(reajustar([0.5, 0.3, 0.2], 0, 0.8), [0.8, 0.12, 0.08], 1e-12);
  });
  it("si el peso era 1, reparte en partes iguales", () => {
    esperarCerca(reajustar([1, 0, 0], 0, 0.4), [0.4, 0.3, 0.3], 1e-12);
  });
});

describe("Caso A · sensibilidad del peso Ambiental en la meta", () => {
  const m = EJEMPLOS[0].modelo;
  const c = calcular(m).calculo!;
  const f = sensibilidad(m, c, "meta", "n_amb");

  it("en el peso actual reproduce C_AHP", () => {
    esperarCerca(f(c.locales.pesos.n_amb), c.C, 1e-12);
  });

  it("cambios de ganador en 0,178 · 0,365 · 0,734", () => {
    const cambios = puntosDeCambio(f);
    esperarCerca(cambios.map((x) => x.t), [0.178, 0.365, 0.734], 2e-3);
    expect(cambios.map((x) => `A${x.antes + 1}→A${x.despues + 1}`)).toEqual(["A1→A4", "A4→A5", "A5→A6"]);
  });
});

describe("Montecarlo", () => {
  const P = calcular(EJEMPLOS[0].modelo).calculo!.P;

  it("los pesos aleatorios suman 1", () => {
    const w = pesosAleatorios(6, mulberry32(7));
    expect(Math.abs(w.reduce((s, x) => s + x, 0) - 1)).toBeLessThan(1e-12);
  });

  it("misma semilla, mismo resultado; porcentajes suman 100", () => {
    const a = montecarlo(P, 2000, 42);
    expect(montecarlo(P, 2000, 42)).toEqual(a);
    expect(montecarlo(P, 2000, 43)).not.toEqual(a);
    expect(Math.abs(a.porcentajePrimero.reduce((s, x) => s + x, 0) - 100)).toBeLessThan(1e-9);
  });
});
