export function mulberry32(semilla: number): () => number {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pesosAleatorios(n: number, azar: () => number): number[] {
  const e = Array.from({ length: n }, () => -Math.log(1 - azar()));
  const total = e.reduce((s, x) => s + x, 0);
  return e.map((x) => x / total);
}
