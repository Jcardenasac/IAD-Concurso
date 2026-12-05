"use client";

import { motion } from "motion/react";
import { useMemo } from "react";
import { EChart, PALETA } from "@/components/charts/EChart";
import { revelar } from "@/components/escena/movimiento";
import { HelpPanel } from "@/components/layout/HelpPanel";
import estilos from "@/components/layout/layout.module.css";
import { Aviso } from "@/components/ui/Aviso";
import { Formula } from "@/components/ui/Formula";
import { formato } from "@/components/ui/formato";
import { Info } from "@/components/ui/Info";
import { Desplazable } from "@/components/ui/Desplazable";
import ui from "@/components/ui/ui.module.css";
import { etiquetaP } from "@/model/informe";
import type { Modelo } from "@/model/schema";
import { useModelo, useResultado } from "@/model/store";

const METRICAS = [
  ["L1", "L₁"],
  ["L2", "L₂"],
  ["Linf", "L∞"],
] as const;

export function Paso6Compromiso() {
  const modelo = useModelo((estado) => estado.modelo);
  const { cambiar } = useModelo.getState();
  const { calculo } = useResultado();
  const { alternativas, criterios, config } = modelo;
  const nombres = alternativas.map((a) => a.nombre);
  const comp = calculo?.compromiso ?? null;

  const opcion = useMemo(() => {
    if (!calculo || !comp) return {};
    const columnas = ["AHP", "L₁", "L₂", "L∞"];
    return {
      tooltip: { trigger: "item" as const },
      grid: { left: 48, right: 72, top: 24, bottom: 32 },
      xAxis: { type: "category" as const, data: columnas, boundaryGap: false },
      yAxis: { type: "value" as const, inverse: true, min: 1, max: alternativas.length, interval: 1, name: "Puesto" },
      series: alternativas.map((a, j) => ({
        name: a.nombre,
        type: "line" as const,
        color: PALETA[j % PALETA.length],
        lineStyle: { type: j >= PALETA.length ? ("dashed" as const) : ("solid" as const) },
        data: [calculo.puestos[j], comp.puestos.L1[j], comp.puestos.L2[j], comp.puestos.Linf[j]],
        label: { show: true, formatter: "{c}", color: "#E6EBF5", position: "top" as const },
        endLabel: { show: true, formatter: a.nombre, color: "inherit" },
      })),
    };
  }, [calculo, comp, alternativas]);

  if (!calculo) return null;
  const errores = (campo: string) => calculo.erroresCompromiso.filter((a) => a.campo === campo).map((a) => a.mensaje);
  const ponerConfig = (parcial: Partial<Modelo["config"]>) => cambiar({ config: { ...config, ...parcial } });
  const ponerPeso = (id: string, valor: number) => ponerConfig({ pesosDirectos: { ...config.pesosDirectos, [id]: valor } });
  const normalizarPesos = () => {
    const suma = criterios.reduce((s, c) => s + (config.pesosDirectos[c.id] || 0), 0);
    ponerConfig({
      pesosDirectos: Object.fromEntries(criterios.map((c) => [c.id, suma > 0 ? (config.pesosDirectos[c.id] || 0) / suma : 1 / criterios.length])),
    });
  };
  const usarDirectos = () =>
    ponerConfig({
      pesosCompromiso: "directos",
      pesosDirectos: criterios.every((c) => config.pesosDirectos[c.id] !== undefined)
        ? config.pesosDirectos
        : Object.fromEntries(criterios.map((c, i) => [c.id, Math.round(calculo.w[i] * 1e4) / 1e4])),
    });

  return (
    <>
      <motion.main className={estilos.tarjeta} variants={revelar}>
        <h1>Paso 6 · Compromiso</h1>
        <div className={ui.barra}>
          <label>
            Pesos{" "}
            <select
              className={ui.control}
              value={config.pesosCompromiso}
              onChange={(e) => (e.target.value === "ahp" ? ponerConfig({ pesosCompromiso: "ahp" }) : usarDirectos())}
            >
              <option value="ahp">Tomados de AHP</option>
              <option value="directos">Ingreso directo</option>
            </select>
          </label>
          <label>
            Normalización{" "}
            <Info termino="ideal">
              El ideal es el mejor valor de cada criterio (el máximo si es Máx, el mínimo si es Mín) y el anti-ideal el peor.
            </Info>{" "}
            <select
              className={ui.control}
              value={config.normalizacionCompromiso}
              onChange={(e) => ponerConfig({ normalizacionCompromiso: e.target.value as Modelo["config"]["normalizacionCompromiso"] })}
            >
              <option value="lineal">Lineal</option>
              <option value="vectorial">Vectorial</option>
              <option value="suma">Por suma</option>
            </select>
          </label>
          <label>
            p{" "}
            <input
              className={ui.control}
              type="number"
              min={1}
              step={0.5}
              style={{ width: 90 }}
              aria-invalid={errores("p").length > 0}
              value={Number.isFinite(config.p) ? config.p : ""}
              onChange={(e) => ponerConfig({ p: e.target.valueAsNumber })}
            />
          </label>
          <Info termino="Lp">
            Distancia ponderada al ideal. Con p = 1 suma todas las brechas, con p = 2 es la euclidiana y con p = ∞ solo cuenta la
            mayor brecha.
          </Info>
        </div>
        {errores("p").map((m) => (
          <span key={m} className={ui.mensaje}>
            {m}
          </span>
        ))}

        {config.pesosCompromiso === "directos" && (
          <section aria-labelledby="titulo-pesos-directos">
            <h2 id="titulo-pesos-directos">Pesos directos</h2>
            <div className={ui.barra}>
              {criterios.map((c) => (
                <label key={c.id} style={{ display: "grid", gap: 2 }}>
                  <span className={ui.secundario}>{c.nombre}</span>
                  <input
                    className={`${ui.control} ${ui.compacto}`}
                    type="number"
                    min={0}
                    max={1}
                    step={0.01}
                    style={{ width: 100 }}
                    aria-invalid={errores(`peso:${c.id}`).length > 0}
                    value={Number.isFinite(config.pesosDirectos[c.id]) ? config.pesosDirectos[c.id] : ""}
                    onChange={(e) => ponerPeso(c.id, e.target.valueAsNumber)}
                  />
                </label>
              ))}
              <button type="button" className={ui.boton} style={{ alignSelf: "end" }} onClick={normalizarPesos}>
                Normalizar
              </button>
            </div>
          </section>
        )}

        {calculo.erroresCompromiso.length > 0 && (
          <Aviso tipo="error">
            <ul>
              {calculo.erroresCompromiso.map((a) => (
                <li key={a.campo + a.mensaje}>{a.mensaje}</li>
              ))}
            </ul>
          </Aviso>
        )}

        {comp && (
          <>
            <Desplazable etiqueta="Calificación AHP y distancias al ideal">
              <table className={ui.tabla}>
                <caption className="sr-only">Calificación AHP y distancias al ideal, con el puesto entre paréntesis</caption>
                <thead>
                  <tr>
                    <th scope="col">Alternativa</th>
                    <th scope="col">
                      C<sub>AHP</sub>
                      <br />
                      <span className={ui.secundario}>mayor es mejor</span>
                    </th>
                    {[...METRICAS, ["Lp", etiquetaP(config.p)] as const].map(([k, t]) => (
                      <th key={k} scope="col">
                        {t}
                        <br />
                        <span className={ui.secundario}>menor es mejor</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {calculo.orden.map((j) => (
                    <tr key={j}>
                      <th scope="row">{nombres[j]}</th>
                      <td>
                        {formato(calculo.C[j], 4)} ({calculo.puestos[j]})
                      </td>
                      {(["L1", "L2", "Linf", "Lp"] as const).map((k) => (
                        <td key={k} className={comp.puestos[k][j] === 1 ? ui.manual : undefined}>
                          {formato(comp[k][j], 4)} ({comp.puestos[k][j]})
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </Desplazable>

            <Aviso tipo="ok">
              Conjunto compromiso{" "}
              <Info termino="conjunto compromiso">
                Alternativas que quedan primeras con alguna de las métricas L₁, L₂ o L∞. Son las candidatas razonables.
              </Info>
              : <strong>{comp.conjunto.map((j) => nombres[j]).join(", ")}</strong> (las que quedan primeras en
              L₁, L₂ o L∞).
            </Aviso>

            <h2>Cambio de puestos entre métodos</h2>
            <EChart
              opcion={opcion}
              archivo="cambio-de-puestos"
              alto={Math.max(320, 80 + alternativas.length * 32)}
              titulo="Gráfico de líneas con el puesto de cada alternativa en AHP, L1, L2 y L infinito"
            />
          </>
        )}
      </motion.main>

      <HelpPanel>
        <p>
          Para cada criterio se toma el <strong>ideal</strong> (mejor valor) y el <strong>anti-ideal</strong> (peor valor). La brecha
          de cada alternativa es:
        </p>
        <Formula bloque tex="d_{ij} = \frac{\text{ideal}_i - x_{ij}}{\text{ideal}_i - \text{anti}_i}" />
        <p>La distancia ponderada al ideal es:</p>
        <Formula bloque tex="L_p(j) = \left(\sum_i (w_i \, d_{ij})^p\right)^{1/p}" />
        <Formula bloque tex="L_\infty(j) = \max_i w_i \, d_{ij}" />
        <p>
          Con normalización vectorial (<Formula tex="x/\lVert x\rVert" />) o por suma (<Formula tex="x/\sum x" />) la brecha es{" "}
          <Formula tex="|\text{ideal}_i - v_{ij}|" /> sobre los valores normalizados.
        </p>
        <p>
          El <strong>conjunto compromiso</strong> reúne las alternativas que quedan primeras en L₁, L₂ o L∞.
        </p>
      </HelpPanel>
    </>
  );
}
