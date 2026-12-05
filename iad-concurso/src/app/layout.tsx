import type { Metadata } from "next";
import { Atkinson_Hyperlegible, Saira } from "next/font/google";
import "katex/dist/katex.min.css";
import "@/styles/tokens.css";
import { Escenario } from "@/components/escena/Escenario";
import { Providers } from "./providers";

const saira = Saira({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-heading",
});

const atkinson = Atkinson_Hyperlegible({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: { default: "ParetoX · AHP y programación de compromiso", template: "%s · [Nombre]" },
  description:
    "Herramienta para resolver problemas multiobjetivo discretos con AHP y programación de compromiso, paso a paso.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${saira.variable} ${atkinson.variable}`}>
      <body>
        <Escenario>
          <Providers>{children}</Providers>
        </Escenario>
      </body>
    </html>
  );
}
