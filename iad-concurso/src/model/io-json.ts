import { modeloVacio, type Modelo } from "./schema";

type Objeto = Record<string, unknown>;

const esObjeto = (x: unknown): x is Objeto => typeof x === "object" && x !== null && !Array.isArray(x);

function exigir(condicion: boolean, mensaje: string): asserts condicion {
  if (!condicion) throw new Error(`El archivo no es un modelo válido: ${mensaje}`);
}

function esNodo(x: unknown): boolean {
  return esObjeto(x) && typeof x.id === "string" && (x.hijos === undefined || (Array.isArray(x.hijos) && x.hijos.every(esNodo)));
}

export function leerModelo(dato: unknown): Modelo {
  exigir(esObjeto(dato), "no contiene un objeto JSON.");
  exigir(dato.version === 1, `la versión es "${String(dato.version)}" y solo se admite la 1.`);
  exigir(typeof dato.nombre === "string", "falta el nombre.");
  exigir(
    Array.isArray(dato.alternativas) && dato.alternativas.every((a) => esObjeto(a) && typeof a.id === "string" && typeof a.nombre === "string"),
    "la lista de alternativas está dañada.",
  );
  exigir(
    Array.isArray(dato.criterios) &&
      dato.criterios.every(
        (c) =>
          esObjeto(c) &&
          typeof c.id === "string" &&
          typeof c.nombre === "string" &&
          (c.sentido === "max" || c.sentido === "min") &&
          (c.tipo === "cuantitativo" || c.tipo === "cualitativo"),
      ),
    "la lista de criterios está dañada (cada uno necesita id, nombre, sentido max/min y tipo).",
  );
  exigir(
    Array.isArray(dato.escalaCualitativa) &&
      dato.escalaCualitativa.every((g) => esObjeto(g) && typeof g.etiqueta === "string" && typeof g.valor === "number"),
    "la escala cualitativa está dañada.",
  );
  exigir(esObjeto(dato.matriz) && Object.values(dato.matriz).every(esObjeto), "la matriz de datos está dañada.");
  exigir(esNodo(dato.jerarquia), "la jerarquía está dañada.");
  exigir(esObjeto(dato.juicios ?? {}), "los juicios están dañados.");
  exigir(esObjeto(dato.juiciosAlternativas ?? {}), "los juicios de alternativas están dañados.");
  const base = modeloVacio();
  return {
    ...base,
    ...(dato as unknown as Modelo),
    criterios: (dato.criterios as Objeto[]).map((c) => ({ unidad: "", ...c })) as Modelo["criterios"],
    juicios: (dato.juicios ?? {}) as Modelo["juicios"],
    juiciosAlternativas: (dato.juiciosAlternativas ?? {}) as Modelo["juiciosAlternativas"],
    evaluacionAlternativas: dato.evaluacionAlternativas === "pareada" ? "pareada" : "matriz",
    config: { ...base.config, ...(esObjeto(dato.config) ? dato.config : {}) },
    decisores: (Array.isArray(dato.decisores) ? dato.decisores : []).filter(
      (d): d is Modelo["decisores"][number] =>
        esObjeto(d) && typeof d.nombre === "string" && Array.isArray(d.alternativas) && esObjeto(d.juicios) && esObjeto(d.juiciosAlternativas),
    ),
  };
}

export function abrirModelo(texto: string): Modelo {
  let dato: unknown;
  try {
    dato = JSON.parse(texto);
  } catch {
    throw new Error("El archivo no es un modelo válido: no es un JSON bien formado.");
  }
  return leerModelo(dato);
}

export function guardarModelo(modelo: Modelo): string {
  return JSON.stringify(modelo, null, 2);
}
