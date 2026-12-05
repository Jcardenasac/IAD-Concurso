"use client";

import { motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { EChart, PALETA } from "@/components/charts/EChart";
import { revelar } from "@/components/escena/movimiento";
import { HelpPanel } from "@/components/layout/HelpPanel";
import estilos from "@/components/layout/layout.module.css";
import { Aviso } from "@/components/ui/Aviso";
import { Formula } from "@/components/ui/Formula";
import { formato } from "@/components/ui/formato";
import { Info } from "@/components/ui/Info";
import ui from "@/components/ui/ui.module.css";
import { ordenPorPuesto, ranking } from "@/engine/ahp";
import type { ResultadoMontecarlo } from "@/engine/montecarlo";
import { curvas, ganador, puntosDeCambio } from "@/engine/sensitivity";
import { validarMontecarlo } from "@/engine/validate";
import { nodosConHermanos, sensibilidad } from "@/model/calculos";
import { useModelo, useResultado } from "@/model/store";

function Montecarlo() {
  const modelo = useModelo((estado) => estado.modelo);
  const { cambiar } = useModelo.getState();
  const { calculo } = useResultado();
  const [resultado, setResultado] = useState<{ clave: string; datos: ResultadoMontecarlo } | null>(null);
  const [avance, setAvance] = useState<number | null>(null);
  const trabajador = useRef<Worker | null>(null);
  const { corridas, semilla } = modelo.config.montecarlo;
  const errores = validarMontecarlo(corridas, semilla);
  const nombres = modelo.alternativas.map((a) => a.nombre);
  const clave = useMemo(() => (calculo ? JSON.stringify([calculo.P, corridas, semilla]) : ""), [calculo, corridas, semilla]);
  const vigente = resultado && resultado.clave === clave ? resultado.datos : null;

  useEffect(() => () => trabajador.current?.terminate(), []);

  const opcion = useMemo(() => {
    if (!vigente) return {};
    const orden = vigente.porcentajePrimero.map((_, j) => j).sort((a, b) => vigente.porcentajePrimero[a] - vigente.porcentajePrimero[b]);
    return {
      grid: { left: 16, right: 64, top: 16, bottom: 24, containLabel: true },
      xAxis: { type: "value" as const, max: 100, name: "%" },
      yAxis: { type: "category" as const, data: orden.map((j) => nombres[j]) },
      series: [
        {
          type: "bar" as const,
          color: PALETA[0],
          data: orden.map((j) => vigente.porcentajePrimero[j]),
          label: {
            show: true,
            position: "right" as const,
            color: "#E6EBF5",
            formatter: (p: { value?: unknown }) => `${formato(Number(p.value), 1)} %`,
          },
        },
      ],
    };
  }, [vigente, nombres]);

  if (!calculo) return null;
  const ponerMC = (parcial: Partial<typeof modelo.config.montecarlo>) =>
    cambiar({ config: { ...modelo.config, montecarlo: { ...modelo.config.montecarlo, ...parcial } } });

  const simular = () => {
    trabajador.current?.terminate();
    const w = new Worker(new URL("../../engine/montecarlo.worker.ts", import.meta.url));
    trabajador.current = w;
    const P = calculo.P;
    const claveSimulada = clave;
    setAvance(0);
    w.onmessage = (e: MessageEvent<{ avance?: number; resultado?: ResultadoMontecarlo }>) => {
      if (e.data.avance !== undefined) setAvance(e.data.avance);
      if (e.data.resultado) {
        setResultado({ clave: claveSimulada, datos: e.data.resultado });
        setAvance(null);
        w.terminate();
      }
    };
    w.postMessage({ P, corridas, semilla });
  };

  return (
    <section className={ui.cifra} style={{ marginTop: 24 }} aria-labelledby="titulo-mc">
      <h2 id="titulo-mc" style={{ marginTop: 0 }}>
        Montecarlo de pesos{" "}
        <Info termino="Montecarlo">
          Se sortean muchos vectores de pesos al azar (todos suman 1) y se cuenta cuántas veces queda primera cada alternativa.
        </Info>
      </h2>
      <div className={ui.barra}>
        <label>
          Corridas{" "}
          <input
            className={ui.control}
            type="number"
            min={100}
            max={100000}
            step={100}
            style={{ width: 120 }}
            aria-invalid={errores.some((a) => a.campo === "corridas")}
            value={Number.isFinite(corridas) ? corridas : ""}
            onChange={(e) => ponerMC({ corridas: e.target.valueAsNumber })}
          />
        </label>
        <label>
          Semilla{" "}
          <input
            className={ui.control}
            type="number"
            step={1}
            style={{ width: 100 }}
            aria-invalid={errores.some((a) => a.campo === "semilla")}
            value={Number.isFinite(semilla) ? semilla : ""}
            onChange={(e) => ponerMC({ semilla: e.target.valueAsNumber })}
          />
        </label>
        <button type="button" className={`${ui.boton} ${ui.principal}`} disabled={errores.length > 0 || avance !== null} onClick={simular}>
          Simular
        </button>
      </div>
      {errores.map((a) => (
        <span key={a.campo} className={ui.mensaje}>
          {a.mensaje}
        </span>
      ))}
      {avance !== null && (
        <div
          role="progressbar"
          aria-label="Avance de la simulación"
          aria-valuenow={Math.round(avance * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className={estilos.medidor}>
            <div style={{ width: `${avance * 100}%`, background: "var(--accent)" }} />
          </div>
        </div>
      )}
      {vigente && (
        <>
          <EChart
            opcion={opcion}
            archivo="montecarlo"
            alto={Math.max(220, 60 + nombres.length * 30)}
            titulo="Barras con el porcentaje de veces que cada alternativa queda primera"
          />
          <p className={ui.secundario}>
            Puesto promedio:{" "}
            {ordenPorPuesto(ranking(vigente.promedioPuesto, false))
              .map((j) => `${nombres[j]} ${formato(vigente.promedioPuesto[j], 2)}`)
              .join(" · ")}
          </p>
        </>
      )}
    </section>
  );
}

export function Paso7Sensibilidad() {
  const modelo = useModelo((estado) => estado.modelo);
  const { calculo } = useResultado();
  const padres = nodosConHermanos(modelo);
  const [padreId, setPadreId] = useState(padres[0]?.id ?? "");
  const padre = padres.find((p) => p.id === padreId) ?? padres[0];
  const [hijoId, setHijoId] = useState(padre?.hijos?.[0]?.id ?? "");
  const hijo = padre?.hijos?.find((h) => h.id === hijoId) ?? padre?.hijos?.[0];
  const actual = hijo && calculo ? calculo.locales.pesos[hijo.id] : 0;
  const [t, setT] = useState<number | null>(null);
  const peso = t ?? actual;
  const nombres = modelo.alternativas.map((a) => a.nombre);

  const nombreNodo = (id: string) => {
    const nodo = padre?.hijos?.find((h) => h.id === id);
    return nodo?.nombre ?? modelo.criterios.find((c) => c.id === nodo?.criterio)?.nombre ?? id;
  };

  const f = calculo && padre && hijo ? sensibilidad(modelo, calculo, padre.id, hijo.id) : null;
  const analisis = f && { f, curvas: curvas(f), cambios: puntosDeCambio(f) };

  const opcion = !analisis
    ? {}
    : {
        tooltip: { trigger: "axis" as const, valueFormatter: (v: unknown) => formato(Number(v), 4) },
        grid: { left: 56, right: 80, top: 40, bottom: 48 },
        xAxis: { type: "value" as const, min: 0, max: 1, name: "Peso", nameLocation: "middle" as const, nameGap: 28 },
        yAxis: { type: "value" as const, name: "C" },
        series: [
          ...nombres.map((nombre, j) => ({
            name: nombre,
            type: "line" as const,
            showSymbol: false,
            color: PALETA[j % PALETA.length],
            lineStyle: { type: j >= PALETA.length ? ("dashed" as const) : ("solid" as const) },
            data: analisis.curvas.t.map((x, k) => [x, analisis.curvas.C[k][j]]),
            endLabel: { show: true, formatter: nombre, color: "inherit" },
          })),
          {
            type: "line" as const,
            data: [],
            markLine: {
              symbol: "none",
              silent: true,
              data: [
                ...analisis.cambios.map((c) => ({
                  xAxis: c.t,
                  lineStyle: { color: "#F2B35C", type: "dashed" as const },
                  label: { color: "#F2B35C", formatter: `${nombres[c.antes]}→${nombres[c.despues]} · ${formato(c.t)}` },
                })),
                {
                  xAxis: peso,
                  lineStyle: { color: "#E6EBF5", type: "solid" as const },
                  label: { color: "#E6EBF5", formatter: `actual ${formato(peso)}`, position: "insideEndTop" as const },
                },
              ],
            },
          },
        ],
      };

  if (!calculo) return null;

  const C = analisis?.f(peso) ?? calculo.C;
  const lider = ganador(C);
  const limites = [0, ...(analisis?.cambios.map((c) => c.t) ?? []), 1];
  const tramo = limites.findIndex((x, i) => i > 0 && peso <= x);
  const orden = ordenPorPuesto(ranking(C, true));

  return (
    <>
      <motion.main className={estilos.tarjeta} variants={revelar}>
        <h1>Paso 7 · Sensibilidad</h1>
        {!padre || !hijo ? (
          <Aviso tipo="alerta">Ningún nodo tiene 2 hijos o más: no hay pesos que mover.</Aviso>
        ) : (
          <>
            <div className={ui.barra}>
              <label>
                Nivel{" "}
                <select
                  className={ui.control}
                  value={padre.id}
                  onChange={(e) => {
                    setPadreId(e.target.value);
                    setHijoId("");
                    setT(null);
                  }}
                >
                  {padres.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nombre}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Criterio{" "}
                <select
                  className={ui.control}
                  value={hijo.id}
                  onChange={(e) => {
                    setHijoId(e.target.value);
                    setT(null);
                  }}
                >
                  {padre.hijos!.map((h) => (
                    <option key={h.id} value={h.id}>
                      {nombreNodo(h.id)}
                    </option>
                  ))}
                </select>
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, minWidth: 240 }}>
                Peso local
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.001}
                  style={{ flex: 1 }}
                  value={peso}
                  onChange={(e) => setT(e.target.valueAsNumber)}
                />
                <strong>{formato(peso)}</strong>
              </label>
              <button type="button" className={ui.boton} disabled={t === null} onClick={() => setT(null)}>
                Volver al actual ({formato(actual)})
              </button>
            </div>

            <EChart
              opcion={opcion}
              archivo="sensibilidad"
              alto={400}
              titulo={`Calificación de cada alternativa según el peso de ${nombreNodo(hijo.id)}`}
            />

            <p>
              Con este peso gana <strong>{nombres[lider]}</strong>. Sigue ganando mientras el peso de {nombreNodo(hijo.id)} esté entre{" "}
              {formato(limites[tramo - 1] ?? 0)} y {formato(limites[tramo] ?? 1)}.
            </p>
            {analisis!.cambios.length === 0 ? (
              <Aviso tipo="ok">El ganador no cambia en todo el rango de pesos.</Aviso>
            ) : (
              <Aviso tipo="alerta">
                El ganador cambia en:{" "}
                {analisis!.cambios.map((c) => `${formato(c.t)} (${nombres[c.antes]}→${nombres[c.despues]})`).join(" · ")}
              </Aviso>
            )}
            <p className={ui.secundario}>Ranking con este peso: {orden.map((j) => `${nombres[j]} ${formato(C[j], 4)}`).join(" · ")}</p>
          </>
        )}
        <Montecarlo />
      </motion.main>

      <HelpPanel>
        <p>Al mover el peso local de un criterio, sus hermanos se reajustan en proporción para que sigan sumando 1:</p>
        <Formula bloque tex="w'_i = w_i \, \frac{1 - w'_k}{1 - w_k}, \quad i \neq k" />
        <p>Luego se recalculan los pesos globales y la calificación de cada alternativa.</p>
        <p>
          En Montecarlo los pesos se sortean uniformes en el simplex: <Formula tex="e_i = -\ln u_i" />, <Formula tex="w = e / \sum e" />.
          Con la misma semilla se obtiene siempre el mismo resultado.
        </p>
      </HelpPanel>
    </>
  );
}
