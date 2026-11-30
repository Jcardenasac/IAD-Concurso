"use client";

import { useModelo } from "@/model/store";
import estilos from "./layout.module.css";

export function Header() {
  const nombre = useModelo((estado) => estado.modelo.nombre);
  const renombrar = useModelo((estado) => estado.renombrar);

  return (
    <header className={estilos.encabezado}>
      <p className={estilos.marca}>[Nombre]</p>
      <input
        className={estilos.nombreModelo}
        aria-label="Nombre del modelo"
        value={nombre}
        onChange={(evento) => renombrar(evento.target.value)}
      />
    </header>
  );
}
