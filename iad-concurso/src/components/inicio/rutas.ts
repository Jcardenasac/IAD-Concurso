export interface PasoGuia {
  paso: number;
  hacer: string;
}

export interface Ruta {
  id: string;
  titulo: string;
  resumen: string;
  queEs: string;
  cuando: string;
  ejemplo: "clase13" | "flota";
  pasos: PasoGuia[];
}

export const RUTAS: Ruta[] = [
  {
    id: "ahp",
    titulo: "Ranking con AHP",
    resumen: "Ordena alternativas a partir de comparaciones de a pares entre criterios, con la escala de Saaty.",
    queEs:
      "El Proceso Analítico Jerárquico (AHP) de Saaty divide la decisión en una jerarquía: meta, criterios y subcriterios. Comparas los elementos de a pares (¿cuántas veces importa más A que B, de 1 a 9?) y de esas comparaciones salen los pesos. Cada alternativa recibe una calificación que suma sus valores normalizados por los pesos.",
    cuando:
      "Cuando los criterios están en unidades distintas y quieres que los pesos salgan de juicios explícitos que se pueden revisar, con su razón de consistencia (RC).",
    ejemplo: "clase13",
    pasos: [
      {
        paso: 1,
        hacer:
          "Escribe las alternativas y los criterios. Para cada criterio indica la unidad, si se maximiza o se minimiza y si es cuantitativo o cualitativo.",
      },
      { paso: 2, hacer: "Organiza los criterios bajo la meta. Puedes crear grupos (por ejemplo, Económico) con sus subcriterios." },
      { paso: 3, hacer: "Compara de a pares los hijos de cada grupo con el deslizador. Si RC > 0,10, ajusta los juicios que se señalan." },
      { paso: 4, hacer: "Revisa la matriz normalizada y si alguna alternativa está dominada por otra." },
      { paso: 5, hacer: "Lee el ranking final y cuánto aporta cada criterio a la calificación de cada alternativa." },
    ],
  },
  {
    id: "compromiso",
    titulo: "Programación de compromiso",
    resumen: "Elige la alternativa más cercana al ideal: la que tendría el mejor valor en todos los criterios.",
    queEs:
      "Para cada criterio se toma el mejor valor (ideal) y el peor (anti-ideal). La brecha de cada alternativa es qué tan lejos está del ideal, de 0 a 1. Esas brechas se ponderan y se juntan con una métrica Lp: L₁ suma todas las brechas, L₂ es la distancia euclidiana y L∞ solo mira la peor brecha.",
    cuando: "Cuando quieres contrastar AHP con otra lógica de decisión, o cuando ya tienes los pesos y los quieres escribir directamente.",
    ejemplo: "flota",
    pasos: [
      { paso: 1, hacer: "Carga la matriz de datos. Puedes escribirla o importar un CSV o un Excel con la plantilla." },
      {
        paso: 2,
        hacer: "Revisa la jerarquía. Si vas a escribir los pesos directamente, basta una jerarquía plana (es la que se crea al importar).",
      },
      {
        paso: 6,
        hacer: "Elige los pesos (de AHP o directos), la normalización y p. Compara los rankings L₁, L₂ y L∞ y mira el conjunto compromiso.",
      },
    ],
  },
  {
    id: "sensibilidad",
    titulo: "Sensibilidad y Montecarlo",
    resumen: "Comprueba si la decisión aguanta cambios en los pesos antes de recomendarla.",
    queEs:
      "En la sensibilidad mueves el peso de un criterio de 0 a 1 (los demás se reajustan en proporción) y ves en qué valor cambia el ganador. En Montecarlo se prueban miles de combinaciones de pesos al azar y se cuenta cuántas veces queda primera cada alternativa.",
    cuando: "Antes de recomendar una alternativa, sobre todo si los pesos son discutibles o el grupo no se pone de acuerdo.",
    ejemplo: "clase13",
    pasos: [
      { paso: 1, hacer: "Parte de un modelo con datos y juicios. Un ejemplo sirve para practicar." },
      { paso: 5, hacer: "Mira cuál es el ganador actual de AHP y qué tan lejos está del segundo." },
      {
        paso: 7,
        hacer:
          "Elige un nivel y un criterio y mueve el deslizador: las líneas punteadas marcan los pesos donde cambia el ganador. Luego corre Montecarlo con una semilla.",
      },
      { paso: 8, hacer: "Revisa la recomendación final con sus evidencias y exporta los resultados." },
    ],
  },
  {
    id: "grupal",
    titulo: "AHP grupal",
    resumen: "Combina las comparaciones de varias personas en una sola decisión.",
    queEs:
      "Cada decisor hace sus propias comparaciones sobre la misma jerarquía. Los juicios se combinan celda a celda con la media geométrica, que conserva la reciprocidad de la matriz (si uno dice 3 y otro 1/3, el resultado es 1).",
    cuando: "En trabajos en grupo o comités, cuando cada persona tiene su propia opinión de qué criterio pesa más.",
    ejemplo: "clase13",
    pasos: [
      { paso: 2, hacer: "Acuerden una sola jerarquía. Guarden el modelo (.ahp.json) para repartirlo entre todos." },
      {
        paso: 3,
        hacer:
          "Cada persona hace sus comparaciones y pulsa «Guardar juicios actuales», o manda su archivo para agregarlo con «Agregar desde .ahp.json». Con 2 decisores o más, pulsa «Combinar juicios».",
      },
      { paso: 5, hacer: "Mira el ranking con los juicios combinados." },
    ],
  },
  {
    id: "completo",
    titulo: "Análisis completo",
    resumen: "Los 8 pasos: datos, AHP, compromiso, sensibilidad y decisión final con reporte.",
    queEs:
      "Es el recorrido completo de la herramienta: construyes el modelo, calculas el ranking con AHP, lo contrastas con programación de compromiso, revisas qué tan estable es y terminas con una recomendación justificada y un reporte para entregar.",
    cuando: "Para un trabajo o un caso de estudio completo, cuando necesitas justificar la decisión con varios métodos.",
    ejemplo: "clase13",
    pasos: [
      { paso: 1, hacer: "Escribe o importa la matriz de alternativas × criterios, con la unidad, el sentido y el tipo de cada criterio." },
      { paso: 2, hacer: "Arma la jerarquía: meta, grupos de criterios y hojas." },
      { paso: 3, hacer: "Haz las comparaciones pareadas y revisa que cada RC sea ≤ 0,10." },
      { paso: 4, hacer: "Revisa la normalización y las alternativas dominadas." },
      { paso: 5, hacer: "Lee el ranking AHP y el aporte de cada criterio." },
      { paso: 6, hacer: "Compara con L₁, L₂, L∞ y Lp y mira el conjunto compromiso." },
      { paso: 7, hacer: "Mueve los pesos y corre Montecarlo para ver si el ganador se mantiene." },
      { paso: 8, hacer: "Lee la recomendación y exporta: Excel, CSV, PNG o el reporte en PDF." },
    ],
  },
];
