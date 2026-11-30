import { montecarlo } from "./montecarlo";

self.onmessage = (evento: MessageEvent<{ P: number[][]; corridas: number; semilla: number }>) => {
  const { P, corridas, semilla } = evento.data;
  const resultado = montecarlo(P, corridas, semilla, (avance) => self.postMessage({ avance }));
  self.postMessage({ resultado });
};
