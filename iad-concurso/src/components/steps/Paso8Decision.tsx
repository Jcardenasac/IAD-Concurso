"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { revelar } from "@/components/escena/movimiento";
import { HelpPanel } from "@/components/layout/HelpPanel";
import estilos from "@/components/layout/layout.module.css";
import { Aviso } from "@/components/ui/Aviso";
import { descargar } from "@/components/ui/descargar";
import { formato } from "@/components/ui/formato";
import ui from "@/components/ui/ui.module.css";
import { estabilidad, ganadores, montecarloDelModelo, tablas, validarClase13 } from "@/model/informe";
import { guardarModelo } from "@/model/io-json";
import { aCSV, aExcel } from "@/model/io-tabla";
import { useModelo, useResultado } from "@/model/store";

export function Paso8Decision() {
  const modelo = useModelo((estado) => estado.modelo);
  const { calculo } = useResultado();
  const [error, setError] = useState("");

  const datos = useMemo(() => {
    if (!calculo) return null;
    const mc = montecarloDelModelo(modelo, calculo);
    const est = estabilidad(modelo, calculo);
    return { mc, est, g: ganadores(calculo, mc), hojas: tablas(modelo, calculo, mc, est) };
  }, [modelo, calculo]);
  const validacion = useMemo(() => validarClase13(), []);

  if (!calculo || !datos) return null;
  const { mc, est, g, hojas } = datos;
  const nombres = modelo.alternativas.map((a) => a.nombre);
  const comp = calculo.compromiso;
  const base = modelo.nombre.trim() || "modelo";
  const elegida = g.ahp;
  const distintos = [...new Set([g.ahp, g.L1, g.L2, g.Linf, g.montecarlo].filter((x): x is number => x !== null))];
  const fragil = est.filter((e) => e.cambios.length > 0).sort((a, b) => Math.min(a.actual - a.desde, a.hasta - a.actual) - Math.min(b.actual - b.desde, b.hasta - b.actual))[0];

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
          <span>Alternativa recomendada</span>
          <strong style={{ fontSize: "2.5rem" }}>{nombres[elegida]}</strong>
          <ul>
            <li>
              Puesto {calculo.puestos[elegida]} en AHP, con C = {formato(calculo.C[elegida], 4)}.
            </li>
            {comp && (
              <li>
                Puesto {comp.puestos.L1[elegida]} en L₁, {comp.puestos.L2[elegida]} en L₂ y {comp.puestos.Linf[elegida]} en L∞.
                {comp.conjunto.includes(elegida) ? " Está en el conjunto compromiso." : " No está en el conjunto compromiso."}
              </li>
            )}
            <li>
              Queda primera en el {formato(mc.porcentajePrimero[elegida], 1)} % de {modelo.config.montecarlo.corridas} corridas de
              Montecarlo (semilla {modelo.config.montecarlo.semilla}).
            </li>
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
        {distintos.length > 1 ? (
          <Aviso tipo="alerta">
            Los métodos no coinciden: también quedan primeras {distintos.filter((j) => j !== elegida).map((j) => nombres[j]).join(", ")}.
            Revisa la sensibilidad antes de decidir.
          </Aviso>
        ) : (
          <Aviso tipo="ok">AHP, L₁, L₂, L∞ y Montecarlo coinciden en {nombres[elegida]}.</Aviso>
        )}

        <h2>Exportar</h2>
        <div className={ui.barra}>
          <button type="button" className={ui.boton} onClick={() => descargar(`${base}.ahp.json`, new Blob([guardarModelo(modelo)], { type: "application/json" }))}>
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
              onClick={() => descargar(`${base} - ${nombre}.csv`, new Blob([aCSV(filas)], { type: "text/csv;charset=utf-8" }))}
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
