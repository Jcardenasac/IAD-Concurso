"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useRef, useState, type ChangeEvent } from "react";
import { aparecer } from "@/components/escena/movimiento";
import { Aviso } from "@/components/ui/Aviso";
import { puedeReemplazar } from "@/components/ui/confirmar";
import { descargar } from "@/components/ui/descargar";
import ui from "@/components/ui/ui.module.css";
import { EJEMPLOS } from "@/model/ejemplos";
import { abrirModelo, guardarModelo } from "@/model/io-json";
import { CLAVE_RESPALDO, useModelo } from "@/model/store";
import estilos from "./layout.module.css";

function descargarRespaldo() {
  const copia = localStorage.getItem(CLAVE_RESPALDO);
  if (copia) descargar("modelo-danado.json", new Blob([copia], { type: "application/json" }));
}

export function Header() {
  const modelo = useModelo((estado) => estado.modelo);
  const respaldo = useModelo((estado) => estado.respaldo);
  const { renombrar, setModelo, cerrarRespaldo, marcarGuardado } = useModelo.getState();
  const archivo = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");

  const guardar = () => {
    const actual = useModelo.getState().modelo;
    descargar(`${actual.nombre.trim() || "modelo"}.ahp.json`, new Blob([guardarModelo(actual)], { type: "application/json" }));
    marcarGuardado();
  };

  const abrir = async (evento: ChangeEvent<HTMLInputElement>) => {
    const elegido = evento.target.files?.[0];
    evento.target.value = "";
    if (!elegido) return;
    try {
      setModelo(abrirModelo(await elegido.text()));
      setError("");
    } catch (e) {
      setError(`No se pudo abrir "${elegido.name}". ${(e as Error).message}`);
    }
  };

  const cargarEjemplo = (id: string) => {
    const ejemplo = EJEMPLOS.find((e) => e.id === id);
    if (ejemplo && puedeReemplazar(`cargas el ejemplo «${ejemplo.titulo}»`)) setModelo(ejemplo.modelo);
  };

  return (
    <header className={estilos.encabezado}>
      <motion.p className={estilos.marca} variants={aparecer}>
        <Link href="/" className={estilos.marcaEnlace}>
          [Nombre]
        </Link>
      </motion.p>
      <input
        className={estilos.nombreModelo}
        aria-label="Nombre del modelo"
        value={modelo.nombre}
        onChange={(evento) => renombrar(evento.target.value)}
      />
      <motion.div className={estilos.acciones} variants={aparecer}>
        <select className={ui.control} aria-label="Cargar un ejemplo" value="" onChange={(e) => cargarEjemplo(e.target.value)}>
          <option value="" disabled>
            Ejemplos…
          </option>
          {EJEMPLOS.map((e) => (
            <option key={e.id} value={e.id}>
              {e.titulo}
            </option>
          ))}
        </select>
        <button type="button" className={ui.boton} onClick={() => puedeReemplazar("abres otro modelo") && archivo.current?.click()}>
          Abrir
        </button>
        <input ref={archivo} type="file" accept=".json,application/json" hidden onChange={abrir} />
        <button type="button" className={`${ui.boton} ${ui.principal}`} onClick={guardar}>
          Guardar
        </button>
      </motion.div>
      {error && (
        <div className={estilos.errorEncabezado}>
          <Aviso tipo="error">{error}</Aviso>
        </div>
      )}
      {respaldo && (
        <div className={estilos.errorEncabezado}>
          <Aviso tipo="alerta">
            <p>El modelo guardado en este navegador estaba dañado y no se pudo abrir, así que se cargó el ejemplo de la Clase 13.</p>
            <div className={ui.barra}>
              <button type="button" className={`${ui.boton} ${ui.compacto}`} onClick={descargarRespaldo}>
                Descargar la copia dañada
              </button>
              <button type="button" className={`${ui.boton} ${ui.compacto}`} onClick={cerrarRespaldo}>
                Cerrar
              </button>
            </div>
          </Aviso>
        </div>
      )}
    </header>
  );
}
