import { calificacionAHP, ordenPorPuesto, ranking } from "@/engine/ahp";
import { compromiso, type Compromiso } from "@/engine/compromise";
import { dominadas, type Dominancia } from "@/engine/dominance";
import { agregarJuicios, alinear } from "@/engine/group";
import { grupos, hojas, juicioPara, pesosGlobales, pesosLocales, type Juicios, type PesosLocales } from "@/engine/hierarchy";
import { minMax, normalizarAHP, transponer, convertirCualitativos as convertirCualitativosEngine } from "@/engine/normalize";
import type { Matriz } from "@/engine/saaty";
import { reajustar } from "@/engine/sensitivity";
import { validarCompromiso, validarDatos, validarJerarquia, validarNormalizacion, type Aviso } from "@/engine/validate";
import { calcularPesos } from "@/engine/weights";
import type { Decisor, Modelo } from "./schema";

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
  pesosCompromiso: number[];
  erroresCompromiso: Aviso[];
  compromiso: Compromiso | null;
}

export interface Resultado {
  erroresDatos: Aviso[];
  erroresJerarquia: Aviso[];
  calculo: Calculo | null;
}

export function convertirCualitativos(m: Modelo): number[][] {
  const filas = m.alternativas.map((a) => m.criterios.map((c) => m.matriz[a.id]?.[c.id]));
  const tipos = m.criterios.map((c) => c.tipo);
  return convertirCualitativosEngine(filas, tipos, m.escalaCualitativa);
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
  if (!C.every(Number.isFinite)) {
    const aviso = { campo: "calculo", mensaje: "No se pudo calcular la calificación: revisa que la matriz y la escala cualitativa tengan solo números válidos." };
    return { erroresDatos: [...erroresDatos, aviso], erroresJerarquia, calculo: null };
  }
  const puestos = ranking(C, true);
  const datosCompromiso = X ?? normalizado.P;
  const erroresCompromiso = [
    ...validarCompromiso(m),
    ...validarNormalizacion(datosCompromiso, m.criterios.map((c) => c.nombre), m.config.normalizacionCompromiso),
  ];
  const pesosCompromiso = m.config.pesosCompromiso === "ahp" ? w : m.criterios.map((c) => m.config.pesosDirectos[c.id] ?? 0);
  const sentidos = m.criterios.map((c) => (X && c.tipo === "cuantitativo" ? c.sentido : "max"));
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
      pesosCompromiso,
      erroresCompromiso,
      compromiso: erroresCompromiso.length
        ? null
        : compromiso(datosCompromiso, sentidos, pesosCompromiso, m.config.p, m.config.normalizacionCompromiso),
    },
  };
}

export function nodosConHermanos(m: Modelo) {
  return grupos(m.jerarquia).filter((nodo) => (nodo.hijos?.length ?? 0) >= 2);
}

export function sensibilidad(m: Modelo, c: Calculo, padreId: string, hijoId: string): (t: number) => number[] {
  const hijos = nodosConHermanos(m).find((n) => n.id === padreId)?.hijos?.map((h) => h.id) ?? [];
  const k = hijos.indexOf(hijoId);
  const base = hijos.map((id) => c.locales.pesos[id]);
  const hojaDe = Object.fromEntries(hojas(m.jerarquia).map((h) => [h.criterio, h.id]));
  return (t) => {
    const nuevos = reajustar(base, k, t);
    const locales = { ...c.locales.pesos, ...Object.fromEntries(hijos.map((id, i) => [id, nuevos[i]])) };
    const globales = pesosGlobales(m.jerarquia, locales);
    const w = m.criterios.map((cr) => globales[hojaDe[cr.id]]);
    return calificacionAHP(c.P, w).C;
  };
}

export function decisorDe(m: Modelo, nombre: string): Decisor {
  return {
    nombre,
    alternativas: m.alternativas.map((a) => a.id),
    juicios: juiciosCompletos(m),
    juiciosAlternativas:
      m.evaluacionAlternativas === "pareada" ? Object.fromEntries(hojas(m.jerarquia).map((h) => [h.id, matrizAlternativas(m, h.id)])) : {},
  };
}

export function nodosDeJuicio(m: Modelo): { id: string; ids: string[]; alternativas: boolean }[] {
  const alts = m.alternativas.map((a) => a.id);
  return [
    ...grupos(m.jerarquia)
      .filter((nodo) => (nodo.hijos?.length ?? 0) >= 2)
      .map((nodo) => ({ id: nodo.id, ids: nodo.hijos!.map((h) => h.id), alternativas: false })),
    ...(m.evaluacionAlternativas === "pareada" ? hojas(m.jerarquia).map((h) => ({ id: h.id, ids: alts, alternativas: true })) : []),
  ];
}

const matrizDe = (d: Decisor, nodo: { id: string; ids: string[]; alternativas: boolean }) =>
  nodo.alternativas
    ? alinear(d.juiciosAlternativas[nodo.id] && { orden: d.alternativas, valores: d.juiciosAlternativas[nodo.id] }, nodo.ids)
    : alinear(d.juicios[nodo.id], nodo.ids);

export function cobertura(m: Modelo, d: Decisor): number {
  return nodosDeJuicio(m).filter((nodo) => matrizDe(d, nodo)).length;
}

export function combinarDecisores(m: Modelo): Pick<Modelo, "juicios" | "juiciosAlternativas"> {
  const juicios = { ...m.juicios };
  const juiciosAlternativas = { ...m.juiciosAlternativas };
  nodosDeJuicio(m).forEach((nodo) => {
    const matrices = m.decisores.map((d) => matrizDe(d, nodo)).filter((A): A is Matriz => A !== null);
    if (matrices.length === 0) return;
    const valores = agregarJuicios(matrices);
    if (nodo.alternativas) juiciosAlternativas[nodo.id] = valores;
    else juicios[nodo.id] = { orden: nodo.ids, valores };
  });
  return { juicios, juiciosAlternativas };
}
