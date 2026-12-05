import Link from "next/link";
import estilos from "./not-found.module.css";

export default function NoEncontrado() {
  return (
    <main className={estilos.pagina}>
      <div className={estilos.panel}>
        <h1>Página no encontrada</h1>
        <p>La dirección no corresponde a ningún paso de la herramienta.</p>
        <Link href="/" className={estilos.enlace}>
          Ir al inicio
        </Link>
      </div>
    </main>
  );
}
