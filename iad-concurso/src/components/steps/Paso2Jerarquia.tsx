"use client";

import { motion } from "motion/react";
import { revelar } from "@/components/escena/movimiento";
import { HelpPanel } from "@/components/layout/HelpPanel";
import estilos from "@/components/layout/layout.module.css";
import { Aviso } from "@/components/ui/Aviso";
import { Formula } from "@/components/ui/Formula";
import { Info } from "@/components/ui/Info";
import { formato } from "@/components/ui/formato";
import ui from "@/components/ui/ui.module.css";
import { esHoja, grupos, hojas, recorrer, type NodoJerarquia } from "@/engine/hierarchy";
import { agregarHijo, editar, filtrar, idsDelArbol, mover, nuevoId } from "@/model/arbol";
import { useModelo, useResultado } from "@/model/store";
import arbol from "./arbol.module.css";

function pesosPorNodo(raiz: NodoJerarquia, locales: Record<string, number>): Record<string, number> {
  const pesos: Record<string, number> = {};
  const visitar = (nodo: NodoJerarquia, acumulado: number) => {
    pesos[nodo.id] = acumulado * (locales[nodo.id] ?? 1);
    nodo.hijos?.forEach((hijo) => visitar(hijo, pesos[nodo.id]));
  };
  visitar(raiz, 1);
  return pesos;
}

export function Paso2Jerarquia() {
  const modelo = useModelo((estado) => estado.modelo);
  const { cambiar } = useModelo.getState();
  const { erroresJerarquia, calculo } = useResultado();
  const { jerarquia, criterios } = modelo;
  const pesos = calculo ? pesosPorNodo(jerarquia, calculo.locales.pesos) : null;
  const nombreCriterio = (id?: string) => criterios.find((c) => c.id === id)?.nombre ?? "sin columna";
  const ponerJerarquia = (nueva: NodoJerarquia) => cambiar({ jerarquia: nueva });

  const agregarGrupo = (padreId: string) => {
    const id = nuevoId("n", idsDelArbol(jerarquia));
    ponerJerarquia(agregarHijo(jerarquia, padreId, { id, nombre: "Nuevo criterio", hijos: [] }));
  };

  const agregarHoja = (padreId: string) => {
    const usados = hojas(jerarquia).map((h) => h.criterio);
    const libre = criterios.find((c) => !usados.includes(c.id));
    ponerJerarquia(agregarHijo(jerarquia, padreId, { id: nuevoId("h", idsDelArbol(jerarquia)), criterio: libre?.id }));
  };

  const vistaNodo = (nodo: NodoJerarquia, padre?: NodoJerarquia) => {
    const mensajes = erroresJerarquia.filter((a) => a.campo === `nodo:${nodo.id}`);
    const destinos = padre
      ? grupos(jerarquia).filter((g) => g.id !== padre.id && !recorrer(nodo).some((n) => n.id === g.id))
      : [];
    const grosor = pesos ? 1 + Math.round(pesos[nodo.id] * 10) : 2;
    const titulo = esHoja(nodo) ? nombreCriterio(nodo.criterio) : (nodo.nombre ?? "");

    return (
      <li key={nodo.id} className={arbol.nodo} style={{ borderLeftWidth: grosor }}>
        <div className={arbol.fila}>
          {esHoja(nodo) ? (
            <select
              className={`${ui.control} ${ui.compacto}`}
              aria-label="Columna de la matriz"
              aria-invalid={mensajes.length > 0}
              value={nodo.criterio ?? ""}
              onChange={(e) => ponerJerarquia(editar(jerarquia, nodo.id, (n) => ({ ...n, criterio: e.target.value })))}
            >
              <option value="" disabled>
                Elige una columna…
              </option>
              {criterios.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          ) : (
            <input
              className={`${ui.control} ${ui.compacto}`}
              aria-label={padre ? "Nombre del criterio" : "Nombre de la meta"}
              aria-invalid={mensajes.length > 0}
              value={nodo.nombre ?? ""}
              onChange={(e) => ponerJerarquia(editar(jerarquia, nodo.id, (n) => ({ ...n, nombre: e.target.value })))}
            />
          )}
          {pesos && padre && <span className={ui.secundario}>{formato(pesos[nodo.id])}</span>}
          {!esHoja(nodo) && (
            <>
              <button type="button" className={`${ui.boton} ${ui.compacto}`} onClick={() => agregarGrupo(nodo.id)}>
                + {padre ? "Subcriterio" : "Criterio"}
              </button>
              <button type="button" className={`${ui.boton} ${ui.compacto}`} onClick={() => agregarHoja(nodo.id)}>
                + Hoja
              </button>
            </>
          )}
          {padre && destinos.length > 0 && (
            <select
              className={`${ui.control} ${ui.compacto}`}
              aria-label={`Mover ${titulo} a otro padre`}
              value=""
              onChange={(e) => ponerJerarquia(mover(jerarquia, nodo.id, e.target.value))}
            >
              <option value="" disabled>
                Mover a…
              </option>
              {destinos.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.nombre}
                </option>
              ))}
            </select>
          )}
          {padre && (
            <button
              type="button"
              className={`${ui.boton} ${ui.compacto} ${ui.peligro}`}
              aria-label={`Eliminar ${titulo}`}
              onClick={() => {
                const dentro = recorrer(nodo).length - 1;
                const aviso = `Eliminar «${titulo}» también elimina los ${dentro} nodos que tiene adentro (subcriterios y hojas). ¿Continuar?`;
                if (dentro === 0 || window.confirm(aviso)) ponerJerarquia(filtrar(jerarquia, (n) => n.id !== nodo.id));
              }}
            >
              ×
            </button>
          )}
        </div>
        {mensajes.map((a) => (
          <span key={a.mensaje} className={ui.mensaje}>
            {a.mensaje}
          </span>
        ))}
        {nodo.hijos && nodo.hijos.length > 0 && (
          <ul className={arbol.lista}>
            {nodo.hijos.map((hijo) => vistaNodo(hijo, nodo))}
          </ul>
        )}
      </li>
    );
  };

  const erroresColumnas = erroresJerarquia.filter((a) => a.campo.startsWith("criterio:"));

  return (
    <>
      <motion.main className={estilos.tarjeta} variants={revelar}>
        <h1>Paso 2 · Jerarquía</h1>
        <ul className={arbol.raiz}>
          {vistaNodo(jerarquia)}
        </ul>
        <p className={ui.secundario}>Alternativas</p>
        <div className={arbol.fichas}>
          {modelo.alternativas.map((a) => (
            <span key={a.id} className={arbol.ficha}>
              {a.nombre}
            </span>
          ))}
        </div>
        {erroresJerarquia.length === 0 ? (
          <Aviso tipo="ok">Jerarquía válida: cada columna de la matriz está en una sola hoja.</Aviso>
        ) : (
          <Aviso tipo="error">
            <p>La jerarquía tiene {erroresJerarquia.length} error(es).</p>
            <ul>
              {erroresColumnas.map((a) => (
                <li key={a.campo + a.mensaje}>{a.mensaje}</li>
              ))}
            </ul>
          </Aviso>
        )}
      </motion.main>

      <div className={estilos.lateral}>
        <motion.section className={estilos.tarjeta} aria-labelledby="titulo-globales" variants={revelar}>
          <h2 id="titulo-globales">
            Pesos globales{" "}
            <Info termino="peso global">Producto de los pesos locales desde la meta hasta la hoja. Todos suman 1.</Info>
          </h2>
          {calculo ? (
            criterios
              .map((c, i) => ({ c, w: calculo.w[i] }))
              .sort((x, y) => y.w - x.w)
              .map(({ c, w }) => (
                <div key={c.id} className={ui.barraPeso}>
                  <span>{c.nombre}</span>
                  <span>{formato(w)}</span>
                  <div style={{ width: `${w * 100}%` }} />
                </div>
              ))
          ) : (
            <p className={ui.secundario}>Aparecen cuando la jerarquía no tiene errores.</p>
          )}
        </motion.section>
        <HelpPanel>
          <p>
            La meta se divide en criterios y subcriterios. Cada <strong>hoja</strong> apunta a una columna de la matriz.
          </p>
          <p>El peso global de una hoja es el producto de los pesos locales en el camino desde la meta:</p>
          <Formula bloque tex="w^{\text{global}}_{\text{hoja}} = \prod_{\text{nodo} \in \text{camino}} w^{\text{local}}_{\text{nodo}}" />
          <p>El grosor de cada rama es proporcional a su peso global.</p>
        </HelpPanel>
      </div>
    </>
  );
}
