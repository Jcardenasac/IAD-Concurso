import { recorrer, type NodoJerarquia } from "@/engine/hierarchy";

export function nuevoId(prefijo: string, usados: string[]): string {
  let k = usados.length + 1;
  while (usados.includes(`${prefijo}${k}`)) k++;
  return `${prefijo}${k}`;
}

export function idsDelArbol(raiz: NodoJerarquia): string[] {
  return recorrer(raiz).map((nodo) => nodo.id);
}

export function filtrar(raiz: NodoJerarquia, quedarse: (nodo: NodoJerarquia) => boolean): NodoJerarquia {
  if (!raiz.hijos) return raiz;
  return { ...raiz, hijos: raiz.hijos.filter(quedarse).map((hijo) => filtrar(hijo, quedarse)) };
}

export function editar(raiz: NodoJerarquia, id: string, cambio: (nodo: NodoJerarquia) => NodoJerarquia): NodoJerarquia {
  if (raiz.id === id) return cambio(raiz);
  if (!raiz.hijos) return raiz;
  return { ...raiz, hijos: raiz.hijos.map((hijo) => editar(hijo, id, cambio)) };
}

export function buscar(raiz: NodoJerarquia, id: string): NodoJerarquia | undefined {
  return recorrer(raiz).find((nodo) => nodo.id === id);
}

export function agregarHijo(raiz: NodoJerarquia, padreId: string, hijo: NodoJerarquia): NodoJerarquia {
  return editar(raiz, padreId, (padre) => ({ ...padre, hijos: [...(padre.hijos ?? []), hijo] }));
}

export function mover(raiz: NodoJerarquia, id: string, nuevoPadreId: string): NodoJerarquia {
  const nodo = buscar(raiz, id);
  if (!nodo || recorrer(nodo).some((n) => n.id === nuevoPadreId)) return raiz;
  return agregarHijo(filtrar(raiz, (n) => n.id !== id), nuevoPadreId, nodo);
}
