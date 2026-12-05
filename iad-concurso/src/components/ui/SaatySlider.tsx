"use client";

import { ESCALA, deslizadorAValor, textoJuicio, valorADeslizador } from "@/engine/saaty";
import ui from "./ui.module.css";

const POSICIONES = Array.from({ length: 17 }, (_, k) => 8 - k);

export function SaatySlider({
  id,
  izquierda,
  derecha,
  valor,
  onCambio,
}: {
  id: string;
  izquierda: string;
  derecha: string;
  valor: number;
  onCambio: (valor: number) => void;
}) {
  const posicion = valorADeslizador(valor);
  const opcion = (pos: number) =>
    pos === 0 ? "1 · igual" : pos > 0 ? `${pos + 1} a favor de ${izquierda}` : `${-pos + 1} a favor de ${derecha}`;
  const grado = valor >= 1 ? Math.round(valor) : Math.round(1 / valor);

  return (
    <div style={{ marginBottom: 16 }}>
      <div className={ui.saaty}>
        <strong style={{ textAlign: "right" }}>{izquierda}</strong>
        <input
          id={id}
          type="range"
          min={-8}
          max={8}
          step={1}
          value={-posicion}
          aria-label={`Comparación entre ${izquierda} y ${derecha}`}
          aria-valuetext={textoJuicio(izquierda, derecha, valor)}
          onChange={(e) => onCambio(deslizadorAValor(-e.target.valueAsNumber))}
        />
        <strong>{derecha}</strong>
        <select
          className={`${ui.control} ${ui.compacto}`}
          aria-label={`Valor de la comparación entre ${izquierda} y ${derecha}`}
          value={posicion}
          onChange={(e) => onCambio(deslizadorAValor(Number(e.target.value)))}
        >
          {POSICIONES.map((pos) => (
            <option key={pos} value={pos}>
              {opcion(pos)}
            </option>
          ))}
        </select>
      </div>
      <div className={ui.botonesEscala} role="radiogroup" aria-label={`Escala de ${izquierda} vs ${derecha}`}>
        <span className={ui.secundario} style={{ fontSize: "0.8125rem" }}>{derecha}</span>
        {ESCALA.map((g) => (
          <button
            key={-g.valor}
            type="button"
            className={`${ui.botonEscala}${grado === g.valor && valor < 1 ? ` ${ui.botonEscalaActivo}` : ""}`}
            aria-label={`${g.valor} a favor de ${derecha}`}
            aria-pressed={grado === g.valor && valor < 1}
            onClick={() => onCambio(1 / g.valor)}
          >
            {g.valor}
          </button>
        )).reverse()}
        {ESCALA.map((g) => (
          <button
            key={g.valor}
            type="button"
            className={`${ui.botonEscala}${grado === g.valor && valor >= 1 ? ` ${ui.botonEscalaActivo}` : ""}`}
            aria-label={`${g.valor} a favor de ${izquierda}`}
            aria-pressed={grado === g.valor && valor >= 1}
            onClick={() => onCambio(g.valor)}
          >
            {g.valor}
          </button>
        ))}
        <span className={ui.secundario} style={{ fontSize: "0.8125rem" }}>{izquierda}</span>
      </div>
      <p className={ui.secundario} style={{ margin: "4px 0 0", textAlign: "center" }}>
        {textoJuicio(izquierda, derecha, valor)}
      </p>
    </div>
  );
}
