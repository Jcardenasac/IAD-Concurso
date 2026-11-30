import { HelpPanel } from "@/components/layout/HelpPanel";
import estilos from "@/components/layout/layout.module.css";
import { PASOS } from "@/components/layout/pasos";

export function PasoEnConstruccion({ numero }: { numero: number }) {
  const paso = PASOS[numero - 1];

  return (
    <>
      <main className={estilos.tarjeta}>
        <h1>
          Paso {paso.numero} · {paso.titulo}
        </h1>
        <p className={estilos.secundario}>Pantalla en construcción.</p>
      </main>
      <HelpPanel>
        <p>{paso.descripcion}</p>
      </HelpPanel>
    </>
  );
}
