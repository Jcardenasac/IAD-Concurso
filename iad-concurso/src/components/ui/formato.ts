const formatos = new Map<number, Intl.NumberFormat>();

export function formato(valor: number, decimales = 3): string {
  if (!Number.isFinite(valor)) return "—";
  if (!formatos.has(decimales)) {
    formatos.set(decimales, new Intl.NumberFormat("es-CO", { minimumFractionDigits: decimales, maximumFractionDigits: decimales }));
  }
  return formatos.get(decimales)!.format(valor);
}

export function fraccion(valor: number): string {
  if (valor >= 1 - 1e-9) return formato(valor, Number.isInteger(Math.round(valor * 1000) / 1000) ? 0 : 3);
  const inverso = 1 / valor;
  return Math.abs(inverso - Math.round(inverso)) < 1e-6 ? `1/${Math.round(inverso)}` : formato(valor);
}
