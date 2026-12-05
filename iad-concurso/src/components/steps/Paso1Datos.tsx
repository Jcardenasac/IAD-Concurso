"use client";

import { motion } from "motion/react";
import { useMemo, useRef, useState, type ChangeEvent } from "react";
import { revelar } from "@/components/escena/movimiento";
import { HelpPanel } from "@/components/layout/HelpPanel";
import estilos from "@/components/layout/layout.module.css";
import { Aviso } from "@/components/ui/Aviso";
import { CampoDiferido } from "@/components/ui/CampoDiferido";
import { puedeReemplazar } from "@/components/ui/confirmar";
import { Formula } from "@/components/ui/Formula";
import { Desplazable } from "@/components/ui/Desplazable";
import ui from "@/components/ui/ui.module.css";
import { leerNumero } from "@/engine/normalize";
import { EJEMPLOS } from "@/model/ejemplos";
import { aCSV, importarTabla, leerCSV, leerExcel, modeloATabla } from "@/model/io-tabla";
import { descargar } from "@/components/ui/descargar";
import { agregarHijo, filtrar, idsDelArbol, nuevoId } from "@/model/arbol";
import type { Criterio, Modelo } from "@/model/schema";
import { useModelo, useResultado } from "@/model/store";

function mostrar(valor: unknown): string {
  if (typeof valor === "number") return String(valor).replace(".", ",");
  return typeof valor === "string" ? valor : "";
}

export function Paso1Datos() {
  const modelo = useModelo((estado) => estado.modelo);
  const { cambiar, setModelo } = useModelo.getState();
  const { erroresDatos } = useResultado();
  const porCampo = useMemo(() => {
    const mapa = new Map<string, string[]>();
    erroresDatos.forEach((a) => mapa.set(a.campo, [...(mapa.get(a.campo) ?? []), a.mensaje]));
    return mapa;
  }, [erroresDatos]);
  const errores = (campo: string) => porCampo.get(campo) ?? [];
  const { alternativas, criterios, matriz, escalaCualitativa: escala } = modelo;
  const archivo = useRef<HTMLInputElement>(null);
  const [importacion, setImportacion] = useState<{ tipo: "ok" | "alerta" | "error"; texto: string; notas?: string[] } | null>(null);

  const importar = async (evento: ChangeEvent<HTMLInputElement>) => {
    const elegido = evento.target.files?.[0];
    evento.target.value = "";
    if (!elegido) return;
    try {
      const filas = /\.xlsx$/i.test(elegido.name) ? await leerExcel(await elegido.arrayBuffer()) : leerCSV(await elegido.text());
      const { modelo: nuevo, notas } = importarTabla(filas, modelo);
      setModelo(nuevo);
      setImportacion({
        tipo: nuevo.escalaCualitativa.some((g) => !Number.isFinite(g.valor)) ? "alerta" : "ok",
        texto: `Se importaron ${nuevo.alternativas.length} alternativas y ${nuevo.criterios.length} criterios de "${elegido.name}". Revisa el sentido y la unidad de cada criterio; la jerarquía quedó plana y los juicios en 1.`,
        notas,
      });
    } catch (e) {
      setImportacion({ tipo: "error", texto: (e as Error).message });
    }
  };

  const agregarAlternativa = () => {
    const id = nuevoId("A", alternativas.map((a) => a.id));
    cambiar({ alternativas: [...alternativas, { id, nombre: id }], matriz: { ...matriz, [id]: {} } });
  };

  const quitarAlternativa = (id: string) => {
    cambiar({
      alternativas: alternativas.filter((a) => a.id !== id),
      matriz: Object.fromEntries(Object.entries(matriz).filter(([alt]) => alt !== id)),
    });
  };

  const agregarCriterio = () => {
    const id = nuevoId("c", criterios.map((c) => c.id));
    const hoja = { id: nuevoId("h", idsDelArbol(modelo.jerarquia)), criterio: id };
    cambiar({
      criterios: [...criterios, { id, nombre: `Criterio ${criterios.length + 1}`, unidad: "", sentido: "max", tipo: "cuantitativo" }],
      jerarquia: agregarHijo(modelo.jerarquia, modelo.jerarquia.id, hoja),
    });
  };

  const quitarCriterio = (id: string) =>
    cambiar({
      criterios: criterios.filter((c) => c.id !== id),
      matriz: Object.fromEntries(Object.entries(matriz).map(([alt, fila]) => [alt, Object.fromEntries(Object.entries(fila).filter(([c]) => c !== id))])),
      jerarquia: filtrar(modelo.jerarquia, (nodo) => nodo.criterio !== id),
    });

  const editarCriterio = (id: string, parcial: Partial<Criterio>) =>
    cambiar({
      criterios: useModelo.getState().modelo.criterios.map((c) =>
        c.id !== id ? c : { ...c, ...parcial, ...(parcial.tipo === "cualitativo" ? { sentido: "max" as const } : {}) },
      ),
    });

  const editarCelda = (alt: string, crit: string, valor: string, numerico: boolean) => {
    const actual = useModelo.getState().modelo.matriz;
    const numero = numerico ? leerNumero(valor) : NaN;
    const guardado = Number.isFinite(numero) ? numero : numerico ? valor.trim() : valor;
    cambiar({ matriz: { ...actual, [alt]: { ...actual[alt], [crit]: guardado } } });
  };

  const editarEscala = (k: number, parcial: Partial<Modelo["escalaCualitativa"][number]>) => {
    const anterior = escala[k].etiqueta;
    const renombrada = parcial.etiqueta !== undefined;
    cambiar({
      escalaCualitativa: escala.map((g, i) => (i === k ? { ...g, ...parcial } : g)),
      matriz: !renombrada
        ? matriz
        : Object.fromEntries(
            Object.entries(matriz).map(([alt, fila]) => [
              alt,
              Object.fromEntries(
                Object.entries(fila).map(([c, v]) => [c, v === anterior && criterios.find((x) => x.id === c)?.tipo === "cualitativo" ? parcial.etiqueta! : v]),
              ),
            ]),
          ),
    });
  };

  return (
    <>
      <motion.main className={estilos.tarjeta} variants={revelar}>
        <h1>Paso 1 · Datos</h1>
        <div className={ui.barra}>
          <button
            type="button"
            className={`${ui.boton} ${ui.principal}`}
            onClick={() => puedeReemplazar("importas una tabla") && archivo.current?.click()}
          >
            Importar CSV/Excel
          </button>
          <input ref={archivo} type="file" accept=".csv,.xlsx,text/csv" hidden onChange={importar} />
          <button type="button" className={ui.boton} onClick={agregarAlternativa}>
            + Alternativa
          </button>
          <button type="button" className={ui.boton} onClick={agregarCriterio}>
            + Criterio
          </button>
          <button
            type="button"
            className={ui.boton}
            onClick={() => puedeReemplazar("cargas el ejemplo de la Clase 13") && setModelo(EJEMPLOS[0].modelo)}
          >
            Cargar ejemplo de la Clase 13
          </button>
          <button
            type="button"
            className={ui.boton}
            onClick={() => descargar("plantilla-matriz.csv", new Blob([aCSV(modeloATabla(modelo))], { type: "text/csv;charset=utf-8" }))}
          >
            Descargar plantilla CSV
          </button>
        </div>
        {importacion && (
          <Aviso tipo={importacion.tipo}>
            <p>{importacion.texto}</p>
            {importacion.notas && importacion.notas.length > 0 && (
              <ul>
                {importacion.notas.map((nota) => (
                  <li key={nota}>{nota}</li>
                ))}
              </ul>
            )}
          </Aviso>
        )}

        <Desplazable etiqueta="Matriz de decisión">
          <table className={ui.tabla}>
            <thead>
              <tr>
                <th scope="col">Alternativa</th>
                {criterios.map((c) => {
                  const mensajes = errores(`criterio:${c.id}`);
                  return (
                    <th key={c.id} scope="col">
                      <div style={{ display: "grid", gap: 4, minWidth: 150 }}>
                        <CampoDiferido
                          className={`${ui.control} ${ui.compacto}`}
                          aria-label="Nombre del criterio"
                          aria-invalid={mensajes.length > 0}
                          valor={c.nombre}
                          onConfirmar={(texto) => editarCriterio(c.id, { nombre: texto })}
                        />
                        <CampoDiferido
                          className={`${ui.control} ${ui.compacto}`}
                          aria-label={`Unidad de ${c.nombre}`}
                          placeholder="Unidad"
                          valor={c.unidad}
                          onConfirmar={(texto) => editarCriterio(c.id, { unidad: texto })}
                        />
                        <select
                          className={`${ui.control} ${ui.compacto}`}
                          aria-label={`Sentido de ${c.nombre}`}
                          value={c.sentido}
                          disabled={c.tipo === "cualitativo"}
                          onChange={(e) => editarCriterio(c.id, { sentido: e.target.value as Criterio["sentido"] })}
                        >
                          <option value="max">Máx</option>
                          <option value="min">Mín</option>
                        </select>
                        <select
                          className={`${ui.control} ${ui.compacto}`}
                          aria-label={`Tipo de ${c.nombre}`}
                          value={c.tipo}
                          onChange={(e) => editarCriterio(c.id, { tipo: e.target.value as Criterio["tipo"] })}
                        >
                          <option value="cuantitativo">Cuantitativo</option>
                          <option value="cualitativo">Cualitativo</option>
                        </select>
                        <button type="button" className={`${ui.boton} ${ui.compacto} ${ui.peligro}`} onClick={() => quitarCriterio(c.id)}>
                          Eliminar
                        </button>
                        {mensajes.map((m) => (
                          <span key={m} className={ui.mensaje}>
                            {m}
                          </span>
                        ))}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {alternativas.map((a) => {
                const mensajesFila = errores(`alternativa:${a.id}`);
                return (
                  <tr key={a.id}>
                    <th scope="row">
                      <div style={{ display: "flex", gap: 4 }}>
                        <CampoDiferido
                          className={`${ui.control} ${ui.compacto}`}
                          aria-label="Nombre de la alternativa"
                          aria-invalid={mensajesFila.length > 0}
                          style={{ width: 120 }}
                          valor={a.nombre}
                          onConfirmar={(texto) =>
                            cambiar({ alternativas: useModelo.getState().modelo.alternativas.map((x) => (x.id === a.id ? { ...x, nombre: texto } : x)) })
                          }
                        />
                        <button
                          type="button"
                          className={`${ui.boton} ${ui.compacto} ${ui.peligro}`}
                          aria-label={`Eliminar ${a.nombre}`}
                          onClick={() => quitarAlternativa(a.id)}
                        >
                          ×
                        </button>
                      </div>
                      {mensajesFila.map((m) => (
                        <span key={m} className={ui.mensaje}>
                          {m}
                        </span>
                      ))}
                    </th>
                    {criterios.map((c) => {
                      const mensajes = errores(`celda:${a.id}:${c.id}`);
                      const valor = matriz[a.id]?.[c.id];
                      const etiqueta = `${a.nombre} en ${c.nombre}`;
                      return (
                        <td key={c.id}>
                          {c.tipo === "cualitativo" ? (
                            <select
                              className={`${ui.control} ${ui.compacto}`}
                              aria-label={etiqueta}
                              aria-invalid={mensajes.length > 0}
                              value={escala.some((g) => g.etiqueta === valor) ? String(valor) : ""}
                              onChange={(e) => editarCelda(a.id, c.id, e.target.value, false)}
                            >
                              <option value="">—</option>
                              {escala.map((g) => (
                                <option key={g.etiqueta} value={g.etiqueta}>
                                  {g.etiqueta}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <CampoDiferido
                              className={`${ui.control} ${ui.compacto}`}
                              aria-label={etiqueta}
                              aria-invalid={mensajes.length > 0}
                              inputMode="decimal"
                              style={{ width: 110, textAlign: "right" }}
                              valor={mostrar(valor)}
                              onConfirmar={(texto) => editarCelda(a.id, c.id, texto, true)}
                            />
                          )}
                          {mensajes.length > 0 && <span className={ui.mensaje}>{mensajes[0].split(": ").pop()}</span>}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Desplazable>

        {erroresDatos.length === 0 ? (
          <Aviso tipo="ok">
            Datos válidos · {alternativas.length} alternativas · {criterios.length} criterios
          </Aviso>
        ) : (
          <Aviso tipo="error">
            <p>Hay {erroresDatos.length} error(es) por corregir:</p>
            <ul>
              {erroresDatos.slice(0, 8).map((a) => (
                <li key={a.campo + a.mensaje}>{a.mensaje}</li>
              ))}
            </ul>
          </Aviso>
        )}
      </motion.main>

      <div className={estilos.lateral}>
        <motion.section className={estilos.tarjeta} aria-labelledby="titulo-escala" variants={revelar}>
          <h2 id="titulo-escala">Escala cualitativa</h2>
          <p className={ui.secundario}>Cada etiqueta se convierte en un valor entre 0 (peor) y 1 (mejor).</p>
          {escala.map((g, k) => {
            const mensajes = errores(`escala:${k}`);
            return (
              <div key={k} style={{ display: "flex", gap: 4, marginBottom: 6 }}>
                <input
                  className={`${ui.control} ${ui.compacto}`}
                  aria-label="Etiqueta"
                  aria-invalid={mensajes.length > 0}
                  style={{ flex: 1, minWidth: 0 }}
                  value={g.etiqueta}
                  onChange={(e) => editarEscala(k, { etiqueta: e.target.value })}
                />
                <input
                  className={`${ui.control} ${ui.compacto}`}
                  aria-label={`Valor de ${g.etiqueta}`}
                  aria-invalid={mensajes.length > 0}
                  type="number"
                  min={0}
                  max={1}
                  step={0.05}
                  style={{ width: 76 }}
                  value={Number.isFinite(g.valor) ? g.valor : ""}
                  onChange={(e) => editarEscala(k, { valor: e.target.valueAsNumber })}
                />
                <button
                  type="button"
                  className={`${ui.boton} ${ui.compacto} ${ui.peligro}`}
                  aria-label={`Eliminar ${g.etiqueta}`}
                  onClick={() => cambiar({ escalaCualitativa: escala.filter((_, i) => i !== k) })}
                >
                  ×
                </button>
              </div>
            );
          })}
          <button
            type="button"
            className={ui.boton}
            onClick={() => cambiar({ escalaCualitativa: [...escala, { etiqueta: `Nivel ${escala.length + 1}`, valor: 1 }] })}
          >
            + Etiqueta
          </button>
        </motion.section>

        <HelpPanel>
          <p>
            La matriz de decisión tiene una fila por alternativa y una columna por criterio. El valor <Formula tex="x_{ij}" /> es
            el desempeño de la alternativa <Formula tex="j" /> en el criterio <Formula tex="i" />.
          </p>
          <p>
            <strong>Sentido:</strong> Máx si más es mejor (beneficio), Mín si menos es mejor (costo).
          </p>
          <p>
            <strong>CSV o Excel:</strong> primera fila con los nombres de los criterios y primera columna con el de cada alternativa.
            Pueden venir las filas opcionales <code>sentido</code> (max/min) y <code>unidad</code>.
          </p>
          <p>
            <strong>Cualitativo:</strong> se elige una etiqueta y se usa su valor de la escala; siempre se maximiza.
          </p>
        </HelpPanel>
      </div>
    </>
  );
}
