import clase13 from "../../public/ejemplos/clase13-planificacion-region.ahp.json";
import flota from "../../public/ejemplos/seleccion-10x8.ahp.json";
import { leerModelo } from "./io-json";

export const EJEMPLOS = [
  { id: "clase13", titulo: "Clase 13 · Planificación de una región", modelo: leerModelo(clase13) },
  { id: "flota", titulo: "Selección de un vehículo · 10 × 8", modelo: leerModelo(flota) },
];
