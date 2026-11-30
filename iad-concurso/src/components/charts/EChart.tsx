"use client";

import { useEffect, useRef } from "react";
import type { EChartsOption, EChartsType } from "echarts";
import { descargar } from "@/components/ui/descargar";
import ui from "@/components/ui/ui.module.css";

export const PALETA = ["#8AB0FF", "#F2B35C", "#5BD69A", "#F08BB8", "#B9A3FF", "#5ED3DC"];

const TEMA = {
  color: PALETA,
  backgroundColor: "transparent",
  textStyle: { color: "#E6EBF5" },
  legend: { textStyle: { color: "#A3AEC2" } },
  tooltip: { backgroundColor: "#121A2C", borderColor: "#26324A", textStyle: { color: "#E6EBF5" } },
  categoryAxis: { axisLine: { lineStyle: { color: "#26324A" } }, axisLabel: { color: "#A3AEC2" }, splitLine: { show: false } },
  valueAxis: { axisLine: { lineStyle: { color: "#26324A" } }, axisLabel: { color: "#A3AEC2" }, splitLine: { lineStyle: { color: "#26324A" } } },
};

export function EChart({ opcion, alto = 360, titulo, archivo }: { opcion: EChartsOption; alto?: number; titulo: string; archivo?: string }) {
  const nodo = useRef<HTMLDivElement>(null);
  const grafico = useRef<EChartsType | null>(null);

  useEffect(() => {
    let activo = true;
    import("echarts").then((echarts) => {
      if (!activo || !nodo.current) return;
      if (!grafico.current) {
        echarts.registerTheme("iad", { ...TEMA, textStyle: { ...TEMA.textStyle, fontFamily: getComputedStyle(nodo.current).fontFamily } });
        grafico.current = echarts.init(nodo.current, "iad");
      }
      grafico.current.setOption(opcion, true);
    });
    return () => {
      activo = false;
    };
  }, [opcion]);

  useEffect(() => {
    const observador = new ResizeObserver(() => grafico.current?.resize());
    if (nodo.current) observador.observe(nodo.current);
    return () => {
      observador.disconnect();
      grafico.current?.dispose();
      grafico.current = null;
    };
  }, []);

  const png = () => {
    const url = grafico.current?.getDataURL({ type: "png", pixelRatio: 2, backgroundColor: "#0B1120" });
    if (url) descargar(`${archivo}.png`, url);
  };

  return (
    <div className={ui.grafico}>
      {archivo && (
        <button type="button" className={`${ui.boton} ${ui.compacto}`} onClick={png}>
          PNG
        </button>
      )}
      <div ref={nodo} role="img" aria-label={titulo} style={{ width: "100%", height: alto }} />
    </div>
  );
}
