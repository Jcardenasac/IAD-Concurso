import Papa from "papaparse";
import { leerNumero } from "@/engine/normalize";
import { nuevoId } from "./arbol";
import type { Criterio, Modelo } from "./schema";

const limpiar = (x: unknown) => String(x ?? "").trim();
const clave = (x: string) => x.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function fallar(mensaje: string): never {
  throw new Error(`La tabla no se pudo importar: ${mensaje}`);
}

export function leerCSV(texto: string): string[][] {
  const { data } = Papa.parse<string[]>(texto.replace(/^﻿/, ""), { skipEmptyLines: "greedy" });
  return data.map((fila) => fila.map(limpiar));
}

export async function leerExcel(contenido: ArrayBuffer): Promise<string[][]> {
  const { Workbook } = await import("exceljs");
  const libro = new Workbook();
  await libro.xlsx.load(contenido);
  const hoja = libro.worksheets[0];
  if (!hoja) fallar("el archivo de Excel no tiene hojas.");
  const filas: string[][] = [];
  hoja.eachRow((fila) => {
    const valores = (fila.values as unknown[])
      .slice(1)
      .map((v) => (typeof v === "object" && v !== null && "result" in v ? (v as { result: unknown }).result : v));
    filas.push(Array.from(valores, limpiar));
  });
  const ancho = Math.max(...filas.map((f) => f.length));
  return filas.map((f) => [...f, ...Array(ancho - f.length).fill("")]);
}

export function tablaAModelo(filas: string[][], base: Modelo): Modelo {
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

  const especial = (nombre: string) => resto.find((fila) => clave(fila[0]) === nombre)?.slice(1);
  const sentidos = especial("sentido");
  const unidades = especial("unidad");
  const datos = resto.filter((fila) => !["sentido", "unidad"].includes(clave(fila[0])));
  if (datos.length === 0) fallar("no hay filas de alternativas.");
  sentidos?.forEach((s, i) => {
    if (!["max", "min", ""].includes(clave(s))) fallar(`el sentido "${s}" de ${nombres[i]} debe ser max o min.`);
  });

  const etiquetas = base.escalaCualitativa.map((g) => g.etiqueta);
  const ids: string[] = [];
  const criterios: Criterio[] = nombres.map((nombre, i) => {
    const id = nuevoId("c", ids);
    ids.push(id);
    const valores = datos.map((f) => f[i + 1]).filter(Boolean);
    const cualitativo = valores.length > 0 && valores.every((v) => etiquetas.includes(v));
    return {
      id,
      nombre,
      unidad: unidades?.[i] ?? "",
      sentido: !cualitativo && clave(sentidos?.[i] ?? "") === "min" ? "min" : "max",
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
          const numero = leerNumero(texto);
          return [c.id, c.tipo === "cuantitativo" && texto !== "" && Number.isFinite(numero) ? numero : texto];
        }),
      ),
    ]),
  );
  return {
    ...base,
    alternativas,
    criterios,
    matriz,
    jerarquia: { id: "meta", nombre: base.jerarquia.nombre ?? "Meta", hijos: criterios.map((c) => ({ id: `h_${c.id}`, criterio: c.id })) },
    juicios: {},
    evaluacionAlternativas: "matriz",
    juiciosAlternativas: {},
    config: { ...base.config, pesosCompromiso: "ahp", pesosDirectos: {} },
  };
}

export function modeloATabla(m: Modelo): string[][] {
  return [
    ["Alternativa", ...m.criterios.map((c) => c.nombre)],
    ["sentido", ...m.criterios.map((c) => c.sentido)],
    ["unidad", ...m.criterios.map((c) => c.unidad)],
    ...m.alternativas.map((a) => [a.nombre, ...m.criterios.map((c) => String(m.matriz[a.id]?.[c.id] ?? ""))]),
  ];
}

export function aCSV(filas: (string | number)[][]): string {
  return "﻿" + Papa.unparse(filas.map((f) => f.map(String)));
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
