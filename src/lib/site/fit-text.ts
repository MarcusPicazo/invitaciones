/**
 * Ancho aproximado (en `em`) de una palabra del titular gigante, para que el
 * servidor fije un tamaño de letra con el que siempre quepa en una línea, sin
 * medir en el navegador (medir movería el titular después del primer pintado).
 *
 * Los anchos son los de Fraunces a tamaño de titular, medidos a ojo sobre
 * capturas: letras angostas, anchas, mayúsculas y el resto. La cursiva es más
 * estrecha. `tracking` es el `letter-spacing` del titular, en `em`.
 */
const NARROW = new Set(Array.from("iíìïljtrfI.,;:'’!¡"));
const WIDE = new Set(Array.from('mwMWœæ'));

export function estimateEm(text: string, { italic = false, tracking = -0.055 } = {}): number {
  let width = 0;
  for (const char of Array.from(text)) {
    if (char === ' ') width += 0.25;
    else if (NARROW.has(char)) width += 0.27;
    else if (WIDE.has(char)) width += 0.8;
    else if (char !== char.toLowerCase()) width += 0.68;
    else width += 0.5;
  }
  const length = Array.from(text).length;
  return Math.max(0.5, width * (italic ? 0.82 : 1) + tracking * length);
}

/** Ancho en `em` del titular de dos palabras (recta + remate en cursiva), con un 5 % de aire. */
export function headlineEm(word: string, flourish: string): number {
  const widest = Math.max(
    estimateEm(word),
    estimateEm(flourish, { italic: true, tracking: -0.045 }),
  );
  return Number((widest * 1.05).toFixed(3));
}
