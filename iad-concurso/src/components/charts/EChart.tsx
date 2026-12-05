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

const numeroEje = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 4, signDisplay: "negative" });

type Objeto = Record<string, unknown>;
const esObjeto = (x: unknown): x is Objeto => typeof x === "object" && x !== null && !Array.isArray(x);

function ajustarEje(eje: unknown, anchoEtiqueta: number | null): unknown {
  if (Array.isArray(eje)) return eje.map((e) => ajustarEje(e, anchoEtiqueta));
  if (!esObjeto(eje)) return eje;
  const etiqueta = esObjeto(eje.axisLabel) ? eje.axisLabel : {};
  if (eje.type === "value" && !etiqueta.formatter) return { ...eje, axisLabel: { ...etiqueta, formatter: (v: number) => numeroEje.format(v) } };
  if (eje.type === "category" && anchoEtiqueta !== null && etiqueta.width === undefined)
    return { ...eje, axisLabel: { ...etiqueta, width: anchoEtiqueta, overflow: "truncate" } };
  return eje;
}

function ajustar(opcion: EChartsOption, ancho: number): EChartsOption {
  const o = opcion as Objeto;
  const leyenda = esObjeto(o.legend)
    ? { ...o.legend, ...(ancho < 640 ? { type: "scroll" } : {}), textStyle: { width: 180, overflow: "truncate", ...(esObjeto(o.legend.textStyle) ? o.legend.textStyle : {}) } }
    : o.legend;
  return { ...o, xAxis: ajustarEje(o.xAxis, null), yAxis: ajustarEje(o.yAxis, Math.max(60, Math.min(160, Math.round(ancho * 0.3)))), legend: leyenda } as EChartsOption;
}

const SEPARACION = 15;

function separarEtiquetasFinales(grafico: EChartsType, opcion: EChartsOption) {
  const series = (opcion as Objeto).series;
  if (!Array.isArray(series)) return;
  const finales = series.flatMap((s, i) => {
    if (!esObjeto(s) || !esObjeto(s.endLabel) || !s.endLabel.show || !Array.isArray(s.data) || s.data.length === 0) return [];
    const ultimo = s.data[s.data.length - 1];
    const punto = Array.isArray(ultimo) ? ultimo : [s.data.length - 1, ultimo];
    const pixel = grafico.convertToPixel({ seriesIndex: i }, punto as number[]);
    return Array.isArray(pixel) && Number.isFinite(pixel[1]) ? [{ i, y: pixel[1] }] : [];
  });
  if (finales.length < 2) return;
  const desplazamiento = new Map<number, number>();
  let anterior = -Infinity;
  [...finales]
    .sort((a, b) => a.y - b.y)
    .forEach(({ i, y }) => {
      const posicion = Math.max(y, anterior + SEPARACION);
      desplazamiento.set(i, posicion - y);
      anterior = posicion;
    });
  grafico.setOption({ series: series.map((_, i) => (desplazamiento.has(i) ? { endLabel: { offset: [0, desplazamiento.get(i)!] } } : {})) });
}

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
      grafico.current.setOption(ajustar(opcion, nodo.current.clientWidth), true);
      separarEtiquetasFinales(grafico.current, opcion);
    });
    return () => {
      activo = false;
    };
  }, [opcion]);

  const ultima = useRef(opcion);
  useEffect(() => {
    ultima.current = opcion;
  }, [opcion]);

  useEffect(() => {
    const observador = new ResizeObserver(() => {
      if (!grafico.current) return;
      grafico.current.resize();
      separarEtiquetasFinales(grafico.current, ultima.current);
    });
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
