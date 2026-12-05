"use client";

import Link from "next/link";
import { useMemo } from "react";
import { formato } from "@/components/ui/formato";
import { Desplazable } from "@/components/ui/Desplazable";
import ui from "@/components/ui/ui.module.css";
import { enumerar, estabilidad, etiquetaP, ganadores, montecarloDelModelo, tablas } from "@/model/informe";
import { useModelo, useResultado } from "@/model/store";
import estilos from "./reporte.module.css";

const celda = (x: string | number) => (typeof x !== "number" ? x : Number.isInteger(x) ? String(x) : formato(x, 4));

export function Reporte() {
  const modelo = useModelo((estado) => estado.modelo);
  const { calculo } = useResultado();
  const datos = useMemo(() => {
    if (!calculo) return null;
    const mc = montecarloDelModelo(modelo, calculo);
    const est = estabilidad(modelo, calculo);
    return { g: ganadores(calculo, mc), hojas: tablas(modelo, calculo, mc, est) };
  }, [modelo, calculo]);

  if (!calculo || !datos) {
    return (
      <main className={estilos.hoja}>
        <p>El modelo tiene errores: corrígelos antes de generar el reporte.</p>
        <Link href="/paso/1">Volver al paso 1</Link>
      </main>
    );
  }

  return (
    <main className={estilos.hoja}>
      <div className={estilos.acciones}>
        <Link href="/paso/8" className={ui.boton} style={{ display: "inline-flex", alignItems: "center", textDecoration: "none" }}>
          ← Volver
        </Link>
        <button type="button" className={`${ui.boton} ${ui.principal}`} onClick={() => window.print()}>
          Imprimir o guardar como PDF
        </button>
      </div>
      <h1>{modelo.nombre}</h1>
      <p>
        {datos.g.ahp.length > 1 ? "Empate en AHP entre" : "Alternativa recomendada:"}{" "}
        <strong>{enumerar(datos.g.ahp.map((j) => modelo.alternativas[j].nombre))}</strong> · método de pesos {modelo.config.metodoPesos} ·
        normalización de compromiso {modelo.config.normalizacionCompromiso} · p = {etiquetaP(modelo.config.p).slice(1)} · generado el{" "}
        {new Date().toLocaleDateString("es-CO")}
      </p>
      {Object.entries(datos.hojas).map(([nombre, filas]) => (
        <section key={nombre}>
          <h2>{nombre}</h2>
          <Desplazable etiqueta={`Tabla ${nombre}`}>
            <table className={ui.tabla}>
              <tbody>
                {filas.map((fila, i) => (
                  <tr key={i}>{fila.map((x, k) => (i === 0 || k === 0 ? <th key={k}>{celda(x)}</th> : <td key={k}>{celda(x)}</td>))}</tr>
                ))}
              </tbody>
            </table>
          </Desplazable>
        </section>
      ))}
    </main>
  );
}
