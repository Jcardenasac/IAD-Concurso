import type { Modelo } from "@/model/schema";
import { esHoja, hojas, recorrer, type NodoJerarquia } from "./hierarchy";
import { leerNumero } from "./normalize";

export interface Aviso {
  campo: string;
  mensaje: string;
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
    if (!(g.valor >= 0 && g.valor <= 1)) avisos.push({ campo: `escala:${k}`, mensaje: "El valor debe estar entre 0 y 1." });
  });

  if (m.evaluacionAlternativas === "pareada") return avisos;
  m.alternativas.forEach((a) =>
    m.criterios.forEach((c) => {
      const valor = m.matriz[a.id]?.[c.id];
      const campo = `celda:${a.id}:${c.id}`;
      const vacia = valor === undefined || String(valor).trim() === "";
      if (vacia) avisos.push({ campo, mensaje: `Falta el valor de ${a.nombre} en ${c.nombre}.` });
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
  const usos = hojas(jerarquia).map((h) => h.criterio);
  criterios.forEach((c) => {
    const veces = usos.filter((id) => id === c.id).length;
    if (veces === 0) avisos.push({ campo: `criterio:${c.id}`, mensaje: `La columna "${c.nombre}" no está en ninguna hoja.` });
    if (veces > 1) avisos.push({ campo: `criterio:${c.id}`, mensaje: `La columna "${c.nombre}" está en ${veces} hojas; debe estar en una sola.` });
  });
  return avisos;
}
