import { Footer } from "@/components/layout/Footer";
import { Guia } from "@/components/layout/Guia";
import { Header } from "@/components/layout/Header";
import { Stepper } from "@/components/layout/Stepper";
import estilos from "@/components/layout/layout.module.css";

export default function LayoutPasos({ children }: LayoutProps<"/paso">) {
  return (
    <div className={estilos.app}>
      <Header />
      <Stepper />
      <Guia />
      <div className={estilos.cuerpo}>{children}</div>
      <Footer />
    </div>
  );
}
