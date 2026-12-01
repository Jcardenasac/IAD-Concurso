"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { PASOS } from "@/components/layout/pasos";
import ui from "@/components/ui/ui.module.css";
import { EJEMPLOS } from "@/model/ejemplos";
import { modeloVacio } from "@/model/schema";
import { useModelo } from "@/model/store";
import estilos from "./inicio.module.css";
import { RUTAS, type Ruta } from "./rutas";

export function Inicio() {
  const modelo = useModelo((estado) => estado.modelo);
  const { setModelo, setRuta } = useModelo.getState();
  const router = useRouter();
  const dialogo = useRef<HTMLDialogElement>(null);
  const [elegida, setElegida] = useState<Ruta | null>(null);

  const abrir = (ruta: Ruta) => {
    setElegida(ruta);
    dialogo.current?.showModal();
  };

  const empezar = (ruta: Ruta, cargar?: "ejemplo" | "vacio") => {
    if (cargar === "ejemplo") setModelo(EJEMPLOS.find((e) => e.id === ruta.ejemplo)!.modelo);
    if (cargar === "vacio") setModelo(modeloVacio());
    setRuta(ruta.id);
    dialogo.current?.close();
    router.push(`/paso/${cargar === "vacio" ? 1 : ruta.pasos[0].paso}`);
  };

  const ejemplo = elegida && EJEMPLOS.find((e) => e.id === elegida.ejemplo);

  return (
    <div className={estilos.pagina}>
      <header className={estilos.cabeza}>
        <p className={estilos.marca}>[Nombre]</p>
        <Link href="/paso/1" className={estilos.saltar}>
          Ir directo a la herramienta →
        </Link>
      </header>

      <main>
        <section className={estilos.portada}>
          <h1>Decisiones con varios criterios, paso a paso</h1>
          <p>
            Una herramienta para resolver problemas multiobjetivo discretos con AHP y programación de compromiso. Elige qué quieres
            trabajar: te explicamos el tema y te guiamos por los pasos que necesitas.
          </p>
        </section>

        <section aria-labelledby="titulo-temas">
          <h2 id="titulo-temas" className={estilos.subtitulo}>
            ¿Qué quieres trabajar?
          </h2>
          <ul className={estilos.tarjetas}>
            {RUTAS.map((ruta) => (
              <li key={ruta.id}>
                <button type="button" className={estilos.tarjeta} onClick={() => abrir(ruta)} aria-haspopup="dialog">
                  <span className={estilos.tituloTarjeta}>{ruta.titulo}</span>
                  <span className={estilos.resumen}>{ruta.resumen}</span>
                  <span className={estilos.pie}>{ruta.pasos.map((p) => PASOS[p.paso - 1].titulo).join(" → ")}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <dialog
        ref={dialogo}
        className={estilos.dialogo}
        aria-labelledby="titulo-dialogo"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        {elegida && (
          <div className={estilos.contenido}>
            <div className={estilos.cabezaDialogo}>
              <h2 id="titulo-dialogo">{elegida.titulo}</h2>
              <button type="button" autoFocus className={`${ui.boton} ${ui.icono}`} aria-label="Cerrar" onClick={() => dialogo.current?.close()}>
                ✕
              </button>
            </div>
            <h3>¿Qué es?</h3>
            <p>{elegida.queEs}</p>
            <h3>¿Cuándo usarlo?</h3>
            <p>{elegida.cuando}</p>
            <h3>Cómo usarlo</h3>
            <ol className={estilos.pasos}>
              {elegida.pasos.map((p) => (
                <li key={p.paso}>
                  <strong>
                    Paso {p.paso} · {PASOS[p.paso - 1].titulo}.
                  </strong>{" "}
                  {p.hacer}
                </li>
              ))}
            </ol>
            <p className={`${ui.secundario} ${estilos.nota}`}>
              Mientras trabajas, arriba de cada pantalla verás esta guía con lo que toca hacer.
            </p>
            <div className={estilos.acciones}>
              <button type="button" className={`${ui.boton} ${ui.principal}`} onClick={() => empezar(elegida, "ejemplo")}>
                Empezar con el ejemplo: {ejemplo?.titulo}
              </button>
              {modelo.alternativas.length > 0 && (
                <button type="button" className={ui.boton} onClick={() => empezar(elegida)}>
                  Seguir con mi modelo ({modelo.nombre})
                </button>
              )}
              <button type="button" className={ui.boton} onClick={() => empezar(elegida, "vacio")}>
                Empezar en blanco
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
