import { useMemo } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { calcular } from "./calculos";
import { EJEMPLOS } from "./ejemplos";
import { leerModelo } from "./io-json";
import type { Modelo } from "./schema";

export const CLAVE_MODELO = "iad-modelo-v1";
export const CLAVE_RESPALDO = "iad-modelo-respaldo";

interface EstadoModelo {
  modelo: Modelo;
  setModelo: (modelo: Modelo) => void;
  cambiar: (parcial: Partial<Modelo>) => void;
  renombrar: (nombre: string) => void;
  ruta: string | null;
  setRuta: (ruta: string | null) => void;
  respaldo: boolean;
  cerrarRespaldo: () => void;
  sinGuardar: boolean;
  marcarGuardado: () => void;
}

function guardarRespaldo(dato: unknown) {
  try {
    localStorage.setItem(CLAVE_RESPALDO, JSON.stringify(dato));
  } catch {
    return;
  }
}

export const useModelo = create<EstadoModelo>()(
  persist(
    (set) => ({
      modelo: EJEMPLOS[0].modelo,
      setModelo: (modelo) => set({ modelo, sinGuardar: false }),
      cambiar: (parcial) => set((estado) => ({ modelo: { ...estado.modelo, ...parcial }, sinGuardar: true })),
      renombrar: (nombre) => set((estado) => ({ modelo: { ...estado.modelo, nombre }, sinGuardar: true })),
      ruta: null,
      setRuta: (ruta) => set({ ruta }),
      respaldo: false,
      cerrarRespaldo: () => set({ respaldo: false }),
      sinGuardar: false,
      marcarGuardado: () => set({ sinGuardar: false }),
    }),
    {
      name: CLAVE_MODELO,
      version: 1,
      skipHydration: true,
      partialize: (estado) => ({ modelo: estado.modelo, ruta: estado.ruta, respaldo: estado.respaldo, sinGuardar: estado.sinGuardar }),
      migrate: (persistido) => persistido,
      merge: (persistido, actual) => {
        const dato = (persistido ?? {}) as { modelo?: unknown; ruta?: unknown; respaldo?: unknown; sinGuardar?: unknown };
        if (dato.modelo === undefined) return actual;
        try {
          return {
            ...actual,
            modelo: leerModelo(dato.modelo),
            ruta: typeof dato.ruta === "string" ? dato.ruta : null,
            respaldo: dato.respaldo === true,
            sinGuardar: dato.sinGuardar !== false,
          };
        } catch {
          guardarRespaldo(dato.modelo);
          return { ...actual, respaldo: true };
        }
      },
    },
  ),
);

export function useResultado() {
  const modelo = useModelo((estado) => estado.modelo);
  return useMemo(() => calcular(modelo), [modelo]);
}
