/**
 * Sustituto de `next/font/google` para las pruebas: cualquier fuente devuelve
 * clases y variables de mentira. Las fuentes reales solo existen al compilar.
 */
const font = (options?: { variable?: string }) => ({
  className: 'font-stub',
  variable: options?.variable ? `font-var${options.variable}` : 'font-var',
  style: { fontFamily: 'stub' },
});

const handler: ProxyHandler<Record<string, typeof font>> = { get: () => font };
const fonts = new Proxy({}, handler);

// Las colecciones importan fuentes por nombre: se exportan las que están en uso.
// Si una colección nueva usa otra familia, agrégala aquí.
// Ya están todas las de los pares tipográficos de `fontPairs.ts`.
export const {
  Bodoni_Moda,
  Cinzel,
  Cormorant_Garamond,
  DM_Mono,
  Figtree,
  Gloock,
  Hanken_Grotesk,
  Instrument_Sans,
  Instrument_Serif,
  Jost,
  Manrope,
  Newsreader,
  Pinyon_Script,
  Unbounded,
  Work_Sans,
} = fonts;
