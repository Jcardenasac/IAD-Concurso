"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import ui from "@/components/ui/ui.module.css";
import estilos from "./layout.module.css";
import { PASOS } from "./pasos";

// Qué llenar en cada paso, en el orden en que se hace. Índice = número de paso − 1.
const INSTRUCCIONES: string[][] = [
  [
    "Pon un nombre al modelo en el campo de arriba.",
    "Usa «+ Alternativa» y «+ Criterio» para armar la tabla, o «Importar CSV/Excel» para cargarla (descarga la plantilla CSV si no sabes el formato).",
    "En cada criterio llena la unidad, el sentido (Máx si más es mejor, Mín si menos es mejor) y el tipo (Cuantitativo o Cualitativo).",
    "Escribe el valor de cada alternativa en cada criterio. En los cualitativos elige una etiqueta; puedes editar sus valores en «Escala cualitativa».",
    "Corrige las celdas marcadas en rojo. Cuando aparezca «Datos válidos», sigue al paso 2.",
  ],
  [
    "Escribe la meta, es decir, la decisión que quieres tomar.",
    "Agrupa con «+ Criterio» y «+ Subcriterio» (por ejemplo: Económico, Técnico, Ambiental).",
    "Con «+ Hoja» crea las hojas y elige en cada una la columna de la matriz que mide.",
    "Usa el menú «Mover a…» para cambiar un nodo de grupo, y × para eliminarlo.",
    "Cada columna debe quedar en exactamente una hoja. Cuando aparezca «Jerarquía válida», sigue.",
  ],
  [
    "Elige una pestaña: hay una por cada nodo con 2 hijos o más.",
    "En cada par mueve el deslizador hacia el elemento más importante. Debajo verás el juicio en palabras (escala de Saaty 1–9).",
    "Revisa la consistencia: si RC > 0,10, usa «Ir al juicio» y ajusta los juicios sugeridos.",
    "Elige el método de pesos (Aproximado, Vector propio o Media geométrica) y cómo evaluar las alternativas.",
    "Opcional, AHP grupal: guarda los juicios de cada decisor con su nombre y combínalos por media geométrica.",
  ],
  [
    "Aquí no hay que llenar nada: el paso calcula la normalización con tus datos.",
    "Cambia entre «1 · Mín–máx (Z′)» y «2 · Suma = 1 (P)» para ver cada tabla.",
    "El gráfico de perfil compara las alternativas criterio por criterio.",
    "Revisa el aviso de dominancia: una alternativa dominada nunca debería ser la elegida.",
  ],
  [
    "Mira las tarjetas: mejor alternativa, su calificación, su ventaja sobre la segunda y cuántas están dominadas.",
    "En el gráfico de barras, cada tramo es lo que aporta un criterio a la calificación.",
    "Si la ventaja sobre la segunda es menor que 0,02, el resultado es frágil: revísalo en el paso 7.",
  ],
  [
    "Elige los pesos: «Tomados de AHP» o «Ingreso directo» (en este caso deben sumar 1).",
    "Elige la normalización: Lineal, Vectorial o Por suma.",
    "Escribe el valor de p (1 o más) para la métrica Lp.",
    "Compara en la tabla y en el gráfico los puestos de AHP con los de L1, L2 y L∞. En las distancias, menor es mejor.",
  ],
  [
    "Elige el nivel (nodo padre) y el criterio cuyo peso quieres mover.",
    "Mueve el deslizador «Peso local»: los otros pesos se reajustan solos y el ranking se actualiza.",
    "Las líneas ámbar marcan los pesos donde cambia el ganador.",
    "En Montecarlo escribe el número de corridas y una semilla, y pulsa «Simular».",
  ],
  [
    "Lee la alternativa recomendada y las evidencias que la respaldan.",
    "Si aparece un aviso ámbar, los métodos no coinciden: revisa los juicios del paso 3.",
    "Exporta el modelo (.ahp.json), Excel, los CSV o el reporte imprimible para guardarlo como PDF.",
  ],
];

export function GuiaPaso() {
  const pathname = usePathname();
  const dialogo = useRef<HTMLDialogElement>(null);
  const paso = PASOS.find((p) => p.ruta === pathname);

  useEffect(() => {
    if (paso && !dialogo.current?.open) dialogo.current?.showModal();
  }, [paso]);

  if (!paso) return null;
  const cerrar = () => dialogo.current?.close();

  return (
    <>
      <dialog
        ref={dialogo}
        className={ui.modal}
        aria-labelledby="titulo-guia-paso"
        onClick={(e) => e.target === e.currentTarget && cerrar()}
      >
        <div className={ui.modalContenido}>
          <div className={ui.modalCabeza}>
            <div>
              <p className={ui.modalEtiqueta}>
                Paso {paso.numero} de {PASOS.length}
              </p>
              <h2 id="titulo-guia-paso">{paso.titulo}</h2>
            </div>
            <button type="button" className={`${ui.boton} ${ui.icono}`} aria-label="Cerrar" onClick={cerrar}>
              ✕
            </button>
          </div>
          <div className={ui.modalProgreso} aria-hidden="true">
            {PASOS.map((p) => (
              <span
                key={p.numero}
                className={p.numero === paso.numero ? ui.actual : p.numero < paso.numero ? ui.hecho : undefined}
              />
            ))}
          </div>
          <h3>De qué se trata</h3>
          <p>{paso.descripcion}</p>
          <h3>Qué hacer</h3>
          <ol className={ui.modalLista}>
            {INSTRUCCIONES[paso.numero - 1].map((texto) => (
              <li key={texto}>{texto}</li>
            ))}
          </ol>
          <p className={ui.modalNota}>Puedes volver a abrir esta guía con el botón «Guía del paso».</p>
          <div className={ui.modalAcciones}>
            <button type="button" className={`${ui.boton} ${ui.principal}`} onClick={cerrar} autoFocus>
              Entendido
            </button>
          </div>
        </div>
      </dialog>
      <button
        type="button"
        className={`${ui.boton} ${ui.principal} ${estilos.botonGuia}`}
        onClick={() => dialogo.current?.showModal()}
      >
        Guía del paso
      </button>
    </>
  );
}
