import type { Modelo } from "@/model/schema";
import type { Normalizacion } from "./compromise";
import { esHoja, grupos, hojas, recorrer, type NodoJerarquia } from "./hierarchy";
import { esAmbiguo, leerNumero } from "./normalize";

export interface Aviso {
  campo: string;
  mensaje: string;
}

export function mensajeAmbiguo(texto: string): string {
  const limpio = texto.trim();
  const decimal = String(Number(limpio)).replace(".", ",");
  return `"${limpio}" es ambiguo. Escribe ${limpio.replace(".", "")} o ${decimal}, según el valor que quieras.`;
}

function repetidos(nombres: string[]): Set<string> {
  const limpios = nombres.map((n) => n.trim().toLowerCase());
  return new Set(limpios.filter((n, i) => n && limpios.indexOf(n) !== i));
}

export function validarDatos(m: Pick<Modelo, "alternativas" | "criterios" | "matriz" | "escalaCualitativa" | "evaluacionAlternativas">): Aviso[] {
  const avisos: Aviso[] = [];
  if (m.alternativas.length < 2) avisos.push({ campo: "alternativas", mensaje: "Se necesitan al menos 2 alternativas." });
  if (m.criterios.length < 2) avisos.push({ campo: "criterios", mensaje: "Se necesitan al menos 2 criterios." });

  const altRepetidas = repetidos(m.alternativas.map((a) => a.nombre));
  m.alternativas.forEach((a) => {
    if (!a.nombre.trim()) avisos.push({ campo: `alternativa:${a.id}`, mensaje: "La alternativa no tiene nombre." });
    else if (altRepetidas.has(a.nombre.trim().toLowerCase()))
      avisos.push({ campo: `alternativa:${a.id}`, mensaje: `El nombre "${a.nombre}" está repetido.` });
  });
  const critRepetidos = repetidos(m.criterios.map((c) => c.nombre));
  m.criterios.forEach((c) => {
    if (!c.nombre.trim()) avisos.push({ campo: `criterio:${c.id}`, mensaje: "El criterio no tiene nombre." });
    else if (critRepetidos.has(c.nombre.trim().toLowerCase()))
      avisos.push({ campo: `criterio:${c.id}`, mensaje: `El nombre "${c.nombre}" está repetido.` });
  });

  const etiquetas = m.escalaCualitativa.map((g) => g.etiqueta);
  const etiquetasRepetidas = repetidos(etiquetas);
  m.escalaCualitativa.forEach((g, k) => {
    if (!g.etiqueta.trim()) avisos.push({ campo: `escala:${k}`, mensaje: "La etiqueta está vacía." });
    else if (etiquetasRepetidas.has(g.etiqueta.trim().toLowerCase()))
      avisos.push({ campo: `escala:${k}`, mensaje: `La etiqueta "${g.etiqueta}" está repetida.` });
    if (!(Number.isFinite(g.valor) && g.valor >= 0 && g.valor <= 1))
      avisos.push({ campo: `escala:${k}`, mensaje: `El valor de "${g.etiqueta}" debe ser un número entre 0 y 1.` });
  });

  if (m.evaluacionAlternativas === "pareada") return avisos;
  m.alternativas.forEach((a) =>
    m.criterios.forEach((c) => {
      const valor = m.matriz[a.id]?.[c.id];
      const campo = `celda:${a.id}:${c.id}`;
      const vacia = valor === undefined || String(valor).trim() === "";
      if (vacia) avisos.push({ campo, mensaje: `Falta el valor de ${a.nombre} en ${c.nombre}.` });
      else if (c.tipo === "cuantitativo" && esAmbiguo(valor))
        avisos.push({ campo, mensaje: `${a.nombre} en ${c.nombre}: ${mensajeAmbiguo(String(valor))}` });
      else if (c.tipo === "cuantitativo" && !Number.isFinite(leerNumero(valor)))
        avisos.push({ campo, mensaje: `${a.nombre} en ${c.nombre}: "${valor}" no es un número.` });
      else if (c.tipo === "cualitativo" && !etiquetas.includes(String(valor)))
        avisos.push({ campo, mensaje: `${a.nombre} en ${c.nombre}: "${valor}" no está en la escala cualitativa.` });
    }),
  );
  return avisos;
}

export function validarJerarquia(jerarquia: NodoJerarquia, criterios: Modelo["criterios"]): Aviso[] {
  const avisos: Aviso[] = [];
  if (!jerarquia.hijos?.length) avisos.push({ campo: `nodo:${jerarquia.id}`, mensaje: "La meta necesita al menos un criterio." });
  recorrer(jerarquia).forEach((nodo) => {
    if (nodo === jerarquia) return;
    if (!esHoja(nodo) && !nodo.hijos?.length)
      avisos.push({ campo: `nodo:${nodo.id}`, mensaje: `"${nodo.nombre}" no tiene hijos: agrégale subcriterios u hojas, o elimínalo.` });
    if (esHoja(nodo) && !criterios.some((c) => c.id === nodo.criterio))
      avisos.push({ campo: `nodo:${nodo.id}`, mensaje: "Elige la columna de la matriz que mide esta hoja." });
  });
  const nombresGrupo = grupos(jerarquia).map((g) => g.nombre ?? "");
  const gruposRepetidos = repetidos(nombresGrupo);
  grupos(jerarquia).forEach((g) => {
    const nombre = (g.nombre ?? "").trim();
    if (!nombre) avisos.push({ campo: `nodo:${g.id}`, mensaje: g === jerarquia ? "La meta no tiene nombre." : "El criterio no tiene nombre." });
    else if (gruposRepetidos.has(nombre.toLowerCase()))
      avisos.push({ campo: `nodo:${g.id}`, mensaje: `Hay más de un nodo llamado "${nombre}": cambia el nombre para distinguirlos en los pasos 3 y 7.` });
  });
  const usos = hojas(jerarquia).map((h) => h.criterio);
  criterios.forEach((c) => {
    const veces = usos.filter((id) => id === c.id).length;
    if (veces === 0) avisos.push({ campo: `criterio:${c.id}`, mensaje: `La columna "${c.nombre}" no está en ninguna hoja.` });
    if (veces > 1) avisos.push({ campo: `criterio:${c.id}`, mensaje: `La columna "${c.nombre}" está en ${veces} hojas; debe estar en una sola.` });
  });
  return avisos;
}

export function validarCompromiso(m: Pick<Modelo, "criterios" | "config">): Aviso[] {
  const avisos: Aviso[] = [];
  if (!(m.config.p >= 1)) avisos.push({ campo: "p", mensaje: "p debe ser un número mayor o igual que 1." });
  if (m.config.pesosCompromiso === "directos") {
    const pesos = m.criterios.map((c) => m.config.pesosDirectos[c.id]);
    const valido = (x: number) => Number.isFinite(x) && x >= 0;
    m.criterios.forEach((c, i) => {
      if (!valido(pesos[i])) avisos.push({ campo: `peso:${c.id}`, mensaje: `El peso de ${c.nombre} debe ser un número ≥ 0.` });
    });
    const suma = pesos.reduce((s, x) => s + (valido(x) ? x : 0), 0);
    if (Math.abs(suma - 1) > 0.001)
      avisos.push({ campo: "pesos", mensaje: `Los pesos suman ${suma.toFixed(3).replace(".", ",")} y deben sumar 1.` });
  }
  return avisos;
}

export function validarNormalizacion(X: number[][], nombres: string[], normalizacion: Normalizacion): Aviso[] {
  if (normalizacion !== "suma") return [];
  return nombres
    .filter((_, i) => X.some((fila) => fila[i] < 0))
    .map((nombre) => ({
      campo: "normalizacion",
      mensaje: `La normalización por suma necesita valores ≥ 0 y "${nombre}" tiene valores negativos: dividir por su suma invertiría el orden. Usa la normalización lineal o la vectorial.`,
    }));
}

export function validarMontecarlo(corridas: number, semilla: number): Aviso[] {
  const avisos: Aviso[] = [];
  if (!(Number.isInteger(corridas) && corridas >= 100 && corridas <= 100000))
    avisos.push({ campo: "corridas", mensaje: "Las corridas deben ser un entero entre 100 y 100 000." });
  if (!Number.isInteger(semilla)) avisos.push({ campo: "semilla", mensaje: "La semilla debe ser un número entero." });
  return avisos;
}
