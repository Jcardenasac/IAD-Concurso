import Link from "next/link";

export default function NoEncontrado() {
  return (
    <main style={{ padding: 48 }}>
      <h1>Página no encontrada</h1>
      <p>La dirección no corresponde a ningún paso de la herramienta.</p>
      <Link href="/paso/1">Ir al paso 1 · Datos</Link>
    </main>
  );
}
