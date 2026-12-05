"use client";

import { motion } from "motion/react";
import { useRef, useState, type ChangeEvent } from "react";
import { revelar } from "@/components/escena/movimiento";
import { HelpPanel } from "@/components/layout/HelpPanel";
import estilos from "@/components/layout/layout.module.css";
import { Aviso } from "@/components/ui/Aviso";
import { Formula } from "@/components/ui/Formula";
import { formato, fraccion } from "@/components/ui/formato";
import { Info } from "@/components/ui/Info";
import { SaatySlider } from "@/components/ui/SaatySlider";
import { Desplazable } from "@/components/ui/Desplazable";
import ui from "@/components/ui/ui.module.css";
import { consistencia, indiceAleatorio, juiciosInconsistentes } from "@/engine/consistency";
import { grupos, hojas } from "@/engine/hierarchy";
import { deslizadorAValor, valorADeslizador, type Matriz } from "@/engine/saaty";
import { calcularPesos, type MetodoPesos } from "@/engine/weights";
import { cobertura, combinarDecisores, decisorDe, matrizAlternativas, nodosDeJuicio } from "@/model/calculos";
import { abrirModelo } from "@/model/io-json";
import type { Modelo } from "@/model/schema";
import { useModelo, useResultado } from "@/model/store";

const METODOS: { id: MetodoPesos; nombre: string }[] = [
  { id: "aproximado", nombre: "Aproximado (clase)" },
  { id: "vectorPropio", nombre: "Vector propio" },
  { id: "mediaGeometrica", nombre: "Media geométrica" },
];

interface Pestana {
  id: string;
  titulo: string;
  nombres: string[];
  valores: Matriz;
  guardar: (valores: Matriz) => void;
}

function Comparador({ pestana, metodo }: { pestana: Pestana; metodo: MetodoPesos }) {
  const { nombres, valores } = pestana;
  const n = nombres.length;
  const pesos = Object.fromEntries(METODOS.map((m) => [m.id, calcularPesos(valores, m.id)]));
  const c = consistencia(valores);
  const revisar = c.aceptable ? [] : juiciosInconsistentes(valores, pesos[metodo]);
  const pares = nombres.flatMap((_, i) => nombres.slice(i + 1).map((__, k) => [i, i + 1 + k]));

  const cambiar = (i: number, j: number, v: number) =>
    pestana.guardar(valores.map((fila, r) => fila.map((x, s) => (r === i && s === j ? v : r === j && s === i ? 1 / v : x))));

  return (
    <>
      <h2>Comparaciones · {pestana.titulo}</h2>
      {pares.map(([i, j]) => (
        <SaatySlider
          key={`${i}-${j}`}
          id={`juicio-${pestana.id}-${i}-${j}`}
          izquierda={nombres[i]}
          derecha={nombres[j]}
          valor={valores[i][j]}
          onCambio={(v) => cambiar(i, j, v)}
        />
      ))}

      <div className={estilos.columnas}>
        <section>
          <h3>Matriz recíproca</h3>
          <Desplazable etiqueta="Matriz recíproca">
            <table className={ui.tabla}>
              <thead>
                <tr>
                  <th scope="col">
                    <span className="sr-only">Elemento</span>
                  </th>
                  {nombres.map((nombre) => (
                    <th key={nombre} scope="col">
                      {nombre}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {valores.map((fila, i) => (
                  <tr key={i}>
                    <th scope="row">{nombres[i]}</th>
                    {fila.map((v, j) => (
                      <td key={j} className={j > i ? ui.manual : ui.secundario}>
                        {fraccion(v)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </Desplazable>
          <p className={ui.secundario}>
            <span className={ui.manual}>Azul</span>: lo que ingresaste. Gris: se completa solo (<Formula tex="a_{ji} = 1/a_{ij}" />
            ).
          </p>
        </section>

        <section>
          <h3>Pesos por método</h3>
          <Desplazable etiqueta="Pesos por método">
            <table className={ui.tabla}>
              <thead>
                <tr>
                  <th scope="col">Elemento</th>
                  {METODOS.map((m) => (
                    <th key={m.id} scope="col" className={m.id === metodo ? ui.manual : undefined}>
                      {m.nombre}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {nombres.map((nombre, i) => (
                  <tr key={nombre}>
                    <th scope="row">{nombre}</th>
                    {METODOS.map((m) => (
                      <td key={m.id} className={m.id === metodo ? ui.manual : undefined}>
                        {formato(pesos[m.id][i], 4)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </Desplazable>
        </section>
      </div>

      <section className={ui.cifra} style={{ marginTop: 16 }} aria-labelledby={`rc-${pestana.id}`}>
        <h3 id={`rc-${pestana.id}`} style={{ marginTop: 0 }}>
          Consistencia{" "}
          <Info termino="RC">
            Razón de consistencia: compara la incoherencia de los juicios (IC) con la de juicios al azar (IA). Si RC ≤ 0,10 se aceptan.
          </Info>
        </h3>
        <Formula
          bloque
          tex={`RC = \\frac{IC}{IA} = \\frac{${formato(c.IC, 4).replace(",", "{,}")}}{${formato(indiceAleatorio(n), 2).replace(",", "{,}")}}`}
        />
        <strong style={{ color: c.aceptable ? "var(--ok)" : "var(--warning)" }}>RC = {formato(c.RC, 4)}</strong>
        <div className={estilos.medidor} aria-hidden="true">
          <div style={{ width: `${Math.min(c.RC / 0.2, 1) * 100}%`, background: c.aceptable ? "var(--ok)" : "var(--warning)" }} />
          <span className={estilos.limite} />
        </div>
        <span>
          <Info termino="IC">Índice de consistencia: (λmáx − n)/(n − 1). Vale 0 si todos los juicios son coherentes entre sí.</Info> λmáx ={" "}
          {formato(c.lambdaMax, 4)} · IC = {formato(c.IC, 4)} · límite 0,10{n > 10 ? " · IA extendido con 1,49 para n > 10" : ""}
          {n <= 2 ? " · con 2 elementos la matriz siempre es consistente" : ""}
        </span>
        {c.aceptable ? (
          <Aviso tipo="ok">Los juicios son consistentes (RC ≤ 0,10).</Aviso>
        ) : (
          <Aviso tipo="alerta">
            <p>RC &gt; 0,10: conviene revisar estos juicios.</p>
            <ul>
              {revisar.map(({ i, j, actual, sugerido }) => (
                <li key={`${i}-${j}`}>
                  {nombres[i]} vs {nombres[j]}: dice {fraccion(actual)}, sugerido ≈ {fraccion(deslizadorAValor(valorADeslizador(sugerido)))}{" "}
                  ({formato(sugerido, 2)}){" "}
                  <button
                    type="button"
                    className={`${ui.boton} ${ui.compacto}`}
                    onClick={() => {
                      const control = document.getElementById(`juicio-${pestana.id}-${i}-${j}`);
                      control?.scrollIntoView({ block: "center" });
                      control?.focus();
                    }}
                  >
                    Ir al juicio
                  </button>
                </li>
              ))}
            </ul>
          </Aviso>
        )}
      </section>
    </>
  );
}

function Grupal({ modelo }: { modelo: Modelo }) {
  const { cambiar } = useModelo.getState();
  const archivo = useRef<HTMLInputElement>(null);
  const [nombre, setNombre] = useState("");
  const [mensaje, setMensaje] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);
  const { decisores } = modelo;
  const total = nodosDeJuicio(modelo).length;

  const guardarPropios = () => {
    const texto = nombre.trim() || `Decisor ${decisores.length + 1}`;
    cambiar({ decisores: [...decisores, decisorDe(modelo, texto)] });
    setNombre("");
    setMensaje({ tipo: "ok", texto: `Se guardaron los juicios actuales como "${texto}".` });
  };

  const importar = async (e: ChangeEvent<HTMLInputElement>) => {
    const archivos = [...(e.target.files ?? [])];
    e.target.value = "";
    try {
      const nuevos = await Promise.all(
        archivos.map(async (f) => {
          const otro = abrirModelo(await f.text());
          return decisorDe(otro, otro.nombre.trim() || f.name.replace(/\.ahp\.json$|\.json$/, ""));
        }),
      );
      const sinNodos = nuevos.filter((d) => cobertura(modelo, d) === 0).map((d) => d.nombre);
      if (sinNodos.length) throw new Error(`${sinNodos.join(", ")} no comparte ningún nodo con este modelo (la jerarquía es distinta).`);
      cambiar({ decisores: [...decisores, ...nuevos] });
      setMensaje({ tipo: "ok", texto: `Se agregaron ${nuevos.length} decisor(es).` });
    } catch (error) {
      setMensaje({ tipo: "error", texto: (error as Error).message });
    }
  };

  const combinar = () => {
    cambiar(combinarDecisores(modelo));
    setMensaje({ tipo: "ok", texto: `Los juicios del modelo son ahora la media geométrica de ${decisores.length} decisores.` });
  };

  return (
    <section aria-labelledby="titulo-grupal" style={{ marginTop: 32 }}>
      <h2 id="titulo-grupal">
        AHP grupal{" "}
        <Info termino="AHP grupal">
          Cada decisor hace sus propias comparaciones. Los juicios se combinan celda a celda con la media geométrica, que conserva la
          reciprocidad de la matriz.
        </Info>
      </h2>
      <p className={ui.secundario}>
        Guarda los juicios de cada persona o agrega los archivos .ahp.json que cada una hizo con la misma jerarquía. Luego combínalos.
      </p>
      <div className={ui.barra}>
        <label>
          Nombre del decisor{" "}
          <input
            className={ui.control}
            value={nombre}
            placeholder={`Decisor ${decisores.length + 1}`}
            onChange={(e) => setNombre(e.target.value)}
          />
        </label>
        <button type="button" className={ui.boton} onClick={guardarPropios}>
          Guardar juicios actuales
        </button>
        <button type="button" className={ui.boton} onClick={() => archivo.current?.click()}>
          Agregar desde .ahp.json
        </button>
        <input ref={archivo} type="file" accept=".json,application/json" multiple hidden onChange={importar} />
      </div>
      {decisores.length > 0 && (
        <Desplazable etiqueta="Decisores guardados">
          <table className={ui.tabla}>
            <caption className="sr-only">Decisores guardados</caption>
            <thead>
              <tr>
                <th scope="col">Decisor</th>
                <th scope="col">Nodos con juicios</th>
                <th scope="col">
                  <span className="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {decisores.map((d, k) => (
                <tr key={k}>
                  <th scope="row">{d.nombre}</th>
                  <td>
                    {cobertura(modelo, d)} de {total}
                  </td>
                  <td>
                    <button
                      type="button"
                      className={`${ui.boton} ${ui.compacto}`}
                      aria-label={`Quitar a ${d.nombre}`}
                      onClick={() => cambiar({ decisores: decisores.filter((_, i) => i !== k) })}
                    >
                      Quitar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Desplazable>
      )}
      <div className={ui.barra} style={{ marginTop: 12 }}>
        <button type="button" className={`${ui.boton} ${ui.principal}`} disabled={decisores.length < 2} onClick={combinar}>
          Combinar juicios (media geométrica)
        </button>
        {decisores.length < 2 && <span className={ui.secundario}>Se necesitan al menos 2 decisores.</span>}
      </div>
      {mensaje && <Aviso tipo={mensaje.tipo}>{mensaje.texto}</Aviso>}
    </section>
  );
}

export function Paso3Pesos() {
  const modelo = useModelo((estado) => estado.modelo);
  const { cambiar } = useModelo.getState();
  const { calculo } = useResultado();
  const [elegida, setElegida] = useState("");
  if (!calculo) return null;

  const nombreNodo = (id: string) => {
    const nodo = [...grupos(modelo.jerarquia), ...hojas(modelo.jerarquia)].find((x) => x.id === id);
    return nodo?.nombre ?? modelo.criterios.find((c) => c.id === nodo?.criterio)?.nombre ?? id;
  };

  const pestanas: Pestana[] = [
    ...Object.entries(calculo.juicios).map(([id, juicio]) => ({
      id,
      titulo: nombreNodo(id),
      nombres: juicio.orden.map(nombreNodo),
      valores: juicio.valores,
      guardar: (valores: Matriz) => cambiar({ juicios: { ...modelo.juicios, [id]: { orden: juicio.orden, valores } } }),
    })),
    ...(modelo.evaluacionAlternativas === "pareada"
      ? hojas(modelo.jerarquia).map((hoja) => ({
          id: hoja.id,
          titulo: `Alternativas · ${nombreNodo(hoja.id)}`,
          nombres: modelo.alternativas.map((a) => a.nombre),
          valores: matrizAlternativas(modelo, hoja.id),
          guardar: (valores: Matriz) => cambiar({ juiciosAlternativas: { ...modelo.juiciosAlternativas, [hoja.id]: valores } }),
        }))
      : []),
  ];
  const actual = pestanas.find((p) => p.id === elegida) ?? pestanas[0];

  return (
    <>
      <motion.main className={estilos.tarjeta} variants={revelar}>
        <h1>Paso 3 · Pesos</h1>
        <div className={ui.barra}>
          <label>
            Método de pesos{" "}
            <Info termino="vector propio">
              El vector propio principal w cumple A·w = λmáx·w. Es el método de Saaty; la media geométrica y el aproximado dan valores muy
              parecidos si los juicios son consistentes.
            </Info>{" "}
            <select
              className={ui.control}
              value={modelo.config.metodoPesos}
              onChange={(e) => cambiar({ config: { ...modelo.config, metodoPesos: e.target.value as MetodoPesos } })}
            >
              {METODOS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nombre}
                </option>
              ))}
            </select>
          </label>
          <label>
            Evaluar las alternativas{" "}
            <select
              className={ui.control}
              value={modelo.evaluacionAlternativas}
              onChange={(e) => cambiar({ evaluacionAlternativas: e.target.value as "matriz" | "pareada" })}
            >
              <option value="matriz">con la matriz de datos</option>
              <option value="pareada">por comparaciones pareadas</option>
            </select>
          </label>
        </div>

        {actual ? (
          <>
            <div className={ui.pestanas} role="tablist" aria-label="Nodos con juicios">
              {pestanas.map((p) => {
                const rc = consistencia(p.valores);
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="tab"
                    aria-selected={p.id === actual.id}
                    className={ui.pestana}
                    onClick={() => setElegida(p.id)}
                  >
                    {p.titulo}
                    {!rc.aceptable && <span style={{ color: "var(--warning)" }}> · RC alto</span>}
                  </button>
                );
              })}
            </div>
            <div role="tabpanel">
              <Comparador key={actual.id} pestana={actual} metodo={modelo.config.metodoPesos} />
            </div>
          </>
        ) : (
          <Aviso tipo="ok">Ningún nodo tiene 2 hijos o más: todos los pesos locales valen 1.</Aviso>
        )}
        {actual && <Grupal modelo={modelo} />}
      </motion.main>

      <HelpPanel>
        <p>
          Cada juicio <Formula tex="a_{ij}" /> dice cuántas veces es más importante <Formula tex="i" /> que <Formula tex="j" /> en la escala
          de Saaty (1 a 9).
        </p>
        <p>
          <strong>Aproximado:</strong> normalizar cada columna y promediar filas.
        </p>
        <Formula bloque tex="w_i = \frac{1}{n}\sum_j \frac{a_{ij}}{\sum_k a_{kj}}" />
        <p>
          <strong>Vector propio:</strong> <Formula tex="A w = \lambda_{\max} w" />, por iteración de potencias.
        </p>
        <p>
          <strong>Media geométrica:</strong> <Formula tex="w_i \propto \left(\prod_j a_{ij}\right)^{1/n}" />
        </p>
        <Formula bloque tex="IC = \frac{\lambda_{\max} - n}{n - 1}, \quad RC = \frac{IC}{IA_n}" />
        <p>Si RC ≤ 0,10 los juicios se aceptan como consistentes.</p>
        <p>
          <strong>AHP grupal:</strong> con K decisores, cada celda es <Formula tex="a_{ij} = \left(\prod_k a_{ij}^{(k)}\right)^{1/K}" />.
        </p>
      </HelpPanel>
    </>
  );
}
