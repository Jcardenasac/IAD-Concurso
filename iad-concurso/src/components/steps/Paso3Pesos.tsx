"use client";

import { useState } from "react";
import { HelpPanel } from "@/components/layout/HelpPanel";
import estilos from "@/components/layout/layout.module.css";
import { Aviso } from "@/components/ui/Aviso";
import { Formula } from "@/components/ui/Formula";
import { formato, fraccion } from "@/components/ui/formato";
import { Info } from "@/components/ui/Info";
import { SaatySlider } from "@/components/ui/SaatySlider";
import ui from "@/components/ui/ui.module.css";
import { consistencia, indiceAleatorio, juiciosInconsistentes } from "@/engine/consistency";
import { grupos, hojas } from "@/engine/hierarchy";
import { deslizadorAValor, valorADeslizador, type Matriz } from "@/engine/saaty";
import { calcularPesos, type MetodoPesos } from "@/engine/weights";
import { matrizAlternativas } from "@/model/calculos";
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
          <div className={ui.desplazable}>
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
          </div>
          <p className={ui.secundario}>
            <span className={ui.manual}>Azul</span>: lo que ingresaste. Gris: se completa solo (<Formula tex="a_{ji} = 1/a_{ij}" />).
          </p>
        </section>

        <section>
          <h3>Pesos por método</h3>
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
        </section>
      </div>

      <section className={ui.cifra} style={{ marginTop: 16 }} aria-labelledby={`rc-${pestana.id}`}>
        <h3 id={`rc-${pestana.id}`} style={{ marginTop: 0 }}>
          Consistencia{" "}
          <Info termino="RC">
            Razón de consistencia: compara la incoherencia de los juicios (IC) con la de juicios al azar (IA). Si RC ≤ 0,10 se
            aceptan.
          </Info>
        </h3>
        <Formula bloque tex={`RC = \\frac{IC}{IA} = \\frac{${formato(c.IC, 4).replace(",", "{,}")}}{${formato(indiceAleatorio(n), 2).replace(",", "{,}")}}`} />
        <strong style={{ color: c.aceptable ? "var(--ok)" : "var(--warning)" }}>RC = {formato(c.RC, 4)}</strong>
        <div className={estilos.medidor} aria-hidden="true">
          <div style={{ width: `${Math.min(c.RC / 0.2, 1) * 100}%`, background: c.aceptable ? "var(--ok)" : "var(--warning)" }} />
          <span className={estilos.limite} />
        </div>
        <span>
          <Info termino="IC">
            Índice de consistencia: (λmáx − n)/(n − 1). Vale 0 si todos los juicios son coherentes entre sí.
          </Info>{" "}
          λmáx = {formato(c.lambdaMax, 4)} · IC = {formato(c.IC, 4)} · límite 0,10{n > 10 ? " · IA extendido con 1,49 para n > 10" : ""}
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
                  {nombres[i]} vs {nombres[j]}: dice {fraccion(actual)}, sugerido ≈ {fraccion(deslizadorAValor(valorADeslizador(sugerido)))} (
                  {formato(sugerido, 2)}){" "}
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
      <main className={estilos.tarjeta}>
        <h1>Paso 3 · Pesos</h1>
        <div className={ui.barra}>
          <label>
            Método de pesos{" "}
            <Info termino="vector propio">
              El vector propio principal w cumple A·w = λmáx·w. Es el método de Saaty; la media geométrica y el aproximado dan
              valores muy parecidos si los juicios son consistentes.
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
      </main>

      <HelpPanel>
        <p>
          Cada juicio <Formula tex="a_{ij}" /> dice cuántas veces es más importante <Formula tex="i" /> que <Formula tex="j" /> en
          la escala de Saaty (1 a 9).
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
      </HelpPanel>
    </>
  );
}
