import { expect } from "vitest";
import type { Juicios, NodoJerarquia } from "@/engine/hierarchy";

export const jerarquiaClase13: NodoJerarquia = {
  id: "meta",
  nombre: "Planificación de la región",
  hijos: [
    {
      id: "n_eco",
      nombre: "Económico",
      hijos: [
        { id: "h_beneficio", criterio: "c_beneficio" },
        { id: "h_turismo", criterio: "c_turismo" },
        { id: "h_capital", criterio: "c_capital" },
      ],
    },
    {
      id: "n_amb",
      nombre: "Ambiental",
      hijos: [
        { id: "h_deterioro", criterio: "c_deterioro" },
        { id: "h_fertilizantes", criterio: "c_fertilizantes" },
      ],
    },
    { id: "n_leg", nombre: "Legal", hijos: [{ id: "h_legales", criterio: "c_legales" }] },
  ],
};

export const juiciosClase13: Juicios = {
  meta: {
    orden: ["n_eco", "n_amb", "n_leg"],
    valores: [
      [1, 1 / 2, 5],
      [2, 1, 4],
      [1 / 5, 1 / 4, 1],
    ],
  },
  n_eco: {
    orden: ["h_beneficio", "h_turismo", "h_capital"],
    valores: [
      [1, 7, 6],
      [1 / 7, 1, 2],
      [1 / 6, 1 / 2, 1],
    ],
  },
  n_amb: {
    orden: ["h_deterioro", "h_fertilizantes"],
    valores: [
      [1, 5],
      [1 / 5, 1],
    ],
  },
};

export function esperarCerca(obtenido: number[], esperado: number[], tolerancia = 1e-3) {
  expect(obtenido).toHaveLength(esperado.length);
  obtenido.forEach((valor, i) => expect(Math.abs(valor - esperado[i])).toBeLessThan(tolerancia));
}
