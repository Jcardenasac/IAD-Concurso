"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { revelar } from "@/components/escena/movimiento";
import { RUTAS } from "@/components/inicio/rutas";
import ui from "@/components/ui/ui.module.css";
import { useModelo } from "@/model/store";
import estilos from "./layout.module.css";
import { PASOS } from "./pasos";

export function Guia() {
  const id = useModelo((estado) => estado.ruta);
  const pathname = usePathname();
  const ruta = RUTAS.find((r) => r.id === id);
  const actual = PASOS.find((p) => p.ruta === pathname)?.numero;
  const [abierta, setAbierta] = useState(true);

  if (!ruta) {
    return (
      <motion.aside className={`${estilos.guia} ${estilos.guiaVacia}`} aria-label="Guía de uso" variants={revelar}>
        ¿Primera vez? <Link href="/">Elige qué quieres trabajar</Link> y te guiamos paso a paso.
      </motion.aside>
    );
  }

  const k = ruta.pasos.findIndex((p) => p.paso === actual);
  const siguiente = k >= 0 ? ruta.pasos[k + 1] : (ruta.pasos.find((p) => p.paso > (actual ?? 0)) ?? ruta.pasos[0]);

  return (
    <motion.section className={estilos.guia} aria-labelledby="titulo-guia" variants={revelar}>
      <div className={estilos.guiaCabeza}>
        <h2 id="titulo-guia">Guía · {ruta.titulo}</h2>
        <ol className={estilos.guiaPasos}>
          {ruta.pasos.map((p, i) => (
            <li key={p.paso}>
              <Link
                href={PASOS[p.paso - 1].ruta}
                aria-current={p.paso === actual ? "step" : undefined}
                className={i < k ? estilos.guiaHecho : undefined}
              >
                {i + 1}. {PASOS[p.paso - 1].titulo}
              </Link>
            </li>
          ))}
        </ol>
        <button type="button" className={`${ui.boton} ${ui.compacto}`} aria-expanded={abierta} onClick={() => setAbierta(!abierta)}>
          {abierta ? "Ocultar" : "Mostrar"}
        </button>
        <Link href="/" className={estilos.guiaCambiar}>
          Cambiar de tema
        </Link>
      </div>
      {abierta && (
        <p className={estilos.guiaTexto}>
          {k >= 0 ? (
            <>
              <strong>
                Aquí ({k + 1} de {ruta.pasos.length}):
              </strong>{" "}
              {ruta.pasos[k].hacer}
            </>
          ) : (
            <>Este paso no hace parte de esta guía.</>
          )}{" "}
          {siguiente && siguiente !== ruta.pasos[k] ? (
            <Link href={PASOS[siguiente.paso - 1].ruta}>
              {k >= 0 ? "Siguiente" : "Ir a"}: paso {siguiente.paso} · {PASOS[siguiente.paso - 1].titulo} →
            </Link>
          ) : (
            <span className={estilos.guiaFin}>Terminaste la guía.</span>
          )}
        </p>
      )}
    </motion.section>
  );
}
