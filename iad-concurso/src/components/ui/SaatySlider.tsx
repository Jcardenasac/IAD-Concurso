"use client";

import { deslizadorAValor, textoJuicio, valorADeslizador } from "@/engine/saaty";
import ui from "./ui.module.css";

const POSICIONES = Array.from({ length: 17 }, (_, k) => 8 - k);

export function SaatySlider({ id, izquierda, derecha, valor, onCambio }: {
  id: string;
  izquierda: string;
  derecha: string;
  valor: number;
  onCambio: (valor: number) => void;
}) {
  const posicion = valorADeslizador(valor);
  const opcion = (pos: number) =>
    pos === 0 ? "1 · igual" : pos > 0 ? `${pos + 1} a favor de ${izquierda}` : `${-pos + 1} a favor de ${derecha}`;

  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(120px,2fr) minmax(0,1fr) auto", alignItems: "center", gap: 8 }}>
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
      <p className={ui.secundario} style={{ margin: "4px 0 0", textAlign: "center" }}>
        {textoJuicio(izquierda, derecha, valor)}
      </p>
    </div>
  );
}
