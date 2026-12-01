import { useMemo } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { calcular } from "./calculos";
import { EJEMPLOS } from "./ejemplos";
import type { Modelo } from "./schema";

interface EstadoModelo {
  modelo: Modelo;
  setModelo: (modelo: Modelo) => void;
  cambiar: (parcial: Partial<Modelo>) => void;
  renombrar: (nombre: string) => void;
  ruta: string | null;
  setRuta: (ruta: string | null) => void;
}

export const useModelo = create<EstadoModelo>()(
  persist(
    (set) => ({
      modelo: EJEMPLOS[0].modelo,
      setModelo: (modelo) => set({ modelo }),
      cambiar: (parcial) => set((estado) => ({ modelo: { ...estado.modelo, ...parcial } })),
      renombrar: (nombre) => set((estado) => ({ modelo: { ...estado.modelo, nombre } })),
      ruta: null,
      setRuta: (ruta) => set({ ruta }),
    }),
    {
      name: "iad-modelo-v1",
      skipHydration: true,
      partialize: (estado) => ({ modelo: estado.modelo, ruta: estado.ruta }),
    },
  ),
);

export function useResultado() {
  const modelo = useModelo((estado) => estado.modelo);
  return useMemo(() => calcular(modelo), [modelo]);
}
