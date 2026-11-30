export interface Paso {
  numero: number;
  titulo: string;
  ruta: string;
  descripcion: string;
}

export const PASOS: Paso[] = [
  ["Datos", "Matriz de alternativas × criterios, con la unidad, el sentido y el tipo de cada criterio."],
  ["Jerarquía", "Meta, criterios y subcriterios. Cada hoja apunta a una columna de la matriz."],
  ["Pesos", "Comparaciones pareadas con la escala de Saaty y la consistencia de los juicios."],
  ["Normalizar", "Mín–máx y suma = 1, para que los criterios se puedan comparar entre sí."],
  ["Resultados AHP", "Calificación global de cada alternativa y aporte de cada criterio."],
  ["Compromiso", "Distancia de cada alternativa al ideal con las métricas L1, L2, L∞ y Lp."],
  ["Sensibilidad", "Cómo cambia el ranking al mover un peso, y Montecarlo de pesos."],
  ["Decisión", "Recomendación final con sus evidencias y exportación de resultados."],
].map(([titulo, descripcion], i) => ({ numero: i + 1, titulo, ruta: `/paso/${i + 1}`, descripcion }));
