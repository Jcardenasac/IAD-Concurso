import { ranking } from "@/engine/ahp";
import { montecarlo, type ResultadoMontecarlo } from "@/engine/montecarlo";
import { puntosDeCambio, type PuntoDeCambio } from "@/engine/sensitivity";
import { calcular, nodosConHermanos, sensibilidad, type Calculo } from "./calculos";
import { EJEMPLOS } from "./ejemplos";
import type { Modelo } from "./schema";

export interface Estabilidad {
  padre: string;
  hijo: string;
  actual: number;
  desde: number;
  hasta: number;
  cambios: PuntoDeCambio[];
}

export function nombreNodo(m: Modelo, id: string): string {
  const buscar = (nodo: Modelo["jerarquia"]): Modelo["jerarquia"] | undefined =>
    nodo.id === id ? nodo : nodo.hijos?.map(buscar).find(Boolean);
  const nodo = buscar(m.jerarquia);
  return nodo?.nombre ?? m.criterios.find((c) => c.id === nodo?.criterio)?.nombre ?? id;
}

export function estabilidad(m: Modelo, c: Calculo): Estabilidad[] {
  return nodosConHermanos(m).flatMap((padre) =>
    padre.hijos!.map((hijo) => {
      const actual = c.locales.pesos[hijo.id];
      const cambios = puntosDeCambio(sensibilidad(m, c, padre.id, hijo.id));
      const limites = [0, ...cambios.map((x) => x.t), 1];
      const k = Math.max(1, limites.findIndex((x, i) => i > 0 && actual <= x));
      return { padre: nombreNodo(m, padre.id), hijo: nombreNodo(m, hijo.id), actual, desde: limites[k - 1], hasta: limites[k], cambios };
    }),
  );
}

export function parametrosMontecarlo(m: Modelo) {
  const { corridas, semilla } = m.config.montecarlo;
  const usadas = Math.min(Math.max(Math.round(corridas) || 100, 100), 100000);
  const semillaUsada = Math.round(semilla) || 0;
  return { corridas: usadas, semilla: semillaUsada, ajustados: usadas !== corridas || semillaUsada !== semilla };
}

export function montecarloDelModelo(m: Modelo, c: Calculo): ResultadoMontecarlo {
  const { corridas, semilla } = parametrosMontecarlo(m);
  return montecarlo(c.P, corridas, semilla);
}

const formatoP = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 3, useGrouping: false });

export function etiquetaP(p: number): string {
  return `L${Number.isFinite(p) ? formatoP.format(p) : "p"}`;
}

type Tabla = (string | number)[][];

export function tablas(m: Modelo, c: Calculo, mc: ResultadoMontecarlo, est: Estabilidad[]): Record<string, Tabla> {
  const alts = m.alternativas.map((a) => a.nombre);
  const crits = m.criterios.map((c) => c.nombre);
  const conFilas = (titulo: string, filas: number[][]): Tabla => [[titulo, ...crits], ...filas.map((f, j) => [alts[j], ...f])];
  const comp = c.compromiso;
  return {
    Datos: [
      ["Alternativa", ...crits],
      ["sentido", ...m.criterios.map((x) => x.sentido)],
      ["unidad", ...m.criterios.map((x) => x.unidad)],
      ...m.alternativas.map((a) => [a.nombre, ...m.criterios.map((x) => m.matriz[a.id]?.[x.id] ?? "")]),
    ],
    "Normalización": [...conFilas("Z′ (mín–máx)", c.Zprima), [], ...conFilas("P (suma = 1)", c.P)],
    Pesos: [
      ["Criterio", "Peso global AHP", "Peso usado en compromiso"],
      ...crits.map((n, i) => [n, c.w[i], c.pesosCompromiso[i]]),
      [],
      ["Nodo", "λmáx", "IC", "RC"],
      ...Object.entries(c.locales.consistencia).map(([id, k]) => [nombreNodo(m, id), k.lambdaMax, k.IC, k.RC]),
    ],
    AHP: [["Alternativa", ...crits.map((n) => `Aporte ${n}`), "C_AHP", "Puesto"], ...c.orden.map((j) => [alts[j], ...c.aportes[j], c.C[j], c.puestos[j]])],
    Compromiso: comp
      ? [
          ["Alternativa", "C_AHP", "Puesto AHP", "L1", "Puesto L1", "L2", "Puesto L2", "L∞", "Puesto L∞", etiquetaP(m.config.p), `Puesto ${etiquetaP(m.config.p)}`],
          ...alts.map((n, j) => [n, c.C[j], c.puestos[j], comp.L1[j], comp.puestos.L1[j], comp.L2[j], comp.puestos.L2[j], comp.Linf[j], comp.puestos.Linf[j], comp.Lp[j], comp.puestos.Lp[j]]),
          [],
          ["Conjunto compromiso", comp.conjunto.map((j) => alts[j]).join(", ")],
        ]
      : [["El compromiso tiene errores de configuración."]],
    Sensibilidad: [
      ["Nivel", "Criterio", "Peso local actual", "Gana desde", "Gana hasta", "Cambios de ganador"],
      ...est.map((e) => [e.padre, e.hijo, e.actual, e.desde, e.hasta, e.cambios.map((x) => `${alts[x.antes]}→${alts[x.despues]} en ${x.t.toFixed(3)}`).join("; ")]),
    ],
    Montecarlo: [
      ["Alternativa", "% en primer lugar", "Puesto promedio"],
      ...alts.map((n, j) => [n, mc.porcentajePrimero[j], mc.promedioPuesto[j]]),
      [],
      ["Corridas", parametrosMontecarlo(m).corridas, "Semilla", parametrosMontecarlo(m).semilla],
    ],
  };
}

export interface Comprobacion {
  prueba: string;
  esperado: string;
  obtenido: string;
  ok: boolean;
}

export function validarClase13(): Comprobacion[] {
  const m = EJEMPLOS[0].modelo;
  const c = calcular(m).calculo!;
  const comp = c.compromiso!;
  const f3 = (v: number[]) => v.map((x) => x.toFixed(4)).join(" · ");
  const cerca = (a: number[], b: number[], tol = 1e-3) => a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) < tol);
  const orden = (puestos: number[]) =>
    puestos
      .map((p, j) => [p, j])
      .sort((a, b) => a[0] - b[0] || a[1] - b[1])
      .map(([, j]) => m.alternativas[j].nombre)
      .join(", ");
  const meta = c.locales.consistencia.meta;
  const cambios = puntosDeCambio(sensibilidad(m, c, "meta", "n_amb")).map((x) => x.t);
  const filas: [string, number[], number[], number?][] = [
    ["Pesos globales", [0.275, 0.0548, 0.0363, 0.4435, 0.0887, 0.1018], c.w],
    ["C_AHP", [0.1099, 0.1304, 0.1888, 0.1974, 0.2041, 0.1694], c.C],
    ["RC de la meta", [0.081], [meta.RC]],
    ["L1", [0.6447, 0.547, 0.3409, 0.3198, 0.3028, 0.3973], comp.L1],
    ["L2", [0.4601, 0.3131, 0.1666, 0.1726, 0.2025, 0.2875], comp.L2],
    ["L∞", [0.4435, 0.2822, 0.1209, 0.1209, 0.1925, 0.275], comp.Linf],
    ["Cambios de ganador (peso Ambiental)", [0.178, 0.365, 0.734], cambios, 2e-3],
  ];
  return [
    ...filas.map(([prueba, esperado, obtenido, tol]) => ({ prueba, esperado: f3(esperado), obtenido: f3(obtenido), ok: cerca(obtenido, esperado, tol) })),
    { prueba: "Orden AHP", esperado: "A5, A4, A3, A6, A2, A1", obtenido: orden(c.puestos), ok: orden(c.puestos) === "A5, A4, A3, A6, A2, A1" },
    {
      prueba: "Conjunto compromiso",
      esperado: "A3, A4, A5",
      obtenido: comp.conjunto.map((j) => m.alternativas[j].nombre).join(", "),
      ok: comp.conjunto.join() === "2,3,4",
    },
    { prueba: "Dominadas", esperado: "ninguna", obtenido: c.dominadas.length ? `${c.dominadas.length}` : "ninguna", ok: c.dominadas.length === 0 },
  ];
}

export const primeros = (puestos: number[]) => puestos.flatMap((p, j) => (p === 1 ? [j] : []));

export function ganadores(c: Calculo, mc: ResultadoMontecarlo) {
  const comp = c.compromiso;
  return {
    ahp: primeros(c.puestos),
    L1: comp ? primeros(comp.puestos.L1) : [],
    L2: comp ? primeros(comp.puestos.L2) : [],
    Linf: comp ? primeros(comp.puestos.Linf) : [],
    montecarlo: primeros(ranking(mc.porcentajePrimero, true)),
  };
}

export function enumerar(nombres: string[]): string {
  return nombres.length <= 1 ? (nombres[0] ?? "") : `${nombres.slice(0, -1).join(", ")} y ${nombres[nombres.length - 1]}`;
}
