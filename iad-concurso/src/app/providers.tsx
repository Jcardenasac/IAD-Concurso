"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useModelo } from "@/model/store";

export function Providers({ children }: { children: ReactNode }) {
  const [hidratado, setHidratado] = useState(false);

  useEffect(() => {
    Promise.resolve(useModelo.persist.rehydrate()).then(() => setHidratado(true));
  }, []);

  if (!hidratado) {
    return (
      <p role="status" aria-busy="true" style={{ padding: 48, color: "var(--muted)" }}>
        Cargando el modelo…
      </p>
    );
  }
  return children;
}
