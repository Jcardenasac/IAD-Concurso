import type { Juicios, NodoJerarquia } from "@/engine/hierarchy";
import type { Matriz } from "@/engine/saaty";
import type { MetodoPesos } from "@/engine/weights";

export interface Alternativa {
  id: string;
  nombre: string;
}

export interface Criterio {
  id: string;
  nombre: string;
  unidad: string;
  sentido: "max" | "min";
  tipo: "cuantitativo" | "cualitativo";
}

export interface GradoCualitativo {
  etiqueta: string;
  valor: number;
}

export interface Decisor {
  nombre: string;
  alternativas: string[];
  juicios: Juicios;
  juiciosAlternativas: Record<string, Matriz>;
}

export interface Modelo {
  version: 1;
  nombre: string;
  alternativas: Alternativa[];
  criterios: Criterio[];
  escalaCualitativa: GradoCualitativo[];
  matriz: Record<string, Record<string, number | string>>;
  jerarquia: NodoJerarquia;
  juicios: Juicios;
  evaluacionAlternativas: "matriz" | "pareada";
  juiciosAlternativas: Record<string, Matriz>;
  config: {
    metodoPesos: MetodoPesos;
    normalizacionCompromiso: "lineal" | "vectorial" | "suma";
    pesosCompromiso: "ahp" | "directos";
    pesosDirectos: Record<string, number>;
    p: number;
    montecarlo: { corridas: number; semilla: number };
  };
  decisores: Decisor[];
}

export function modeloVacio(): Modelo {
  return {
    version: 1,
    nombre: "Modelo sin nombre",
    alternativas: [],
    criterios: [],
    escalaCualitativa: [
      { etiqueta: "Muchos", valor: 0 },
      { etiqueta: "Significativos", valor: 0.25 },
      { etiqueta: "Moderados", valor: 0.5 },
      { etiqueta: "Pocos", valor: 0.75 },
      { etiqueta: "Insignificantes", valor: 1 },
    ],
    matriz: {},
    jerarquia: { id: "meta", nombre: "Meta", hijos: [] },
    juicios: {},
    evaluacionAlternativas: "matriz",
    juiciosAlternativas: {},
    config: {
      metodoPesos: "vectorPropio",
      normalizacionCompromiso: "lineal",
      pesosCompromiso: "ahp",
      pesosDirectos: {},
      p: 3,
      montecarlo: { corridas: 5000, semilla: 42 },
    },
    decisores: [],
  };
}
