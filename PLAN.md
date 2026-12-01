# PLAN — Herramienta AHP + Programación de compromiso

Concurso "Herramientas para Introducción al Análisis de Decisiones" (UNAL Medellín), **Opción 3: problemas multiobjetivo discretos**.
Entrega final: **8 de diciembre de 2026**. Sustentación y pruebas de usabilidad: 9 de diciembre.

Este archivo es la especificación completa para construir la herramienta. Léelo entero antes de escribir código.

---

## 0. Reglas para el agente

1. Todo el texto de la interfaz va en **español**.
2. El código se entrega limpio: **sin comentarios** y con nombres claros.
3. Solo se usan librerías **libres o de código abierto** con licencias compatibles (MIT, Apache-2.0, BSD). No se usa nada de pago.
4. Los cálculos se programan a mano en `src/engine/`, **sin librerías numéricas**. Cada integrante debe poder explicarlos en la sustentación.
5. El motor (`src/engine/`) no importa nada de React ni de Next.js. Son funciones puras que se prueban solas.
6. El proyecto es **Next.js con App Router y TypeScript**, sin Tailwind (los estilos van en `tokens.css` y CSS Modules). Todo el cálculo corre en el navegador: no hay API routes, base de datos ni variables de entorno.
7. Cada requisito obligatorio de la sección 3 debe quedar cubierto y verificado.
8. Trabaja sprint por sprint (sección 10). Al final de cada sprint: `npm run test` en verde, `npm run lint` sin errores y `npm run build` sin errores.
9. Haz commits pequeños con mensajes en español (`feat: pesos por vector propio`). Las bases exigen que el historial muestre aportes de todos los integrantes, así que cada integrante debe hacer sus propios commits.

---

## 1. Qué es

Una aplicación web en **Next.js** (todo el cálculo en el navegador), en **modo oscuro**, que guía al usuario por los **8 pasos del método AHP de la Clase 13** y al final compara AHP con **programación de compromiso** (L1, L2, L∞, Lp).

El usuario no escribe código. Recorre el ciclo:
**Definir modelo → Configurar → Resolver → Ver resultados → Guardar/Exportar**.

Todas las pantallas tienen la misma estructura:
- encabezado;
- barra de 8 pasos;
- zona principal con lo que el usuario ingresa y un gráfico que se actualiza al momento;
- panel lateral "¿Qué significa?" con la fórmula en KaTeX y una explicación corta;
- pie con los botones "← Anterior" y "Siguiente →".

---

## 2. Stack

| Parte | Librería | Licencia |
|---|---|---|
| Framework | **Next.js 16 (App Router)** + React 19 + TypeScript (requiere Node.js 20.9 o superior) | MIT |
| Estado | Zustand con `persist` en localStorage | MIT |
| Gráficos | Apache ECharts (`echarts`, `echarts-for-react`) | Apache-2.0 |
| Fórmulas | KaTeX | MIT |
| CSV | PapaParse | MIT |
| Excel | ExcelJS | MIT |
| Fuentes | `next/font/google`: Crimson Pro y Atkinson Hyperlegible | OFL |
| Pruebas | Vitest | MIT |
| Lint | ESLint con `eslint-config-next` | MIT |
| Publicación | Vercel (plan gratis, conectado a GitHub; detecta Next.js solo, con **Root Directory = `iad-concurso`**) | — |

Repositorio: https://github.com/Jcardenasac/IAD-Concurso. Despliegue: https://iad-concurso-nu.vercel.app. La app vive en la carpeta **`iad-concurso/`**; en la raíz del repositorio quedan `README.md`, `LICENSE`, `PLAN.md` y los bocetos en PDF. Todos los comandos `npm` se corren dentro de `iad-concurso/`.

Scripts de `package.json`: `dev` (`next dev`), `build` (`next build`), `start` (`next start`), `lint` (`eslint .`), `test` (`vitest run`).

`next lint` ya no existe en Next.js 16: el lint se corre con ESLint directo sobre `eslint.config.mjs`.

### Reglas de Next.js para este proyecto
- `src/app/layout.tsx` es un Server Component: carga las fuentes, `tokens.css`, el CSS de KaTeX y los metadatos (`title`, `description`, `lang="es"`).
- Todo lo interactivo (pasos, tablas, deslizadores, gráficos, store) va en componentes con `'use client'`.
- ECharts y ExcelJS usan APIs del navegador: se cargan con `next/dynamic` (`ssr: false`) o con `import()` dentro de un manejador de evento, para no romper el render del servidor y no inflar el bundle inicial.
- **Hidratación del store:** Zustand `persist` lee localStorage solo en el cliente. Usar `skipHydration: true` y llamar `useModelo.persist.rehydrate()` en un `useEffect` del proveedor del cliente. Mientras tanto, mostrar un esqueleto de carga, para que no haya diferencias entre el HTML del servidor y el del cliente.
- El reporte PDF se genera desde la ruta `/reporte` (vista HTML imprimible) con `window.print()` y CSS `@media print`.
- No usar `next/image` para gráficos: ECharts dibuja en canvas o SVG.
- **Vitest y el alias `@/`:** Vitest no lee los `paths` de `tsconfig.json`, así que `vitest.config.mts` declara `resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } }`. Sin esto, las pruebas que importan `@/engine/...` no encuentran los módulos.
- `/` es la página de inicio (`src/app/page.tsx`): el usuario elige qué trabajar, una ventana (`<dialog>`) le explica el tema y cómo usarlo, y en los pasos aparece una guía arriba (`Guia.tsx`) con su recorrido. Las guías están en `src/components/inicio/rutas.ts`.
- `next.config.ts` tiene activos `cacheComponents` y `partialPrefetching`. Las rutas `/paso/1…8` son estáticas, así que `usePathname()` no necesita `Suspense`. Si se agrega una ruta dinámica (`[id]`), hay que envolver en `Suspense` los componentes que lean la URL.
- `AGENTS.md` lo escribe `next dev`: antes de usar una API de Next.js, leer su guía en `node_modules/next/dist/docs/`, porque la versión 16 cambió varias convenciones.

---

## 3. Requisitos obligatorios (checklist de aceptación)

### Comunes a todas las opciones
- [ ] Flujo completo sin escribir código.
- [ ] Interfaz interactiva: formularios, tablas editables, menús desplegables y gráficos que se actualizan.
- [ ] Validación de entradas con mensajes claros junto al campo.
- [ ] Interfaz en español, con ayuda contextual (tooltip o panel) para cada concepto.
- [ ] Guardar y abrir modelos en un archivo propio `.ahp.json`.
- [ ] Importar la matriz desde CSV o Excel.
- [ ] Exportar resultados a CSV y Excel, y los gráficos a PNG. Reporte HTML/PDF (deseable).
- [ ] Al menos 2 modelos de ejemplo precargados, uno de la Clase 13.
- [ ] README con: enlace de despliegue, métodos implementados, créditos y licencias de cada librería, referencias, declaración de uso de IA y resultados de validación.
- [ ] Pruebas automatizadas del motor que cubran los casos de validación.
- [ ] Semilla aleatoria configurable (Montecarlo).
- [ ] Archivo `LICENSE` con licencia MIT.

### Opción 3 — datos
- [ ] Matriz de decisión editable de alternativas × criterios, con **10 alternativas y 8 criterios como mínimo** y sin límite superior razonable. Carga desde CSV/Excel.
- [ ] Por cada criterio: unidad, sentido (maximizar o minimizar) y tipo (cuantitativo o cualitativo).

### Opción 3 — AHP
- [ ] Constructor visual de la jerarquía: meta, criterios, subcriterios (2 niveles o más) y alternativas.
- [ ] Comparaciones pareadas con la escala de Saaty 1–9, con deslizador **y** texto ("moderadamente más importante"). La matriz recíproca se completa sola.
- [ ] Prioridades por **vector propio principal** y por **media geométrica**. También el método **aproximado de la clase** (normalizar columnas y promediar filas).
- [ ] IC y RC con la tabla de índices aleatorios. Alerta si RC > 0,10, señalando los juicios más inconsistentes.
- [ ] Evaluación de alternativas desde la matriz de datos o, si no hay matriz, por comparaciones pareadas. Síntesis de prioridades globales.

### Opción 3 — resultados
- [ ] Detección de alternativas dominadas.
- [ ] Ranking en gráfico de barras y gráfico de aporte de cada criterio al puntaje de cada alternativa.
- [ ] Sensibilidad interactiva: al mover el peso de un criterio, los demás se reajustan en proporción y el ranking se actualiza. Se marcan los pesos donde cambia el orden.
- [ ] Montecarlo de pesos: pesos aleatorios que suman 1; se cuenta cuántas veces queda primera cada alternativa.

### Opción 3 — programación de compromiso (se hace completa)
- [ ] Pesos por ingreso directo o tomados de AHP.
- [ ] Ideal y anti-ideal por criterio. Normalización lineal `(x − anti) / (ideal − anti)` y, como opciones, normalización vectorial y por suma.
- [ ] Distancias L1, L2, L∞ y Lp con p ingresado por el usuario. Ranking por cada métrica y conjunto compromiso.
- [ ] Tabla comparativa de rankings AHP vs L1, L2 y L∞.

### Bonificación (solo si sobra tiempo, Sprint 3)
- [x] AHP grupal: varios decisores, juicios combinados por media geométrica celda a celda (paso 3).

---

## 4. Arquitectura

```
/                                (raíz del repositorio)
├─ README.md
├─ LICENSE
├─ PLAN.md
└─ iad-concurso/                 (la app; Root Directory en Vercel)
├─ AGENTS.md
├─ README.md
├─ package.json
├─ next.config.ts
├─ tsconfig.json
├─ vitest.config.mts
├─ eslint.config.mjs
├─ public/
│  └─ ejemplos/
│     ├─ clase13-planificacion-region.ahp.json
│     ├─ seleccion-10x8.ahp.json
│     └─ plantilla-matriz.csv
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx               (Server Component: fuentes, tokens, KaTeX CSS, metadatos)
│  │  ├─ providers.tsx            ('use client': rehidrata el store)
│  │  ├─ paso/
│  │  │  ├─ layout.tsx            (Header + Stepper + Footer)
│  │  │  ├─ 1/page.tsx … 8/page.tsx
│  │  ├─ reporte/page.tsx         (vista imprimible)
│  │  └─ not-found.tsx
│  ├─ styles/tokens.css
│  ├─ engine/
│  │  ├─ saaty.ts
│  │  ├─ weights.ts
│  │  ├─ consistency.ts
│  │  ├─ hierarchy.ts
│  │  ├─ normalize.ts
│  │  ├─ ahp.ts
│  │  ├─ dominance.ts
│  │  ├─ compromise.ts
│  │  ├─ sensitivity.ts
│  │  ├─ random.ts
│  │  ├─ montecarlo.ts
│  │  ├─ montecarlo.worker.ts
│  │  ├─ group.ts
│  │  └─ validate.ts
│  ├─ model/
│  │  ├─ schema.ts
│  │  ├─ store.ts
│  │  ├─ io-json.ts
│  │  ├─ io-csv.ts
│  │  └─ io-excel.ts
│  └─ components/
│     ├─ layout/ (Header, Stepper, HelpPanel, Footer, pasos.ts, layout.module.css)
│     ├─ ui/ (Formula, SaatySlider, MatrixTable, HierarchyTree, ChartCard, Tooltip, StatusBanner)
│     ├─ charts/ (EChart.tsx con next/dynamic ssr:false, temaOscuro.ts)
│     ├─ steps/ (Paso1Datos … Paso8Decision, todos 'use client')
│     └─ report/Reporte.tsx
└─ tests/
   ├─ clase13.ts               (datos del Caso A y ayuda esperarCerca)
   ├─ saaty.test.ts
   ├─ hierarchy.test.ts
   ├─ weights.test.ts
   ├─ consistency.test.ts
   ├─ normalize.test.ts
   ├─ ahp.test.ts
   ├─ compromise.test.ts
   ├─ sensitivity.test.ts
   ├─ dominance.test.ts
   └─ io.test.ts
```

---

## 5. Modelo de datos (`.ahp.json`)

```json
{
  "version": 1,
  "nombre": "Planificación de una región",
  "alternativas": [{ "id": "A1", "nombre": "A1" }],
  "criterios": [
    { "id": "c_beneficio", "nombre": "Beneficio", "unidad": "10^6 $", "sentido": "max", "tipo": "cuantitativo" },
    { "id": "c_legales", "nombre": "Problemas legales", "unidad": "cualitativo", "sentido": "max", "tipo": "cualitativo" }
  ],
  "escalaCualitativa": [
    { "etiqueta": "Muchos", "valor": 0 },
    { "etiqueta": "Significativos", "valor": 0.25 },
    { "etiqueta": "Moderados", "valor": 0.5 },
    { "etiqueta": "Pocos", "valor": 0.75 },
    { "etiqueta": "Insignificantes", "valor": 1 }
  ],
  "matriz": { "A1": { "c_beneficio": 100, "c_legales": "Significativos" } },
  "jerarquia": {
    "id": "meta", "nombre": "Planificación de la región",
    "hijos": [
      { "id": "n_eco", "nombre": "Económico", "hijos": [
        { "id": "h_beneficio", "criterio": "c_beneficio" }
      ]}
    ]
  },
  "juicios": {
    "meta": { "orden": ["n_eco", "n_amb", "n_leg"], "valores": [[1, 0.5, 5], [2, 1, 4], [0.2, 0.25, 1]] }
  },
  "evaluacionAlternativas": "matriz",
  "juiciosAlternativas": {},
  "config": {
    "metodoPesos": "vectorPropio",
    "normalizacionCompromiso": "lineal",
    "pesosCompromiso": "ahp",
    "pesosDirectos": {},
    "p": 3,
    "montecarlo": { "corridas": 5000, "semilla": 42 }
  },
  "decisores": []
}
```

Notas:
- `metodoPesos`: `"aproximado" | "vectorPropio" | "mediaGeometrica"`.
- Un criterio cualitativo guarda la etiqueta; el motor la convierte con `escalaCualitativa`. El sentido de un cualitativo es `max` sobre el valor ya convertido.
- Las hojas de la jerarquía apuntan a un criterio de la matriz. Si la jerarquía tiene un solo nivel, la meta tiene como hijos directos las hojas.
- `evaluacionAlternativas`: `"matriz"` (normal) o `"pareada"` (sin matriz: se usan `juiciosAlternativas[hojaId]`, matrices n×n de Saaty).
- `io-json.ts` valida la versión y la estructura al abrir y muestra errores claros si el archivo está dañado.
- El estado se guarda en localStorage para no perder trabajo al recargar.

---

## 6. Motor de cálculo (`src/engine/`)

Las funciones reciben y devuelven arreglos simples de números.

### 6.1 `saaty.ts`
- `ESCALA`: valores 1–9 con su texto. 1 igual · 2 entre igual y moderado · 3 moderadamente más · 4 entre moderado y fuerte · 5 fuertemente más · 6 entre fuerte y muy fuerte · 7 muy fuertemente más · 8 entre muy fuerte y extremo · 9 extremadamente más. En la ayuda se muestran también los términos de la clase: 3 "apenas más", 5 "bastante más", 7 "mucho más", 9 "absolutamente más".
- `deslizadorAValor(pos)`: pos ∈ [−8, 8]. 0 → 1; pos > 0 → pos + 1 (gana el de la izquierda); pos < 0 → 1 / (|pos| + 1).
- `matrizReciproca(n, superior)`: llena `a[j][i] = 1 / a[i][j]` y la diagonal en 1.
- `textoJuicio(a, b, valor)`: frase en español, por ejemplo "Económico es bastante más importante que Legal (5)".

### 6.2 `weights.ts`
- `pesosAproximados(A)`: normalizar cada columna por su suma y promediar cada fila.
- `pesosVectorPropio(A, {tol: 1e-10, maxIter: 1000})`: iteración de potencias. Empieza con w = 1/n; repite w ← A·w, normaliza para que sume 1, hasta que `max|Δ| < tol`. Devuelve `{ w, lambdaMax }`, con `lambdaMax = promedio_i((A·w)_i / w_i)`.
- `pesosMediaGeometrica(A)`: raíz n-ésima del producto de cada fila, normalizada.
- `calcularPesos(A, metodo)` despacha al método elegido.

### 6.3 `consistency.ts`
- `IA = {1:0, 2:0, 3:0.58, 4:0.90, 5:1.12, 6:1.24, 7:1.32, 8:1.41, 9:1.45, 10:1.49}` (Saaty).
- `consistencia(A)` → `{ lambdaMax, IC, RC, aceptable }` con `IC = (λmáx − n)/(n − 1)` y `RC = IC / IA[n]`. Para n ≤ 2: IC = RC = 0. `aceptable = RC <= 0.10`.
- `juiciosInconsistentes(A, w, k=3)`: para i<j calcula `e_ij = a_ij · w_j / w_i`, ordena por `|ln e_ij|` de mayor a menor y devuelve los k primeros como `{i, j, actual: a_ij, sugerido: w_i/w_j}`.
- Para n > 10, extender IA con 1.49 y avisarlo en la ayuda.

### 6.4 `hierarchy.ts`
- `pesosLocales(jerarquia, juicios, metodo)` → mapa nodoId → peso local, más la consistencia de cada nodo.
- `pesosGlobales(jerarquia, locales)` → mapa hojaId → producto de los pesos locales desde la meta. La suma debe dar 1 (tolerancia 1e-9).
- Validar: cada nodo con 2 hijos o más tiene juicios completos; un nodo con 1 hijo le da peso 1.

### 6.5 `normalize.ts`
- `convertirCualitativos(matriz, criterios, escala)`.
- `minMax(columna, sentido)`: si `sentido = "min"` se multiplica antes por −1. Luego `(z − min)/(max − min)`. Si max = min → todo 1 y se avisa "criterio sin variación".
- `sumaUno(columna)`: `z / Σz`. Si Σz = 0 → todo 1/n y se avisa.
- `vectorial(columna, sentido)`: `z / sqrt(Σz²)`, con la orientación del sentido (para compromiso).
- `porSuma(columna, sentido)`: `z / Σz`, con la orientación del sentido (para compromiso).
- `normalizarAHP(matriz)`: devuelve `{ Zprima, P }` (paso 1 mín–máx y paso 2 suma = 1).

### 6.6 `ahp.ts`
- `calificacionAHP(P, wGlobal)` → `C_j = Σ_i w_i · p_ij`, más el aporte por criterio `w_i · p_ij`.
- `ranking(valores, mayorEsMejor)` → puestos con manejo de empates (mismo puesto si la diferencia es < 1e-9).
- Modo `"pareada"`: el vector de cada hoja sale de `calcularPesos(juiciosAlternativas[hoja])` y reemplaza la columna de P.

### 6.7 `dominance.ts`
- `dominadas(Zprima)`: A_i domina a A_j si `Z'_i ≥ Z'_j` en todos los criterios y es mayor en al menos uno. Devuelve la lista `{dominada, por}`.

### 6.8 `compromise.ts`
- Normalización según `config.normalizacionCompromiso`: `lineal` = brecha `d = (ideal − x)/(ideal − anti)`, donde ideal es el mejor valor según el sentido. Con `vectorial` (`v = x/‖x‖`) o `suma` (`v = x/Σx`) la brecha es `|ideal_v − v|` sobre los valores normalizados (aplicar la fórmula lineal encima daría lo mismo que la lineal, porque es invariante a la escala).
- `distancia(zNorm_j, w, p)`: `L_p = (Σ_i (w_i · (1 − z_ij))^p)^(1/p)`; para p = ∞: `max_i w_i · (1 − z_ij)`.
- `compromiso(matriz, w, pUsuario)` → distancias y rankings para L1, L2, L∞ y Lp (menor es mejor).
- `conjuntoCompromiso`: unión de las alternativas que quedan de primeras en L1, L2 y L∞.

### 6.9 `sensitivity.ts`
- `reajustar(w, k, nuevo)`: `w'_k = nuevo`; `w'_i = w_i · (1 − nuevo)/(1 − w_k)` para i ≠ k. Si `w_k = 1`, reparte en partes iguales.
- Se aplica sobre los **pesos locales del nivel elegido** y se propaga a los globales.
- `curvas(modelo, nodoPadre, hijo, pasos = 101)` → para t en [0, 1], la calificación de cada alternativa.
- `puntosDeCambio(...)`: busca cada t donde cambia el ganador. Primero recorre la malla y luego refina por bisección hasta 1e-4. Devuelve `[{t, antes, despues}]`.

### 6.10 `random.ts` y `montecarlo.ts`
- `mulberry32(semilla)`: generador reproducible.
- Pesos aleatorios uniformes en el simplex: `e_i = −ln(u_i)` y luego `w = e / Σe` (Dirichlet(1,…,1)).
- `montecarlo(P, n, corridas, semilla)` → `{ porcentajePrimero[], promedioPuesto[] }`. Misma semilla → mismo resultado.
- `montecarlo.worker.ts` envuelve la misma función. Se crea desde `src/components/steps/Paso7Sensibilidad.tsx` (componente cliente) con `new Worker(new URL('../../engine/montecarlo.worker.ts', import.meta.url))`, que Next.js empaqueta sin configuración extra. La ruta del `new URL` es relativa al archivo que la llama: si el componente cambia de carpeta, hay que ajustarla.

### 6.11 `group.ts` (bonificación)
- `agregarJuicios(matrices[])`: media geométrica celda a celda. Debe seguir siendo recíproca.

### 6.12 `validate.ts`
Cada función devuelve `[{campo, mensaje}]` en español. Casos mínimos:
- celda vacía o no numérica en un criterio cuantitativo;
- etiqueta cualitativa que no está en la escala;
- menos de 2 alternativas o menos de 2 criterios;
- nodo con hijos sin juicios;
- pesos directos que no suman 1 (tolerancia 0,001; ofrecer el botón "Normalizar");
- p < 1;
- corridas < 100 o > 100 000;
- CSV con encabezados repetidos o filas de largo distinto.

---

## 7. Casos de validación (deben pasar en Vitest)

### Caso A — Clase 13 · Planificación de una región
Fuente: diapositivas 24–48 de "Clase 13 - AHP". **Se usa la matriz de la diapositiva 34**; la de la diapositiva 7 tiene otros valores.

Matriz (sentido: Max, Max, Min, Min, Min y cualitativo):

| Alt. | Beneficio (10⁶ $) | Turismo (negocios) | Capital (10⁶ $) | Deterioro (m³) | Fertilizantes (ton) | Problemas legales |
|---|---|---|---|---|---|---|
| A1 | 100 | 25 | 6000 | 2000 | 180 | Significativos |
| A2 | 90 | 15 | 4000 | 1600 | 150 | Muchos |
| A3 | 85 | 7 | 3000 | 1200 | 110 | Moderados |
| A4 | 80 | 10 | 2500 | 1200 | 100 | Pocos |
| A5 | 65 | 20 | 3500 | 1000 | 130 | Insignificantes |
| A6 | 50 | 15 | 4000 | 900 | 80 | Significativos |

Jerarquía: Meta → {Económico: Beneficio, Turismo, Capital} {Ambiental: Deterioro, Fertilizantes} {Legal: Problemas legales}.

Juicios:
- Meta: `[[1, 1/2, 5], [2, 1, 4], [1/5, 1/4, 1]]`
- Económico: `[[1, 7, 6], [1/7, 1, 2], [1/6, 1/2, 1]]`
- Ambiental: `[[1, 5], [1/5, 1]]`

Resultados esperados (tolerancia 1e-3 salvo que se indique otra):

| Prueba | Esperado |
|---|---|
| Pesos aproximados, meta | 0,3661 · 0,5321 · 0,1018 |
| Pesos aproximados, Económico | 0,7513 · 0,1497 · 0,0991 |
| Pesos aproximados, Ambiental | 0,8333 · 0,1667 |
| Vector propio, meta | 0,3643 · 0,5368 · 0,0989; λmáx = 3,0940; IC = 0,0470; RC = 0,0810 |
| Vector propio, Económico | 0,7604 · 0,1441 · 0,0955; RC = 0,0692 |
| Media geométrica, meta | 0,3643 · 0,5368 · 0,0989 |
| Pesos globales (método aproximado) | 0,2750 · 0,0548 · 0,0363 · 0,4435 · 0,0887 · 0,1018 |
| Z′ mín–máx, fila A2 | 0,8000 · 0,4444 · 0,5714 · 0,3636 · 0,3000 · 0,0000 |
| Suma de columnas de Z′ | 3,40 · 2,7778 · 3,7143 · 3,7273 · 3,30 · 2,75 |
| C_AHP (método aproximado) | A1 0,1099 · A2 0,1304 · A3 0,1888 · A4 0,1974 · A5 0,2041 · A6 0,1694 |
| Orden AHP | A5, A4, A3, A6, A2, A1 |
| Dominadas | ninguna |
| L1 (pesos globales aproximados, normalización lineal) | A1 0,6447 · A2 0,5470 · A3 0,3409 · A4 0,3198 · A5 0,3028 · A6 0,3973 → orden A5, A4, A3, A6, A2, A1 |
| L2 | A1 0,4601 · A2 0,3131 · A3 0,1666 · A4 0,1726 · A5 0,2025 · A6 0,2875 → orden A3, A4, A5, A6, A2, A1 |
| L∞ | A1 0,4435 · A2 0,2822 · A3 0,1209 · A4 0,1209 · A5 0,1925 · A6 0,2750 → A3 y A4 empatados de primeros |
| Conjunto compromiso | {A3, A4, A5} |
| Sensibilidad del peso Ambiental en la meta (método aproximado) | cambios de ganador en t ≈ 0,178 (A1→A4), 0,365 (A4→A5), 0,734 (A5→A6), tolerancia 2e-3 |

### Caso B — Matriz perfectamente consistente
- Matriz 4×4 de unos → pesos 0,25 cada uno, RC = 0.
- Matriz consistente `a_ij = w_i/w_j` con w = (0,5; 0,3; 0,2) → recupera w con los 3 métodos y RC < 1e-9.

### Caso C — Segundo ejemplo de AHP de la clase
Pendiente: el equipo debe pasar el ejemplo (selección de carro o de personal) con sus prioridades y RC. Deja la prueba creada y marcada con `it.todo` hasta tener los datos.

### Caso D — Compromiso verificado a mano
Matriz 3×2 sencilla calculada a mano en la prueba: A = (10, 5), B = (6, 9), C = (8, 7), ambos criterios Max, pesos (0,5; 0,5).
- Normalización lineal: A = (1, 0), B = (0, 1), C = (0,5; 0,5).
- L1: A 0,5 · B 0,5 · C 0,5.
- L2: A 0,5 · B 0,5 · C 0,3536.
- L∞: A 0,5 · B 0,5 · C 0,25.
- C gana en L2 y L∞.

### Otras pruebas
- Ida y vuelta: exportar `.ahp.json` y volver a abrirlo da el mismo modelo.
- CSV de `public/ejemplos/plantilla-matriz.csv` → matriz correcta.
- Montecarlo: con la misma semilla se obtiene el mismo resultado y los porcentajes suman 100.

---

## 8. Pantallas

Ruta de cada paso: `/paso/1` … `/paso/8` (carpetas del App Router). `/` redirige a `/paso/1` con `redirects()` de `next.config.ts`. La barra de pasos usa `<Link>` de Next.js y `usePathname()` para marcar el paso actual. Permite saltar a cualquier paso ya habilitado; un paso se habilita cuando el anterior no tiene errores de validación. Si se entra por URL a un paso no habilitado, se muestra un aviso con el enlace al primer paso pendiente.

Todas las pantallas llevan en el panel lateral la fórmula del paso (KaTeX) y 1–3 frases de explicación. Los términos técnicos (RC, IC, vector propio, ideal, dominada, Lp) tienen un tooltip `ⓘ` accesible con el teclado.

### Paso 1 · Datos
- Barra de herramientas: Importar CSV/Excel · + Alternativa · + Criterio · Cargar ejemplo · Descargar plantilla CSV.
- Tabla editable. Cada encabezado de criterio tiene nombre, unidad, selector de sentido (Máx/Mín), selector de tipo (Cuantitativo/Cualitativo) y botón de eliminar. Cada fila tiene el nombre de la alternativa y un botón de eliminar.
- Las celdas de criterios cualitativos son un menú desplegable con las etiquetas de la escala.
- Panel lateral: editor de la escala cualitativa (etiqueta y valor de 0 a 1).
- Aviso de estado: "Datos válidos · n alternativas · m criterios" o la lista de errores. Las celdas con error se marcan en rojo con su mensaje.
- Formato de CSV/Excel: primera fila = encabezados; primera columna = nombre de la alternativa. Opcionales: fila `sentido` (max/min) y fila `unidad`. Si no vienen, se piden en la tabla después de importar.

### Paso 2 · Jerarquía
- Árbol visual: Meta (nivel 0) → criterios (nivel 1) → subcriterios (nivel 2 o más) → hojas ligadas a columnas de la matriz → alternativas abajo como fichas.
- Acciones: agregar criterio o subcriterio, renombrar, eliminar, asignar una columna de la matriz a una hoja y mover un nodo a otro padre (menú "Mover a…").
- Las ramas tienen un grosor proporcional al peso global (se recalcula cuando hay juicios).
- Panel lateral: lista de pesos globales en barras.
- Validación: toda columna de la matriz debe estar en exactamente una hoja.

### Paso 3 · Pesos
- Pestañas: una por nodo con 2 hijos o más ("Meta", "Económico", …).
- Por cada par: un `SaatySlider` con el nombre del criterio a cada lado, un deslizador de −8 a 8 y el texto del juicio debajo. También permite escoger el valor con botones 1–9 (alternativa accesible).
- Matriz recíproca de solo lectura: lo ingresado se ve en azul y lo automático en gris.
- Selector de método: Aproximado (clase) · Vector propio · Media geométrica, con una tabla que compara los 3.
- Tarjeta de consistencia: fórmula `RC = IC / IA`, valor grande, barra con el límite 0,10 marcado y estado verde o ámbar. Si RC > 0,10, lista de los 3 juicios a revisar con el valor sugerido y un botón "Ir al juicio".
- Si `evaluacionAlternativas = "pareada"`, aparecen también pestañas por hoja para comparar las alternativas entre sí.

### Paso 4 · Normalizar
- Selector de dos partes: "1 · Mín–máx" / "2 · Suma = 1", que cambia la tabla mostrada.
- Gráfico de perfil: líneas, una por alternativa; eje X = criterios; eje Y = Z′ de 0 a 1; nombre de la alternativa al final de cada línea (no depender solo del color).
- Aviso de dominancia: "Ninguna alternativa está dominada" o "A2 está dominada por A4".

### Paso 5 · Resultados AHP
- Tarjetas: mejor alternativa · calificación · ventaja sobre la 2.ª (ámbar si es < 0,02) · número de dominadas.
- Gráfico principal: barras horizontales apiladas, ordenadas de mayor a menor. Cada tramo es el aporte `w_i·p_ij` de un criterio y el total va escrito al final. Leyenda con los pesos globales.
- Tabla de datos debajo del gráfico (accesible y exportable).

### Paso 6 · Compromiso
- Controles: pesos (Tomados de AHP / Ingreso directo con validación de suma 1), normalización (Lineal / Vectorial / Por suma), p del usuario (≥ 1) y botón Calcular. El cálculo también se hace al cambiar cualquier control.
- Tabla: alternativa · C_AHP (puesto) · L1 · L2 · L∞ · Lp, cada una con su puesto entre paréntesis. Indicar "mayor es mejor" o "menor es mejor".
- Gráfico de cambio de puestos: columnas AHP, L1, L2, L∞; una línea por alternativa uniendo sus puestos; etiqueta en cada punto.
- Aviso con el conjunto compromiso.

### Paso 7 · Sensibilidad
- Selectores: nodo padre (nivel) y criterio. Deslizador del peso (0 a 1) que muestra el valor actual.
- Gráfico de líneas: eje X = peso; eje Y = calificación; una línea por alternativa con su nombre al final. Líneas punteadas ámbar en cada punto de cambio con la etiqueta "A4→A5 · 0,365"; línea blanca en el peso actual.
- Frase debajo: "A5 sigue ganando mientras el peso esté entre 0,365 y 0,734".
- Tarjeta de Montecarlo: corridas, semilla y botón Simular. Barras del % de veces en 1.er lugar, ordenadas. Si tarda más de 200 ms, usar un Web Worker y mostrar el progreso.

### Paso 8 · Decisión
- Recomendación: alternativa ganadora en grande, con la lista de evidencias (puesto en AHP y en L1/L2/L∞, % en Montecarlo, rango de pesos donde se mantiene). Si los métodos no coinciden, mostrar una advertencia ámbar nombrando a las alternativas cercanas.
- Exportar:
  - modelo `.ahp.json`;
  - resultados CSV (una hoja por tabla, comprimidos en un zip o en archivos separados);
  - Excel `.xlsx` con hojas Datos, Normalización, Pesos, AHP, Compromiso, Sensibilidad y Montecarlo;
  - cada gráfico en PNG (`getDataURL` de ECharts con fondo oscuro);
  - reporte HTML imprimible (`/reporte`) para guardar como PDF.
- Panel lateral: casos de validación con ✓ (corre el motor sobre el ejemplo de la Clase 13 y compara con lo esperado en vivo).

### Encabezado global
Nombre de la herramienta · nombre del modelo (editable) · botones Ejemplos (menú con los 2 modelos), Abrir (`.ahp.json`) y Guardar.

---

## 9. Diseño visual (modo oscuro)

Bocetos de referencia (página "Idea 1 · Laboratorio guiado"): https://claude.ai/artifact/9RJMDSD8u3ku792cc1ce8X

Estilo: minimalista, de aire matemático, con pocos elementos y mucho espacio. Sacado de la skill UI/UX Pro Max (estilo Minimalismo / Suizo).

```css
:root {
  --bg: #0B1120;
  --surface: #121A2C;
  --border: #26324A;
  --text: #E6EBF5;
  --muted: #A3AEC2;
  --accent: #8AB0FF;
  --warning: #F2B35C;
  --ok: #5BD69A;
  --error: #FF8A8A;
  --radius: 12px;
}
```

Colores de series:
- Alternativas: `#8AB0FF #F2B35C #5BD69A #F08BB8 #B9A3FF #5ED3DC` (repetir con línea punteada después de 6).
- Criterios: la misma paleta en otro orden, con leyenda.

Reglas:
- Fuentes con `next/font/google` (`Crimson_Pro` pesos 500/600 normal e itálica; `Atkinson_Hyperlegible` pesos 400/700), expuestas como variables CSS `--font-heading` y `--font-body` en `<html>`. Esas dos variables las define solo `next/font`; no se repiten en `tokens.css`, porque se pisarían.
- Títulos y fórmulas en Crimson Pro; todo lo demás en Atkinson Hyperlegible, con números tabulares (`font-variant-numeric: tabular-nums`).
- Tarjetas con `--surface`, borde de 1px `--border` y radio de 12px. Sin degradados ni sombras grandes.
- Contraste de texto de 4,5:1 como mínimo. Borde de foco visible (`outline: 2px solid var(--accent)`). Botones de 44px de alto como mínimo. `cursor: pointer` en todo lo que se puede hacer clic. Transiciones de 150–250 ms. Respetar `prefers-reduced-motion`.
- Gráficos: los valores y nombres van escritos en el gráfico (no depender solo del color); tooltip al pasar el mouse; tema oscuro de ECharts ajustado a los tokens.
- Sin emojis como íconos: usar SVG (Lucide, licencia ISC) si hacen falta íconos.
- Responsive: en celular, el panel lateral pasa debajo y la barra de pasos se enrolla.
- Decimales con coma (formato `es-CO`, 3 decimales por defecto).

---

## 10. Sprints

| Sprint | Fechas | Objetivo | Listo cuando |
|---|---|---|---|
| 0 · Base | 26–27 nov | **Hecho (26 nov), publicado en https://iad-concurso-nu.vercel.app desde la cuenta del creador del repositorio.** Proyecto Next.js (`create-next-app`, sin Tailwind, con `src/`), Vitest configurado, estructura, LICENSE, tokens, fuentes, layout de `/paso` con Stepper y 8 páginas vacías, store con rehidratación, `saaty`, `weights`, `consistency`, `hierarchy` + pruebas del Caso A (pesos) y Caso B. Publicación en Vercel. | Pruebas en verde y enlace de Vercel funcionando |
| 1 · Flujo AHP | 28 nov – 1 dic | **Hecho en código el 30 nov.** `normalize`, `ahp`, `dominance` + pruebas. Pantallas 1 a 5 con el ejemplo de la Clase 13 precargado. Guardar/abrir `.ahp.json`. | Se reproduce el orden A5, A4, A3, A6, A2, A1 desde la interfaz (entrega E2) |
| 2 · Completar | 2–5 dic | **Hecho en código el 30 nov.** `compromise`, `sensitivity`, `random`, `montecarlo`, `validate` + pruebas. Pantallas 6 a 8. Importar CSV/Excel. Exportar CSV/Excel/PNG/reporte. Ejemplo de 10 × 8. Tooltips en todo. | Checklist de la sección 3 completo |
| 3 · Cierre | 6–8 dic | **Hecho en código el 30 nov** (falta la prueba con personas externas, que hace el equipo). README final, pulido de accesibilidad y responsive, bonificación AHP grupal si hay tiempo, prueba con 2 personas externas usando solo el manual. | Entrega E3 lista |

Fuera del código (lo hace el equipo): manual de uso en PDF con capturas y glosario, video de 5 a 8 min, ensayo de la sustentación.

---

## 11. Modelo de ejemplo 10 × 8

Crear `public/ejemplos/seleccion-10x8.ahp.json`: selección de un vehículo para una flota, con 10 alternativas (V01–V10) y 8 criterios en 2 niveles.
- Económico: precio (Min), costo de mantenimiento (Min), consumo por km (Min).
- Técnico: autonomía (Max), potencia (Max), seguridad (cualitativo).
- Ambiental: emisiones CO₂ (Min), ruido en dB (Min).

Datos inventados pero creíbles, con al menos una alternativa dominada para mostrar la detección. Juicios con un RC > 0,10 en un nodo para mostrar la alerta.

---

## 12. README (contenido obligatorio)

1. Nombre, descripción y enlace de Vercel.
2. Cómo correrlo localmente (`npm install`, `npm run dev`, `npm run test`) y cómo se publica (Vercel conectado al repositorio, `next build`).
3. Métodos implementados con sus fórmulas (secciones 6.2–6.10).
4. Resultados de validación: tabla de la sección 7 con "esperado vs obtenido".
5. Créditos: cada librería con su autor y licencia (Next.js, React, Zustand, ECharts, KaTeX, PapaParse, ExcelJS, Vitest, Lucide si se usa, fuentes de Google bajo licencia OFL).
6. Referencias: Saaty, T. L. (1980). *The Analytic Hierarchy Process*. McGraw-Hill · Diapositivas "Clase 13 – Método AHP", Introducción al Análisis de Decisiones, Facultad de Minas, UNAL Medellín · Bases del concurso.
7. Declaración de uso de IA: qué partes se hicieron con ayuda de IA y cómo las validó el equipo.
8. Autorización para que el curso use, modifique e integre la herramienta en semestres siguientes.
9. Integrantes.

---

## 13. Pendientes del equipo

- [ ] Nombre del equipo y de la herramienta (reemplazar `[Nombre]` en la interfaz).
- [ ] Datos del segundo ejemplo de AHP de clase (Caso C).
- [ ] Fecha de la entrega E2.
- [ ] Integrantes para el README.
