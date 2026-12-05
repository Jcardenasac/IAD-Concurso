# ParetoX — Herramienta AHP y programación de compromiso
**Concurso de herramientas · Opción 3 · Introducción al Análisis de Decisiones**
Facultad de Minas, Universidad Nacional de Colombia, sede Medellín.

---

## ¿Qué es?

ParetoX es una aplicación web que guía al usuario por el método AHP de Saaty para problemas de decisión multiobjetivo discretos, y contrasta el resultado con programación de compromiso (distancias L₁, L₂, L∞ y Lp). No requiere instalación: corre directamente en el navegador y el modelo se guarda en el propio equipo.

**Acceso:** https://iad-concurso-nu.vercel.app

---

## ¿Qué puede hacer un usuario?

Desde la página de inicio el usuario elige el flujo que necesita: ranking con AHP, solo programación de compromiso, análisis de sensibilidad, AHP grupal o el recorrido completo de los 8 pasos. Cada opción explica el método, cuándo usarlo y qué hacer en cada pantalla.

### Los 8 pasos

| Paso | Qué se hace |
|---|---|
| **1 · Datos** | Construir la matriz de alternativas × criterios. Cada criterio tiene unidad, sentido (Máx o Mín) y tipo (cuantitativo o cualitativo). Se puede escribir a mano, importar desde CSV o Excel o descargar la plantilla. |
| **2 · Jerarquía** | Organizar los criterios bajo la meta en uno o más niveles. Se pueden agregar grupos de criterios, cambiar nombres y mover nodos. |
| **3 · Pesos** | Comparar de a pares los criterios de cada grupo con el deslizador de Saaty (escala 1–9). La matriz recíproca se completa sola. Se calculan los pesos por tres métodos (aproximado, vector propio, media geométrica), se muestra el RC y se señalan los juicios más inconsistentes si RC > 0,10. También soporta AHP grupal (varios decisores con media geométrica). |
| **4 · Normalizar** | Ver la tabla Z′ (mín–máx) y P (suma = 1), el perfil de las alternativas en un gráfico de líneas y las alternativas dominadas. |
| **5 · Resultados AHP** | Ranking con la calificación global de cada alternativa y el aporte de cada criterio en un gráfico de barras apiladas. |
| **6 · Compromiso** | Calcular las distancias L₁, L₂, L∞ y Lp al ideal. Los pesos se pueden tomar de AHP o ingresar directamente. Se muestra el conjunto compromiso y el gráfico de cambio de puestos entre métodos. |
| **7 · Sensibilidad** | Mover interactivamente el peso de un criterio y ver en qué valor cambia el ganador. También incluye simulación de Montecarlo con semilla configurable. |
| **8 · Decisión** | Recomendación final con evidencias de todos los métodos, aviso si no coinciden, y exportación a `.ahp.json`, Excel, CSV, PNG y reporte PDF. |

---

## Estado actual

- **Funcionalidad completa:** los 8 pasos operativos, AHP grupal, importación CSV/Excel, exportación completa y reporte imprimible.
- **Dos ejemplos precargados:** planificación de una región (Clase 13, 6 × 6) y selección de vehículos (10 × 8).
- **Motor validado:** 66 pruebas automáticas que reproducen los valores de la Clase 13 con tolerancia 10⁻³, incluyendo pesos, RC, L₁, L₂, L∞ y puntos de cambio del análisis de sensibilidad.
- **Sin instalación:** aplicación desplegada en Vercel, lista para usar.

### Fórmulas implementadas

Los tres métodos de pesos son el **aproximado** (normalizar columnas y promediar filas), el **vector propio principal** (iteración de potencias, tolerancia 10⁻¹⁰) y la **media geométrica** de filas. La consistencia se mide con IC = (λmáx − n) / (n − 1) y RC = IC / IA. Para compromiso, la brecha de cada alternativa es d = (ideal − x) / (ideal − anti-ideal), y la distancia ponderada al ideal es Lp(j) = (Σᵢ (wᵢ dᵢⱼ)ᵖ)^(1/p).

---

## Tecnologías

Next.js 16 · React 19 · TypeScript · Zustand · Apache ECharts · KaTeX · PapaParse · ExcelJS · Vitest. Todo el cálculo corre en el navegador; no hay servidor de base de datos ni variables de entorno.
