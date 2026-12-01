import { describe, expect, it } from "vitest";
import { agregarJuicios, alinear } from "@/engine/group";
import { matrizReciproca } from "@/engine/saaty";
import { calcular, combinarDecisores, decisorDe } from "@/model/calculos";
import { EJEMPLOS } from "@/model/ejemplos";

describe("AHP grupal", () => {
  it("combina celda a celda con la media geométrica y la matriz sigue recíproca", () => {
    const G = agregarJuicios([matrizReciproca(3, [2, 4, 3]), matrizReciproca(3, [8, 1, 1 / 3]), matrizReciproca(3, [4, 2, 1])]);
    expect(G[0][1]).toBeCloseTo(4, 10);
    expect(G[0][2]).toBeCloseTo(2, 10);
    expect(G[1][2]).toBeCloseTo(1, 10);
    G.forEach((fila, i) => fila.forEach((v, j) => expect(v * G[j][i]).toBeCloseTo(1, 12)));
  });

  it("con un solo decisor devuelve sus juicios", () => {
    const A = matrizReciproca(3, [3, 5, 2]);
    agregarJuicios([A]).forEach((fila, i) => fila.forEach((v, j) => expect(v).toBeCloseTo(A[i][j], 12)));
  });

  it("rechaza matrices de tamaños distintos", () => {
    expect(() => agregarJuicios([matrizReciproca(2, [3]), matrizReciproca(3, [1, 1, 1])])).toThrow("tamaños distintos");
  });

  it("alinea juicios guardados en otro orden", () => {
    expect(alinear({ orden: ["b", "a"], valores: [[1, 3], [1 / 3, 1]] }, ["a", "b"])).toEqual([[1, 1 / 3], [3, 1]]);
    expect(alinear({ orden: ["a", "c"], valores: [[1, 3], [1 / 3, 1]] }, ["a", "b"])).toBeNull();
  });

  it("dos decisores iguales a la Clase 13 reproducen el mismo ranking", () => {
    const m = EJEMPLOS[0].modelo;
    const d = decisorDe(m, "Uno");
    const combinado = { ...m, ...combinarDecisores({ ...m, decisores: [d, { ...d, nombre: "Dos" }] }) };
    expect(calcular(combinado).calculo!.C.map((x) => x.toFixed(4))).toEqual(calcular(m).calculo!.C.map((x) => x.toFixed(4)));
  });
});
