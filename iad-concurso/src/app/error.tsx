"use client";

import { descargar } from "@/components/ui/descargar";
import ui from "@/components/ui/ui.module.css";
import { EJEMPLOS } from "@/model/ejemplos";
import { guardarModelo } from "@/model/io-json";
import { CLAVE_RESPALDO, useModelo } from "@/model/store";
import estilos from "./not-found.module.css";

export default function ErrorDeLaApp({ error, retry }: { error: unknown; retry: () => void }) {
  const detalle = error instanceof Error ? error.message : String(error);

  const copiaDelModelo = () => {
    try {
      return guardarModelo(useModelo.getState().modelo);
    } catch {
      return JSON.stringify(useModelo.getState().modelo);
    }
  };

  const restablecer = () => {
    try {
      localStorage.setItem(CLAVE_RESPALDO, copiaDelModelo());
    } catch {}
    useModelo.getState().setModelo(EJEMPLOS[0].modelo);
    retry();
  };

  return (
    <main className={estilos.pagina}>
      <div className={estilos.panel}>
        <h1>Algo salió mal</h1>
        <p>La herramienta no pudo mostrar esta pantalla con el modelo actual. Puede que el modelo tenga datos dañados.</p>
        <p className={ui.secundario}>Detalle técnico: {detalle}</p>
        <div className={ui.barra} style={{ justifyContent: "center" }}>
          <button type="button" className={ui.boton} onClick={() => retry()}>
            Reintentar
          </button>
          <button
            type="button"
            className={ui.boton}
            onClick={() => descargar("modelo-con-error.ahp.json", new Blob([copiaDelModelo()], { type: "application/json" }))}
          >
            Descargar el modelo actual
          </button>
          <button type="button" className={`${ui.boton} ${ui.principal}`} onClick={restablecer}>
            Restablecer con el ejemplo
          </button>
        </div>
      </div>
    </main>
  );
}
