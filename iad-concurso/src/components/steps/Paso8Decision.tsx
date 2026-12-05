"use client";

import { motion } from "motion/react";
import Link from "next/link";

import { revelar } from "@/components/escena/movimiento";
import { useEffect, useMemo, useRef, useState } from "react";
import { HelpPanel } from "@/components/layout/HelpPanel";
import estilos from "@/components/layout/layout.module.css";
import { Aviso } from "@/components/ui/Aviso";
import { descargar } from "@/components/ui/descargar";
import { formato } from "@/components/ui/formato";
import ui from "@/components/ui/ui.module.css";
import type { ResultadoMontecarlo } from "@/engine/montecarlo";
import { enumerar, estabilidad, ganadores, parametrosMontecarlo, tablas, validarClase13, type Estabilidad } from "@/model/informe";
import { guardarModelo } from "@/model/io-json";
import { aCSV, aExcel } from "@/model/io-tabla";
import { useModelo, useResultado } from "@/model/store";
import type { Calculo } from "@/model/calculos";

function useMcWorker(calculo: Calculo | null, corridas: number, semilla: number) {
  const [resultado, setResultado] = useState<ResultadoMontecarlo | null>(null);
  const [avance, setAvance] = useState(0);
  const workerRef = useRef<Worker | null>(null);

  useEffect(() => {
    if (!calculo) return;
    workerRef.current?.terminate();
    const worker = new Worker(new URL("../../engine/montecarlo.worker.ts", import.meta.url));
    workerRef.current = worker;
    let cancelado = false;
    worker.onmessage = (e: MessageEvent) => {
      if (cancelado) return;
      if (e.data.avance !== undefined) setAvance(e.data.avance);
      if (e.data.resultado) {
        setResultado(e.data.resultado);
        setAvance(1);
        worker.terminate();
        workerRef.current = null;
      }
    };
    worker.postMessage({ P: calculo.P, corridas, semilla });
    return () => {
      cancelado = true;
      worker.terminate();
      workerRef.current = null;
      setResultado(null);
      setAvance(0);
    };
  }, [calculo, corridas, semilla]);

  return { resultado, avance };
}

export function Paso8Decision() {
  const modelo = useModelo((estado) => estado.modelo);
  const { calculo } = useResultado();
  const [error, setError] = useState("");
  const parametros = parametrosMontecarlo(modelo);
  const { resultado: mc, avance } = useMcWorker(calculo, parametros.corridas, parametros.semilla);

  const datos = useMemo(() => {
    if (!calculo || !mc) return null;
    const est = estabilidad(modelo, calculo);
    return { est, g: ganadores(calculo, mc), hojas: tablas(modelo, calculo, mc, est) };
  }, [modelo, calculo, mc]);
  const validacion = useMemo(() => validarClase13(), []);

  if (!calculo) return null;
  if (!mc || !datos) {
    return (
      <main className={estilos.tarjeta}>
        <h1>Paso 8 · Decisión</h1>
        <p>Ejecutando Montecarlo… {Math.round(avance * 100)} %</p>
        <div style={{ height: 6, background: "var(--border)", borderRadius: 3, overflow: "hidden" }}>
          <div style={{ width: `${avance * 100}%`, height: "100%", background: "var(--accent)", transition: "width 200ms" }} />
        </div>
      </main>
    );
  }

  const { est, g, hojas } = datos;
  const nombres = modelo.alternativas.map((a) => a.nombre);
  const comp = calculo.compromiso;
  const base = modelo.nombre.trim() || "modelo";
  const elegidas = g.ahp;
  const empate = elegidas.length > 1;
  const otras = [...new Set([...g.L1, ...g.L2, ...g.Linf, ...g.montecarlo])].filter((j) => !elegidas.includes(j));
  const lista = (indices: number[]) => enumerar(indices.map((j) => nombres[j]));
  const fragil = est
    .filter((e: Estabilidad) => e.cambios.length > 0)
    .sort((a: Estabilidad, b: Estabilidad) => Math.min(a.actual - a.desde, a.hasta - a.actual) - Math.min(b.actual - b.desde, b.hasta - b.actual))[0];

  const excel = async () => {
    try {
      descargar(`${base}.xlsx`, await aExcel(hojas));
      setError("");
    } catch (e) {
      setError(`No se pudo crear el Excel: ${(e as Error).message}`);
    }
  };

  return (
    <>
      <motion.main className={estilos.tarjeta} variants={revelar}>
        <h1>Paso 8 · Decisión</h1>
        <div className={ui.cifra}>
          <span>{empate ? "Empate en el primer puesto de AHP" : "Alternativa recomendada"}</span>
          <strong style={{ fontSize: "2.5rem" }}>{lista(elegidas)}</strong>
          <ul>
            {elegidas.map((j) => (
              <li key={j}>
                {empate && <strong>{nombres[j]}: </strong>}
                Puesto {calculo.puestos[j]} en AHP, con C = {formato(calculo.C[j], 4)}.
                {comp && (
                  <>
                    {" "}
                    Puesto {comp.puestos.L1[j]} en L₁, {comp.puestos.L2[j]} en L₂ y {comp.puestos.Linf[j]} en L∞;
                    {comp.conjunto.includes(j) ? " está en el conjunto compromiso." : " no está en el conjunto compromiso."}
                  </>
                )}{" "}
                Queda primera en el {formato(mc.porcentajePrimero[j], 1)} % de {parametros.corridas} corridas de Montecarlo (semilla{" "}
                {parametros.semilla}).
              </li>
            ))}
            {fragil ? (
              <li>
                El ganador se mantiene mientras el peso de {fragil.hijo} (en {fragil.padre}) esté entre {formato(fragil.desde)} y{" "}
                {formato(fragil.hasta)}; hoy vale {formato(fragil.actual)}.
              </li>
            ) : (
              <li>Ningún peso local, movido de 0 a 1, cambia el ganador.</li>
            )}
          </ul>
        </div>
        {parametros.ajustados && (
          <Aviso tipo="alerta">
            Las corridas o la semilla de Montecarlo del paso 7 no son válidas, así que se usaron {parametros.corridas} corridas y la semilla{" "}
            {parametros.semilla}. <Link href="/paso/7">Corrígelas en el paso 7</Link>.
          </Aviso>
        )}
        {empate && (
          <Aviso tipo="alerta">
            Hay un empate en AHP entre {lista(elegidas)}: con estos datos y pesos el método no las distingue. Revisa los juicios o usa los
            otros métodos para desempatar.
          </Aviso>
        )}
        {otras.length > 0 ? (
          <Aviso tipo="alerta">
            Los métodos no coinciden: también quedan primeras {lista(otras)} en L₁, L₂, L∞ o Montecarlo. Revisa la sensibilidad antes de
            decidir.
          </Aviso>
        ) : (
          !empate && <Aviso tipo="ok">AHP, L₁, L₂, L∞ y Montecarlo coinciden en {lista(elegidas)}.</Aviso>
        )}

        <h2>Exportar</h2>
        <div className={ui.barra}>
          <button
            type="button"
            className={ui.boton}
            onClick={() => {
              descargar(`${base}.ahp.json`, new Blob([guardarModelo(modelo)], { type: "application/json" }));
              useModelo.getState().marcarGuardado();
            }}
          >
            Modelo .ahp.json
          </button>
          <button type="button" className={`${ui.boton} ${ui.principal}`} onClick={excel}>
            Excel (.xlsx)
          </button>
          <Link href="/reporte" className={ui.boton} style={{ display: "inline-flex", alignItems: "center", textDecoration: "none" }}>
            Reporte para imprimir o PDF
          </Link>
        </div>
        <p className={ui.secundario}>CSV de cada tabla:</p>
        <div className={ui.barra}>
          {Object.entries(hojas).map(([nombre, filas]) => (
            <button
              key={nombre}
              type="button"
              className={`${ui.boton} ${ui.compacto}`}
              onClick={() =>
                descargar(
                  `${base} - ${nombre}.csv`,
                  new Blob([aCSV(filas, nombre === "Datos" ? {} : { decimales: 6 })], { type: "text/csv;charset=utf-8" }),
                )
              }
            >
              {nombre}
            </button>
          ))}
        </div>
        <p className={ui.secundario}>Cada gráfico de los pasos 4 a 7 tiene encima su botón PNG.</p>
        {error && <Aviso tipo="error">{error}</Aviso>}
      </motion.main>

      <div className={estilos.lateral}>
        <motion.section className={estilos.tarjeta} aria-labelledby="titulo-validacion" variants={revelar}>
          <h2 id="titulo-validacion">Validación · Clase 13</h2>
          <p className={ui.secundario}>El motor se corre en vivo sobre el ejemplo de la clase y se compara con lo esperado.</p>
          <ul style={{ paddingLeft: 0, listStyle: "none" }}>
            {validacion.map((v) => (
              <li key={v.prueba} style={{ marginBottom: 8 }}>
                <span style={{ color: v.ok ? "var(--ok)" : "var(--error)" }} aria-label={v.ok ? "correcto" : "falla"}>
                  {v.ok ? "✓" : "✗"}
                </span>{" "}
                <strong>{v.prueba}</strong>
                <br />
                <span className={ui.secundario}>Esperado {v.esperado}</span>
                {!v.ok && (
                  <>
                    <br />
                    <span style={{ color: "var(--error)" }}>Obtenido {v.obtenido}</span>
                  </>
                )}
              </li>
            ))}
          </ul>
        </motion.section>
        <HelpPanel>
          <p>La recomendación es la mejor alternativa en AHP, acompañada de la evidencia de los otros métodos.</p>
          <p>Si AHP, compromiso y Montecarlo no coinciden, la decisión depende de los pesos: conviene revisar los juicios.</p>
        </HelpPanel>
      </div>
    </>
  );
}
