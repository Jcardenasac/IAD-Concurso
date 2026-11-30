"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import estilos from "./layout.module.css";
import { PASOS, type Paso } from "./pasos";

function Enlace({ paso, texto }: { paso?: Paso; texto: string }) {
  if (!paso) {
    return (
      <span className={estilos.boton} aria-disabled="true">
        {texto}
      </span>
    );
  }
  return (
    <Link href={paso.ruta} className={estilos.boton}>
      {texto}
    </Link>
  );
}

export function Footer() {
  const ruta = usePathname();
  const indice = PASOS.findIndex((paso) => paso.ruta === ruta);

  return (
    <footer className={estilos.pie}>
      <Enlace paso={PASOS[indice - 1]} texto="← Anterior" />
      <Enlace paso={PASOS[indice + 1]} texto="Siguiente →" />
    </footer>
  );
}
