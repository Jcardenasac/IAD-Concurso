# Manual de uso — ParetoX

**Acceso:** https://iad-concurso-nu.vercel.app

No hace falta instalar nada. La aplicación corre en el navegador y el modelo se guarda automáticamente en el equipo. Si se cierra y se vuelve a abrir, el último trabajo continúa desde donde quedó.

---

## Primeros pasos

Al entrar aparece una pantalla de bienvenida con cinco opciones. Cada una lleva al subconjunto de pasos que necesita:

| Opción | Pasos que recorre |
|---|---|
| Ranking con AHP | 1 → 2 → 3 → 4 → 5 |
| Programación de compromiso | 1 → 2 → 6 |
| Sensibilidad y Montecarlo | 1 → 5 → 7 → 8 |
| AHP grupal | 2 → 3 → 5 |
| Análisis completo | 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 |

Al elegir una opción se abre una ventana que explica el método, cuándo conviene usarlo y qué hacer en cada paso. Se puede empezar con uno de los dos **ejemplos precargados**, con un modelo propio (si ya se trabajó antes en la herramienta) o **en blanco**.

Una vez dentro de los pasos, en la parte superior aparece una **guía** con el recorrido del tema elegido y lo que toca hacer en la pantalla actual.

---

## Los 8 pasos en detalle

### Paso 1 · Datos

Se construye la matriz de alternativas × criterios.

- **Agregar filas y columnas:** botones `+ Alternativa` y `+ Criterio`.
- **Importar:** botón `Importar CSV/Excel`. El formato esperado es: primera fila con los nombres de los criterios, primera columna con el nombre de la alternativa. Se pueden incluir filas opcionales `sentido` (max/min) y `unidad`. La herramienta detecta automáticamente las columnas de texto como cualitativas.
- **Descargar la plantilla:** genera un CSV con el formato correcto para llenarlo en Excel.
- **Configurar cada criterio:** nombre, unidad, sentido (**Máx** si más es mejor, **Mín** si menos es mejor) y tipo (**Cuantitativo** o **Cualitativo**).
- **Criterios cualitativos:** las celdas son un menú con las etiquetas de la escala (por defecto Muchos / Significativos / Moderados / Pocos / Insignificantes, con valores 0 a 1). Se pueden editar en el panel lateral.

Los errores se muestran junto a cada campo. El paso siguiente se habilita solo cuando no hay errores.

> **Tip:** los números con coma decimal (`6,5`) y los separadores de miles (`1.234,5`) se leen correctamente. Un número como `1.500` se marca como ambiguo y la herramienta pide aclarar si es 1500 o 1,5.

---

### Paso 2 · Jerarquía

Se organiza la estructura de la decisión: meta → criterios → (subcriterios →) hojas.

- Cada **hoja** apunta a una columna de la matriz del paso 1.
- Se pueden agregar **grupos** (nodos intermedios) con el botón `+ Criterio`, y **hojas** con `+ Hoja`.
- Para mover un nodo a otro padre, usar el menú **Mover a…** que aparece junto a él.
- En el panel lateral se ven los **pesos globales** de cada criterio (disponibles una vez que se ingresen los juicios en el paso 3).

La jerarquía queda válida cuando cada columna de la matriz aparece en exactamente una hoja.

---

### Paso 3 · Pesos

Se hacen las comparaciones pareadas para cada grupo de hermanos.

- Hay una **pestaña** por cada nodo que tiene dos hijos o más.
- El **deslizador** va de extremo a extremo; los botones **1–9** debajo permiten elegir el valor exacto de la escala de Saaty con un clic o con las teclas de flecha. El botón activo se resalta.
- El texto bajo el deslizador describe el juicio en palabras: *"Económico es bastante más importante que Ambiental (5)"*.
- La **matriz recíproca** se muestra de solo lectura: los valores ingresados aparecen en azul y los calculados automáticamente en gris.
- La **tabla de pesos** compara los tres métodos (Aproximado, Vector propio, Media geométrica). Se elige el que se quiere usar con el selector de arriba.
- La **tarjeta de consistencia** muestra RC. Si RC > 0,10, aparece la lista de los tres juicios más inconsistentes con el valor sugerido y un botón `Ir al juicio` que lleva y enfoca el deslizador correspondiente.

**Evaluar alternativas:** por defecto se usa la matriz de datos del paso 1. Si no hay matriz, se puede cambiar a **comparaciones pareadas** para evaluar cada criterio directamente.

**AHP grupal:** en la parte baja del paso 3 se pueden guardar los juicios de varios decisores (con el botón `Guardar juicios actuales`) o importar archivos `.ahp.json` de otros. Con dos o más decisores se activa el botón `Combinar juicios`, que calcula la media geométrica celda a celda.

---

### Paso 4 · Normalizar

Muestra las dos transformaciones de la matriz:
- **Z′ (mín–máx):** lleva cada criterio a [0, 1] donde 1 es el mejor valor. Los criterios de mínimo se invierten antes.
- **P (suma = 1):** divide cada columna de Z′ por su suma.

El **gráfico de perfil** traza una línea por alternativa a lo largo de los criterios. Las alternativas dominadas (aquellas que nunca son la mejor opción) se anuncian en el aviso inferior.

---

### Paso 5 · Resultados AHP

Muestra el ranking final de AHP.

- **Tarjetas** en la parte superior: mejor alternativa, calificación (Cⱼ), ventaja sobre la segunda (si es menor que 0,02 se resalta como frágil) y número de dominadas.
- **Gráfico de barras horizontales apiladas:** cada tramo es el aporte de un criterio (`wᵢ · pᵢⱼ`). La leyenda muestra los pesos globales.
- **Tabla** con puestos, aportes y calificación total.

> Los empates en el primer puesto se anuncian explícitamente.

---

### Paso 6 · Compromiso

Compara las alternativas por distancia al ideal con la programación de compromiso de Zeleny.

**Controles:**
- **Pesos:** tomados de AHP (los globales del paso 3) o ingreso directo con el botón `Normalizar`.
- **Normalización:** Lineal (brecha = (ideal − x) / (ideal − anti)), Vectorial (x / ‖x‖) o Por suma (x / Σx). La normalización por suma se bloquea si hay valores negativos.
- **p:** determina la métrica Lp. Con p = 1 se suma todo, con p = 2 es la distancia euclidiana y con p → ∞ solo cuenta la peor brecha.

**Tabla de resultados:** cada alternativa muestra su calificación AHP y los valores L₁, L₂, L∞ y Lp con su puesto. El **conjunto compromiso** (alternativas que ganan en al menos una métrica) se destaca abajo.

**Gráfico de cambio de puestos:** columnas AHP, L₁, L₂, L∞ unidas por líneas, una por alternativa.

---

### Paso 7 · Sensibilidad

Permite revisar qué tan estable es la decisión antes de recomendarla.

**Análisis de sensibilidad interactivo:**
1. Elegir el **nivel** (nodo padre) y el **criterio** (hijo) en los selectores.
2. Mover el **deslizador** de peso (0 a 1). Los demás criterios hermanos se reajustan en proporción para que sigan sumando 1.
3. Las líneas del gráfico muestran cómo cambia la calificación de cada alternativa. Las líneas punteadas naranjas marcan los pesos donde cambia el ganador, con la etiqueta `A4→A5 · 0,365`. La línea blanca es el peso actual.
4. El texto bajo el gráfico indica el rango de pesos donde se mantiene el ganador actual.

**Montecarlo de pesos:**
1. Configurar las **corridas** (entre 100 y 100 000) y la **semilla** (cualquier entero).
2. Pulsar `Simular`. El cálculo corre en segundo plano y muestra una barra de progreso.
3. El resultado es un gráfico de barras con el porcentaje de veces que cada alternativa quedó primera, y el puesto promedio.

La misma semilla siempre da el mismo resultado, lo que hace la simulación reproducible.

---

### Paso 8 · Decisión

Resume la recomendación y permite exportar todo.

**Recomendación:** la mejor alternativa según AHP, con sus puestos en L₁, L₂, L∞, el porcentaje en Montecarlo y el rango de pesos donde se mantiene ganadora. Si los métodos no coinciden, aparece un aviso ámbar con las alternativas que también ganan en algún método.

**Exportar:**
| Formato | Contenido |
|---|---|
| `.ahp.json` | Modelo completo: datos, jerarquía, juicios y configuración. Se puede volver a abrir y continuar. |
| Excel `.xlsx` | Siete hojas: Datos, Normalización, Pesos, AHP, Compromiso, Sensibilidad, Montecarlo. |
| CSV | Un archivo por tabla (siete botones separados). Formato con `;` y coma decimal. |
| PNG | Cada gráfico (pasos 4 a 7) tiene su propio botón `PNG` en la esquina superior. |
| Reporte PDF | Un enlace abre `/reporte`, una página limpia e imprimible con todas las tablas. Se guarda como PDF con `Ctrl+P` o el botón `Imprimir o guardar como PDF`. |

**Panel de validación (lateral):** corre en vivo el motor sobre el ejemplo de la Clase 13 y compara con los valores esperados. Sirve para confirmar que el motor de cálculo funciona correctamente.

---

## Guardar y abrir modelos

- El modelo se guarda automáticamente en el navegador. Al volver a entrar continúa desde donde quedó.
- **Guardar** (botón superior derecho): descarga un `.ahp.json` en el equipo. Es la forma de hacer una copia de seguridad.
- **Abrir**: carga un `.ahp.json` guardado anteriormente. Si hay cambios sin guardar, la herramienta pide confirmación antes de reemplazar el modelo.
- **Ejemplos** (menú superior): carga uno de los dos modelos precargados. También pide confirmación si hay cambios pendientes.

---

## Teclas y atajos

| Acción | Tecla / gesto |
|---|---|
| Confirmar un valor en la tabla | Enter o Tab (el campo guarda al salir) |
| Cancelar la edición de un campo | Escape |
| Mover el deslizador de Saaty | ← → (cuando está enfocado) |
| Navegar entre los botones 1–9 | ← → (dentro del grupo) |
| Pasar al primer botón / al último | Inicio / Fin |
| Saltar al contenido principal | Tab (el primer Tab muestra un enlace «Saltar al contenido») |

---

## Notas adicionales

- Los CSV y el Excel exportados usan punto y coma como separador y coma como decimal, que es el formato que Excel en español abre directamente en columnas.
- Si el modelo guardado en el navegador está dañado (por ejemplo, por un cambio manual en el archivo), la herramienta lo detecta, carga el ejemplo de la Clase 13 y ofrece descargar una copia del archivo dañado.
- Los archivos `.ahp.json` editados a mano con juicios en 0, negativos, de texto o con matrices no recíprocas se rechazan con un mensaje claro.
