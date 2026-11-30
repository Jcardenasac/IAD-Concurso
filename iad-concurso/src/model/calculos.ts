import { calificacionAHP, ordenPorPuesto, ranking } from "@/engine/ahp";
import { dominadas, type Dominancia } from "@/engine/dominance";
import { grupos, hojas, juicioPara, pesosGlobales, pesosLocales, type Juicios, type PesosLocales } from "@/engine/hierarchy";
import { leerNumero, minMax, normalizarAHP, transponer } from "@/engine/normalize";
import type { Matriz } from "@/engine/saaty";
import { validarDatos, validarJerarquia, type Aviso } from "@/engine/validate";
import { calcularPesos } from "@/engine/weights";
import type { Modelo } from "./schema";

export interface Calculo {
  X: number[][] | null;
  Zprima: number[][];
  P: number[][];
  avisos: string[];
  juicios: Juicios;
  locales: PesosLocales;
  globales: Record<string, number>;
  w: number[];
  C: number[];
  aportes: number[][];
  puestos: number[];
  orden: number[];
  dominadas: Dominancia[];
}

export interface Resultado {
  erroresDatos: Aviso[];
  erroresJerarquia: Aviso[];
  calculo: Calculo | null;
}

export function convertirCualitativos(m: Modelo): number[][] {
  return m.alternativas.map((a) =>
    m.criterios.map((c) => {
      const valor = m.matriz[a.id]?.[c.id];
      if (c.tipo === "cuantitativo") return leerNumero(valor);
      return m.escalaCualitativa.find((g) => g.etiqueta === valor)?.valor ?? NaN;
    }),
  );
}

export function matrizAlternativas(m: Modelo, hojaId: string): Matriz {
  const n = m.alternativas.length;
  const guardada = m.juiciosAlternativas[hojaId];
  if (guardada?.length === n && guardada.every((fila) => fila.length === n)) return guardada;
  return Array.from({ length: n }, () => Array(n).fill(1));
}

export function juiciosCompletos(m: Modelo): Juicios {
  return Object.fromEntries(
    grupos(m.jerarquia)
      .filter((nodo) => (nodo.hijos?.length ?? 0) >= 2)
      .map((nodo) => [nodo.id, juicioPara(m.juicios[nodo.id], nodo.hijos!.map((h) => h.id))]),
  );
}

export function pasoDisponible(r: Resultado, paso: number): boolean {
  if (paso <= 1) return true;
  if (paso === 2) return r.erroresDatos.length === 0;
  return r.calculo !== null;
}

export function calcular(m: Modelo): Resultado {
  const erroresDatos = validarDatos(m);
  const erroresJerarquia = validarJerarquia(m.jerarquia, m.criterios);
  if (erroresDatos.length || erroresJerarquia.length) return { erroresDatos, erroresJerarquia, calculo: null };

  const juicios = juiciosCompletos(m);
  const locales = pesosLocales(m.jerarquia, juicios, m.config.metodoPesos);
  const globales = pesosGlobales(m.jerarquia, locales.pesos);
  const hojaDe = Object.fromEntries(hojas(m.jerarquia).map((h) => [h.criterio, h.id]));
  const w = m.criterios.map((c) => globales[hojaDe[c.id]]);

  let X: number[][] | null = null;
  let normalizado;
  if (m.evaluacionAlternativas === "matriz") {
    X = convertirCualitativos(m);
    const sentidos = m.criterios.map((c) => (c.tipo === "cualitativo" ? "max" : c.sentido));
    normalizado = normalizarAHP(X, sentidos, m.criterios.map((c) => c.nombre));
  } else {
    const pCols = m.criterios.map((c) => calcularPesos(matrizAlternativas(m, hojaDe[c.id]), m.config.metodoPesos));
    normalizado = { Zprima: transponer(pCols.map((col) => minMax(col, "max").valores)), P: transponer(pCols), avisos: [] };
  }

  const { C, aportes } = calificacionAHP(normalizado.P, w);
  const puestos = ranking(C, true);
  return {
    erroresDatos,
    erroresJerarquia,
    calculo: {
      X,
      ...normalizado,
      juicios,
      locales,
      globales,
      w,
      C,
      aportes,
      puestos,
      orden: ordenPorPuesto(puestos),
      dominadas: dominadas(normalizado.Zprima),
    },
  };
}
