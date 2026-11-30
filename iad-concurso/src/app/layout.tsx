import type { Metadata } from "next";
import { Atkinson_Hyperlegible, Crimson_Pro } from "next/font/google";
import "katex/dist/katex.min.css";
import "@/styles/tokens.css";
import { Providers } from "./providers";

const crimsonPro = Crimson_Pro({
  weight: ["500", "600"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-heading",
});

const atkinson = Atkinson_Hyperlegible({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: { default: "[Nombre] · AHP y programación de compromiso", template: "%s · [Nombre]" },
  description:
    "Herramienta para resolver problemas multiobjetivo discretos con AHP y programación de compromiso, paso a paso.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${crimsonPro.variable} ${atkinson.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
