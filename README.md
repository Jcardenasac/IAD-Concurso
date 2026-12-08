# ParetoX · Herramienta AHP y programación de compromiso

Herramienta web para decidir entre alternativas con varios criterios: arma la matriz de decisión, construye la jerarquía, hace las comparaciones pareadas de Saaty, calcula el ranking AHP, lo contrasta con programación de compromiso (L1, L2, L∞ y Lp) y revisa qué tan estable es la decisión con análisis de sensibilidad y Montecarlo.

Concurso de herramientas · Opción 3 · Introducción al Análisis de Decisiones, Facultad de Minas, Universidad Nacional de Colombia, sede Medellín.

- **Usar en línea:** https://iad-concurso-nu.vercel.app
- **Repositorio:** https://github.com/Jcardenasac/IAD-Concurso
- **Documento de trabajo del equipo:** https://docs.google.com/document/d/18FZzyPFTq2aT3Ma09xzm5nMktO29WJvWGDEbMBd8UkU/edit?usp=sharing

No hay que instalar nada ni escribir código: todo se hace desde el navegador y el modelo se guarda solo en el equipo de quien lo usa.

## Contenido

1. [Qué hace](#qué-hace)
2. [Cómo correrlo localmente](#cómo-correrlo-localmente)
3. [Métodos implementados](#métodos-implementados)
4. [Resultados de validación](#resultados-de-validación)
5. [Créditos y licencias](#créditos-y-licencias)
6. [Referencias](#referencias)
7. [Declaración de uso de IA](#declaración-de-uso-de-ia)
8. [Autorización de uso](#autorización-de-uso)
9. [Integrantes](#integrantes)

## Qué hace

Al entrar, la página de inicio pregunta qué se quiere trabajar: ranking con AHP, programación de compromiso, sensibilidad y Montecarlo, AHP grupal o el análisis completo. Cada opción abre una ventana que explica el tema, cuándo usarlo y cómo, y permite empezar con un ejemplo, con el modelo propio o en blanco. Desde ahí, arriba de cada pantalla aparece una guía con los pasos de ese tema y lo que toca hacer en el paso actual.

La herramienta organiza el análisis en 8 pasos. Un paso se habilita cuando los anteriores no tienen errores.

| Paso | Qué se hace |
|---|---|
| 1 · Datos | Matriz de alternativas × criterios, editable, sin límite de tamaño. Cada criterio tiene unidad, sentido (máx o mín) y tipo (cuantitativo o cualitativo con escala propia). Importa CSV o Excel y descarga la plantilla. |
| 2 · Jerarquía | Meta, criterios y subcriterios en varios niveles. Se agregan, renombran y mueven nodos. |
| 3 · Pesos | Comparaciones pareadas con deslizador y texto de la escala de Saaty. La matriz recíproca se completa sola. Pesos por tres métodos, IC y RC, y aviso de los juicios más inconsistentes si RC > 0,10. AHP grupal con varios decisores. |
| 4 · Normalizar | Mín–máx y suma = 1. Detecta las alternativas dominadas. |
| 5 · Resultados AHP | Calificación global, ranking y aporte de cada criterio, en tabla y gráficos. |
| 6 · Compromiso | Pesos de AHP o directos, ideal y anti-ideal, normalización lineal, vectorial o por suma, L1, L2, L∞ y Lp, y conjunto compromiso. |
| 7 · Sensibilidad | Al mover un peso, los demás se reajustan en proporción; se marcan los pesos donde cambia el ganador. Montecarlo de pesos con semilla. |
| 8 · Decisión | Recomendación con sus evidencias, aviso si los métodos no coinciden, y exportación a `.ahp.json`, Excel, CSV, PNG y reporte imprimible (PDF). |

Trae dos modelos de ejemplo: el de la Clase 13 (planificación de una región, 6 × 6) y uno de selección de vehículos (10 × 8, con una alternativa dominada y un nodo con RC > 0,10). Cada término técnico tiene un botón ⓘ con su explicación, y cada paso tiene un panel de ayuda con sus fórmulas.

## Cómo correrlo localmente

Necesita Node.js 20.9 o superior. La aplicación está en la carpeta `iad-concurso/`.

```bash
cd iad-concurso
npm install
npm run dev      # http://localhost:3000
npm test         # pruebas del motor (Vitest)
npm run lint     # ESLint
npm run build    # compilación de producción
```

**Publicación:** el proyecto de Vercel está conectado al repositorio con *Root Directory* = `iad-concurso`. Cada `git push` a `main` ejecuta `next build` y publica la nueva versión.

**Estructura:**

```
iad-concurso/
├── src/
│   ├── app/          # Rutas de Next.js (inicio, /paso/1 a /paso/8, /reporte)
│   ├── components/   # Componentes React (steps, layout, ui, charts, escena)
│   ├── engine/       # Motor de cálculo puro (TypeScript, sin librerías numéricas)
│   ├── model/        # Esquema, store global, lectura y escritura de archivos
│   └── styles/       # tokens.css: variables de diseño globales
├── tests/            # Pruebas de Vitest
└── public/ejemplos/  # Modelos de ejemplo y plantilla CSV
```

La documentación técnica completa está en [`docs/arquitectura.md`](docs/arquitectura.md).

## Métodos implementados

Notación: $a_{ij}$ es un juicio de Saaty, $w$ es el vector de pesos, $x_{ij}$ es el valor de la alternativa $j$ en el criterio $i$, y $n$ es el número de elementos comparados.

**Escala de Saaty.** Va de 1 a 9; el deslizador de −8 a 8 se traduce a $a_{ij} = pos + 1$ o $1/(|pos| + 1)$. La matriz se completa con $a_{ji} = 1/a_{ij}$ y $a_{ii} = 1$.

**Pesos** (`weights.ts`):

- **Aproximado (método de la clase):** $w_i = \frac{1}{n}\sum_j \frac{a_{ij}}{\sum_k a_{kj}}$
- **Vector propio principal:** $A w = \lambda_{\max} w$. Se calcula por iteración de potencias hasta que $\max|\Delta w| < 10^{-10}$, y $\lambda_{\max} = \frac{1}{n}\sum_i \frac{(Aw)_i}{w_i}$.
- **Media geométrica:** $w_i \propto \left(\prod_j a_{ij}\right)^{1/n}$

**Consistencia** (`consistency.ts`): $IC = \frac{\lambda_{\max} - n}{n - 1}$ y $RC = \frac{IC}{IA_n}$, con los índices aleatorios de Saaty $IA = 0;\ 0;\ 0{,}58;\ 0{,}90;\ 1{,}12;\ 1{,}24;\ 1{,}32;\ 1{,}41;\ 1{,}45;\ 1{,}49$. Para $n > 10$ se usa 1,49 y se avisa. Los juicios se aceptan si $RC \le 0{,}10$. Si no, se señalan los 3 juicios con mayor $|\ln(a_{ij} w_j / w_i)|$ y se sugiere el valor $w_i / w_j$.

**Jerarquía** (`hierarchy.ts`): el peso global de una hoja es el producto de los pesos locales desde la meta. Un nodo con un solo hijo le da peso 1.

**Normalización para AHP** (`normalize.ts`):

1. Mín–máx: $z' = \frac{z - \min}{\max - \min}$. En los criterios de mínimo, $z = -x$. Los criterios cualitativos se convierten con su escala.
2. Suma = 1: $p_{ij} = z'_{ij} / \sum_j z'_{ij}$

La función `leerNumero` acepta tanto coma como punto como separador decimal y formatos como `1.234,5` o `1,234.5`. Rechaza valores ambiguos como `1.500` y pide al usuario que aclare.

**Calificación AHP** (`ahp.ts`): $C_j = \sum_i w_i\, p_{ij}$. El aporte del criterio $i$ es $w_i\, p_{ij}$. Si las alternativas se evalúan por comparaciones pareadas, cada columna de $P$ es el vector de pesos de esa matriz.

**Dominancia** (`dominance.ts`): $A_k$ domina a $A_j$ si $z'_{ik} \ge z'_{ij}$ en todos los criterios y es mayor en al menos uno.

**Programación de compromiso** (`compromise.ts`):

- Brecha lineal: $d_{ij} = \frac{\text{ideal}_i - x_{ij}}{\text{ideal}_i - \text{anti}_i}$, donde el ideal es el mejor valor según el sentido y el anti-ideal el peor.
- Con normalización vectorial ($v = x / \lVert x \rVert$) o por suma ($v = x / \sum x$), la brecha es $|\text{ideal}_v - v|$ sobre los valores normalizados. La normalización por suma se bloquea si algún criterio tiene valores negativos.
- Distancias: $L_p(j) = \left(\sum_i (w_i\, d_{ij})^p\right)^{1/p}$ y $L_\infty(j) = \max_i w_i\, d_{ij}$. La norma Lp se calcula de forma numericamente estable (escalando por el máximo) para que $p$ grande converja a $L_\infty$ sin desbordamiento. Menor es mejor.
- **Conjunto compromiso:** las alternativas que quedan primeras en L1, L2 o L∞.

**Sensibilidad** (`sensitivity.ts`):

- Al poner el peso local $w_k$ en $t$, los hermanos se reajustan con $w'_i = w_i \frac{1 - t}{1 - w_k}$, y se recalculan los pesos globales.
- Los puntos donde cambia el ganador se buscan en una malla de 101 valores de $t$ y se refinan por bisección hasta $10^{-4}$. Si hay varios cambios en un mismo tramo de la malla, todos se detectan.

**Montecarlo** (`random.ts`, `montecarlo.ts`):

- Pesos uniformes en el símplex: $e_i = -\ln u_i$ y $w = e / \sum e$, que es una Dirichlet(1, …, 1).
- Los números $u_i$ salen del generador `mulberry32` con la semilla que elige el usuario, así que la misma semilla da el mismo resultado.
- Se reporta el % de corridas en que cada alternativa queda primera y su puesto promedio. Corre en un *Web Worker* para no congelar la página.

**AHP grupal** (`group.ts`): con $K$ decisores, cada celda se combina con la media geométrica $a_{ij} = \left(\prod_k a_{ij}^{(k)}\right)^{1/K}$. Así la matriz sigue siendo recíproca. Los juicios de cada decisor se guardan en el modelo o se agregan desde su archivo `.ahp.json`.

**Validaciones** (`validate.ts`): todos los mensajes salen en español junto al campo. Se revisan:

- celdas vacías, no numéricas o con valores ambiguos (como `1.500`);
- etiquetas que no están en la escala cualitativa;
- menos de 2 alternativas o criterios;
- nombres de nodos repetidos en la jerarquía;
- hojas de la jerarquía sin criterio asignado;
- normalización por suma con valores negativos;
- pesos directos que no suman 1 (con botón "Normalizar");
- $p < 1$;
- corridas fuera de 100 a 100 000;
- CSV con encabezados repetidos o filas de largo distinto.

## Resultados de validación

`npm test` corre 66 pruebas en 14 archivos, y todas pasan. Queda pendiente el Caso C, que espera los datos del equipo. El paso 8 de la herramienta vuelve a correr la validación de la Clase 13 en vivo.

### Caso A · Clase 13, planificación de una región

Usa la matriz de la diapositiva 34, el método aproximado y la normalización lineal. La tolerancia es 10⁻³, salvo los cambios de ganador, que usan 2 × 10⁻³.

| Prueba | Esperado (clase) | Obtenido | ✓ |
|---|---|---|---|
| Pesos aproximados, meta | 0,3661 · 0,5321 · 0,1018 | 0,3661 · 0,5321 · 0,1018 | ✓ |
| Pesos aproximados, Económico | 0,7513 · 0,1497 · 0,0991 | 0,7513 · 0,1497 · 0,0991 | ✓ |
| Pesos aproximados, Ambiental | 0,8333 · 0,1667 | 0,8333 · 0,1667 | ✓ |
| Vector propio, meta | 0,3643 · 0,5368 · 0,0989 | 0,3643 · 0,5368 · 0,0989 | ✓ |
| λmáx · IC · RC, meta | 3,0940 · 0,0470 · 0,0810 | 3,0940 · 0,0470 · 0,0810 | ✓ |
| Vector propio, Económico (RC) | 0,7604 · 0,1441 · 0,0955 (0,0692) | 0,7604 · 0,1441 · 0,0955 (0,0692) | ✓ |
| Media geométrica, meta | 0,3643 · 0,5368 · 0,0989 | 0,3643 · 0,5368 · 0,0989 | ✓ |
| Pesos globales | 0,2750 · 0,0548 · 0,0363 · 0,4435 · 0,0887 · 0,1018 | 0,2750 · 0,0548 · 0,0363 · 0,4435 · 0,0887 · 0,1018 | ✓ |
| Z′ mín–máx, fila A2 | 0,8000 · 0,4444 · 0,5714 · 0,3636 · 0,3000 · 0 | 0,8000 · 0,4444 · 0,5714 · 0,3636 · 0,3000 · 0 | ✓ |
| C_AHP (A1 … A6) | 0,1099 · 0,1304 · 0,1888 · 0,1974 · 0,2041 · 0,1694 | 0,1099 · 0,1304 · 0,1888 · 0,1974 · 0,2041 · 0,1694 | ✓ |
| Orden AHP | A5, A4, A3, A6, A2, A1 | A5, A4, A3, A6, A2, A1 | ✓ |
| Dominadas | ninguna | ninguna | ✓ |
| L1 | 0,6447 · 0,5470 · 0,3409 · 0,3198 · 0,3028 · 0,3973 | 0,6447 · 0,5470 · 0,3409 · 0,3198 · 0,3028 · 0,3973 | ✓ |
| L2 | 0,4601 · 0,3131 · 0,1666 · 0,1726 · 0,2025 · 0,2875 | 0,4601 · 0,3131 · 0,1666 · 0,1726 · 0,2025 · 0,2875 | ✓ |
| L∞ | 0,4435 · 0,2822 · 0,1209 · 0,1209 · 0,1925 · 0,2750 | 0,4435 · 0,2822 · 0,1209 · 0,1209 · 0,1925 · 0,2750 | ✓ |
| Conjunto compromiso | {A3, A4, A5} | {A3, A4, A5} | ✓ |
| Cambios de ganador al mover el peso Ambiental | 0,178 (A1→A4) · 0,365 (A4→A5) · 0,734 (A5→A6) | 0,1777 · 0,3646 · 0,7342 | ✓ |

### Caso B · Matrices consistentes

- La matriz 4 × 4 de unos da pesos de 0,25 y RC = 0.
- Con $a_{ij} = w_i / w_j$ y $w = (0{,}5;\ 0{,}3;\ 0{,}2)$, los tres métodos recuperan $w$ y RC < 10⁻⁹. ✓

### Caso C · Segundo ejemplo de la clase

Pendiente: la prueba está creada como `it.todo` y espera los datos.

### Caso D · Compromiso calculado a mano

A = (10, 5), B = (6, 9) y C = (8, 7); ambos criterios son de máximo y los pesos son 0,5 y 0,5.

| Métrica | Esperado (A · B · C) | Obtenido | ✓ |
|---|---|---|---|
| L1 | 0,5 · 0,5 · 0,5 | 0,5000 · 0,5000 · 0,5000 | ✓ |
| L2 | 0,5 · 0,5 · 0,3536 | 0,5000 · 0,5000 · 0,3536 | ✓ |
| L∞ | 0,5 · 0,5 · 0,25 | 0,5000 · 0,5000 · 0,2500 | ✓ |

### Otras pruebas

- **Archivos:** guardar y volver a abrir un `.ahp.json` da el mismo modelo. Leer la plantilla CSV da la matriz correcta, también con `;` y coma decimal.
- **Montecarlo:** la misma semilla da el mismo resultado, y los porcentajes suman 100.
- **AHP grupal:** la combinación de juicios da la media geométrica y la matriz sigue siendo recíproca. Dos decisores con los juicios de la Clase 13 reproducen el mismo ranking.
- **Ejemplo 10 × 8:** carga sin errores. V07 queda dominada (por V01 y por V05) y el nodo Económico tiene RC > 0,10.

## Créditos y licencias

El código de esta herramienta se publica con licencia MIT (ver [`LICENSE`](LICENSE)). Usa estas librerías:

| Librería | Versión | Autor | Licencia |
|---|---|---|---|
| [Next.js](https://nextjs.org) | 16.4.6 | Vercel | MIT |
| [React](https://react.dev) | 19.3.0 | Meta Platforms | MIT |
| [Zustand](https://github.com/pmndrs/zustand) | 5.1.0 | Poimandres | MIT |
| [Apache ECharts](https://echarts.apache.org) | 6.1.0 | The Apache Software Foundation | Apache-2.0 |
| [KaTeX](https://katex.org) | 0.19.1 | Khan Academy y colaboradores | MIT |
| [PapaParse](https://www.papaparse.com) | 5.7.1 | Matthew Holt | MIT |
| [ExcelJS](https://github.com/exceljs/exceljs) | 4.4.0 | Guyon Roche y colaboradores | MIT |
| [Motion](https://motion.dev) | 14.14.0 | Matt Perry y colaboradores | MIT |
| [TypeScript](https://www.typescriptlang.org) | 5.9.3 | Microsoft | Apache-2.0 |
| [Vitest](https://vitest.dev) | 5.1.2 | VoidZero y colaboradores | MIT |
| [ESLint](https://eslint.org) | 9 | OpenJS Foundation | MIT |
| [Saira](https://fonts.google.com/specimen/Saira) | — | Héctor Gatti y Omnibus-Type | SIL OFL 1.1 |
| [Atkinson Hyperlegible](https://fonts.google.com/specimen/Atkinson+Hyperlegible) | — | Braille Institute of America | SIL OFL 1.1 |

El sitio se publica en [Vercel](https://vercel.com) con el plan gratuito.

## Referencias

- Saaty, T. L. (1980). *The Analytic Hierarchy Process*. McGraw-Hill.
- Saaty, T. L. (1990). How to make a decision: The analytic hierarchy process. *European Journal of Operational Research*, 48(1), 9–26.
- Zeleny, M. (1982). *Multiple Criteria Decision Making*. McGraw-Hill. (Programación de compromiso.)
- Diapositivas "Clase 13 – Método AHP". Introducción al Análisis de Decisiones, Facultad de Minas, Universidad Nacional de Colombia, sede Medellín.
- Bases del concurso de herramientas del curso.

## Declaración de uso de IA

Esta herramienta se desarrolló con ayuda de **Kiro** (Amazon) y **Claude** (Anthropic), asistentes de programación con IA. El equipo definió los requisitos, el diseño de las pantallas, los casos de validación y las decisiones de arquitectura. La IA ayudó a:

- escribir el código de la interfaz y del motor de cálculo;
- escribir las pruebas automatizadas;
- redactar este README y la documentación técnica;
- detectar y corregir errores durante las sesiones de QA.

El equipo validó el resultado así:

- **Contra la clase:** todos los resultados del motor se compararon con los valores de la Clase 13, mediante pruebas automatizadas que deben pasar antes de cada publicación (sección [Resultados de validación](#resultados-de-validación)).
- **Caso a mano:** el Caso D (compromiso) se calculó a mano.
- **En la aplicación:** el equipo revisó la aplicación paso a paso en el navegador, con los dos ejemplos.
- **QA sistemático:** se ejecutaron más de 100 verificaciones automatizadas en el navegador (Playwright) cubriendo cada funcionalidad, casos límite, accesibilidad y exportaciones.
- **Con usuarios:** se probó con personas externas que solo tenían el manual.

## Autorización de uso

Los autores autorizan al curso Introducción al Análisis de Decisiones de la Universidad Nacional de Colombia, sede Medellín, a usar, modificar e integrar esta herramienta en semestres siguientes, con fines académicos y citando a los autores originales.

## Integrantes

Equipo ParetoX:

- Juan Camilo García Martínez
- Daniel Alberto Zapata Castaño
- Juan Diego Acevedo
- Daniel Fernando Verdecia Goyeneche
