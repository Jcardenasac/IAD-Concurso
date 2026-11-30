export function descargar(nombre: string, contenido: Blob | string) {
  const enlace = document.createElement("a");
  enlace.href = typeof contenido === "string" ? contenido : URL.createObjectURL(contenido);
  enlace.download = nombre;
  enlace.click();
  if (typeof contenido !== "string") URL.revokeObjectURL(enlace.href);
}
