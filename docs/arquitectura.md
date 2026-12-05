# Documentación técnica — ParetoX

Aplicación **Next.js 16 (App Router)** con **React 19** y **TypeScript**. Todo el cálculo corre en el navegador; no hay servidor de base de datos ni API routes.

---

## Estructura de carpetas

```
iad-concurso/
├── src/
│   ├── app/                  # Rutas del App Router de Next.js
│   ├── components/           # Componentes React organizados por dominio
│   │   ├── charts/           # Wrapper de ECharts
│   │   ├── escena/           # Capa visual animada (fondo, intro, contexto)
│   │   ├── inicio/           # Pantalla de bienvenida y definición de flujos
│   │   ├── layout/           # Header, Stepper, Footer, Guía, HelpPanel
│   │   ├── reporte/          # Vista imprimible (PDF)
│   │   ├── steps/            # Los 8 pasos del análisis
│   │   └── ui/               # Primitivos reutilizables
│   ├── engine/               # Motor de cálculo puro (sin dependencias de React)
│   ├── model/                # Esquema, store global, lectura/escritura de archivos
│   └── styles/               # tokens.css con variables CSS globales
├── tests/                    # Pruebas Vitest del motor
└── public/ejemplos/          # JSONs y CSV precargados
```

El alias `@/` apunta a `src/`, configurado en `tsconfig.json` y en `vitest.config.mts`.

---

## Capas y sus responsabilidades

La aplicación tiene **tres capas** con dependencias en un solo sentido:

```
components  →  model  →  engine
(UI React)      (orquestador)    (cálculo puro)
```

Los componentes **leen** el store y lo **actualizan**; el store **llama** a `calculos.ts`; `calculos.ts` **llama** a las funciones del engine. El engine no importa nada de React ni de Next.

---

## `src/engine/` — Motor de cálculo

Funciones puras de TypeScript. Reciben arreglos de números y devuelven arreglos de números. **No importan React, Next ni el modelo de datos.** Son las únicas que se prueban con Vitest.

| Archivo | Qué hace |
|---|---|
| `saaty.ts` | Escala de Saaty 1–9. `deslizadorAValor(pos)` convierte la posición del slider (−8 a 8) en el ratio. `textoJuicio()` genera la frase en español. |
| `weights.ts` | Tres métodos: `pesosAproximados()` (normalizar columnas, promediar filas), `pesosVectorPropio()` (iteración de potencias, tolerancia 10⁻¹⁰), `pesosMediaGeometrica()`. `calcularPesos()` despacha según el método elegido. |
| `consistency.ts` | `consistencia(A)` devuelve `{lambdaMax, IC, RC, aceptable}`. `juiciosInconsistentes(A, w)` señala los pares con mayor `|ln(aᵢⱼ · wⱼ / wᵢ)|`. |
| `hierarchy.ts` | Recorre el árbol de jerarquía para calcular `pesosLocales()` (un mapa id→peso para cada nodo) y `pesosGlobales()` (producto acumulado hasta cada hoja). `juicioPara()` reconstruye un juicio cuando el árbol cambia. |
| `normalize.ts` | `leerNumero()` parsea texto a número aceptando coma decimal, punto decimal o miles con punto; rechaza valores ambiguos como `1.500`. `minMax()` normaliza a [0, 1]. `normalizarAHP()` aplica minMax y luego sumaUno a toda la matriz. También exporta `vectorial()` y `porSuma()` para compromiso. |
| `ahp.ts` | `calificacionAHP(P, w)` calcula `Cⱼ = Σᵢ wᵢ pᵢⱼ` y los aportes individuales. `ranking()` asigna puestos con manejo de empates (tolerancia 10⁻⁹). |
| `compromise.ts` | `brechas()` calcula la distancia al ideal para cada normalización (lineal, vectorial, por suma). `distancia()` implementa la norma Lp estable numéricamente (escalando por el máximo para evitar desbordamiento con p grande). `compromiso()` lo ensambla todo y devuelve el conjunto compromiso. |
| `sensitivity.ts` | `reajustar(w, k, nuevo)` mueve el peso k y redistribuye los demás en proporción. `puntosDeCambio(f)` busca los valores de t donde cambia el ganador con bisección (tolerancia 10⁻⁴) y detecta varios cambios en el mismo tramo. |
| `random.ts` | `mulberry32(semilla)` es el PRNG reproducible. `pesosAleatorios(n, azar)` samplea uniformemente del simplex con la distribución de Dirichlet(1,…,1). |
| `montecarlo.ts` | Corre `corridas` repeticiones sorteando pesos aleatorios, calcula cuántas veces queda primera cada alternativa y el puesto promedio. |
| `montecarlo.worker.ts` | Wrapper de Web Worker para `montecarlo.ts`. Envía mensajes de avance intermedios. |
| `dominance.ts` | `dominadas(Zprima)` detecta pares donde una alternativa domina estrictamente a otra. |
| `group.ts` | `agregarJuicios(matrices[])` calcula la media geométrica celda a celda para AHP grupal. `alinear()` reordena una matriz de juicios cuando el orden de los IDs cambió. |
| `validate.ts` | Validaciones que devuelven `Aviso[]` (campo + mensaje en español). Cubre datos, jerarquía, compromiso, normalización y Montecarlo. Es la única parte del engine que importa el tipo `Modelo`. |

---

## `src/model/` — Esquema, estado y archivos

### `schema.ts`
Define las interfaces de TypeScript que describen el modelo. Las más importantes:

```ts
interface Modelo {
  version: 1
  nombre: string
  alternativas: Alternativa[]
  criterios: Criterio[]        // sentido: "max"|"min", tipo: "cuantitativo"|"cualitativo"
  escalaCualitativa: GradoCualitativo[]
  matriz: Record<altId, Record<critId, number | string>>
  jerarquia: NodoJerarquia     // árbol recursivo: id, nombre?, criterio?, hijos?
  juicios: Juicios             // Record<nodoId, { orden: string[], valores: Matriz }>
  evaluacionAlternativas: "matriz" | "pareada"
  juiciosAlternativas: Record<hojaId, Matriz>
  config: { metodoPesos, normalizacionCompromiso, pesosCompromiso, pesosDirectos, p, montecarlo }
  decisores: Decisor[]
}
```

`modeloVacio()` devuelve la plantilla inicial con la escala cualitativa por defecto.

### `store.ts`
Store global con **Zustand + persist**. Es el único punto de verdad del estado de la aplicación.

- `skipHydration: true`: el store no se hidrata en el servidor. `Providers` llama `rehydrate()` en un `useEffect` y mientras tanto muestra un skeleton.
- `merge()`: al hidratarse, pasa el JSON guardado por `leerModelo()`. Si falla, guarda una copia de respaldo en `localStorage["iad-modelo-respaldo"]` y usa el ejemplo por defecto.
- `sinGuardar` / `marcarGuardado()`: rastrea si hay cambios sin exportar para el diálogo de confirmación.
- `useResultado()`: hook derivado que llama a `calcular(modelo)` envuelto en `useMemo`. Todos los componentes que necesiten el resultado calculado usan este hook.

### `calculos.ts`
El orquestador. `calcular(modelo)` es la función central:

1. Valida datos y jerarquía. Si hay errores, devuelve `Resultado` con `calculo: null` y los pasos se bloquean.
2. Llama a `pesosLocales` → `pesosGlobales` para obtener el vector de pesos `w`.
3. Normaliza la matriz (`normalizarAHP` o, en modo pareado, construye P desde los juicios de alternativas).
4. Calcula `C` con `calificacionAHP`. Si algún Cⱼ no es finito (escala cualitativa dañada), bloquea el cálculo.
5. Calcula dominadas, errores de compromiso y, si no hay errores, calcula el compromiso.
6. Devuelve `Resultado { erroresDatos, erroresJerarquia, calculo }`.

También exporta `sensibilidad(m, c, padreId, hijoId)`, que devuelve una función `(t) → number[]` lista para pasarle a `puntosDeCambio`.

### `io-json.ts`
- `leerModelo(dato)`: parsea y valida estrictamente el JSON (versión, ids únicos, matrices recíprocas, valores positivos). Completa los campos opcionales con `modeloVacio()`. Lanza si hay daño.
- `abrirModelo(texto)`: envuelve `leerModelo` con la captura del `JSON.parse`.
- `guardarModelo(modelo)`: `JSON.stringify` con indentación 2.

### `io-tabla.ts`
Importación y exportación de CSV y Excel.

- `leerCSV(texto)`: PapaParse, acepta BOM UTF-8.
- `leerExcel(contenido)`: importación dinámica de ExcelJS (lazy). `textoDeCelda()` maneja tipos ricos: RichText, hipervínculos, fórmulas, fechas y booleanos.
- `importarTabla(filas, base)`: construye un `Modelo` desde la tabla. Detecta columnas cualitativas (texto no numérico), lee las filas opcionales `sentido` y `unidad` si aparecen solo en las dos primeras filas, agrega etiquetas nuevas a la escala y devuelve `{modelo, notas}`.
- `tablaAModelo()`: alias para compatibilidad.
- `aCSV()`: PapaParse con separador `;` y coma decimal. Neutraliza fórmulas inyectadas (`=`, `@`, `+`) prefijando con `'`.
- `aExcel()`: ExcelJS con múltiples hojas.

### `informe.ts`
Funciones para el Paso 8 y el Reporte:

- `ganadores(c, mc)`: devuelve todos los índices empatados en el primer puesto por cada método (AHP, L1, L2, L∞, Montecarlo).
- `enumerar()`: "A, B y C" a partir de un arreglo de nombres.
- `estabilidad()`: para cada criterio de cada nodo, calcula el rango `[desde, hasta]` donde se mantiene el ganador actual.
- `tablas()`: construye el diccionario de tablas para Excel y CSV.
- `validarClase13()`: corre el motor sobre el ejemplo precargado y compara con los valores esperados de la Clase 13. Se muestra en vivo en el panel lateral del Paso 8.

### `arbol.ts`
Operaciones inmutables sobre `NodoJerarquia`: `editar`, `filtrar`, `buscar`, `agregarHijo`, `mover`. Todas devuelven un árbol nuevo sin mutar el original.

---

## `src/app/` — Rutas de Next.js

Usa el **App Router**. Todas las rutas de los pasos son **estáticas** (prerenderizadas en build).

| Archivo | Tipo | Descripción |
|---|---|---|
| `layout.tsx` | Server Component | Carga las fuentes (Saira + Atkinson Hyperlegible como variables CSS), `tokens.css`, KaTeX CSS y los metadatos globales. |
| `providers.tsx` | Client Component | Hidrata el store de Zustand con `rehydrate()` antes de renderizar la app. Muestra un skeleton mientras espera. |
| `paso/layout.tsx` | Server Component | Envuelve los 8 pasos con `Header + Stepper + Guia + children + Footer` dentro de `Coreografia`. |
| `paso/[1-8]/page.tsx` | Server Component | Solo exportan metadata de título y renderizan `<Protegido numero={N}><PasoNDatos /></Protegido>`. |
| `page.tsx` | Server Component | Renderiza `<Inicio />`. |
| `reporte/page.tsx` | Server Component | Renderiza `<Reporte />`. |
| `error.tsx` | Client Component | Error boundary de Next.js. Muestra botones para reintentar, descargar el modelo actual o restablecer con el ejemplo. |
| `not-found.tsx` | Server Component | 404 con enlace a `/`. |

---

## `src/components/` — Componentes React

### `layout/`

| Componente | Qué hace |
|---|---|
| `Header.tsx` | Marca "ParetoX", input editable para el nombre del modelo, selector de ejemplos, Abrir y Guardar. Pide confirmación si `sinGuardar === true`. |
| `Stepper.tsx` | Barra de 8 pasos. Cada uno es un `<Link>` si está disponible o un `<span aria-disabled>` si no. Llama a `pasoDisponible(resultado, numero)`. |
| `Footer.tsx` | Botones Anterior/Siguiente. Con guía activa, sigue el recorrido de la guía en vez del orden lineal de los pasos. |
| `Guia.tsx` | Banda superior dentro de los pasos. Muestra el recorrido del tema elegido, el paso actual resaltado y el enlace al siguiente. |
| `HelpPanel.tsx` | `<aside>` con título "¿Qué significa?", recibe children con fórmulas KaTeX. |
| `pasos.ts` | Arreglo `PASOS` con número, título y ruta de cada paso. Fuente de verdad para Stepper, Footer y Guia. |

### `steps/`

Cada `PasoNombre.tsx` es un Client Component (`"use client"`) que:
1. Lee el modelo con `useModelo()` y el resultado con `useResultado()`.
2. Llama a las acciones del store (`cambiar`, `setModelo`).
3. Renderiza dentro del layout de dos columnas `<main>` + `<aside>` (HelpPanel).

`Protegido.tsx` envuelve cada paso. Si `pasoDisponible(resultado, numero)` es `false`, muestra un aviso con enlace al primer paso pendiente en vez del contenido.

### `ui/`

| Componente/utilidad | Qué hace |
|---|---|
| `SaatySlider.tsx` | Slider + select + fila de botones 1–9 (radiogroup con navegación por teclado). Muestra el texto del juicio en palabras. Si el valor es una media geométrica no entera, lo muestra como "combinado · 1,225". |
| `CampoDiferido.tsx` | Input que guarda un borrador interno y solo llama a `onConfirmar` al hacer blur, Enter o Tab. Evita que el store se recalcule en cada tecla. |
| `Desplazable.tsx` | `<div role="region" tabIndex={0}>` con scroll horizontal. Permite recorrer tablas grandes con teclado. |
| `Aviso.tsx` | Bloque de alerta con `role="status"` (ok) o `role="alert"` (error/alerta). |
| `Info.tsx` | Icono ⓘ con tooltip accesible por teclado. |
| `Formula.tsx` | Renderiza KaTeX en HTML con `dangerouslySetInnerHTML`. |
| `confirmar.ts` | `puedeReemplazar(accion)`: consulta `sinGuardar` del store y llama a `window.confirm()` si hace falta. |
| `formato.ts` | `formato(valor, decimales)` con `Intl.NumberFormat("es-CO")`. `fraccion(valor)` muestra ratios de Saaty como "1/3". |
| `descargar.ts` | `descargar(nombre, contenido)`: crea un `<a>` temporal para disparar la descarga. |

### `charts/`

`EChart.tsx` carga ECharts de forma diferida (`import("echarts")` dentro de `useEffect`) para no inflar el bundle inicial. `ajustar()` aplica varios ajustes automáticos a la opción antes de pasarla a ECharts:
- Formatea los ejes numéricos con coma decimal (`Intl.NumberFormat`).
- Trunca etiquetas de categorías largas.
- Pasa la leyenda a scroll en pantallas angostas.

`separarEtiquetasFinales()` desplaza verticalmente las etiquetas al final de las líneas (`endLabel`) si quedan solapadas, calculando los píxeles reales con `convertToPixel`.

`ResizeObserver` llama a `grafico.resize()` cada vez que el contenedor cambia de tamaño y vuelve a separar las etiquetas.

### `escena/`

Capa puramente visual; los componentes de esta carpeta no tocan el modelo ni el engine.

| Componente | Qué hace |
|---|---|
| `Escenario.tsx` | Provider raíz de animaciones. Gestiona el `ContextoEscena` (flag `listo`, posición del puntero con `useSpring`). Muestra la `Intro` una vez por sesión (sessionStorage). Un clic o tecla la salta. Con `prefers-reduced-motion` la omite. |
| `Intro.tsx` | Animación de bienvenida "Bienvenido //". Solo decorativa (`aria-hidden`). |
| `Manchas.tsx` | Degradados de color animados del fondo. |
| `Acentos.tsx` | Elementos decorativos adicionales (esferas, espiral) que reaccionan a la posición del puntero a través del contexto. |
| `Coreografia.tsx` | Aplica `variants` de Motion a sus hijos en cascada (efecto stagger). |
| `movimiento.ts` | Exporta las variantes de animación reutilizables: `revelar`, `aparecer`, `coreografia`, `escalonado`. |

---

## `src/styles/tokens.css`

Variables CSS globales (233 líneas). Define:
- Paleta de colores (`--bg`, `--surface`, `--text`, `--accent`, `--warning`, `--ok`, `--error`).
- Sistema de vidrio para las tarjetas (`--vidrio-fondo`, `--vidrio-desenfoque`, `--vidrio-borde`, `--vidrio-sombra`).
- Estilos base de `body`, `h1-h3`, `a`, `input[type=range]`.
- `@page { size: A4 landscape }` para impresión.
- `@media (prefers-reduced-motion: reduce)`: deshabilita todas las transiciones.
- `@media (prefers-reduced-transparency: reduce)`: aumenta la opacidad del fondo de las tarjetas.

---

## `tests/` — Pruebas Vitest

Las pruebas solo cubren el engine y el modelo. No hay pruebas de componentes.

| Archivo | Qué prueba |
|---|---|
| `clase13.ts` | Datos compartidos del ejemplo de la Clase 13. Helper `esperarCerca(a, b, tol)`. |
| `weights.test.ts` | Los tres métodos en matrices consistentes e inconsistentes. Caso A de la Clase 13. |
| `consistency.test.ts` | IC, RC y `juiciosInconsistentes` del Caso A. |
| `hierarchy.test.ts` | Pesos globales del Caso A. Nodo con un solo hijo. `it.todo` para el Caso C. |
| `normalize.test.ts` | Z′ del Caso A, sumas de columnas, casos borde (criterio constante, columna en 0). |
| `ahp.test.ts` | Calificaciones y ranking del Caso A. Empates. Modo pareado. |
| `compromise.test.ts` | Caso D (calculado a mano). Caso A (L1, L2, L∞, conjunto compromiso). Normalización vectorial y por suma. |
| `sensitivity.test.ts` | `reajustar`. Puntos de cambio del Caso A. Reproducibilidad de Montecarlo. |
| `dominance.test.ts` | Dominancia del Caso A. |
| `group.test.ts` | Media geométrica celda a celda. `alinear`. |
| `io.test.ts` | Ida y vuelta de `.ahp.json`. Rechazo de archivos dañados. |
| `io-tabla.test.ts` | Importar la plantilla CSV. Punto y coma + coma decimal. Ida y vuelta. Encabezados repetidos y filas de largo distinto. |
| `validate.test.ts` | Validación del Caso A, celdas no numéricas, menos de 2 alternativas, hojas sin criterio. |
| `ejemplos.test.ts` | El ejemplo 10×8 carga sin errores y tiene la alternativa dominada y el RC alto esperados. |

---

## Flujo de datos en tiempo de ejecución

```
Usuario edita una celda
  → CampoDiferido llama onConfirmar al perder el foco
  → Paso1Datos llama cambiar({ matriz: ... })
  → store.ts actualiza el modelo y pone sinGuardar = true
  → useResultado() (useMemo) detecta que modelo cambió
  → calcular(modelo) se ejecuta sincrónicamente
  → Todos los componentes que leen useResultado() se rerenderizan
```

```
Usuario pulsa «Simular» (Montecarlo)
  → Paso7Sensibilidad crea new Worker(montecarlo.worker.ts)
  → El worker corre montecarlo() en un hilo separado
  → Envía mensajes { avance: 0.2, ... } para la barra de progreso
  → Al terminar envía { resultado: {...} }
  → setResultado guarda { clave, datos }
  → Si el modelo cambia y la clave ya no coincide, el resultado se invalida
```

---

## Decisiones de diseño relevantes

**El motor no importa React.** Las funciones del engine solo dependen de tipos primitivos de TypeScript. Esto las hace testeable con Vitest sin montar componentes, y permite reutilizarlas en un Web Worker sin problemas.

**Un solo punto de verdad.** Zustand con persist guarda el modelo completo en `localStorage["iad-modelo-v1"]`. `useResultado()` deriva todo lo demás con un `useMemo`, así que nunca hay estado calculado desincronizado.

**CampoDiferido para tablas grandes.** Sin él, cada tecla desencadenaba `calcular(modelo)` completo sobre 100×60 = 6.000 celdas. Con el campo diferido el recálculo solo ocurre al confirmar el valor, y el JS por tecla baja de ~70 ms a ~1 ms.

**Montecarlo siempre en Web Worker.** El Paso 7 lo usa bajo demanda. El Paso 8 lo lanza automáticamente al entrar, con una barra de progreso.

**leerModelo es defensivo.** Valida versión, ids únicos, matrices recíprocas, valores positivos y campos faltantes antes de tocar el store. Si falla, guarda una copia del JSON dañado y carga el ejemplo sin romper la app.

**Sin tailwind ni CSS-in-JS.** Los estilos van en `tokens.css` (variables globales) y CSS Modules por componente. Los módulos se importan como objetos (`estilos.tarjeta`) y TypeScript los tipifica. No hay colisiones de nombres.
