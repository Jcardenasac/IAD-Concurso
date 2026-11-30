import { consistencia, type Consistencia } from "./consistency";
import type { Matriz } from "./saaty";
import { calcularPesos, type MetodoPesos } from "./weights";

export interface NodoJerarquia {
  id: string;
  nombre?: string;
  criterio?: string;
  hijos?: NodoJerarquia[];
}

export interface Juicio {
  orden: string[];
  valores: Matriz;
}

export type Juicios = Record<string, Juicio>;

export interface PesosLocales {
  pesos: Record<string, number>;
  consistencia: Record<string, Consistencia>;
}

function juicioCompleto(juicio: Juicio | undefined, ids: string[]): juicio is Juicio {
  if (!juicio || juicio.orden.length !== ids.length || juicio.valores.length !== ids.length) return false;
  return (
    ids.every((id) => juicio.orden.includes(id)) &&
    juicio.valores.every((fila) => fila.length === ids.length && fila.every((v) => Number.isFinite(v) && v > 0))
  );
}

export function pesosLocales(jerarquia: NodoJerarquia, juicios: Juicios, metodo: MetodoPesos): PesosLocales {
  const pesos: Record<string, number> = { [jerarquia.id]: 1 };
  const consistenciaPorNodo: Record<string, Consistencia> = {};
  const visitar = (nodo: NodoJerarquia) => {
    const hijos = nodo.hijos ?? [];
    if (hijos.length === 1) pesos[hijos[0].id] = 1;
    if (hijos.length >= 2) {
      const juicio = juicios[nodo.id];
      if (!juicioCompleto(juicio, hijos.map((h) => h.id))) {
        throw new Error(`Faltan juicios completos en el nodo "${nodo.nombre ?? nodo.id}".`);
      }
      const w = calcularPesos(juicio.valores, metodo);
      juicio.orden.forEach((id, i) => {
        pesos[id] = w[i];
      });
      consistenciaPorNodo[nodo.id] = consistencia(juicio.valores);
    }
    hijos.forEach(visitar);
  };
  visitar(jerarquia);
  return { pesos, consistencia: consistenciaPorNodo };
}

export function pesosGlobales(jerarquia: NodoJerarquia, locales: Record<string, number>): Record<string, number> {
  const globales: Record<string, number> = {};
  const visitar = (nodo: NodoJerarquia, acumulado: number) => {
    const peso = acumulado * locales[nodo.id];
    if (!nodo.hijos?.length) {
      globales[nodo.id] = peso;
      return;
    }
    nodo.hijos.forEach((hijo) => visitar(hijo, peso));
  };
  visitar(jerarquia, 1);
  return globales;
}
