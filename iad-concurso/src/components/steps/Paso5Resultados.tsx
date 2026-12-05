"use client";

import { motion } from "motion/react";
import { useMemo } from "react";
import { EChart, PALETA } from "@/components/charts/EChart";
import { revelar } from "@/components/escena/movimiento";
import { HelpPanel } from "@/components/layout/HelpPanel";
import estilos from "@/components/layout/layout.module.css";
import { Formula } from "@/components/ui/Formula";
import { Info } from "@/components/ui/Info";
import { formato } from "@/components/ui/formato";
import { Desplazable } from "@/components/ui/Desplazable";
import ui from "@/components/ui/ui.module.css";
import { enumerar } from "@/model/informe";
import { useModelo, useResultado } from "@/model/store";

export function Paso5Resultados() {
  const { alternativas, criterios } = useModelo((estado) => estado.modelo);
  const { calculo } = useResultado();

  const opcion = useMemo(() => {
    if (!calculo) return {};
    const orden = [...calculo.orden].reverse();
    return {
      tooltip: { trigger: "axis" as const, axisPointer: { type: "shadow" as const }, valueFormatter: (v: unknown) => formato(Number(v), 4) },
      legend: { top: 0, data: criterios.map((c, i) => `${c.nombre} (${formato(calculo.w[i])})`) },
      grid: { left: 16, right: 72, top: 72, bottom: 24, containLabel: true },
      xAxis: { type: "value" as const, name: "C" },
      yAxis: { type: "category" as const, data: orden.map((j) => alternativas[j].nombre) },
      series: criterios.map((c, i) => ({
        name: `${c.nombre} (${formato(calculo.w[i])})`,
        type: "bar" as const,
        stack: "total",
        color: PALETA[(i + 2) % PALETA.length],
        data: orden.map((j) => calculo.aportes[j][i]),
        label:
          i === criterios.length - 1
            ? { show: true, position: "right" as const, color: "#E6EBF5", formatter: (p: { dataIndex: number }) => formato(calculo.C[orden[p.dataIndex]], 4) }
            : undefined,
      })),
    };
  }, [calculo, alternativas, criterios]);

  if (!calculo) return null;
  const [primera, segunda] = calculo.orden;
  const ventaja = segunda === undefined ? NaN : calculo.C[primera] - calculo.C[segunda];
  const empatadas = calculo.orden.filter((j) => calculo.puestos[j] === 1);
  const empate = empatadas.length > 1;
  const dominadas = new Set(calculo.dominadas.map((d) => d.dominada)).size;

  return (
    <>
      <motion.main className={estilos.tarjeta} variants={revelar}>
        <h1>Paso 5 · Resultados AHP</h1>
        <div className={ui.cifras}>
          <div className={ui.cifra}>
            <span>{empate ? "Empate en el primer puesto" : "Mejor alternativa"}</span>
            <strong>{enumerar(empatadas.map((j) => alternativas[j].nombre))}</strong>
          </div>
          <div className={ui.cifra}>
            <span>Calificación</span>
            <strong>{formato(calculo.C[primera], 4)}</strong>
          </div>
          <div className={ui.cifra}>
            <span>Ventaja sobre la 2.ª{empate ? " (empate)" : ventaja < 0.02 ? " (estrecha)" : ""}</span>
            <strong style={{ color: ventaja < 0.02 ? "var(--warning)" : undefined }}>{formato(ventaja, 4)}</strong>
          </div>
          <div className={ui.cifra}>
            <span>Dominadas</span>
            <strong>{dominadas}</strong>
          </div>
        </div>

        <h2>
          Ranking y aporte de cada criterio{" "}
          <Info termino="aporte">Cada tramo es w·p: el peso global del criterio por el valor normalizado de la alternativa.</Info>
        </h2>
        <EChart
          opcion={opcion}
          alto={Math.max(320, 120 + alternativas.length * 36)}
          archivo="ranking-ahp"
          titulo="Barras horizontales apiladas con el aporte de cada criterio a la calificación de cada alternativa"
        />

        <Desplazable etiqueta="Calificación AHP y aporte por criterio">
          <table className={ui.tabla}>
            <caption className="sr-only">Calificación AHP y aporte por criterio</caption>
            <thead>
              <tr>
                <th scope="col">Puesto</th>
                <th scope="col">Alternativa</th>
                {criterios.map((c, i) => (
                  <th key={c.id} scope="col">
                    {c.nombre}
                    <br />
                    <span className={ui.secundario}>w = {formato(calculo.w[i], 4)}</span>
                  </th>
                ))}
                <th scope="col">C (mayor es mejor)</th>
              </tr>
            </thead>
            <tbody>
              {calculo.orden.map((j) => (
                <tr key={j}>
                  <td>{calculo.puestos[j]}</td>
                  <th scope="row">{alternativas[j].nombre}</th>
                  {calculo.aportes[j].map((v, i) => (
                    <td key={i}>{formato(v, 4)}</td>
                  ))}
                  <td>
                    <strong>{formato(calculo.C[j], 4)}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Desplazable>
      </motion.main>

      <HelpPanel>
        <p>La calificación de cada alternativa suma los aportes de todos los criterios:</p>
        <Formula bloque tex="C_j = \sum_i w_i \, p_{ij}" />
        <p>
          <Formula tex="w_i" /> es el peso global del criterio (paso 3) y <Formula tex="p_{ij}" /> el valor normalizado (paso 4). La
          mejor alternativa es la de mayor <Formula tex="C_j" />.
        </p>
        <p>Si la ventaja sobre la segunda es menor que 0,02, el resultado es frágil: revisa la sensibilidad.</p>
      </HelpPanel>
    </>
  );
}
