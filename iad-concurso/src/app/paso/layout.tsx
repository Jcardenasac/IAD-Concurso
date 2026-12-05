import { Acentos } from "@/components/escena/Acentos";
import { Coreografia, Pieza } from "@/components/escena/Coreografia";
import { Footer } from "@/components/layout/Footer";
import { Guia } from "@/components/layout/Guia";
import { Header } from "@/components/layout/Header";
import { Stepper } from "@/components/layout/Stepper";
import estilos from "@/components/layout/layout.module.css";

export default function LayoutPasos({ children }: LayoutProps<"/paso">) {
  return (
    <Coreografia className={estilos.app}>
      <Pieza className={estilos.navegacion}>
        <Header />
        <Stepper />
      </Pieza>
      <Guia />
      <div className={estilos.escena}>
        <Acentos variante="pasos" />
        <div className={estilos.cuerpo}>{children}</div>
      </div>
      <Footer />
    </Coreografia>
  );
}
