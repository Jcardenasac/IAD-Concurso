import type { NodoJerarquia } from "@/engine/hierarchy";
import { modeloVacio, type Modelo } from "./schema";

type Objeto = Record<string, unknown>;

const esObjeto = (x: unknown): x is Objeto => typeof x === "object" && x !== null && !Array.isArray(x);
const numeroOVacio = (x: unknown) => (typeof x === "number" ? x : NaN);

function exigir(condicion: boolean, mensaje: string): asserts condicion {
  if (!condicion) throw new Error(`El archivo no es un modelo válido: ${mensaje}`);
}

function esNodo(x: unknown): boolean {
  return (
    esObjeto(x) &&
    typeof x.id === "string" &&
    (x.nombre === undefined || typeof x.nombre === "string") &&
    (x.criterio === undefined || typeof x.criterio === "string") &&
    (x.hijos === undefined || (Array.isArray(x.hijos) && x.hijos.every(esNodo)))
  );
}

function idsNodos(nodo: NodoJerarquia): string[] {
  return [nodo.id, ...(nodo.hijos ?? []).flatMap(idsNodos)];
}

function repetido(ids: string[]): string | undefined {
  return ids.find((id, i) => ids.indexOf(id) !== i);
}

function problemaMatriz(valores: unknown, n: number): string | null {
  if (!Array.isArray(valores) || valores.length !== n || !valores.every((fila) => Array.isArray(fila) && fila.length === n))
    return `debe ser una matriz de ${n} × ${n}`;
  const A = valores as unknown[][];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const a = A[i][j];
      if (typeof a !== "number" || !Number.isFinite(a) || a <= 0) return "todos los juicios deben ser números mayores que 0";
      if (i === j && Math.abs(a - 1) > 1e-9) return "la diagonal debe valer 1";
      if (Math.abs(a * (A[j][i] as number) - 1) > 1e-6) return "no es recíproca (a_ji debe ser 1/a_ij)";
    }
  }
  return null;
}

function leerConfig(dato: unknown): Modelo["config"] {
  const base = modeloVacio().config;
  const c = esObjeto(dato) ? dato : {};
  const elegir = <T extends string>(valor: unknown, opciones: readonly T[], defecto: T): T =>
    opciones.includes(valor as T) ? (valor as T) : defecto;
  const mc = esObjeto(c.montecarlo) ? c.montecarlo : {};
  const directos = esObjeto(c.pesosDirectos) ? c.pesosDirectos : {};
  return {
    metodoPesos: elegir(c.metodoPesos, ["aproximado", "vectorPropio", "mediaGeometrica"] as const, base.metodoPesos),
    normalizacionCompromiso: elegir(c.normalizacionCompromiso, ["lineal", "vectorial", "suma"] as const, base.normalizacionCompromiso),
    pesosCompromiso: elegir(c.pesosCompromiso, ["ahp", "directos"] as const, base.pesosCompromiso),
    pesosDirectos: Object.fromEntries(Object.entries(directos).map(([id, x]) => [id, numeroOVacio(x)])),
    p: "p" in c ? numeroOVacio(c.p) : base.p,
    montecarlo: {
      corridas: "corridas" in mc ? numeroOVacio(mc.corridas) : base.montecarlo.corridas,
      semilla: "semilla" in mc ? numeroOVacio(mc.semilla) : base.montecarlo.semilla,
    },
  };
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
          (c.unidad === undefined || typeof c.unidad === "string") &&
          (c.sentido === "max" || c.sentido === "min") &&
          (c.tipo === "cuantitativo" || c.tipo === "cualitativo"),
      ),
    "la lista de criterios está dañada (cada uno necesita id, nombre, sentido max/min y tipo).",
  );
  const alternativas = dato.alternativas as Modelo["alternativas"];
  const criterios = dato.criterios as Objeto[];
  const altRepetida = repetido(alternativas.map((a) => a.id));
  exigir(altRepetida === undefined, `hay dos alternativas con el id "${altRepetida}".`);
  const critRepetido = repetido(criterios.map((c) => c.id as string));
  exigir(critRepetido === undefined, `hay dos criterios con el id "${critRepetido}".`);
  exigir(
    Array.isArray(dato.escalaCualitativa) &&
      dato.escalaCualitativa.every((g) => esObjeto(g) && typeof g.etiqueta === "string" && (typeof g.valor === "number" || g.valor === null)),
    "la escala cualitativa está dañada.",
  );
  exigir(esObjeto(dato.matriz) && Object.values(dato.matriz).every(esObjeto), "la matriz de datos está dañada.");
  Object.entries(dato.matriz as Record<string, Objeto>).forEach(([alt, fila]) =>
    Object.entries(fila).forEach(([crit, valor]) =>
      exigir(
        typeof valor === "string" || (typeof valor === "number" && Number.isFinite(valor)) || valor === null,
        `el valor de ${alt} en ${crit} no es un número ni un texto.`,
      ),
    ),
  );
  exigir(esNodo(dato.jerarquia), "la jerarquía está dañada.");
  const nodoRepetido = repetido(idsNodos(dato.jerarquia as NodoJerarquia));
  exigir(nodoRepetido === undefined, `hay dos nodos de la jerarquía con el id "${nodoRepetido}".`);

  const juicios = dato.juicios ?? {};
  exigir(esObjeto(juicios), "los juicios están dañados.");
  Object.entries(juicios).forEach(([nodo, juicio]) => {
    exigir(esObjeto(juicio) && Array.isArray(juicio.orden) && juicio.orden.every((x) => typeof x === "string"), `los juicios del nodo "${nodo}" están dañados.`);
    const problema = problemaMatriz(juicio.valores, juicio.orden.length);
    exigir(problema === null, `los juicios del nodo "${nodo}": ${problema}.`);
  });
  const juiciosAlternativas = dato.juiciosAlternativas ?? {};
  exigir(esObjeto(juiciosAlternativas), "los juicios de alternativas están dañados.");
  Object.entries(juiciosAlternativas).forEach(([hoja, valores]) => {
    const problema = problemaMatriz(valores, Array.isArray(valores) ? valores.length : 0);
    exigir(problema === null, `los juicios de alternativas de "${hoja}": ${problema}.`);
  });

  const base = modeloVacio();
  return {
    ...base,
    version: 1,
    nombre: dato.nombre,
    alternativas: alternativas.map((a) => ({ id: a.id, nombre: a.nombre })),
    criterios: criterios.map((c) => ({ unidad: "", ...c })) as Modelo["criterios"],
    escalaCualitativa: (dato.escalaCualitativa as Objeto[]).map((g) => ({ etiqueta: g.etiqueta as string, valor: numeroOVacio(g.valor) })),
    matriz: Object.fromEntries(
      Object.entries(dato.matriz as Record<string, Objeto>).map(([alt, fila]) => [
        alt,
        Object.fromEntries(Object.entries(fila).map(([crit, valor]) => [crit, valor === null ? "" : (valor as number | string)])),
      ]),
    ),
    jerarquia: dato.jerarquia as NodoJerarquia,
    juicios: juicios as Modelo["juicios"],
    juiciosAlternativas: juiciosAlternativas as Modelo["juiciosAlternativas"],
    evaluacionAlternativas: dato.evaluacionAlternativas === "pareada" ? "pareada" : "matriz",
    config: leerConfig(dato.config),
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
