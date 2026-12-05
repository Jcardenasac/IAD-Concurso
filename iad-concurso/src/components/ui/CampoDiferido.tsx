"use client";

import { useState, type InputHTMLAttributes } from "react";

type Atributos = Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "onBlur" | "onKeyDown">;

export function CampoDiferido({ valor, onConfirmar, ...resto }: Atributos & { valor: string; onConfirmar: (texto: string) => void }) {
  const [borrador, setBorrador] = useState<string | null>(null);

  const confirmar = () => {
    if (borrador !== null && borrador !== valor) onConfirmar(borrador);
    setBorrador(null);
  };

  return (
    <input
      {...resto}
      value={borrador ?? valor}
      onChange={(e) => setBorrador(e.target.value)}
      onBlur={confirmar}
      onKeyDown={(e) => {
        if (e.key === "Enter") confirmar();
        if (e.key === "Escape") setBorrador(null);
      }}
    />
  );
}
