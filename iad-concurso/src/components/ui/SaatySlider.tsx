"use client";

import { useRef, type KeyboardEvent } from "react";
import { deslizadorAValor, textoJuicio, valorADeslizador } from "@/engine/saaty";
import { formato } from "./formato";
import ui from "./ui.module.css";

const POSICIONES = Array.from({ length: 17 }, (_, k) => 8 - k);
const MOVIMIENTOS: Record<string, number> = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 };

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
  const botones = useRef<(HTMLButtonElement | null)[]>([]);
  const posicion = valorADeslizador(valor);
  const exacto = Math.abs(valor - deslizadorAValor(posicion)) < 1e-9;
  const activo = exacto ? POSICIONES.indexOf(posicion) : -1;
  const enfocable = activo >= 0 ? activo : POSICIONES.indexOf(0);
  const opcion = (pos: number) =>
    pos === 0 ? "1 · igual" : pos > 0 ? `${pos + 1} a favor de ${izquierda}` : `${-pos + 1} a favor de ${derecha}`;
  const frase = exacto
    ? textoJuicio(izquierda, derecha, valor)
    : `Valor combinado ${formato(valor, 3)}, cercano a: ${textoJuicio(izquierda, derecha, valor)}. Si lo cambias, se reemplaza por un valor de la escala.`;

  const elegir = (k: number) => {
    const destino = Math.min(Math.max(k, 0), POSICIONES.length - 1);
    onCambio(deslizadorAValor(POSICIONES[destino]));
    botones.current[destino]?.focus();
  };

  const teclas = (k: number) => (evento: KeyboardEvent<HTMLButtonElement>) => {
    const destino =
      evento.key in MOVIMIENTOS ? k + MOVIMIENTOS[evento.key] : evento.key === "Home" ? 0 : evento.key === "End" ? POSICIONES.length - 1 : null;
    if (destino === null) return;
    evento.preventDefault();
    elegir(destino);
  };

  return (
    <div className={ui.juicio}>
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
          aria-valuetext={frase}
          onChange={(e) => onCambio(deslizadorAValor(-e.target.valueAsNumber))}
        />
        <strong>{derecha}</strong>
        <select
          className={`${ui.control} ${ui.compacto}`}
          aria-label={`Valor de la comparación entre ${izquierda} y ${derecha}`}
          value={exacto ? posicion : "combinado"}
          onChange={(e) => onCambio(deslizadorAValor(Number(e.target.value)))}
        >
          {!exacto && (
            <option value="combinado" disabled>
              {`combinado · ${formato(valor, 3)}`}
            </option>
          )}
          {POSICIONES.map((pos) => (
            <option key={pos} value={pos}>
              {opcion(pos)}
            </option>
          ))}
        </select>
      </div>
      <div className={ui.botonesEscala} role="radiogroup" aria-label={`Escala de Saaty entre ${izquierda} y ${derecha}`}>
        {POSICIONES.map((pos, k) => (
          <button
            key={pos}
            ref={(boton) => {
              botones.current[k] = boton;
            }}
            type="button"
            role="radio"
            aria-checked={k === activo}
            aria-label={opcion(pos)}
            tabIndex={k === enfocable ? 0 : -1}
            className={ui.botonEscala}
            onClick={() => elegir(k)}
            onKeyDown={teclas(k)}
          >
            {Math.abs(pos) + 1}
          </button>
        ))}
      </div>
      <p className={ui.guiaEscala} aria-hidden="true">
        <span>← a favor de {izquierda}</span>
        <span>a favor de {derecha} →</span>
      </p>
      <p className={ui.secundario} style={{ margin: "4px 0 0", textAlign: "center" }}>
        {frase}
      </p>
    </div>
  );
}
