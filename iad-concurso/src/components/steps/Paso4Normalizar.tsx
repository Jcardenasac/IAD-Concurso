"use client";

import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { EChart, PALETA } from "@/components/charts/EChart";
import { revelar } from "@/components/escena/movimiento";
import { HelpPanel } from "@/components/layout/HelpPanel";
import estilos from "@/components/layout/layout.module.css";
import { Aviso } from "@/components/ui/Aviso";
import { Formula } from "@/components/ui/Formula";
import { Info } from "@/components/ui/Info";
import { formato } from "@/components/ui/formato";
import { Desplazable } from "@/components/ui/Desplazable";
import ui from "@/components/ui/ui.module.css";
import { useModelo, useResultado } from "@/model/store";

export function Paso4Normalizar() {
  const modelo = useModelo((estado) => estado.modelo);
  const { calculo } = useResultado();
  const [parte, setParte] = useState<"Zprima" | "P">("Zprima");
  const { alternativas, criterios } = modelo;
  const nombresAlt = alternativas.map((a) => a.nombre);
  const nombresCrit = criterios.map((c) => c.nombre);

  const opcion = useMemo(
    () => ({
      tooltip: { trigger: "axis" as const, valueFormatter: (v: unknown) => formato(Number(v)) },
      grid: { left: 48, right: 72, top: 24, bottom: 48 },
      xAxis: {
        type: "category" as const,
        data: criterios.map((c) => c.nombre),
        axisLabel: { interval: 0, width: Math.max(60, Math.round(640 / Math.max(criterios.length, 1))), overflow: "break" as const },
      },
      yAxis: { type: "value" as const, min: 0, max: 1, name: "Z′" },
      series: alternativas.map(({ nombre }, j) => ({
        name: nombre,
        type: "line" as const,
        data: calculo?.Zprima[j] ?? [],
        color: PALETA[j % PALETA.length],
        lineStyle: { type: j >= PALETA.length ? ("dashed" as const) : ("solid" as const) },
        endLabel: { show: true, formatter: nombre, color: "inherit" },
      })),
    }),
    [calculo, alternativas, criterios],
  );

  if (!calculo) return null;
  const tabla = calculo[parte];
  const nombre = (i: number) => nombresAlt[i];

  return (
    <>
      <motion.main className={estilos.tarjeta} variants={revelar}>
        <h1>Paso 4 · Normalizar</h1>
        {calculo.X === null && (
          <Aviso tipo="ok">Las alternativas se evalúan por comparaciones pareadas: P sale de los juicios de cada hoja.</Aviso>
        )}
        <div className={ui.pestanas} role="tablist" aria-label="Parte de la normalización">
          <button type="button" role="tab" className={ui.pestana} aria-selected={parte === "Zprima"} onClick={() => setParte("Zprima")}>
            1 · Mín–máx (Z′)
          </button>
          <button type="button" role="tab" className={ui.pestana} aria-selected={parte === "P"} onClick={() => setParte("P")}>
            2 · Suma = 1 (P)
          </button>
        </div>
        <Desplazable etiqueta="Tabla de normalización" role="tabpanel">
          <table className={ui.tabla}>
            <thead>
              <tr>
                <th scope="col">Alternativa</th>
                {modelo.criterios.map((c) => (
                  <th key={c.id} scope="col">
                    {c.nombre}
                    {calculo.X !== null && (
                      <>
                        <br />
                        <span className={ui.secundario}>{c.tipo === "cualitativo" || c.sentido === "max" ? "Máx" : "Mín"}</span>
                      </>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tabla.map((fila, j) => (
                <tr key={j}>
                  <th scope="row">{nombresAlt[j]}</th>
                  {fila.map((v, i) => (
                    <td key={i}>{formato(v, 4)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">Suma</th>
                {nombresCrit.map((_, i) => (
                  <td key={i}>{formato(tabla.reduce((s, fila) => s + fila[i], 0), 4)}</td>
                ))}
              </tr>
            </tfoot>
          </table>
        </Desplazable>
        {calculo.avisos.length > 0 && (
          <Aviso tipo="alerta">
            <ul>
              {calculo.avisos.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </Aviso>
        )}

        <h2>
          Perfil de las alternativas (Z′){" "}
          <Info termino="dominada">
            Una alternativa está dominada si otra es igual o mejor en todos los criterios y mejor en al menos uno. Nunca debería
            elegirse.
          </Info>
        </h2>
        <EChart opcion={opcion} archivo="perfil-alternativas" titulo="Gráfico de líneas con el valor Z′ de cada alternativa en cada criterio" />

        {calculo.dominadas.length === 0 ? (
          <Aviso tipo="ok">Ninguna alternativa está dominada.</Aviso>
        ) : (
          <Aviso tipo="alerta">
            <ul>
              {calculo.dominadas.map(({ dominada, por }) => (
                <li key={`${dominada}-${por}`}>
                  {nombre(dominada)} está dominada por {nombre(por)}.
                </li>
              ))}
            </ul>
          </Aviso>
        )}
      </motion.main>

      <HelpPanel>
        <p>
          <strong>Paso 1 · Mín–máx.</strong> Lleva cada criterio a [0, 1], donde 1 es el mejor valor. Si el criterio es Mín, se
          multiplica antes por −1.
        </p>
        <Formula bloque tex="z'_{ij} = \frac{z_{ij} - \min_j z_{ij}}{\max_j z_{ij} - \min_j z_{ij}}" />
        <p>
          <strong>Paso 2 · Suma = 1.</strong> Cada columna se divide por su suma.
        </p>
        <Formula bloque tex="p_{ij} = \frac{z'_{ij}}{\sum_j z'_{ij}}" />
        <p>
          Una alternativa está <strong>dominada</strong> si otra es igual o mejor en todos los criterios y mejor en al menos uno.
        </p>
      </HelpPanel>
    </>
  );
}
