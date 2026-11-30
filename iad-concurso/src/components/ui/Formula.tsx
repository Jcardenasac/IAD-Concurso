import katex from "katex";

export function Formula({ tex, bloque = false }: { tex: string; bloque?: boolean }) {
  const html = katex.renderToString(tex, { displayMode: bloque, throwOnError: false });
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}
