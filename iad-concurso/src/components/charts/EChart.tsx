"use client";

import { useEffect, useRef } from "react";
import type { EChartsOption, EChartsType } from "echarts";
import { descargar } from "@/components/ui/descargar";
import ui from "@/components/ui/ui.module.css";

export const PALETA = ["#8AA6FF", "#FFC062", "#5BD6A0", "#FF8C24", "#5ED3DC", "#D4DBFF"];

const TEMA = {
  color: PALETA,
  backgroundColor: "transparent",
  textStyle: { color: "#F1F3FF" },
  legend: { textStyle: { color: "#B8C0DC" } },
  tooltip: {
    backgroundColor: "rgba(13, 9, 51, 0.96)",
    borderColor: "rgba(255, 255, 255, 0.22)",
    textStyle: { color: "#F1F3FF" },
    extraCssText: "border-radius: 14px; box-shadow: 0 18px 40px rgba(0, 0, 0, 0.45);",
  },
  categoryAxis: {
    axisLine: { lineStyle: { color: "rgba(255, 255, 255, 0.2)" } },
    axisLabel: { color: "#B8C0DC" },
    splitLine: { show: false },
  },
  valueAxis: {
    axisLine: { lineStyle: { color: "rgba(255, 255, 255, 0.2)" } },
    axisLabel: { color: "#B8C0DC" },
    splitLine: { lineStyle: { color: "rgba(255, 255, 255, 0.08)" } },
  },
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
    const url = grafico.current?.getDataURL({ type: "png", pixelRatio: 2, backgroundColor: "#0D0933" });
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
