import { useModelo } from "@/model/store";

export function puedeReemplazar(accion: string): boolean {
  const { modelo, sinGuardar } = useModelo.getState();
  if (!sinGuardar) return true;
  return window.confirm(
    `«${modelo.nombre}» tiene cambios sin guardar. Si ${accion}, se reemplaza y esos cambios se pierden.\n\nCancela y usa «Guardar» si quieres conservarlo. ¿Continuar?`,
  );
}
