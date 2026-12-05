import Papa from "papaparse";
import { esAmbiguo, leerNumero } from "@/engine/normalize";
import { nuevoId } from "./arbol";
import type { Criterio, GradoCualitativo, Modelo } from "./schema";

const limpiar = (x: unknown) => String(x ?? "").trim();
const clave = (x: string) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
const esNumero = (x: string) => Number.isFinite(leerNumero(x)) || esAmbiguo(x);

function fallar(mensaje: string): never {
  throw new Error(`La tabla no se pudo importar: ${mensaje}`);
}

export function leerCSV(texto: string): string[][] {
  const { data } = Papa.parse<string[]>(texto.replace(/^\uFEFF/, ""), { skipEmptyLines: "greedy" });
  return data.map((fila) => fila.map(limpiar));
}

function textoDeCelda(valor: unknown): string {
  if (valor === null || valor === undefined) return "";
  if (typeof valor === "number") return Number.isFinite(valor) ? String(valor).replace(".", ",") : "";
  if (typeof valor === "boolean") return valor ? "VERDADERO" : "FALSO";
  if (valor instanceof Date) return valor.toISOString().slice(0, 10);
  if (typeof valor === "object") {
    const celda = valor as Record<string, unknown>;
    if ("result" in celda) return textoDeCelda(celda.result);
    if (Array.isArray(celda.richText)) return celda.richText.map((parte) => String((parte as { text?: unknown }).text ?? "")).join("");
    if ("text" in celda) return textoDeCelda(celda.text);
    if ("error" in celda) return String(celda.error);
    return "";
  }
  return String(valor);
}

export async function leerExcel(contenido: ArrayBuffer): Promise<string[][]> {
  const { Workbook } = await import("exceljs");
  const libro = new Workbook();
  await libro.xlsx.load(contenido);
  const hoja = libro.worksheets[0];
  if (!hoja) fallar("el archivo de Excel no tiene hojas.");
  const filas: string[][] = [];
  hoja.eachRow((fila) => {
    filas.push(Array.from((fila.values as unknown[]).slice(1), (v) => textoDeCelda(v).trim()));
  });
  const ancho = Math.max(...filas.map((f) => f.length));
  return filas.map((f) => [...f, ...Array(ancho - f.length).fill("")]);
}

export interface Importacion {
  modelo: Modelo;
  notas: string[];
}

export function importarTabla(filas: string[][], base: Modelo): Importacion {
  if (filas.length < 2) fallar("necesita una fila de encabezados y al menos una alternativa.");
  const [encabezado, ...resto] = filas;
  const nombres = encabezado.slice(1).map(limpiar);
  if (nombres.length < 1) fallar("la primera fila debe tener los nombres de los criterios desde la segunda columna.");
  nombres.forEach((n, i) => {
    if (!n) fallar(`el encabezado de la columna ${i + 2} está vacío.`);
    if (nombres.findIndex((x) => clave(x) === clave(n)) !== i) fallar(`el encabezado "${n}" está repetido.`);
  });
  resto.forEach((fila, k) => {
    if (fila.length !== encabezado.length)
      fallar(`la fila ${k + 2} tiene ${fila.length} columnas y el encabezado tiene ${encabezado.length}.`);
  });

  const candidatas = resto.slice(0, 2);
  const filaSentido = candidatas.find(
    (f) => clave(f[0]) === "sentido" && (f.slice(1).every((s) => !s) || f.slice(1).some((s) => ["max", "min"].includes(clave(s)))),
  );
  const filaUnidad = candidatas.find((f) => {
    const valores = f.slice(1).filter(Boolean);
    return clave(f[0]) === "unidad" && (valores.length === 0 || !valores.every(esNumero));
  });
  const datos = resto.filter((f) => f !== filaSentido && f !== filaUnidad);
  if (datos.length === 0) fallar("no hay filas de alternativas.");
  filaSentido?.slice(1).forEach((s, i) => {
    if (!["max", "min", ""].includes(clave(s))) fallar(`el sentido "${s}" de ${nombres[i]} debe ser max o min.`);
  });

  const notas: string[] = [];
  const especiales = [filaSentido && "sentido", filaUnidad && "unidad"].filter(Boolean);
  if (especiales.length) notas.push(`Se leyeron las filas ${especiales.map((x) => `«${x}»`).join(" y ")}.`);

  const escala: GradoCualitativo[] = [...base.escalaCualitativa];
  const etiquetaDe = (texto: string) => escala.find((g) => clave(g.etiqueta) === clave(texto))?.etiqueta;
  const ids: string[] = [];
  const criterios: Criterio[] = nombres.map((nombre, i) => {
    const id = nuevoId("c", ids);
    ids.push(id);
    const valores = datos.map((f) => f[i + 1]).filter(Boolean);
    const cualitativo = valores.length > 0 && valores.every((v) => !esNumero(v));
    if (cualitativo) {
      const nuevas = [...new Set(valores.filter((v) => !etiquetaDe(v)))];
      nuevas.forEach((etiqueta) => escala.push({ etiqueta, valor: NaN }));
      if (nuevas.length)
        notas.push(
          `«${nombre}» parece cualitativo: se agregaron a la escala las etiquetas ${nuevas.map((x) => `«${x}»`).join(", ")}. Ponles un valor entre 0 (peor) y 1 (mejor) en «Escala cualitativa».`,
        );
    }
    return {
      id,
      nombre,
      unidad: filaUnidad?.[i + 1] ?? "",
      sentido: !cualitativo && clave(filaSentido?.[i + 1] ?? "") === "min" ? "min" : "max",
      tipo: cualitativo ? "cualitativo" : "cuantitativo",
    };
  });
  const alternativas = datos.map((fila, k) => ({ id: `A${k + 1}`, nombre: fila[0] || `A${k + 1}` }));
  const matriz = Object.fromEntries(
    datos.map((fila, k) => [
      `A${k + 1}`,
      Object.fromEntries(
        criterios.map((c, i) => {
          const texto = fila[i + 1];
          if (c.tipo === "cualitativo") return [c.id, texto ? (etiquetaDe(texto) ?? texto) : ""];
          const numero = leerNumero(texto);
          return [c.id, Number.isFinite(numero) ? numero : texto];
        }),
      ),
    ]),
  );
  return {
    modelo: {
      ...base,
      alternativas,
      criterios,
      escalaCualitativa: escala,
      matriz,
      jerarquia: { id: "meta", nombre: base.jerarquia.nombre ?? "Meta", hijos: criterios.map((c) => ({ id: `h_${c.id}`, criterio: c.id })) },
      juicios: {},
      evaluacionAlternativas: "matriz",
      juiciosAlternativas: {},
      config: { ...base.config, pesosCompromiso: "ahp", pesosDirectos: {} },
    },
    notas,
  };
}

export function tablaAModelo(filas: string[][], base: Modelo): Modelo {
  return importarTabla(filas, base).modelo;
}

const comoTexto = (x: unknown) => (typeof x === "number" ? String(x).replace(".", ",") : String(x ?? ""));

export function modeloATabla(m: Modelo): string[][] {
  if (m.criterios.length === 0) {
    return [
      ["Alternativa", "Criterio 1", "Criterio 2"],
      ["sentido", "max", "min"],
      ["unidad", "", ""],
      ["Alternativa 1", "", ""],
      ["Alternativa 2", "", ""],
    ];
  }
  return [
    ["Alternativa", ...m.criterios.map((c) => c.nombre)],
    ["sentido", ...m.criterios.map((c) => c.sentido)],
    ["unidad", ...m.criterios.map((c) => c.unidad)],
    ...m.alternativas.map((a) => [a.nombre, ...m.criterios.map((c) => comoTexto(m.matriz[a.id]?.[c.id]))]),
  ];
}

const formatos = new Map<string, Intl.NumberFormat>();

function numeroCSV(x: number, decimales?: number): string {
  const k = String(decimales);
  if (!formatos.has(k)) {
    formatos.set(
      k,
      new Intl.NumberFormat(
        "es-CO",
        decimales === undefined
          ? { maximumSignificantDigits: 15, useGrouping: false, signDisplay: "negative" }
          : { maximumFractionDigits: decimales, useGrouping: false, signDisplay: "negative" },
      ),
    );
  }
  return formatos.get(k)!.format(x);
}

function celdaCSV(x: string | number, decimales?: number): string {
  if (typeof x === "number") return Number.isFinite(x) ? numeroCSV(x, decimales) : "";
  return /^[=+\-@\t\r]/.test(x) && !Number.isFinite(leerNumero(x)) ? `'${x}` : x;
}

export function aCSV(filas: (string | number)[][], { decimales }: { decimales?: number } = {}): string {
  return "\uFEFF" + Papa.unparse(filas.map((f) => f.map((x) => celdaCSV(x, decimales))), { delimiter: ";" });
}

export async function aExcel(hojas: Record<string, (string | number)[][]>): Promise<Blob> {
  const { Workbook } = await import("exceljs");
  const libro = new Workbook();
  Object.entries(hojas).forEach(([nombre, filas]) => {
    const hoja = libro.addWorksheet(nombre);
    filas.forEach((fila) => hoja.addRow(fila));
    hoja.getRow(1).font = { bold: true };
    hoja.columns.forEach((columna) => (columna.width = 16));
  });
  const datos = await libro.xlsx.writeBuffer();
  return new Blob([datos], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}
