import { create } from "zustand";
import { persist } from "zustand/middleware";
import { modeloVacio, type Modelo } from "./schema";

interface EstadoModelo {
  modelo: Modelo;
  setModelo: (modelo: Modelo) => void;
  renombrar: (nombre: string) => void;
}

export const useModelo = create<EstadoModelo>()(
  persist(
    (set) => ({
      modelo: modeloVacio(),
      setModelo: (modelo) => set({ modelo }),
      renombrar: (nombre) => set((estado) => ({ modelo: { ...estado.modelo, nombre } })),
    }),
    {
      name: "iad-modelo",
      skipHydration: true,
      partialize: (estado) => ({ modelo: estado.modelo }),
    },
  ),
);
